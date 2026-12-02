using System.Net;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using NxtRadius.Web.Data;
using NxtRadius.Web.Enquiries;
using NxtRadius.Web.Services;

namespace NxtRadius.Web.Admin;

public sealed record SubscribeRequest(string? Email, string? Name, string? Website, long? ElapsedMs);
public sealed record TrackRequest(string? Path, string? Referrer);
public sealed record ChatRequest(List<ChatTurn>? Messages);
public sealed record ChatLeadRequest(string? Name, string? Mobile, string? Email, string? Interest, List<ChatTurn>? Transcript, string? Website);
public sealed record JobInput(string? Title, string? Department, string? Location, string? JobType, string? Experience, string? Salary, string? Summary, string? Description, string? Skills, bool IsOpen, bool NotifySubscribers);
public sealed record AppUpdate(string? Status, string? AdminNote);
public sealed record IntegrationInput(string? SmtpHost, int SmtpPort, bool SmtpUseStartTls, string? SmtpUsername, string? SmtpPassword, string? SmtpFromAddress, string? SmtpFromName,
    string? EnquiryRecipient, bool SendAcknowledgement, bool ChatbotEnabled, bool AiEnabled, string? AiApiKey, string? AiModel, bool ClearSmtpPassword, bool ClearAiKey);
public sealed record TestEmailRequest(string? To);

public static partial class FeatureEndpoints
{
    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")] private static partial Regex EmailRx();
    [GeneratedRegex(@"bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|httpclient|facebookexternalhit|whatsapp", RegexOptions.IgnoreCase)] private static partial Regex BotRx();
    [GeneratedRegex(@"[^a-z0-9]+")] private static partial Regex SlugRx();
    public static readonly string[] AiModels = ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"];
    private static readonly TimeSpan Ist = TimeSpan.FromHours(5.5);

    private static string L(string? s, int max) => EnquiryValidator.Line(s, max);
    private static string Ip(HttpContext h) => h.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    private static string SiteUrl(HttpRequest r) => $"{r.Scheme}://{r.Host}";
    private static bool Bot(EnquiryRequest r, int ms) => EnquiryValidator.IsBot(r, ms);

    // ======================================================================= public
    public static void MapPublicFeatures(this WebApplication app)
    {
        // ---------- careers
        app.MapGet("/api/jobs", async (AppDbContext db, DatabaseStatus st) => !st.Available ? Results.Ok(Array.Empty<Job>()) :
            Results.Ok(await db.Jobs.Where(j => j.IsOpen).OrderByDescending(j => j.CreatedAt)
                .Select(j => new { j.Id, j.Slug, j.Title, j.Department, j.Location, j.JobType, j.Experience, j.Salary, j.Summary, j.Description, j.Skills, j.CreatedAt }).ToListAsync()));

        app.MapPost("/api/jobs/subscribe", async (SubscribeRequest req, AppDbContext db, DatabaseStatus st, IntegrationService integ, IMailSender mail, HttpContext http, ILogger<Program> log) =>
        {
            if (!string.IsNullOrEmpty(req.Website) || req.ElapsedMs is null or < 2000) return Results.Ok(new { ok = true });
            var email = L(req.Email, 200).ToLowerInvariant();
            if (!EmailRx().IsMatch(email)) return Results.BadRequest(new { message = "Please enter a valid email address." });
            if (!st.Available) return Results.Json(new { message = "Please try again later." }, statusCode: 503);
            var s = await db.JobSubscribers.FirstOrDefaultAsync(x => x.Email == email);
            var isNew = s is null;
            if (s is null) { s = new JobSubscriber { Email = email, Token = Convert.ToHexString(RandomNumberGenerator.GetBytes(16)).ToLowerInvariant(), CreatedAt = DateTimeOffset.UtcNow }; db.JobSubscribers.Add(s); }
            s.Name = L(req.Name, 100); s.Active = true;
            await db.SaveChangesAsync();
            var cfg = await integ.GetMailConfigAsync();
            if (isNew && cfg.Ready)
            {
                var site = SiteUrl(http.Request);
                var body = "<p>Thank you for subscribing to job alerts from NXT RADIUS. We will email you as soon as a new position opens.</p>" +
                           $"<p style=\"font-size:12px;color:#8a94ad\">Changed your mind? <a href=\"{site}/api/jobs/unsubscribe?token={s.Token}\">Unsubscribe</a></p>";
                try { await mail.SendAsync(cfg.Smtp, [new(email, s.Name, "You're subscribed to NXT RADIUS job alerts", JobAlertService.Shell("Job alerts activated", body, site), "You are subscribed to NXT RADIUS job alerts.")], CancellationToken.None); }
                catch (Exception ex) { log.LogWarning(ex, "Subscription confirmation email failed"); }
            }
            return Results.Ok(new { ok = true, message = "Subscribed! You will get an email when a new job is posted." });
        }).RequireRateLimiting("enquiry");

        app.MapGet("/api/jobs/unsubscribe", async (string? token, AppDbContext db) =>
        {
            if (!string.IsNullOrEmpty(token) && await db.JobSubscribers.FirstOrDefaultAsync(x => x.Token == token) is { } s) { s.Active = false; await db.SaveChangesAsync(); }
            return Results.Redirect("/careers?unsubscribed=1");
        });

        app.MapPost("/api/jobs/apply", async (HttpContext http, AppDbContext db, DatabaseStatus st, IntegrationService integ, IMailSender mail, IWebHostEnvironment env, ILogger<Program> log) =>
        {
            if (!st.Available) return Results.Json(new { message = "Please try again later." }, statusCode: 503);
            if (!http.Request.HasFormContentType) return Results.BadRequest(new { message = "Invalid request." });
            var f = await http.Request.ReadFormAsync();
            if (!string.IsNullOrEmpty(f["website"]) || !long.TryParse(f["elapsedMs"], out var ms) || ms < 3000) return Results.Ok(new { ok = true });
            var errors = new Dictionary<string, string>();
            var name = L(f["name"], 100); var email = L(f["email"], 200).ToLowerInvariant(); var mobile = L(f["mobile"], 20);
            if (name.Length < 2) errors["name"] = "Please enter your name.";
            if (!EmailRx().IsMatch(email)) errors["email"] = "Please enter a valid email address.";
            if (!Regex.IsMatch(new string(mobile.Where(char.IsDigit).ToArray()), @"^\d{7,15}$")) errors["mobile"] = "Please enter a valid mobile number.";
            var file = f.Files.GetFile("resume");
            string stored = "", original = "";
            if (file is { Length: > 0 })
            {
                var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
                if (ext is not (".pdf" or ".doc" or ".docx")) errors["resume"] = "Resume must be a PDF or Word file.";
                else if (file.Length > 5 * 1024 * 1024) errors["resume"] = "Resume must be smaller than 5 MB.";
                else
                {
                    var head = new byte[8];
                    using (var rs = file.OpenReadStream()) _ = await rs.ReadAsync(head);
                    var okSig = ext == ".pdf" ? head[0] == 0x25 && head[1] == 0x50 && head[2] == 0x44 && head[3] == 0x46
                              : ext == ".docx" ? head[0] == 0x50 && head[1] == 0x4B
                              : head[0] == 0xD0 && head[1] == 0xCF;
                    if (!okSig) errors["resume"] = "The file does not look like a valid PDF/Word document.";
                    else
                    {
                        var dir = Path.Combine(env.ContentRootPath, "App_Data", "resumes");
                        Directory.CreateDirectory(dir);
                        stored = Guid.NewGuid().ToString("N") + ext;
                        original = Path.GetFileName(file.FileName);
                        await using var fs = File.Create(Path.Combine(dir, stored));
                        await file.CopyToAsync(fs);
                    }
                }
            }
            if (errors.Count > 0) return Results.Json(new { message = "Please correct the highlighted fields.", errors }, statusCode: 400);
            int? jobId = int.TryParse(f["jobId"], out var jid) ? jid : null;
            var job = jobId is null ? null : await db.Jobs.FindAsync(jobId.Value);
            var a = new JobApplication
            {
                JobId = job?.Id, JobTitle = job?.Title ?? "General application", Name = name, Email = email, Mobile = mobile,
                Experience = L(f["experience"], 60), CurrentCompany = L(f["currentCompany"], 120), Message = EnquiryValidator.MultiLine(f["message"], 4000),
                ResumeFile = stored, ResumeName = L(original, 200), CreatedAt = DateTimeOffset.UtcNow,
            };
            db.JobApplications.Add(a); await db.SaveChangesAsync();
            var cfg = await integ.GetMailConfigAsync();
            if (cfg.Ready)
            {
                var E = (Func<string, string>)WebUtility.HtmlEncode;
                var body = $"<p><strong>{E(a.Name)}</strong> applied for <strong>{E(a.JobTitle)}</strong>.</p><p>Email: {E(a.Email)}<br>Mobile: {E(a.Mobile)}<br>Experience: {E(a.Experience)}<br>Current company: {E(a.CurrentCompany)}</p><p style=\"white-space:pre-wrap\">{E(a.Message)}</p><p>Open Admin → Careers to see the resume.</p>";
                try { await mail.SendAsync(cfg.Smtp, [new(cfg.Recipient, "NXT RADIUS", $"[Job application] {a.JobTitle} – {a.Name}", JobAlertService.Shell("New job application", body, SiteUrl(http.Request)), $"{a.Name} applied for {a.JobTitle}. {a.Email} {a.Mobile}", a.Email, a.Name)], CancellationToken.None); }
                catch (Exception ex) { log.LogWarning(ex, "Application notification failed"); }
            }
            return Results.Ok(new { ok = true, message = "Application received – our HR team will contact you if your profile matches." });
        }).RequireRateLimiting("enquiry").DisableAntiforgery();

        // ---------- visitor tracking (page views)
        app.MapPost("/api/track", async (TrackRequest req, HttpContext http, AppDbContext db, DatabaseStatus st) =>
        {
            var ua = http.Request.Headers.UserAgent.ToString();
            var path = L(req.Path, 300);
            if (!st.Available || BotRx().IsMatch(ua) || !path.StartsWith('/') || path.StartsWith("/admin")) return Results.NoContent();
            var vid = http.Request.Cookies["nxt_vid"];
            if (string.IsNullOrEmpty(vid) || vid.Length > 40)
            {
                vid = Convert.ToHexString(RandomNumberGenerator.GetBytes(12)).ToLowerInvariant();
                http.Response.Cookies.Append("nxt_vid", vid, new CookieOptions { HttpOnly = true, SameSite = SameSiteMode.Lax, Secure = http.Request.IsHttps, MaxAge = TimeSpan.FromDays(365), IsEssential = true });
            }
            var refr = L(req.Referrer, 300);
            if (Uri.TryCreate(refr, UriKind.Absolute, out var ru) && ru.Host == http.Request.Host.Host) refr = "";
            db.PageViews.Add(new PageView
            {
                CreatedAt = DateTimeOffset.UtcNow, VisitorId = vid, Ip = Ip(http), Path = path, Referrer = refr,
                Device = Regex.IsMatch(ua, "Mobi|Android|iPhone", RegexOptions.IgnoreCase) ? (Regex.IsMatch(ua, "iPad|Tablet", RegexOptions.IgnoreCase) ? "Tablet" : "Mobile") : "Desktop",
                Browser = ua.Contains("Edg/") ? "Edge" : ua.Contains("OPR/") ? "Opera" : ua.Contains("Chrome/") ? "Chrome" : ua.Contains("Firefox/") ? "Firefox" : ua.Contains("Safari/") ? "Safari" : "Other",
                UserAgent = ua.Length > 400 ? ua[..400] : ua,
            });
            await db.SaveChangesAsync();
            return Results.NoContent();
        }).RequireRateLimiting("track");

        // ---------- chatbot
        app.MapGet("/api/chat/config", async (IntegrationService integ) => { var c = await integ.GetAiConfigAsync(); return Results.Ok(new { enabled = c.ChatbotEnabled }); });

        app.MapPost("/api/chat", async (ChatRequest req, ChatService chat, IntegrationService integ, CancellationToken ct) =>
        {
            var cfg = await integ.GetAiConfigAsync(ct);
            if (!cfg.ChatbotEnabled) return Results.NotFound();
            var turns = (req.Messages ?? []).Where(t => t.Role is "user" or "assistant" && !string.IsNullOrWhiteSpace(t.Text))
                .Select(t => new ChatTurn(t.Role, t.Text.Length > 600 ? t.Text[..600] : t.Text)).TakeLast(14).ToList();
            if (turns.Count == 0 || turns[^1].Role != "user") return Results.BadRequest(new { message = "Empty message." });
            var basic = chat.Answer(turns);
            var ai = await chat.AiAnswerAsync(turns, ct);
            return Results.Ok(ai is null ? basic : basic with { Reply = ai, Ai = true });
        }).RequireRateLimiting("chat");

        app.MapPost("/api/chat/lead", async (ChatLeadRequest req, HttpContext http, AppDbContext db, DatabaseStatus st, IntegrationService integ, IMailSender mail, IOptions<EnquiryOptions> eo, ILogger<Program> log) =>
        {
            if (!string.IsNullOrEmpty(req.Website)) return Results.Ok(new { ok = true });
            var name = L(req.Name, 100); var mobile = L(req.Mobile, 20); var email = L(req.Email, 200).ToLowerInvariant();
            var errors = new Dictionary<string, string>();
            if (name.Length < 2) errors["name"] = "Please enter your name.";
            if (!Regex.IsMatch(new string(mobile.Where(char.IsDigit).ToArray()), @"^\d{7,15}$")) errors["mobile"] = "Please enter a valid mobile number.";
            if (email.Length > 0 && !EmailRx().IsMatch(email)) errors["email"] = "Please enter a valid email or leave it empty.";
            if (errors.Count > 0) return Results.Json(new { message = "Please check your details.", errors }, statusCode: 400);
            var interest = Regex.IsMatch(req.Interest ?? "", "^[a-z0-9-]{2,60}$") ? req.Interest! : "not-sure";
            var transcript = string.Join("\n", (req.Transcript ?? []).TakeLast(16).Select(t => (t.Role == "user" ? "Visitor: " : "Bot: ") + (t.Text.Length > 400 ? t.Text[..400] + "…" : t.Text)));
            var q = new Enquiry(name, "", email, mobile, interest, interest.Replace('-', ' ').ToUpperInvariant().Replace("NXT ", "NXT "), "Chatbot Lead",
                "Lead captured by the website chatbot.\n\n" + EnquiryValidator.MultiLine(transcript, 3800), "/chat", Ip(http), DateTimeOffset.UtcNow);
            EnquiryRecord? rec = null;
            if (st.Available)
            {
                rec = new EnquiryRecord { CreatedAt = q.ReceivedAt, Name = q.Name, Email = q.Email, Mobile = q.Mobile, Product = q.Product, ProductName = q.ProductName, EnquiryType = q.EnquiryType, Message = q.Message, Page = q.Page, IpAddress = q.IpAddress };
                db.Enquiries.Add(rec); await db.SaveChangesAsync();
            }
            var cfg = await integ.GetMailConfigAsync();
            if (cfg.Ready)
            {
                var owner = EmailTemplates.Owner(q, eo.Value);
                try
                {
                    await mail.SendAsync(cfg.Smtp, [new(cfg.Recipient, "NXT RADIUS", EmailTemplates.OwnerSubject(q), owner.Html, owner.Text, email.Length > 0 ? email : null, name)], CancellationToken.None);
                    if (rec is not null) { rec.EmailSent = true; await db.SaveChangesAsync(); }
                }
                catch (Exception ex) { log.LogWarning(ex, "Chat lead email failed"); }
            }
            return rec is null && !cfg.Ready ? Results.Json(new { message = "Please try again later." }, statusCode: 503) : Results.Ok(new { ok = true });
        }).RequireRateLimiting("enquiry");
    }

    // ======================================================================= admin
    public static void MapAdminFeatures(this WebApplication app)
    {
        var a = app.MapGroup("/api/admin").RequireAuthorization();

        // ---------- email & AI settings
        a.MapGet("/integrations", async (IntegrationService integ, IOptions<SmtpOptions> smtp, IOptions<EnquiryOptions> enq) =>
        {
            var s = await integ.GetAsync();
            var eff = await integ.GetMailConfigAsync();
            return Results.Ok(new
            {
                s.SmtpHost, s.SmtpPort, s.SmtpUseStartTls, s.SmtpUsername, smtpPasswordSet = s.SmtpPasswordProtected.Length > 0, s.SmtpFromAddress, s.SmtpFromName,
                s.EnquiryRecipient, s.SendAcknowledgement, s.ChatbotEnabled, s.AiEnabled, aiKeySet = s.AiApiKeyProtected.Length > 0, s.AiModel, aiModels = AiModels,
                effective = new { source = eff.Source, ready = eff.Ready, host = eff.Smtp.Host, username = eff.Smtp.Username, recipient = eff.Recipient },
                configFallback = new { hasConfigSmtp = !string.IsNullOrWhiteSpace(smtp.Value.Username) && !string.IsNullOrWhiteSpace(smtp.Value.Password), configRecipient = enq.Value.Recipient },
            });
        });
        a.MapPut("/integrations", async (IntegrationInput r, IntegrationService integ) =>
        {
            if (!string.IsNullOrWhiteSpace(r.SmtpUsername) && !EmailRx().IsMatch(r.SmtpUsername.Trim())) return Results.BadRequest(new { message = "SMTP username must be an email address." });
            if (!string.IsNullOrWhiteSpace(r.EnquiryRecipient) && !EmailRx().IsMatch(r.EnquiryRecipient.Trim())) return Results.BadRequest(new { message = "Recipient must be an email address." });
            if (r.SmtpPort is < 1 or > 65535) return Results.BadRequest(new { message = "Invalid SMTP port." });
            await integ.SaveAsync(s =>
            {
                s.SmtpHost = L(r.SmtpHost, 120) is { Length: > 0 } h ? h : "smtp.gmail.com";
                s.SmtpPort = r.SmtpPort; s.SmtpUseStartTls = r.SmtpUseStartTls;
                s.SmtpUsername = L(r.SmtpUsername, 200); s.SmtpFromAddress = L(r.SmtpFromAddress, 200); s.SmtpFromName = L(r.SmtpFromName, 100);
                s.EnquiryRecipient = L(r.EnquiryRecipient, 200); s.SendAcknowledgement = r.SendAcknowledgement;
                if (r.ClearSmtpPassword) s.SmtpPasswordProtected = "";
                else if (!string.IsNullOrWhiteSpace(r.SmtpPassword)) s.SmtpPasswordProtected = integ.Protect(Regex.Replace(r.SmtpPassword, @"\s", ""));
                s.ChatbotEnabled = r.ChatbotEnabled; s.AiEnabled = r.AiEnabled;
                s.AiModel = AiModels.Contains(r.AiModel) ? r.AiModel! : AiModels[0];
                if (r.ClearAiKey) s.AiApiKeyProtected = "";
                else if (!string.IsNullOrWhiteSpace(r.AiApiKey)) s.AiApiKeyProtected = integ.Protect(r.AiApiKey.Trim());
            });
            return Results.Ok(new { message = "Saved." });
        });
        a.MapPost("/integrations/test-email", async (TestEmailRequest r, IntegrationService integ, IMailSender mail, HttpContext http) =>
        {
            var cfg = await integ.GetMailConfigAsync();
            if (!cfg.Ready) return Results.BadRequest(new { message = "Email is not configured yet – enter the Gmail address and App Password and save first." });
            var to = EmailRx().IsMatch(r.To ?? "") ? r.To!.Trim() : cfg.Recipient;
            try
            {
                await mail.SendAsync(cfg.Smtp, [new(to, null, "NXT RADIUS – test email", JobAlertService.Shell("Email is working ✔", "<p>This is a test email from your website. Enquiries will be delivered to <strong>" + WebUtility.HtmlEncode(cfg.Recipient) + "</strong>.</p>", SiteUrl(http.Request)), "Test email from the NXT RADIUS website.")], CancellationToken.None);
                return Results.Ok(new { message = $"Test email sent to {to}." });
            }
            catch (Exception outer)
            {
                var ex = outer is SmtpSetupException se ? se.InnerException! : outer;
                var log = (outer as SmtpSetupException)?.Transcript ?? "";
                var hint = ex.Message.Contains("535") || ex.Message.Contains("Authentication", StringComparison.OrdinalIgnoreCase)
                    ? " Gmail rejected the login – use a 16-character App Password (Google Account → Security → 2-Step Verification → App passwords), not your normal password."
                    : ex is MailKit.Security.SslHandshakeException || ex.Message.Contains("SSL", StringComparison.OrdinalIgnoreCase) || ex.Message.Contains("TLS", StringComparison.OrdinalIgnoreCase)
                    ? " The secure (TLS) handshake failed – make sure TLS 1.2 is enabled on the server and no antivirus/proxy is scanning outgoing mail. Try port 465."
                    : ex is System.Net.Sockets.SocketException
                    ? " The server could not reach the SMTP host – check that outbound ports 587/465 are allowed by the firewall."
                    : ex is MailKit.ServiceNotConnectedException || ex.Message.Contains("disconnected", StringComparison.OrdinalIgnoreCase)
                    ? " Gmail closed the connection. Try port 465 (STARTTLS off). If it still fails, see the SMTP log below."
                    : "";
                return Results.Json(new { message = "Sending failed: " + ex.GetType().Name + ": " + ex.Message + hint, log }, statusCode: 502);
            }
        });

        // ---------- jobs
        a.MapGet("/jobs", async (AppDbContext db) => Results.Ok(await db.Jobs.OrderByDescending(j => j.CreatedAt).Select(j => new
        {
            j.Id, j.Slug, j.Title, j.Department, j.Location, j.JobType, j.Experience, j.Salary, j.Summary, j.Description, j.Skills, j.IsOpen, j.CreatedAt, j.AlertSentAt, j.AlertCount,
            applications = db.JobApplications.Count(x => x.JobId == j.Id),
        }).ToListAsync()));
        a.MapPost("/jobs", async (JobInput r, AppDbContext db, JobAlertService alerts, HttpContext http) =>
        {
            if (L(r.Title, 150).Length < 3) return Results.BadRequest(new { message = "Please enter a job title." });
            var j = new Job { CreatedAt = DateTimeOffset.UtcNow };
            Apply(j, r);
            var baseSlug = SlugRx().Replace(j.Title.ToLowerInvariant(), "-").Trim('-');
            j.Slug = baseSlug.Length > 80 ? baseSlug[..80] : baseSlug;
            if (await db.Jobs.AnyAsync(x => x.Slug == j.Slug)) j.Slug += "-" + Convert.ToHexString(RandomNumberGenerator.GetBytes(2)).ToLowerInvariant();
            db.Jobs.Add(j); await db.SaveChangesAsync();
            var queued = r.NotifySubscribers && j.IsOpen;
            if (queued) alerts.QueueAlert(j.Id, SiteUrl(http.Request));
            return Results.Ok(new { j.Id, j.Slug, alertQueued = queued, subscribers = await db.JobSubscribers.CountAsync(s => s.Active) });
        });
        a.MapPut("/jobs/{id:int}", async (int id, JobInput r, AppDbContext db, JobAlertService alerts, HttpContext http) =>
        {
            if (await db.Jobs.FindAsync(id) is not { } j) return Results.NotFound();
            if (L(r.Title, 150).Length < 3) return Results.BadRequest(new { message = "Please enter a job title." });
            Apply(j, r); j.UpdatedAt = DateTimeOffset.UtcNow; await db.SaveChangesAsync();
            if (r.NotifySubscribers && j.IsOpen) alerts.QueueAlert(j.Id, SiteUrl(http.Request));
            return Results.Ok(new { j.Id });
        });
        a.MapDelete("/jobs/{id:int}", async (int id, AppDbContext db) =>
        {
            if (await db.Jobs.FindAsync(id) is not { } j) return Results.NotFound();
            db.Jobs.Remove(j); await db.SaveChangesAsync(); return Results.NoContent();
        });
        a.MapPost("/jobs/{id:int}/notify", async (int id, AppDbContext db, JobAlertService alerts, HttpContext http) =>
        {
            if (await db.Jobs.FindAsync(id) is not { IsOpen: true }) return Results.BadRequest(new { message = "Only open jobs can be sent." });
            alerts.QueueAlert(id, SiteUrl(http.Request));
            return Results.Ok(new { message = $"Sending to {await db.JobSubscribers.CountAsync(s => s.Active)} subscribers in the background." });
        });

        // ---------- applications
        a.MapGet("/applications", async (AppDbContext db, int? jobId) =>
            Results.Ok(await db.JobApplications.Where(x => jobId == null || x.JobId == jobId).OrderByDescending(x => x.CreatedAt).Take(500).ToListAsync()));
        a.MapPatch("/applications/{id:int}", async (int id, AppUpdate r, AppDbContext db) =>
        {
            if (await db.JobApplications.FindAsync(id) is not { } x) return Results.NotFound();
            if (r.Status is not null) { if (!new[] { "New", "Shortlisted", "Interview", "Rejected", "Hired" }.Contains(r.Status)) return Results.BadRequest(new { message = "Invalid status." }); x.Status = r.Status; }
            if (r.AdminNote is not null) x.AdminNote = r.AdminNote.Length > 2000 ? r.AdminNote[..2000] : r.AdminNote;
            await db.SaveChangesAsync(); return Results.Ok(x);
        });
        a.MapDelete("/applications/{id:int}", async (int id, AppDbContext db, IWebHostEnvironment env) =>
        {
            if (await db.JobApplications.FindAsync(id) is not { } x) return Results.NotFound();
            if (x.ResumeFile.Length > 0) { try { File.Delete(Path.Combine(env.ContentRootPath, "App_Data", "resumes", x.ResumeFile)); } catch { } }
            db.JobApplications.Remove(x); await db.SaveChangesAsync(); return Results.NoContent();
        });
        a.MapGet("/applications/{id:int}/resume", async (int id, AppDbContext db, IWebHostEnvironment env) =>
        {
            if (await db.JobApplications.FindAsync(id) is not { ResumeFile.Length: > 0 } x || !Regex.IsMatch(x.ResumeFile, @"^[a-f0-9]{32}\.(pdf|docx?)$")) return Results.NotFound();
            var path = Path.Combine(env.ContentRootPath, "App_Data", "resumes", x.ResumeFile);
            if (!File.Exists(path)) return Results.NotFound();
            var type = x.ResumeFile.EndsWith(".pdf") ? "application/pdf" : x.ResumeFile.EndsWith(".docx") ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : "application/msword";
            return Results.File(path, type, string.IsNullOrEmpty(x.ResumeName) ? x.ResumeFile : x.ResumeName);
        });

        // ---------- subscribers
        a.MapGet("/subscribers", async (AppDbContext db) => Results.Ok(await db.JobSubscribers.OrderByDescending(s => s.CreatedAt).Select(s => new { s.Id, s.Email, s.Name, s.Active, s.CreatedAt }).ToListAsync()));
        a.MapDelete("/subscribers/{id:int}", async (int id, AppDbContext db) =>
        {
            if (await db.JobSubscribers.FindAsync(id) is not { } s) return Results.NotFound();
            db.JobSubscribers.Remove(s); await db.SaveChangesAsync(); return Results.NoContent();
        });

        // ---------- analytics
        a.MapGet("/analytics", async (AppDbContext db, int days = 30) =>
        {
            days = Math.Clamp(days, 1, 365);
            var nowIst = DateTimeOffset.UtcNow.ToOffset(Ist);
            var fromIst = new DateTimeOffset(nowIst.Date.AddDays(-(days - 1)), Ist);
            var fromUtc = fromIst.ToUniversalTime();
            var rows = await db.PageViews.Where(p => p.CreatedAt >= fromUtc).OrderByDescending(p => p.CreatedAt).Take(300_000)
                .Select(p => new { p.CreatedAt, p.VisitorId, p.Ip, p.Path, p.Referrer, p.Device, p.Browser }).ToListAsync();
            string Day(DateTimeOffset d) => d.ToOffset(Ist).ToString("yyyy-MM-dd");
            var today = nowIst.ToString("yyyy-MM-dd");
            var daily = Enumerable.Range(0, days).Select(i => fromIst.AddDays(i).ToString("yyyy-MM-dd")).Select(d =>
            {
                var dr = rows.Where(r => Day(r.CreatedAt) == d).ToList();
                return new { date = d, visitors = dr.Select(r => r.VisitorId).Distinct().Count(), views = dr.Count, ips = dr.Select(r => r.Ip).Distinct().Count() };
            }).ToList();
            static string Host(string r) => Uri.TryCreate(r, UriKind.Absolute, out var u) ? u.Host : (r.Length > 0 ? r : "Direct / none");
            return Results.Ok(new
            {
                today = daily.Last(),
                total = new { visitors = rows.Select(r => r.VisitorId).Distinct().Count(), views = rows.Count, ips = rows.Select(r => r.Ip).Distinct().Count() },
                daily,
                topPages = rows.GroupBy(r => r.Path).Select(g => new { name = g.Key, count = g.Count() }).OrderByDescending(x => x.count).Take(12),
                referrers = rows.GroupBy(r => Host(r.Referrer)).Select(g => new { name = g.Key, count = g.Count() }).OrderByDescending(x => x.count).Take(10),
                devices = rows.GroupBy(r => r.Device).Select(g => new { name = g.Key, count = g.Count() }).OrderByDescending(x => x.count),
                browsers = rows.GroupBy(r => r.Browser).Select(g => new { name = g.Key, count = g.Count() }).OrderByDescending(x => x.count),
                topIps = rows.GroupBy(r => r.Ip).Select(g => new { ip = g.Key, views = g.Count(), lastSeen = g.Max(x => x.CreatedAt), pages = g.Select(x => x.Path).Distinct().Count() }).OrderByDescending(x => x.views).Take(15),
                recent = rows.Take(100).Select(r => new { r.CreatedAt, r.Ip, r.Path, r.Device, r.Browser, referrer = r.Referrer, todayVisit = Day(r.CreatedAt) == today }),
            });
        });
    }

    private static void Apply(Job j, JobInput r)
    {
        j.Title = L(r.Title, 150); j.Department = L(r.Department, 80); j.Location = L(r.Location, 80); j.JobType = L(r.JobType, 40);
        j.Experience = L(r.Experience, 60); j.Salary = L(r.Salary, 60); j.Summary = L(r.Summary, 300);
        j.Description = EnquiryValidator.MultiLine(r.Description, 8000); j.Skills = L(r.Skills, 400); j.IsOpen = r.IsOpen;
    }
}

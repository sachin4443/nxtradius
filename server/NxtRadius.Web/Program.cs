using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using NxtRadius.Web.Admin;
using NxtRadius.Web.Data;
using NxtRadius.Web.Enquiries;
using NxtRadius.Web.Infrastructure;
using NxtRadius.Web.Services;
using Microsoft.AspNetCore.DataProtection;

DotEnv.Load(Path.Combine(AppContext.BaseDirectory, ".env"));
DotEnv.Load(Path.Combine(Directory.GetCurrentDirectory(), ".env"));

// When there is no published wwwroot (Visual Studio / dotnet run), serve the frontend build output.
static string? FindFrontendDist()
{
    foreach (var start in new[] { Directory.GetCurrentDirectory(), AppContext.BaseDirectory })
    {
        var dir = new DirectoryInfo(start);
        for (var i = 0; i < 8 && dir is not null; i++, dir = dir.Parent)
        {
            var dist = Path.Combine(dir.FullName, "frontend", "dist");
            if (File.Exists(Path.Combine(dist, "index.html"))) return dist;
        }
    }
    return null;
}

var builder = WebApplication.CreateBuilder(args);
if (!Directory.Exists(builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot"))
    && FindFrontendDist() is { } dist)
{
    builder.Environment.WebRootPath = dist;
    builder.Environment.WebRootFileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(dist);
}

builder.Services.Configure<SmtpOptions>(builder.Configuration.GetSection(SmtpOptions.Section));
builder.Services.Configure<EnquiryOptions>(builder.Configuration.GetSection(EnquiryOptions.Section));
builder.Services.AddSingleton<IMailSender, SmtpMailSender>();
builder.Services.AddProblemDetails();

// PostgreSQL – the database is created and migrated automatically at start-up.
builder.Services.AddDbContext<AppDbContext>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Default")));
builder.Services.AddSingleton<DatabaseStatus>();
builder.Services.AddSingleton<SettingsService>();
builder.Services.AddSingleton<NxtRadius.Web.Services.IntegrationService>();
builder.Services.AddSingleton<NxtRadius.Web.Services.ChatService>();
builder.Services.AddSingleton<NxtRadius.Web.Services.JobAlertService>();
// Keys for login cookies and encrypted secrets are kept in PostgreSQL, so they survive redeploys and app-pool restarts.
builder.Services.AddDataProtection().SetApplicationName("NxtRadius.Web").PersistKeysToDbContext<AppDbContext>();

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o =>
{
    o.Cookie.Name = "nxt_admin";
    o.Cookie.HttpOnly = true;
    o.Cookie.SameSite = SameSiteMode.Strict;
    o.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
    o.ExpireTimeSpan = TimeSpan.FromHours(8);
    o.SlidingExpiration = true;
    o.Events.OnRedirectToLogin = ctx => { ctx.Response.StatusCode = 401; return Task.CompletedTask; };
    o.Events.OnRedirectToAccessDenied = ctx => { ctx.Response.StatusCode = 403; return Task.CompletedTask; };
});
builder.Services.AddAuthorization();

if (builder.Configuration.GetValue<bool>("Proxy:TrustForwardedHeaders"))
    builder.Services.Configure<ForwardedHeadersOptions>(o =>
    {
        o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
        o.KnownIPNetworks.Clear();
        o.KnownProxies.Clear();
    });

var enquiryCfg = builder.Configuration.GetSection(EnquiryOptions.Section).Get<EnquiryOptions>() ?? new EnquiryOptions();
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.OnRejected = async (ctx, ct) =>
        await ctx.HttpContext.Response.WriteAsJsonAsync(new { message = "Too many attempts from your network. Please try again in a few minutes." }, ct);
    o.AddPolicy("enquiry", http => RateLimitPartition.GetFixedWindowLimiter(http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = Math.Max(1, enquiryCfg.RateLimitPermits), Window = TimeSpan.FromMinutes(Math.Max(1, enquiryCfg.RateLimitWindowMinutes)), QueueLimit = 0 }));
    o.AddPolicy("track", http => RateLimitPartition.GetFixedWindowLimiter(http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 120, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
    o.AddPolicy("chat", http => RateLimitPartition.GetFixedWindowLimiter(http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 40, Window = TimeSpan.FromMinutes(5), QueueLimit = 0 }));
    o.AddPolicy("login", http => RateLimitPartition.GetFixedWindowLimiter(http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(15), QueueLimit = 0 }));
});

if (builder.Configuration.GetValue<bool>("Https:Redirect"))
    builder.Services.AddHttpsRedirection(o => { o.HttpsPort = builder.Configuration.GetValue("Https:Port", 443); o.RedirectStatusCode = StatusCodes.Status308PermanentRedirect; });

var origins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
if (origins.Length > 0)
    builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(origins).WithMethods("POST").WithHeaders("Content-Type")));

var app = builder.Build();

await DatabaseInitializer.InitializeAsync(app.Services, app.Configuration, app.Logger);

if (app.Configuration.GetValue<bool>("Proxy:TrustForwardedHeaders")) app.UseForwardedHeaders();

// Let's Encrypt / win-acme HTTP validation files (<site folder>/.well-known/acme-challenge/<token>)
var acmeDir = Path.Combine(app.Environment.ContentRootPath, ".well-known", "acme-challenge");
try { Directory.CreateDirectory(acmeDir); } catch { /* read-only folder – SSL validation then needs win-acme self-hosting */ }
app.MapGet("/.well-known/acme-challenge/{token}", (string token) =>
{
    // tokens are base64url – reject anything else (no path traversal)
    if (!System.Text.RegularExpressions.Regex.IsMatch(token, "^[A-Za-z0-9_-]{8,256}$")) return Results.NotFound();
    var file = Path.Combine(acmeDir, token);
    return File.Exists(file) ? Results.Text(File.ReadAllText(file), "text/plain") : Results.NotFound();
});

// After SSL is installed set "Https:Redirect": true (deploy script: -EnableHttpsRedirect)
if (app.Configuration.GetValue<bool>("Https:Redirect"))
{
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.Use(async (ctx, next) =>
{
    var h = ctx.Response.Headers;
    h["X-Content-Type-Options"] = "nosniff";
    h["X-Frame-Options"] = "SAMEORIGIN";
    h["Referrer-Policy"] = "strict-origin-when-cross-origin";
    h["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    h["Content-Security-Policy"] =
        "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
        "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; media-src 'self'; connect-src 'self'; " +
        "frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'";
    if (ctx.Request.Path.StartsWithSegments("/api/admin")) h["Cache-Control"] = "no-store";
    await next();
});

if (origins.Length > 0) app.UseCors();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/health", async (IntegrationService integrations, DatabaseStatus db) =>
{
    var mail = await integrations.GetMailConfigAsync();
    // Only reports whether settings exist – never their values.
    return Results.Ok(new
    {
        status = "ok",
        database = db.Available,
        smtpConfigured = !string.IsNullOrWhiteSpace(mail.Smtp.Username) && !string.IsNullOrWhiteSpace(mail.Smtp.Password),
        recipientConfigured = !string.IsNullOrWhiteSpace(mail.Recipient),
    });
});

app.MapPost("/api/enquiry", async (HttpContext http, IMailSender mail, IOptions<EnquiryOptions> eo, IntegrationService integrations,
    DatabaseStatus dbStatus, IServiceProvider sp, ILogger<Program> log, CancellationToken ct) =>
{
    var o = eo.Value;
    if (http.Request.ContentLength is > 32_768) return Results.Json(new { message = "Request too large." }, statusCode: 413);

    EnquiryRequest? req;
    try { req = await http.Request.ReadFromJsonAsync<EnquiryRequest>(ct); }
    catch { return Results.BadRequest(new { message = "Invalid request." }); }
    if (req is null) return Results.BadRequest(new { message = "Invalid request." });

    var ip = http.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    const string thanks = "Your enquiry has reached our team. We usually reply within one business day.";

    if (EnquiryValidator.IsBot(req, o.MinFillMilliseconds))
    {
        log.LogInformation("Spam enquiry dropped from {Ip}", ip);
        return Results.Ok(new { ok = true, message = thanks });
    }

    var errors = EnquiryValidator.Validate(req);
    if (errors.Count > 0) return Results.Json(new { message = "Please correct the highlighted fields.", errors }, statusCode: 400);

    var q = EnquiryValidator.Clean(req, ip, DateTimeOffset.UtcNow);

    // 1) store in the database (admin panel → Enquiries)
    EnquiryRecord? record = null;
    if (dbStatus.Available)
    {
        try
        {
            using var scope = sp.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            record = new EnquiryRecord
            {
                CreatedAt = q.ReceivedAt, Name = q.Name, Company = q.Company, Email = q.Email, Mobile = q.Mobile, Product = q.Product,
                ProductName = q.ProductName, EnquiryType = q.EnquiryType, Message = q.Message, Page = q.Page, IpAddress = q.IpAddress,
            };
            db.Enquiries.Add(record);
            await db.SaveChangesAsync(ct);
        }
        catch (Exception ex) { record = null; log.LogError(ex, "Saving enquiry to the database failed"); }
    }

    // 2) email the team (+ acknowledgement to the visitor) when SMTP is configured
    var mailCfg = await integrations.GetMailConfigAsync(ct);
    var smtpReady = mailCfg.Ready;
    var emailed = false;
    if (smtpReady)
    {
        var owner = EmailTemplates.Owner(q, o);
        var messages = new List<OutgoingMail> { new(mailCfg.Recipient, o.CompanyName, EmailTemplates.OwnerSubject(q), owner.Html, owner.Text, q.Email, q.Name) };
        if (mailCfg.SendAcknowledgement)
        {
            var ack = EmailTemplates.Acknowledgement(q, o);
            messages.Add(new(q.Email, q.Name, EmailTemplates.AckSubject(q, o), ack.Html, ack.Text, mailCfg.Recipient, o.CompanyName));
        }
        try
        {
            await mail.SendAsync(mailCfg.Smtp, messages, ct);
            emailed = true;
        }
        catch (Exception ex) { log.LogError(ex, "Enquiry email delivery failed for {Type} / {Product}", q.EnquiryType, q.Product); }
    }
    else log.LogWarning("SMTP is not configured – enquiry stored without email (Admin > Email & AI, or Smtp:Username / Smtp:Password).");

    if (record is not null && emailed)
    {
        try
        {
            using var scope = sp.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await db.Enquiries.Where(e => e.Id == record.Id).ExecuteUpdateAsync(s => s.SetProperty(e => e.EmailSent, true), ct);
        }
        catch (Exception ex) { log.LogWarning(ex, "Could not flag enquiry {Id} as emailed", record.Id); }
    }

    if (record is null && !emailed)
        return Results.Json(new { message = "We could not send your enquiry right now. Please try again in a few minutes." }, statusCode: smtpReady ? 502 : 503);

    log.LogInformation("Enquiry received: {Type} / {Product} (stored: {Stored}, emailed: {Emailed})", q.EnquiryType, q.Product, record is not null, emailed);
    return Results.Ok(new { ok = true, message = thanks });
}).RequireRateLimiting("enquiry");

app.MapAdminApi();
app.MapPublicFeatures();
app.MapAdminFeatures();

var redirects = app.Configuration.GetSection("Redirects").Get<Dictionary<string, string>>() ?? [];
foreach (var (from, to) in redirects)
    app.MapGet(from, () => Results.Redirect(to, permanent: false));

app.UseStaticSite();
app.Run();

public partial class Program;

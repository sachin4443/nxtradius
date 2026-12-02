using System.Threading.RateLimiting;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Options;
using NxtRadius.Web.Enquiries;
using NxtRadius.Web.Infrastructure;

DotEnv.Load(Path.Combine(AppContext.BaseDirectory, ".env"));
DotEnv.Load(Path.Combine(Directory.GetCurrentDirectory(), ".env"));

// The website files live in wwwroot (published). When running from Visual Studio / dotnet run without
// a published wwwroot, fall back to the frontend build output (frontend/dist) so the site still opens.
static string? FindFrontendDist()
{
    var cwd = Directory.GetCurrentDirectory();
    foreach (var start in new[] { cwd, AppContext.BaseDirectory })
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

// Behind a reverse proxy / CDN set "Proxy:TrustForwardedHeaders": true so rate limiting sees the real client IP.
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
        await ctx.HttpContext.Response.WriteAsJsonAsync(new { message = "Too many enquiries from your network. Please try again in a few minutes." }, ct);
    o.AddPolicy("enquiry", http => RateLimitPartition.GetFixedWindowLimiter(
        http.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = Math.Max(1, enquiryCfg.RateLimitPermits),
            Window = TimeSpan.FromMinutes(Math.Max(1, enquiryCfg.RateLimitWindowMinutes)),
            QueueLimit = 0,
        }));
});

var origins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
if (origins.Length > 0)
    builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(origins).WithMethods("POST").WithHeaders("Content-Type")));

var app = builder.Build();

if (app.Configuration.GetValue<bool>("Proxy:TrustForwardedHeaders")) app.UseForwardedHeaders();
if (!app.Environment.IsDevelopment()) app.UseHsts();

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
    await next();
});

if (origins.Length > 0) app.UseCors();
app.UseRateLimiter();

app.MapGet("/api/health", (IOptions<SmtpOptions> smtp, IOptions<EnquiryOptions> enq) => Results.Ok(new
{
    status = "ok",
    // Reports only whether settings exist – never their values.
    smtpConfigured = !string.IsNullOrWhiteSpace(smtp.Value.Username) && !string.IsNullOrWhiteSpace(smtp.Value.Password),
    recipientConfigured = !string.IsNullOrWhiteSpace(enq.Value.Recipient),
}));

app.MapPost("/api/enquiry", async (HttpContext http, IMailSender mail, IOptions<EnquiryOptions> eo, IOptions<SmtpOptions> so, ILogger<Program> log, CancellationToken ct) =>
{
    var o = eo.Value;
    if (http.Request.ContentLength is > 32_768) return Results.Json(new { message = "Request too large." }, statusCode: 413);

    EnquiryRequest? req;
    try { req = await http.Request.ReadFromJsonAsync<EnquiryRequest>(ct); }
    catch { return Results.BadRequest(new { message = "Invalid request." }); }
    if (req is null) return Results.BadRequest(new { message = "Invalid request." });

    var ip = http.Connection.RemoteIpAddress?.ToString() ?? "unknown";
    const string thanks = "Your enquiry has reached our team. We usually reply within one business day.";

    // Bots get a normal-looking answer but nothing is sent.
    if (EnquiryValidator.IsBot(req, o.MinFillMilliseconds))
    {
        log.LogInformation("Spam enquiry dropped from {Ip}", ip);
        return Results.Ok(new { ok = true, message = thanks });
    }

    var errors = EnquiryValidator.Validate(req);
    if (errors.Count > 0) return Results.Json(new { message = "Please correct the highlighted fields.", errors }, statusCode: 400);

    if (string.IsNullOrWhiteSpace(o.Recipient) || string.IsNullOrWhiteSpace(so.Value.Username) || string.IsNullOrWhiteSpace(so.Value.Password))
    {
        log.LogError("Enquiry email is not configured (Smtp:Username / Smtp:Password / Enquiry:Recipient).");
        return Results.Json(new { message = "Our enquiry service is temporarily unavailable. Please email us directly." }, statusCode: 503);
    }

    var q = EnquiryValidator.Clean(req, ip, DateTimeOffset.UtcNow);
    var owner = EmailTemplates.Owner(q, o);
    var messages = new List<OutgoingMail> { new(o.Recipient, o.CompanyName, EmailTemplates.OwnerSubject(q), owner.Html, owner.Text, q.Email, q.Name) };
    if (o.SendAcknowledgement)
    {
        var ack = EmailTemplates.Acknowledgement(q, o);
        messages.Add(new(q.Email, q.Name, EmailTemplates.AckSubject(q, o), ack.Html, ack.Text, o.Recipient, o.CompanyName));
    }

    try
    {
        var sent = await mail.SendAsync(messages, ct);
        log.LogInformation("Enquiry delivered: {Type} / {Product} (ack sent: {Ack})", q.EnquiryType, q.Product, sent.Length > 1 && sent[1]);
        return Results.Ok(new { ok = true, message = thanks });
    }
    catch (Exception ex)
    {
        log.LogError(ex, "Enquiry email delivery failed for {Type} / {Product}", q.EnquiryType, q.Product);
        return Results.Json(new { message = "We could not send your enquiry right now. Please try again in a few minutes or email us directly." }, statusCode: 502);
    }
}).RequireRateLimiting("enquiry");

// Optional redirects, e.g. "Redirects": { "/customer": "https://app.nxtradius.com/customer" }
var redirects = app.Configuration.GetSection("Redirects").Get<Dictionary<string, string>>() ?? [];
foreach (var (from, to) in redirects)
    app.MapGet(from, () => Results.Redirect(to, permanent: false));

app.UseStaticSite();
app.Run();

public partial class Program;

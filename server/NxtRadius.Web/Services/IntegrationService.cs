using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using NxtRadius.Web.Data;
using NxtRadius.Web.Enquiries;

namespace NxtRadius.Web.Services;

/// <summary>Effective email settings: values saved in the admin panel win; otherwise appsettings / environment variables.</summary>
public sealed record MailConfig(SmtpOptions Smtp, string Recipient, bool SendAcknowledgement, string Source)
{
    public bool Ready => !string.IsNullOrWhiteSpace(Smtp.Username) && !string.IsNullOrWhiteSpace(Smtp.Password) && !string.IsNullOrWhiteSpace(Recipient);
}

public sealed record AiConfig(bool ChatbotEnabled, bool AiEnabled, string ApiKey, string Model);

public sealed class IntegrationService(IServiceScopeFactory scopes, IDataProtectionProvider dp, IOptions<SmtpOptions> smtp, IOptions<EnquiryOptions> enq,
    DatabaseStatus dbStatus, ILogger<IntegrationService> log)
{
    private readonly IDataProtector _protector = dp.CreateProtector("nxt.integration.v1");
    private IntegrationSettings? _cache;

    public string Protect(string plain) => string.IsNullOrEmpty(plain) ? "" : _protector.Protect(plain);
    public string Unprotect(string data)
    {
        if (string.IsNullOrEmpty(data)) return "";
        try { return _protector.Unprotect(data); }
        catch (Exception ex) { log.LogWarning(ex, "A stored secret could not be decrypted (keys changed?) – please enter it again in Admin > Email & AI."); return ""; }
    }

    public async Task<IntegrationSettings> GetAsync(CancellationToken ct = default)
    {
        if (_cache is not null) return _cache;
        if (!dbStatus.Available) return new IntegrationSettings { Id = 1 };
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        _cache = await db.Integrations.AsNoTracking().FirstOrDefaultAsync(x => x.Id == 1, ct) ?? new IntegrationSettings { Id = 1 };
        return _cache;
    }

    public async Task<IntegrationSettings> SaveAsync(Action<IntegrationSettings> change, CancellationToken ct = default)
    {
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var row = await db.Integrations.FirstOrDefaultAsync(x => x.Id == 1, ct);
        if (row is null) { row = new IntegrationSettings { Id = 1 }; db.Integrations.Add(row); }
        change(row);
        row.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);
        _cache = null;
        return row;
    }

    public async Task<MailConfig> GetMailConfigAsync(CancellationToken ct = default)
    {
        var s = await GetAsync(ct);
        if (!string.IsNullOrWhiteSpace(s.SmtpUsername) && !string.IsNullOrEmpty(s.SmtpPasswordProtected))
        {
            var o = new SmtpOptions
            {
                Host = s.SmtpHost, Port = s.SmtpPort, UseStartTls = s.SmtpUseStartTls, Username = s.SmtpUsername,
                Password = Unprotect(s.SmtpPasswordProtected), FromAddress = s.SmtpFromAddress, FromName = s.SmtpFromName,
                TimeoutSeconds = smtp.Value.TimeoutSeconds,
            };
            var recipient = string.IsNullOrWhiteSpace(s.EnquiryRecipient) ? (string.IsNullOrWhiteSpace(enq.Value.Recipient) ? s.SmtpUsername : enq.Value.Recipient) : s.EnquiryRecipient;
            return new MailConfig(o, recipient, s.SendAcknowledgement, "admin");
        }
        return new MailConfig(smtp.Value, enq.Value.Recipient, enq.Value.SendAcknowledgement, "config");
    }

    public async Task<AiConfig> GetAiConfigAsync(CancellationToken ct = default)
    {
        var s = await GetAsync(ct);
        return new AiConfig(s.ChatbotEnabled, s.AiEnabled, Unprotect(s.AiApiKeyProtected), s.AiModel);
    }
}

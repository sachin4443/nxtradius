using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace NxtRadius.Web.Enquiries;

public sealed record OutgoingMail(string ToAddress, string? ToName, string Subject, string Html, string Text, string? ReplyToAddress = null, string? ReplyToName = null);

public interface IMailSender
{
    /// <summary>Sends the messages over one SMTP connection. Returns one result per message (true = sent).</summary>
    Task<bool[]> SendAsync(SmtpOptions smtp, IReadOnlyList<OutgoingMail> messages, CancellationToken ct);
}

public sealed class SmtpMailSender(ILogger<SmtpMailSender> log) : IMailSender
{
    public async Task<bool[]> SendAsync(SmtpOptions _o, IReadOnlyList<OutgoingMail> messages, CancellationToken ct)
    {
        var results = new bool[messages.Count];
        var transcript = new MemoryStream();
        using var client = new SmtpClient(new ProtocolLogger(transcript, leaveOpen: true) { RedactSecrets = true })
        {
            Timeout = _o.TimeoutSeconds * 1000,
            SslProtocols = System.Security.Authentication.SslProtocols.Tls12 | System.Security.Authentication.SslProtocols.Tls13,
            // revocation lookups (CRL/OCSP) are often blocked on servers and make the TLS handshake fail
            CheckCertificateRevocation = false,
            LocalDomain = "nxtradius.com",
        };
        // 465 is always implicit TLS, whatever the STARTTLS switch says
        var security = _o.Port == 465 ? SecureSocketOptions.SslOnConnect : _o.UseStartTls ? SecureSocketOptions.StartTls : SecureSocketOptions.StartTlsWhenAvailable;
        try
        {
            await client.ConnectAsync(_o.Host, _o.Port, security, ct);
            if (client.AuthenticationMechanisms.Count > 0)
                await client.AuthenticateAsync(_o.Username, _o.Password, ct);
        }
        catch (Exception ex)
        {
            throw new SmtpSetupException(ex, Tail(transcript));
        }
        for (var i = 0; i < messages.Count; i++)
        {
            var m = messages[i];
            try
            {
                var msg = new MimeMessage();
                msg.From.Add(new MailboxAddress(_o.FromName, string.IsNullOrWhiteSpace(_o.FromAddress) ? _o.Username : _o.FromAddress));
                msg.To.Add(new MailboxAddress(m.ToName ?? "", m.ToAddress));
                if (m.ReplyToAddress is not null) msg.ReplyTo.Add(new MailboxAddress(m.ReplyToName ?? "", m.ReplyToAddress));
                msg.Subject = m.Subject;
                msg.Body = new BodyBuilder { HtmlBody = m.Html, TextBody = m.Text }.ToMessageBody();
                await client.SendAsync(new MailKit.SendRequest(msg), ct);
                results[i] = true;
            }
            catch (Exception ex) when (i > 0)
            {
                // Only the first message (the owner notification) is critical; later failures are logged.
                log.LogWarning(ex, "Sending message {Index} ({Subject}) failed", i, m.Subject);
            }
        }
        await client.DisconnectAsync(true, ct);
        return results;
    }

    private static string Tail(MemoryStream ms)
    {
        var lines = System.Text.Encoding.UTF8.GetString(ms.ToArray()).Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        return string.Join("\n", lines.TakeLast(12));
    }
}

/// <summary>Connect / TLS / login failure, with the last lines of the SMTP conversation (secrets redacted).</summary>
public sealed class SmtpSetupException(Exception inner, string transcript) : Exception(inner.Message, inner)
{
    public string Transcript { get; } = transcript;
}

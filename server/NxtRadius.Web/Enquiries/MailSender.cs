using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;

namespace NxtRadius.Web.Enquiries;

public sealed record OutgoingMail(string ToAddress, string? ToName, string Subject, string Html, string Text, string? ReplyToAddress = null, string? ReplyToName = null);

public interface IMailSender
{
    /// <summary>Sends the messages over one SMTP connection. Returns one result per message (true = sent).</summary>
    Task<bool[]> SendAsync(IReadOnlyList<OutgoingMail> messages, CancellationToken ct);
}

public sealed class SmtpMailSender(IOptions<SmtpOptions> options, ILogger<SmtpMailSender> log) : IMailSender
{
    private readonly SmtpOptions _o = options.Value;

    public async Task<bool[]> SendAsync(IReadOnlyList<OutgoingMail> messages, CancellationToken ct)
    {
        var results = new bool[messages.Count];
        using var client = new SmtpClient { Timeout = _o.TimeoutSeconds * 1000 };
        await client.ConnectAsync(_o.Host, _o.Port, _o.UseStartTls ? SecureSocketOptions.StartTls : (_o.Port == 465 ? SecureSocketOptions.SslOnConnect : SecureSocketOptions.Auto), ct);
        if (client.AuthenticationMechanisms.Count > 0)
            await client.AuthenticateAsync(_o.Username, _o.Password, ct);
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
}

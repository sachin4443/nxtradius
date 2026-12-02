namespace NxtRadius.Web.Enquiries;

/// <summary>SMTP settings. The password comes only from environment variables, user-secrets or a protected server file.</summary>
public sealed class SmtpOptions
{
    public const string Section = "Smtp";
    public string Host { get; set; } = "smtp.gmail.com";
    public int Port { get; set; } = 587;
    /// <summary>true = STARTTLS on port 587 (Gmail). false = implicit TLS on 465, otherwise opportunistic (local test servers).</summary>
    public bool UseStartTls { get; set; } = true;
    public string Username { get; set; } = "";
    public string Password { get; set; } = "";
    public string FromAddress { get; set; } = "";
    public string FromName { get; set; } = "NXT RADIUS Website";
    public int TimeoutSeconds { get; set; } = 20;
}

public sealed class EnquiryOptions
{
    public const string Section = "Enquiry";
    /// <summary>Mailbox that receives every enquiry.</summary>
    public string Recipient { get; set; } = "";
    /// <summary>Send a confirmation email to the visitor.</summary>
    public bool SendAcknowledgement { get; set; } = true;
    /// <summary>Forms submitted faster than this are treated as bots.</summary>
    public int MinFillMilliseconds { get; set; } = 3000;
    /// <summary>Maximum enquiries per IP address within <see cref="RateLimitWindowMinutes"/>.</summary>
    public int RateLimitPermits { get; set; } = 5;
    public int RateLimitWindowMinutes { get; set; } = 10;
    public string CompanyName { get; set; } = "NXT RADIUS";
    public string WebsiteUrl { get; set; } = "https://nxtradius.com";
}

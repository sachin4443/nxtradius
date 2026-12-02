namespace NxtRadius.Web.Data;

public sealed class EnquiryRecord
{
    public long Id { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public string Name { get; set; } = "";
    public string Company { get; set; } = "";
    public string Email { get; set; } = "";
    public string Mobile { get; set; } = "";
    public string Product { get; set; } = "";
    public string ProductName { get; set; } = "";
    public string EnquiryType { get; set; } = "";
    public string Message { get; set; } = "";
    public string Page { get; set; } = "";
    public string IpAddress { get; set; } = "";
    /// <summary>New, Contacted, Qualified, Closed, Spam</summary>
    public string Status { get; set; } = "New";
    public string AdminNote { get; set; } = "";
    public bool EmailSent { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
}

public sealed class AdminUser
{
    public int Id { get; set; }
    public string Username { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? LastLoginAt { get; set; }
}

public sealed class SiteSettingsRow
{
    public int Id { get; set; }
    /// <summary>JSON of <see cref="SiteSettings"/>.</summary>
    public string Data { get; set; } = "{}";
    public DateTimeOffset UpdatedAt { get; set; }
}

/// <summary>Email (SMTP) and AI chatbot settings edited in the admin panel. Secrets are encrypted with ASP.NET Data Protection.</summary>
public sealed class IntegrationSettings
{
    public int Id { get; set; }
    public string SmtpHost { get; set; } = "smtp.gmail.com";
    public int SmtpPort { get; set; } = 587;
    public bool SmtpUseStartTls { get; set; } = true;
    public string SmtpUsername { get; set; } = "";
    public string SmtpPasswordProtected { get; set; } = "";
    public string SmtpFromAddress { get; set; } = "";
    public string SmtpFromName { get; set; } = "NXT RADIUS Website";
    public string EnquiryRecipient { get; set; } = "";
    public bool SendAcknowledgement { get; set; } = true;
    public bool ChatbotEnabled { get; set; } = true;
    public bool AiEnabled { get; set; }
    public string AiApiKeyProtected { get; set; } = "";
    public string AiModel { get; set; } = "claude-opus-5-5";
    public DateTimeOffset UpdatedAt { get; set; }
}

public sealed class Job
{
    public int Id { get; set; }
    public string Slug { get; set; } = "";
    public string Title { get; set; } = "";
    public string Department { get; set; } = "";
    public string Location { get; set; } = "";
    public string JobType { get; set; } = "Full-time";
    public string Experience { get; set; } = "";
    public string Salary { get; set; } = "";
    public string Summary { get; set; } = "";
    public string Description { get; set; } = "";
    public string Skills { get; set; } = "";
    public bool IsOpen { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? UpdatedAt { get; set; }
    public DateTimeOffset? AlertSentAt { get; set; }
    public int AlertCount { get; set; }
}

public sealed class JobSubscriber
{
    public int Id { get; set; }
    public string Email { get; set; } = "";
    public string Name { get; set; } = "";
    public string Token { get; set; } = "";
    public bool Active { get; set; } = true;
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class JobApplication
{
    public int Id { get; set; }
    public int? JobId { get; set; }
    public string JobTitle { get; set; } = "";
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public string Mobile { get; set; } = "";
    public string Experience { get; set; } = "";
    public string CurrentCompany { get; set; } = "";
    public string Message { get; set; } = "";
    public string ResumeFile { get; set; } = "";
    public string ResumeName { get; set; } = "";
    public string Status { get; set; } = "New";
    public string AdminNote { get; set; } = "";
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class PageView
{
    public long Id { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
    public string VisitorId { get; set; } = "";
    public string Ip { get; set; } = "";
    public string Path { get; set; } = "";
    public string Referrer { get; set; } = "";
    public string Device { get; set; } = "";
    public string Browser { get; set; } = "";
    public string UserAgent { get; set; } = "";
}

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

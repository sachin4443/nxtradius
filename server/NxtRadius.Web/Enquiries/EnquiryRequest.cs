using System.Text.RegularExpressions;

namespace NxtRadius.Web.Enquiries;

public sealed class EnquiryRequest
{
    public string? Name { get; set; }
    public string? Company { get; set; }
    public string? Email { get; set; }
    public string? Mobile { get; set; }
    public string? Product { get; set; }
    public string? ProductName { get; set; }
    public string? EnquiryType { get; set; }
    public string? Message { get; set; }
    /// <summary>Honeypot – must stay empty.</summary>
    public string? Website { get; set; }
    /// <summary>Milliseconds the visitor spent on the form (time trap).</summary>
    public long? ElapsedMs { get; set; }
    public string? Page { get; set; }
}

/// <summary>Cleaned, validated enquiry used to build the emails.</summary>
public sealed record Enquiry(string Name, string Company, string Email, string Mobile, string Product, string ProductName,
    string EnquiryType, string Message, string Page, string IpAddress, DateTimeOffset ReceivedAt);

public static partial class EnquiryValidator
{
    public static readonly string[] EnquiryTypes =
        ["Request a Demo", "Pricing Enquiry", "Purchase Enquiry", "Customization", "Technical Support", "General Enquiry", "Franchise / Partnership"];

    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")] private static partial Regex EmailRx();
    [GeneratedRegex(@"^\+?\d{7,15}$")] private static partial Regex MobileRx();
    [GeneratedRegex(@"^[a-z0-9-]{2,60}$")] private static partial Regex SlugRx();
    [GeneratedRegex(@"https?://|www\.", RegexOptions.IgnoreCase)] private static partial Regex LinkRx();
    [GeneratedRegex(@"[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]")] private static partial Regex ControlRx();

    /// <summary>Single-line text: trims, removes control characters and line breaks (prevents header injection).</summary>
    public static string Line(string? s, int max)
    {
        var t = ControlRx().Replace((s ?? "").Replace('\r', ' ').Replace('\n', ' '), "").Trim();
        return t.Length > max ? t[..max] : t;
    }

    public static string MultiLine(string? s, int max)
    {
        var t = ControlRx().Replace((s ?? "").Replace("\r\n", "\n").Replace('\r', '\n'), "").Trim();
        return t.Length > max ? t[..max] : t;
    }

    public static Dictionary<string, string> Validate(EnquiryRequest r)
    {
        var e = new Dictionary<string, string>();
        var name = (r.Name ?? "").Trim();
        if (name.Length < 2) e["name"] = "Please enter your name.";
        else if (name.Length > 100) e["name"] = "Name is too long.";

        if ((r.Company ?? "").Trim().Length > 150) e["company"] = "Company name is too long.";

        var email = (r.Email ?? "").Trim();
        if (email.Length > 200 || !EmailRx().IsMatch(email)) e["email"] = "Please enter a valid email address.";

        var mobile = new string((r.Mobile ?? "").Where(c => !" ()-".Contains(c)).ToArray());
        if (!MobileRx().IsMatch(mobile)) e["mobile"] = "Please enter a valid mobile number (7–15 digits).";

        if (!SlugRx().IsMatch(r.Product ?? "")) e["product"] = "Please choose a product.";
        if ((r.ProductName ?? "").Length > 100) e["product"] = "Invalid product.";

        if (!EnquiryTypes.Contains(r.EnquiryType ?? "")) e["enquiryType"] = "Please choose an enquiry type.";

        var msg = (r.Message ?? "").Trim();
        if (msg.Length < 10) e["message"] = "Please describe your requirement (at least 10 characters).";
        else if (msg.Length > 4000) e["message"] = "Message is too long (max 4000 characters).";
        else if (LinkRx().Matches(msg).Count > 3) e["message"] = "Please remove some links from your message.";
        return e;
    }

    public static Enquiry Clean(EnquiryRequest r, string ip, DateTimeOffset now) => new(
        Line(r.Name, 100), Line(r.Company, 150), Line(r.Email, 200).ToLowerInvariant(), Line(r.Mobile, 20),
        Line(r.Product, 60), Line(string.IsNullOrWhiteSpace(r.ProductName) ? r.Product : r.ProductName, 100),
        Line(r.EnquiryType, 40), MultiLine(r.Message, 4000), Line(r.Page, 200), ip, now);

    /// <summary>True when the request looks automated (honeypot filled or form submitted too fast).</summary>
    public static bool IsBot(EnquiryRequest r, int minFillMs) =>
        !string.IsNullOrEmpty(r.Website) || (r.ElapsedMs is { } ms && ms < minFillMs) || r.ElapsedMs is null;
}

using System.Net;
using System.Text;

namespace NxtRadius.Web.Enquiries;

/// <summary>Builds the owner notification and the visitor acknowledgement. All user text is HTML-encoded.</summary>
public static class EmailTemplates
{
    private static string E(string s) => WebUtility.HtmlEncode(s);

    public static string OwnerSubject(Enquiry q) =>
        $"[{q.EnquiryType}] {q.ProductName} – {q.Name}{(q.Company.Length > 0 ? " (" + q.Company + ")" : "")}";

    public static string AckSubject(Enquiry q, EnquiryOptions o) =>
        $"We received your enquiry – {q.ProductName} | {o.CompanyName}";

    private static string Shell(string title, string body, EnquiryOptions o) => $$"""
<!doctype html><html><body style="margin:0;background:#f3f6fd;font-family:Segoe UI,Arial,sans-serif;color:#0f1b3d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6fd;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5eaf3">
<tr><td style="background:linear-gradient(120deg,#1f5eff,#6c4cf5);background-color:#1f5eff;padding:22px 28px;color:#ffffff">
<div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:.85">{{E(o.CompanyName)}}</div>
<div style="font-size:21px;font-weight:700;margin-top:6px">{{E(title)}}</div></td></tr>
<tr><td style="padding:26px 28px;font-size:15px;line-height:1.6">{{body}}</td></tr>
<tr><td style="padding:16px 28px;background:#f8faff;color:#8a94ad;font-size:12px;border-top:1px solid #e5eaf3">{{E(o.CompanyName)}} · Network eXcellence &amp; Technology · <a href="{{E(o.WebsiteUrl)}}" style="color:#1f5eff">{{E(o.WebsiteUrl.Replace("https://", ""))}}</a></td></tr>
</table></td></tr></table></body></html>
""";

    private static string Row(string k, string v, bool link = false) =>
        $"<tr><td style=\"padding:9px 12px;color:#5b6785;width:150px;border-bottom:1px solid #eef2f8;vertical-align:top\">{E(k)}</td>" +
        $"<td style=\"padding:9px 12px;font-weight:600;border-bottom:1px solid #eef2f8\">{(link ? v : E(v.Length > 0 ? v : "—"))}</td></tr>";

    public static (string Html, string Text) Owner(Enquiry q, EnquiryOptions o)
    {
        var tel = new string(q.Mobile.Where(c => char.IsDigit(c) || c == '+').ToArray());
        var html = Shell($"New enquiry: {q.EnquiryType}", $"""
<p style="margin:0 0 16px">A visitor submitted an enquiry on the website. Reply to this email to answer <strong>{E(q.Name)}</strong> directly.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #eef2f8;border-radius:10px;border-collapse:separate;font-size:14px">
{Row("Enquiry type", q.EnquiryType)}{Row("Product", q.ProductName)}{Row("Name", q.Name)}{Row("Company", q.Company)}
{Row("Email", $"<a href=\"mailto:{E(q.Email)}\" style=\"color:#1f5eff\">{E(q.Email)}</a>", true)}
{Row("Mobile", $"<a href=\"tel:{E(tel)}\" style=\"color:#1f5eff\">{E(q.Mobile)}</a>", true)}
</table>
<p style="margin:22px 0 8px;font-weight:700">Requirement</p>
<div style="background:#f8faff;border:1px solid #e5eaf3;border-radius:10px;padding:14px 16px;white-space:pre-wrap">{E(q.Message)}</div>
<p style="margin:18px 0 0;color:#8a94ad;font-size:12px">Sent from page {E(q.Page)} · {q.ReceivedAt:dd MMM yyyy, HH:mm} UTC · IP {E(q.IpAddress)}</p>
""", o);
        var text = new StringBuilder()
            .AppendLine($"New website enquiry – {q.EnquiryType}").AppendLine()
            .AppendLine($"Product:      {q.ProductName}").AppendLine($"Name:         {q.Name}")
            .AppendLine($"Company:      {q.Company}").AppendLine($"Email:        {q.Email}")
            .AppendLine($"Mobile:       {q.Mobile}").AppendLine().AppendLine("Requirement:").AppendLine(q.Message).AppendLine()
            .AppendLine($"Page: {q.Page} · {q.ReceivedAt:dd MMM yyyy HH:mm} UTC · IP {q.IpAddress}").ToString();
        return (html, text);
    }

    public static (string Html, string Text) Acknowledgement(Enquiry q, EnquiryOptions o)
    {
        var first = q.Name.Split(' ', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault() ?? q.Name;
        var html = Shell("Thank you for contacting us", $"""
<p style="margin:0 0 14px">Hello {E(first)},</p>
<p style="margin:0 0 14px">Thank you for your interest in <strong>{E(q.ProductName)}</strong>. We have received your <strong>{E(q.EnquiryType.ToLowerInvariant())}</strong> and our team will get back to you within one business day.</p>
<p style="margin:0 0 8px;color:#5b6785">Your message:</p>
<div style="background:#f8faff;border:1px solid #e5eaf3;border-radius:10px;padding:14px 16px;white-space:pre-wrap;color:#5b6785">{E(q.Message)}</div>
<p style="margin:20px 0 0">Meanwhile you can explore our products at <a href="{E(o.WebsiteUrl)}/products" style="color:#1f5eff">{E(o.WebsiteUrl.Replace("https://", ""))}/products</a>.</p>
<p style="margin:20px 0 0">Warm regards,<br><strong>Team {E(o.CompanyName)}</strong></p>
<p style="margin:18px 0 0;color:#8a94ad;font-size:12px">You received this email because this address was entered in the enquiry form on our website. If this was not you, please ignore this message.</p>
""", o);
        var text = $"Hello {first},\n\nThank you for your interest in {q.ProductName}. We have received your {q.EnquiryType.ToLowerInvariant()} and our team will get back to you within one business day.\n\nYour message:\n{q.Message}\n\nWarm regards,\nTeam {o.CompanyName}\n{o.WebsiteUrl}\n";
        return (html, text);
    }
}

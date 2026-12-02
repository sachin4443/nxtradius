using System.Net;
using Microsoft.EntityFrameworkCore;
using NxtRadius.Web.Data;
using NxtRadius.Web.Enquiries;

namespace NxtRadius.Web.Services;

/// <summary>Emails a new job to every active job-alert subscriber (runs in the background).</summary>
public sealed class JobAlertService(IServiceScopeFactory scopes, IntegrationService integrations, IMailSender mail, ILogger<JobAlertService> log)
{
    public static string Shell(string title, string body, string site) => $$"""
<!doctype html><html><body style="margin:0;background:#f3f6fd;font-family:Segoe UI,Arial,sans-serif;color:#0f1b3d">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:620px;background:#fff;border-radius:14px;border:1px solid #e5eaf3;overflow:hidden">
<tr><td style="background:#1f5eff;padding:22px 28px;color:#fff"><div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:.85">NXT RADIUS</div>
<div style="font-size:21px;font-weight:700;margin-top:6px">{{WebUtility.HtmlEncode(title)}}</div></td></tr>
<tr><td style="padding:26px 28px;font-size:15px;line-height:1.6">{{body}}</td></tr>
<tr><td style="padding:14px 28px;background:#f8faff;color:#8a94ad;font-size:12px">NXT RADIUS · Network eXcellence &amp; Technology · {{WebUtility.HtmlEncode(site)}}</td></tr>
</table></td></tr></table></body></html>
""";

    public void QueueAlert(int jobId, string siteUrl) => _ = Task.Run(async () =>
    {
        try { await SendAlertAsync(jobId, siteUrl); }
        catch (Exception ex) { log.LogError(ex, "Job alert for job {Id} failed", jobId); }
    });

    public async Task<int> SendAlertAsync(int jobId, string siteUrl)
    {
        var cfg = await integrations.GetMailConfigAsync();
        if (!cfg.Ready) { log.LogWarning("Job alert skipped – email is not configured."); return 0; }
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var job = await db.Jobs.FindAsync(jobId);
        if (job is null || !job.IsOpen) return 0;
        var subs = await db.JobSubscribers.Where(s => s.Active).ToListAsync();
        var E = (Func<string, string>)WebUtility.HtmlEncode;
        var sent = 0;
        foreach (var batch in subs.Chunk(25))
        {
            var msgs = batch.Select(s =>
            {
                var unsub = $"{siteUrl}/api/jobs/unsubscribe?token={s.Token}";
                var url = $"{siteUrl}/careers#{job.Slug}";
                var body = $"<p>Hello{(s.Name.Length > 0 ? " " + E(s.Name) : "")},</p><p>A new position is open at NXT RADIUS:</p>" +
                           $"<h2 style=\"margin:6px 0 4px;font-size:19px\">{E(job.Title)}</h2><p style=\"color:#5b6785;margin:0 0 12px\">{E(string.Join(" · ", new[] { job.Department, job.Location, job.JobType, job.Experience }.Where(x => x.Length > 0)))}</p>" +
                           $"<p>{E(job.Summary)}</p><p><a href=\"{E(url)}\" style=\"background:#1f5eff;color:#fff;padding:11px 18px;border-radius:10px;text-decoration:none;font-weight:700\">View & apply</a></p>" +
                           $"<p style=\"font-size:12px;color:#8a94ad;margin-top:24px\">You receive this because you subscribed to job alerts. <a href=\"{E(unsub)}\">Unsubscribe</a></p>";
                var text = $"New job at NXT RADIUS: {job.Title}\n{job.Summary}\nApply: {url}\n\nUnsubscribe: {unsub}";
                return new OutgoingMail(s.Email, s.Name, $"New job opening: {job.Title} | NXT RADIUS", Shell("New job opening", body, siteUrl), text);
            }).ToList();
            try { var r = await mail.SendAsync(cfg.Smtp, msgs, CancellationToken.None); sent += r.Count(x => x); }
            catch (Exception ex) { log.LogWarning(ex, "Job alert batch failed"); }
        }
        job.AlertSentAt = DateTimeOffset.UtcNow; job.AlertCount += sent;
        await db.SaveChangesAsync();
        log.LogInformation("Job alert for {Title} sent to {Count} subscribers", job.Title, sent);
        return sent;
    }
}

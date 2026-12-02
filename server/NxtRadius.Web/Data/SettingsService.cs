using System.Net;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace NxtRadius.Web.Data;

/// <summary>Caches the site settings and renders them into the HTML head (CSS variables, fonts, layout attributes).</summary>
public sealed class SettingsService(IServiceScopeFactory scopes, DatabaseStatus dbStatus, ILogger<SettingsService> log)
{
    private SiteSettings? _cache;
    private readonly SemaphoreSlim _lock = new(1, 1);

    public async Task<SiteSettings> GetAsync(CancellationToken ct = default)
    {
        if (_cache is not null) return _cache;
        await _lock.WaitAsync(ct);
        try
        {
            if (_cache is not null) return _cache;
            if (!dbStatus.Available) return new SiteSettings();
            using var scope = scopes.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var row = await db.SiteSettings.AsNoTracking().FirstOrDefaultAsync(x => x.Id == 1, ct);
            _cache = row is null ? new SiteSettings() : (JsonSerializer.Deserialize<SiteSettings>(row.Data, SiteSettings.Json) ?? new()).Sanitized();
            return _cache;
        }
        catch (Exception ex)
        {
            log.LogWarning(ex, "Could not load site settings – using defaults");
            return new SiteSettings();
        }
        finally { _lock.Release(); }
    }

    public async Task<SiteSettings> SaveAsync(SiteSettings incoming, CancellationToken ct = default)
    {
        var clean = incoming.Sanitized();
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var row = await db.SiteSettings.FirstOrDefaultAsync(x => x.Id == 1, ct);
        if (row is null) { row = new SiteSettingsRow { Id = 1 }; db.SiteSettings.Add(row); }
        row.Data = JsonSerializer.Serialize(clean, SiteSettings.Json);
        row.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);
        _cache = clean;
        return clean;
    }

    /// <summary>Public part of the settings (everything here is safe to show to visitors).</summary>
    public static object Public(SiteSettings s) => new { s.Theme, s.Layout, s.Company, s.Announcement, s.Stats };

    private static string Mix(string hex, double whiteShare)
    {
        int c(int i) => Convert.ToInt32(hex.Substring(i, 2), 16);
        string m(int v) => ((int)Math.Round(v + (255 - v) * whiteShare)).ToString("x2");
        return "#" + m(c(1)) + m(c(3)) + m(c(5));
    }

    public static string CssVariables(SiteSettings s)
    {
        var t = s.Theme;
        return $":root{{--blue:{t.Primary};--blue-2:{Mix(t.Primary, .25)};--violet:{t.Secondary};--orange:{t.Accent};--navy:{t.Dark};--ink:{t.Dark};" +
               $"--bg:{t.Background};--soft:{t.SoftBackground};--soft-2:{Mix(t.Primary, .92)};--soft-line:{Mix(t.Primary, .82)};" +
               $"--grad:linear-gradient(120deg,{t.Primary} 0%,{t.Secondary} 100%);--radius:{t.Radius}px;" +
               $"--font-head:'{t.HeadingFont}',system-ui,sans-serif;--font-body:'{t.BodyFont}',system-ui,sans-serif}}";
    }

    public static string FontsHref(SiteSettings s)
    {
        var fams = new[] { s.Theme.HeadingFont, s.Theme.BodyFont }.Distinct()
            .Select(f => "family=" + f.Replace(' ', '+') + ":wght@400;500;600;700;800");
        return "https://fonts.googleapis.com/css2?" + string.Join("&", fams) + "&display=swap";
    }

    /// <summary>Injects settings into a prerendered HTML page.</summary>
    public static string Inject(string html, SiteSettings s)
    {
        var json = JsonSerializer.Serialize(Public(s), SiteSettings.Json).Replace("<", "\\u003c");
        var head = new StringBuilder()
            .Append($"<link rel=\"stylesheet\" href=\"{WebUtility.HtmlEncode(FontsHref(s))}\">")
            .Append($"<style id=\"site-theme\">{CssVariables(s)}</style>")
            .Append($"<script type=\"application/json\" id=\"site-config\">{json}</script>").ToString();
        var l = s.Layout;
        var attrs = $"<html lang=\"en\" data-container=\"{l.Container}\" data-header=\"{l.Header}\" data-hero=\"{l.Hero}\" data-footer=\"{l.Footer}\" " +
                    $"data-cards=\"{l.Cards}\" data-buttons=\"{l.Buttons}\" data-section-images=\"{(l.SectionImages ? "on" : "off")}\" data-animations=\"{(l.Animations ? "on" : "off")}\"";
        return html.Replace("<html lang=\"en\"", attrs).Replace("<!--site-config-->", head);
    }
}

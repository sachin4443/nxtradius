using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

namespace NxtRadius.Web.Data;

/// <summary>Everything the admin can change about the look of the website. Stored as JSON in site_settings.</summary>
public sealed partial class SiteSettings
{
    public ThemeSettings Theme { get; set; } = new();
    public LayoutSettings Layout { get; set; } = new();
    public CompanySettings Company { get; set; } = new();
    public AnnouncementSettings Announcement { get; set; } = new();
    /// <summary>Counters in the "NXT RADIUS in numbers" section (count up when visible).</summary>
    public List<StatItem> Stats { get; set; } = DefaultStats();

    public static List<StatItem> DefaultStats() =>
    [
        new() { Value = 9, Suffix = "", Label = "ready-to-deploy products", Icon = "Boxes" },
        new() { Value = 10, Suffix = "", Label = "development services", Icon = "Sparkles" },
        new() { Value = 8, Suffix = "", Label = "industries served", Icon = "Building2" },
        new() { Value = 2, Suffix = "", Label = "NAS vendors automated", Icon = "Router" },
    ];
    public static readonly string[] StatIcons = ["Boxes", "Sparkles", "Building2", "Router", "Users", "Award", "Rocket", "Server", "Wifi", "Smile", "Globe2", "ShieldCheck", "Clock", "Handshake"];

    public static readonly string[] Fonts = ["Sora", "Manrope", "Inter", "Poppins", "Plus Jakarta Sans", "Outfit", "DM Sans", "Montserrat", "Nunito Sans", "Lato", "Urbanist", "Lexend"];
    public static readonly string[] Presets = ["nxt-blue", "royal-purple", "ocean-teal", "sunset", "midnight", "emerald", "custom"];
    public static readonly string[] Containers = ["fluid", "wide", "boxed"];
    public static readonly string[] Headers = ["light", "glass", "dark"];
    public static readonly string[] Heroes = ["slider", "centered", "dark"];
    public static readonly string[] Footers = ["dark", "gradient", "light"];
    public static readonly string[] Cards = ["elevated", "bordered", "flat"];
    public static readonly string[] Buttons = ["rounded", "pill", "square"];

    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { DefaultIgnoreCondition = JsonIgnoreCondition.Never };

    [GeneratedRegex("^#[0-9a-fA-F]{6}$")] private static partial Regex HexRx();
    [GeneratedRegex(@"^(https://|mailto:|tel:)[^\s<>""']{1,300}$")] private static partial Regex UrlRx();
    [GeneratedRegex(@"^[\w.+-]+@[\w-]+(\.[\w-]+)+$")] private static partial Regex EmailRx();

    private static string Pick(string? v, string[] allowed, string fallback) => allowed.Contains(v ?? "") ? v! : fallback;
    private static string Hex(string? v, string fallback) => HexRx().IsMatch(v ?? "") ? v!.ToLowerInvariant() : fallback;
    private static string Text(string? v, int max)
    {
        var t = (v ?? "").Replace("\r", " ").Replace("\n", " ").Trim();
        return t.Length > max ? t[..max] : t;
    }
    private static string Url(string? v) => string.IsNullOrWhiteSpace(v) ? "" : UrlRx().IsMatch(v.Trim()) ? v.Trim() : "";

    /// <summary>Returns a copy with every value checked against whitelists / formats.</summary>
    public SiteSettings Sanitized()
    {
        var d = new SiteSettings();
        var t = Theme ?? new(); var l = Layout ?? new(); var c = Company ?? new(); var a = Announcement ?? new();
        return new SiteSettings
        {
            Theme = new ThemeSettings
            {
                Preset = Pick(t.Preset, Presets, d.Theme.Preset),
                Primary = Hex(t.Primary, d.Theme.Primary),
                Secondary = Hex(t.Secondary, d.Theme.Secondary),
                Accent = Hex(t.Accent, d.Theme.Accent),
                Dark = Hex(t.Dark, d.Theme.Dark),
                Background = Hex(t.Background, d.Theme.Background),
                SoftBackground = Hex(t.SoftBackground, d.Theme.SoftBackground),
                HeadingFont = Pick(t.HeadingFont, Fonts, d.Theme.HeadingFont),
                BodyFont = Pick(t.BodyFont, Fonts, d.Theme.BodyFont),
                Radius = Math.Clamp(t.Radius, 0, 28),
            },
            Layout = new LayoutSettings
            {
                Container = Pick(l.Container, Containers, d.Layout.Container),
                Header = Pick(l.Header, Headers, d.Layout.Header),
                Hero = Pick(l.Hero, Heroes, d.Layout.Hero),
                Footer = Pick(l.Footer, Footers, d.Layout.Footer),
                Cards = Pick(l.Cards, Cards, d.Layout.Cards),
                Buttons = Pick(l.Buttons, Buttons, d.Layout.Buttons),
                SectionImages = l.SectionImages,
                Animations = l.Animations,
            },
            Company = new CompanySettings
            {
                Name = Text(c.Name, 60) is { Length: > 0 } n ? n : d.Company.Name,
                Tagline = Text(c.Tagline, 120),
                PublicEmail = EmailRx().IsMatch(c.PublicEmail ?? "") ? c.PublicEmail!.Trim() : "",
                PublicPhone = Text(c.PublicPhone, 30),
                Address = Text(c.Address, 200),
                LinkedIn = Url(c.LinkedIn), Facebook = Url(c.Facebook), Instagram = Url(c.Instagram), YouTube = Url(c.YouTube), X = Url(c.X),
            },
            Stats = (Stats ?? DefaultStats()).Take(6).Select(x => new StatItem
            {
                Value = Math.Clamp(x.Value, 0, 10_000_000),
                Suffix = Text(x.Suffix, 4),
                Label = Text(x.Label, 40),
                Icon = Pick(x.Icon, StatIcons, "Sparkles"),
            }).Where(x => x.Label.Length > 0).ToList(),
            Announcement = new AnnouncementSettings { Enabled = a.Enabled, Text = Text(a.Text, 160), Link = a.Link is { } k && (k.StartsWith('/') && !k.StartsWith("//") || UrlRx().IsMatch(k)) ? k.Trim() : "" },
        };
    }
}

public sealed class ThemeSettings
{
    public string Preset { get; set; } = "nxt-blue";
    public string Primary { get; set; } = "#1f5eff";
    public string Secondary { get; set; } = "#6c4cf5";
    public string Accent { get; set; } = "#ff7a1a";
    public string Dark { get; set; } = "#0a1633";
    public string Background { get; set; } = "#ffffff";
    public string SoftBackground { get; set; } = "#f5f7fc";
    public string HeadingFont { get; set; } = "Sora";
    public string BodyFont { get; set; } = "Manrope";
    public int Radius { get; set; } = 18;
}

public sealed class LayoutSettings
{
    public string Container { get; set; } = "fluid";
    public string Header { get; set; } = "light";
    public string Hero { get; set; } = "slider";
    public string Footer { get; set; } = "dark";
    public string Cards { get; set; } = "elevated";
    public string Buttons { get; set; } = "rounded";
    public bool SectionImages { get; set; } = true;
    public bool Animations { get; set; } = true;
}

public sealed class CompanySettings
{
    public string Name { get; set; } = "NXT RADIUS";
    public string Tagline { get; set; } = "Network eXcellence & Technology";
    /// <summary>Optional public business email. Empty = no email shown on the website.</summary>
    public string PublicEmail { get; set; } = "";
    public string PublicPhone { get; set; } = "";
    public string Address { get; set; } = "";
    public string LinkedIn { get; set; } = "";
    public string Facebook { get; set; } = "";
    public string Instagram { get; set; } = "";
    public string YouTube { get; set; } = "";
    public string X { get; set; } = "";
}

public sealed class AnnouncementSettings
{
    public bool Enabled { get; set; }
    public string Text { get; set; } = "";
    public string Link { get; set; } = "";
}

public sealed class StatItem
{
    public int Value { get; set; }
    public string Suffix { get; set; } = "";
    public string Label { get; set; } = "";
    public string Icon { get; set; } = "Sparkles";
}

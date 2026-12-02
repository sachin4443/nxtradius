using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using NxtRadius.Web.Enquiries;

namespace NxtRadius.Web.Tests;

public sealed class FakeMailSender : IMailSender
{
    public List<OutgoingMail> Sent { get; } = [];
    public bool Fail { get; set; }
    public Task<bool[]> SendAsync(SmtpOptions smtp, IReadOnlyList<OutgoingMail> messages, CancellationToken ct)
    {
        if (Fail) throw new InvalidOperationException("SMTP down");
        Sent.AddRange(messages);
        return Task.FromResult(messages.Select(_ => true).ToArray());
    }
}

public sealed class Factory : WebApplicationFactory<Program>
{
    /// <summary>Local PostgreSQL used by the tests (override with NXT_TEST_PG). A unique database is created per factory and dropped afterwards.</summary>
    public static readonly string Pg = Environment.GetEnvironmentVariable("NXT_TEST_PG") ?? "Host=localhost;Port=5432;Username=postgres;Password=root@123";
    public string DbName { get; } = "nxt_test_" + Guid.NewGuid().ToString("N")[..12];
    public FakeMailSender Mail { get; } = new();
    public string WebRoot { get; } = Path.Combine(Path.GetTempPath(), "nxt-wwwroot-" + Guid.NewGuid().ToString("N"));
    public Dictionary<string, string?> Settings { get; } = new()
    {
        ["Smtp:Username"] = "sender@example.com",
        ["Smtp:Password"] = "test-app-password",
        ["Enquiry:Recipient"] = "owner@example.com",
        ["Enquiry:RateLimitPermits"] = "5",
        ["Admin:Username"] = "admin@example.com",
        ["Admin:Password"] = "Admin@test1",
    };

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        try
        {
            Npgsql.NpgsqlConnection.ClearAllPools();
            using var c = new Npgsql.NpgsqlConnection(Pg + ";Database=postgres");
            c.Open();
            using var cmd = new Npgsql.NpgsqlCommand($"DROP DATABASE IF EXISTS \"{DbName}\" WITH (FORCE)", c);
            cmd.ExecuteNonQuery();
        }
        catch { /* best effort */ }
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        Directory.CreateDirectory(Path.Combine(WebRoot, "products", "nxt-radius"));
        File.WriteAllText(Path.Combine(WebRoot, "index.html"), "<html>home</html>");
        File.WriteAllText(Path.Combine(WebRoot, "404.html"), "<html>not found page</html>");
        File.WriteAllText(Path.Combine(WebRoot, "products", "nxt-radius", "index.html"), "<!doctype html><html lang=\"en\"><head><!--site-config--></head><body>radius page</body></html>");
        builder.UseWebRoot(WebRoot);
        if (!Settings.ContainsKey("ConnectionStrings:Default")) Settings["ConnectionStrings:Default"] = $"{Pg};Database={DbName}";
        foreach (var kv in Settings) builder.UseSetting(kv.Key, kv.Value);
        builder.ConfigureServices(s => { s.RemoveAll<IMailSender>(); s.AddSingleton<IMailSender>(Mail); });
    }
}

public class EnquiryApiTests
{
    private static object Valid(string? website = null, long elapsed = 8000, string name = "Rahul Verma", string type = "Request a Demo") => new
    {
        name, company = "Demo Broadband", email = "rahul@example.com", mobile = "+91 98100 00000",
        product = "nxt-radius", productName = "NXT Radius", enquiryType = type,
        message = "We have 2,000 PPPoE users on MikroTik and want a demo.", website = website ?? "", elapsedMs = elapsed, page = "/products/nxt-radius",
    };

    [Fact]
    public async Task Valid_enquiry_is_mailed_to_owner_and_acknowledged()
    {
        using var f = new Factory();
        var res = await f.CreateClient().PostAsJsonAsync("/api/enquiry", Valid());
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.Equal(2, f.Mail.Sent.Count);
        var owner = f.Mail.Sent[0];
        Assert.Equal("owner@example.com", owner.ToAddress);
        Assert.Equal("[Request a Demo] NXT Radius – Rahul Verma (Demo Broadband)", owner.Subject);
        Assert.Equal("rahul@example.com", owner.ReplyToAddress);
        Assert.Contains("2,000 PPPoE users", owner.Html);
        var ack = f.Mail.Sent[1];
        Assert.Equal("rahul@example.com", ack.ToAddress);
        Assert.Contains("NXT Radius", ack.Subject);
    }

    [Theory]
    [InlineData("Request a Demo")] [InlineData("Pricing Enquiry")] [InlineData("Purchase Enquiry")]
    [InlineData("Customization")] [InlineData("Technical Support")] [InlineData("General Enquiry")]
    public async Task Every_enquiry_type_is_accepted(string type)
    {
        using var f = new Factory();
        var res = await f.CreateClient().PostAsJsonAsync("/api/enquiry", Valid(type: type));
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        Assert.StartsWith($"[{type}]", f.Mail.Sent[0].Subject);
    }

    [Fact]
    public async Task Invalid_input_returns_field_errors_and_sends_nothing()
    {
        using var f = new Factory();
        var res = await f.CreateClient().PostAsJsonAsync("/api/enquiry", new { name = "R", email = "nope", mobile = "12", product = "x y", enquiryType = "Hack", message = "short", elapsedMs = 9000 });
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        foreach (var k in new[] { "name", "email", "mobile", "product", "enquiryType", "message" }) Assert.Contains($"\"{k}\"", body);
        Assert.Empty(f.Mail.Sent);
    }

    [Fact]
    public async Task Honeypot_and_too_fast_submissions_are_silently_dropped()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync("/api/enquiry", Valid(website: "http://spam"))).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync("/api/enquiry", Valid(elapsed: 500))).StatusCode);
        Assert.Empty(f.Mail.Sent);
    }

    [Fact]
    public async Task Html_and_header_injection_are_neutralised()
    {
        using var f = new Factory();
        var res = await f.CreateClient().PostAsJsonAsync("/api/enquiry", Valid(name: "Eve\r\nBcc: x@evil.com <b>"));
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var owner = f.Mail.Sent[0];
        Assert.DoesNotContain("\n", owner.Subject);
        Assert.DoesNotContain("\r", owner.Subject);
        Assert.Contains("&lt;b&gt;", owner.Html);
        Assert.DoesNotContain("x@evil.com <b>", owner.Html);
    }

    [Fact]
    public async Task Rate_limit_blocks_after_five_enquiries()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        for (var i = 0; i < 5; i++) Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync("/api/enquiry", Valid())).StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, (await c.PostAsJsonAsync("/api/enquiry", Valid())).StatusCode);
    }

    [Fact]
    public async Task Smtp_failure_keeps_the_enquiry_in_the_database()
    {
        using var f = new Factory();
        f.Mail.Fail = true;
        var c = f.CreateClient();
        Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync("/api/enquiry", Valid(name: "Smtp Down"))).StatusCode);
        await AdminTests.Login(c);
        var body = await c.GetStringAsync("/api/admin/enquiries?q=smtp");
        Assert.Contains("Smtp Down", body);
        Assert.Contains("\"emailSent\":false", body);
    }

    [Fact]
    public async Task Smtp_failure_without_database_returns_502()
    {
        using var f = new Factory();
        f.Mail.Fail = true;
        f.Settings["ConnectionStrings:Default"] = "Host=127.0.0.1;Port=1;Database=x;Username=x;Password=x;Timeout=1";
        Assert.Equal(HttpStatusCode.BadGateway, (await f.CreateClient().PostAsJsonAsync("/api/enquiry", Valid())).StatusCode);
    }

    [Fact]
    public async Task Without_smtp_the_enquiry_is_still_stored()
    {
        using var f = new Factory();
        f.Settings["Smtp:Password"] = "";
        var c = f.CreateClient();
        Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync("/api/enquiry", Valid(name: "Stored Only"))).StatusCode);
        Assert.Empty(f.Mail.Sent);
        await AdminTests.Login(c);
        Assert.Contains("Stored Only", await c.GetStringAsync("/api/admin/enquiries?q=stored"));
    }

    [Fact]
    public async Task Without_database_and_smtp_returns_503()
    {
        using var f = new Factory();
        f.Settings["Smtp:Password"] = "";
        f.Settings["ConnectionStrings:Default"] = "Host=127.0.0.1;Port=1;Database=x;Username=x;Password=x;Timeout=1";
        var res = await f.CreateClient().PostAsJsonAsync("/api/enquiry", Valid());
        Assert.Equal(HttpStatusCode.ServiceUnavailable, res.StatusCode);
    }

    [Fact]
    public async Task Health_never_reveals_secrets()
    {
        using var f = new Factory();
        var body = await f.CreateClient().GetStringAsync("/api/health");
        Assert.Contains("\"smtpConfigured\":true", body);
        Assert.DoesNotContain("test-app-password", body);
    }

    [Fact]
    public async Task Static_site_serves_prerendered_pages_and_404()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        Assert.Contains("radius page", await c.GetStringAsync("/products/nxt-radius"));
        Assert.Contains("radius page", await c.GetStringAsync("/products/nxt-radius/"));
        Assert.Contains("home", await c.GetStringAsync("/"));
        var missing = await c.GetAsync("/no-such-page");
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
        Assert.Contains("not found page", await missing.Content.ReadAsStringAsync());
        var traversal = await c.GetAsync("/..%2f..%2fetc/passwd");
        Assert.Equal(HttpStatusCode.NotFound, traversal.StatusCode);
        Assert.True(missing.Headers.Contains("Content-Security-Policy"));
    }
}

public class AdminTests
{
    public static async Task Login(HttpClient c, string user = "admin@example.com", string pass = "Admin@test1")
    {
        var r = await c.PostAsJsonAsync("/api/admin/login", new { username = user, password = pass });
        r.EnsureSuccessStatusCode();
    }

    [Fact]
    public async Task Database_is_created_and_admin_is_seeded()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        Assert.Contains("\"database\":true", await c.GetStringAsync("/api/health"));
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.GetAsync("/api/admin/stats")).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await c.PostAsJsonAsync("/api/admin/login", new { username = "admin@example.com", password = "wrong" })).StatusCode);
        await Login(c);
        Assert.Contains("admin@example.com", await c.GetStringAsync("/api/admin/me"));
    }

    [Fact]
    public async Task Enquiries_are_listed_updated_exported_and_deleted()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        await c.PostAsJsonAsync("/api/enquiry", new { name = "List Me", company = "Co", email = "l@example.com", mobile = "9810012345", product = "nxt-hr", productName = "NXT HR", enquiryType = "General Enquiry", message = "=cmd please call me back", website = "", elapsedMs = 6000, page = "/" });
        await Login(c);
        var list = await c.GetFromJsonAsync<System.Text.Json.JsonElement>("/api/admin/enquiries");
        var item = list.GetProperty("items")[0];
        var id = item.GetProperty("id").GetInt64();
        Assert.True(item.GetProperty("emailSent").GetBoolean());
        var patch = await c.PatchAsJsonAsync($"/api/admin/enquiries/{id}", new { status = "Contacted", adminNote = "Called" });
        Assert.Contains("Contacted", await patch.Content.ReadAsStringAsync());
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PatchAsJsonAsync($"/api/admin/enquiries/{id}", new { status = "Hacked" })).StatusCode);
        var csv = await c.GetStringAsync("/api/admin/enquiries/export.csv");
        Assert.Contains("\"'=cmd please call me back\"", csv); // formula injection neutralised
        Assert.Contains("1", await c.GetStringAsync("/api/admin/stats"));
        Assert.Equal(HttpStatusCode.NoContent, (await c.DeleteAsync($"/api/admin/enquiries/{id}")).StatusCode);
    }

    [Fact]
    public async Task Settings_are_sanitised_and_injected_into_pages()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        await Login(c);
        var res = await c.PutAsJsonAsync("/api/admin/settings", new
        {
            theme = new { preset = "custom", primary = "#123456", secondary = "red;}</style><script>", accent = "#ff7a1a", dark = "#0a1633", background = "#ffffff", softBackground = "#f5f7fc", headingFont = "Comic Sans", bodyFont = "Inter", radius = 99 },
            layout = new { container = "boxed", header = "dark", hero = "centered", footer = "light", cards = "flat", buttons = "pill", sectionImages = false, animations = true },
            company = new { name = "NXT RADIUS", tagline = "t", publicEmail = "bad email", publicPhone = "+91 1", address = "", linkedIn = "javascript:alert(1)", facebook = "https://facebook.com/nxt", instagram = "", youTube = "", x = "" },
            announcement = new { enabled = true, text = "Hello", link = "//evil.com" },
        });
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("\"primary\":\"#123456\"", body);
        Assert.Contains("\"secondary\":\"#6c4cf5\"", body);   // invalid colour -> default
        Assert.Contains("\"headingFont\":\"Sora\"", body);    // unknown font -> default
        Assert.Contains("\"radius\":28", body);
        Assert.Contains("\"linkedIn\":\"\"", body);
        Assert.Contains("\"publicEmail\":\"\"", body);
        Assert.Contains("\"link\":\"\"", body);
        var html = await c.GetStringAsync("/products/nxt-radius");
        Assert.Contains("data-container=\"boxed\"", html);
        Assert.Contains("data-hero=\"centered\"", html);
        Assert.Contains("--blue:#123456", html);
        Assert.DoesNotContain("<script>", html.Replace("<script type=\"application/json\" id=\"site-config\">", ""));
        Assert.Contains("\"publicPhone\":\"+91 1\"", await c.GetStringAsync("/api/site-settings"));
    }

    [Fact]
    public async Task Password_can_be_changed()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        await Login(c);
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync("/api/admin/password", new { current = "wrong", next = "NewPass123" })).StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync("/api/admin/password", new { current = "Admin@test1", next = "short" })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync("/api/admin/password", new { current = "Admin@test1", next = "NewPass123" })).StatusCode);
        await c.PostAsync("/api/admin/logout", null);
        await Login(c, pass: "NewPass123");
    }
}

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
    public Task<bool[]> SendAsync(IReadOnlyList<OutgoingMail> messages, CancellationToken ct)
    {
        if (Fail) throw new InvalidOperationException("SMTP down");
        Sent.AddRange(messages);
        return Task.FromResult(messages.Select(_ => true).ToArray());
    }
}

public sealed class Factory : WebApplicationFactory<Program>
{
    public FakeMailSender Mail { get; } = new();
    public string WebRoot { get; } = Path.Combine(Path.GetTempPath(), "nxt-wwwroot-" + Guid.NewGuid().ToString("N"));
    public Dictionary<string, string?> Settings { get; } = new()
    {
        ["Smtp:Username"] = "sender@example.com",
        ["Smtp:Password"] = "test-app-password",
        ["Enquiry:Recipient"] = "owner@example.com",
        ["Enquiry:RateLimitPermits"] = "5",
    };

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        Directory.CreateDirectory(Path.Combine(WebRoot, "products", "nxt-radius"));
        File.WriteAllText(Path.Combine(WebRoot, "index.html"), "<html>home</html>");
        File.WriteAllText(Path.Combine(WebRoot, "404.html"), "<html>not found page</html>");
        File.WriteAllText(Path.Combine(WebRoot, "products", "nxt-radius", "index.html"), "<html>radius page</html>");
        builder.UseWebRoot(WebRoot);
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
    public async Task Smtp_failure_returns_502()
    {
        using var f = new Factory();
        f.Mail.Fail = true;
        var res = await f.CreateClient().PostAsJsonAsync("/api/enquiry", Valid());
        Assert.Equal(HttpStatusCode.BadGateway, res.StatusCode);
    }

    [Fact]
    public async Task Missing_smtp_password_returns_503()
    {
        using var f = new Factory();
        f.Settings["Smtp:Password"] = "";
        var res = await f.CreateClient().PostAsJsonAsync("/api/enquiry", Valid());
        Assert.Equal(HttpStatusCode.ServiceUnavailable, res.StatusCode);
        Assert.Empty(f.Mail.Sent);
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

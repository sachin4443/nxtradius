using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

namespace NxtRadius.Web.Tests;

public class FeatureTests
{
    private static Factory WithKnowledge()
    {
        var f = new Factory();
        Directory.CreateDirectory(f.WebRoot);
        File.WriteAllText(Path.Combine(f.WebRoot, "chat-knowledge.json"), """
        {"products":[{"slug":"nxt-radius","name":"NXT Radius – ISP Billing & RADIUS","shortName":"NXT Radius","tagline":"Run your broadband business","summary":"RADIUS billing","highlights":["Built-in RADIUS"],
          "faqs":[{"q":"Which routers are supported?","a":"MikroTik and Cisco."}]}],"services":[],"solutions":[]}
        """);
        return f;
    }

    [Fact]
    public async Task Chatbot_greets_answers_and_saves_leads()
    {
        using var f = WithKnowledge();
        var c = f.CreateClient();
        var r1 = await (await c.PostAsJsonAsync("/api/chat", new { messages = new[] { new { role = "user", text = "hello" } } })).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Contains("Namaste", r1.GetProperty("reply").GetString());
        var r2 = await (await c.PostAsJsonAsync("/api/chat", new { messages = new[] { new { role = "user", text = "hello" }, new { role = "assistant", text = "Namaste" }, new { role = "user", text = "which routers are supported for pppoe radius?" } } })).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Contains("MikroTik and Cisco", r2.GetProperty("reply").GetString());
        Assert.Equal("nxt-radius", r2.GetProperty("interest").GetString());
        var r3 = await (await c.PostAsJsonAsync("/api/chat", new { messages = new[] { new { role = "user", text = "radius price kitna hai?" } } })).Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(r3.GetProperty("askLead").GetBoolean());

        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync("/api/chat/lead", new { name = "A", mobile = "12" })).StatusCode);
        var lead = await c.PostAsJsonAsync("/api/chat/lead", new { name = "Chat Visitor", mobile = "+91 98100 11111", email = "", interest = "nxt-radius", transcript = new[] { new { role = "user", text = "radius price?" } } });
        Assert.Equal(HttpStatusCode.OK, lead.StatusCode);
        Assert.Contains(f.Mail.Sent, m => m.Subject.Contains("[Chatbot Lead]"));
        await AdminTests.Login(c);
        Assert.Contains("Chat Visitor", await c.GetStringAsync("/api/admin/enquiries?type=Chatbot%20Lead"));
    }

    [Fact]
    public async Task Jobs_subscribers_get_alerts_and_applications_are_stored()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsJsonAsync("/api/jobs/subscribe", new { email = "bad", elapsedMs = 5000 })).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync("/api/jobs/subscribe", new { email = "seeker@example.com", name = "Seeker", elapsedMs = 5000 })).StatusCode);
        await AdminTests.Login(c);
        var created = await (await c.PostAsJsonAsync("/api/admin/jobs", new { title = "Senior .NET Developer", department = "Engineering", location = "Delhi", jobType = "Full-time", experience = "3+ years", summary = "Build RADIUS software", description = "C#, PostgreSQL", skills = "C#, React", isOpen = true, notifySubscribers = true })).Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(created.GetProperty("alertQueued").GetBoolean());
        for (var i = 0; i < 50 && !f.Mail.Sent.Any(m => m.Subject.StartsWith("New job opening")); i++) await Task.Delay(100);
        Assert.Contains(f.Mail.Sent, m => m.ToAddress == "seeker@example.com" && m.Subject.Contains("Senior .NET Developer"));
        var jobs = await c.GetFromJsonAsync<JsonElement>("/api/jobs");
        var jobId = jobs[0].GetProperty("id").GetInt32();

        using var form = new MultipartFormDataContent
        {
            { new StringContent("Candidate One"), "name" }, { new StringContent("cand@example.com"), "email" }, { new StringContent("9810022222"), "mobile" },
            { new StringContent(jobId.ToString()), "jobId" }, { new StringContent("6000"), "elapsedMs" },
        };
        var pdf = new ByteArrayContent("%PDF-1.4 test"u8.ToArray()); pdf.Headers.ContentType = new MediaTypeHeaderValue("application/pdf");
        form.Add(pdf, "resume", "cv.pdf");
        Assert.Equal(HttpStatusCode.OK, (await c.PostAsync("/api/jobs/apply", form)).StatusCode);

        using var bad = new MultipartFormDataContent { { new StringContent("X Y"), "name" }, { new StringContent("x@example.com"), "email" }, { new StringContent("9810022222"), "mobile" }, { new StringContent("6000"), "elapsedMs" } };
        bad.Add(new ByteArrayContent("MZ fake exe"u8.ToArray()), "resume", "cv.pdf");
        Assert.Equal(HttpStatusCode.BadRequest, (await c.PostAsync("/api/jobs/apply", bad)).StatusCode);

        var apps = await c.GetFromJsonAsync<JsonElement>("/api/admin/applications");
        var appId = apps[0].GetProperty("id").GetInt32();
        var resume = await c.GetAsync($"/api/admin/applications/{appId}/resume");
        Assert.Equal("application/pdf", resume.Content.Headers.ContentType?.MediaType);
    }

    [Fact]
    public async Task Admin_email_settings_are_used_and_password_never_returned()
    {
        using var f = new Factory();
        f.Settings["Smtp:Password"] = "";
        var c = f.CreateClient();
        await AdminTests.Login(c);
        var save = await c.PutAsJsonAsync("/api/admin/integrations", new { smtpHost = "smtp.gmail.com", smtpPort = 587, smtpUseStartTls = true, smtpUsername = "owner@example.com", smtpPassword = "abcd efgh ijkl mnop", smtpFromAddress = "", smtpFromName = "Site", enquiryRecipient = "sales@example.com", sendAcknowledgement = false, chatbotEnabled = true, aiEnabled = false, aiApiKey = "", aiModel = "claude-opus-5-5" });
        Assert.Equal(HttpStatusCode.OK, save.StatusCode);
        var body = await c.GetStringAsync("/api/admin/integrations");
        Assert.DoesNotContain("abcd", body);
        Assert.Contains("\"smtpPasswordSet\":true", body);
        Assert.Equal(HttpStatusCode.OK, (await c.PostAsJsonAsync("/api/admin/integrations/test-email", new { to = "" })).StatusCode);
        Assert.Contains(f.Mail.Sent, m => m.ToAddress == "sales@example.com" && m.Subject.Contains("test email"));
        await c.PostAsJsonAsync("/api/enquiry", new { name = "Via Admin Smtp", company = "", email = "v@example.com", mobile = "9810012345", product = "nxt-hr", productName = "NXT HR", enquiryType = "Franchise / Partnership", message = "We want to become a franchise partner", website = "", elapsedMs = 6000, page = "/partners" });
        Assert.Contains(f.Mail.Sent, m => m.ToAddress == "sales@example.com" && m.Subject.StartsWith("[Franchise / Partnership]"));
    }

    [Fact]
    public async Task Page_views_are_tracked_without_bots_and_admin()
    {
        using var f = new Factory();
        var c = f.CreateClient();
        c.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0) Chrome/130.0");
        await c.PostAsJsonAsync("/api/track", new { path = "/products/nxt-radius", referrer = "https://www.google.com/" });
        await c.PostAsJsonAsync("/api/track", new { path = "/admin/enquiries", referrer = "" });
        var bot = f.CreateClient(); bot.DefaultRequestHeaders.UserAgent.ParseAdd("Googlebot/2.1");
        await bot.PostAsJsonAsync("/api/track", new { path = "/", referrer = "" });
        await AdminTests.Login(c);
        var a = await c.GetFromJsonAsync<JsonElement>("/api/admin/analytics?days=7");
        Assert.Equal(1, a.GetProperty("total").GetProperty("views").GetInt32());
        Assert.Equal("www.google.com", a.GetProperty("referrers")[0].GetProperty("name").GetString());
        Assert.Equal("/products/nxt-radius", a.GetProperty("topPages")[0].GetProperty("name").GetString());
    }
}

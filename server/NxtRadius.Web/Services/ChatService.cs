using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Anthropic;
using Anthropic.Models.Beta.Messages;

namespace NxtRadius.Web.Services;

public sealed record ChatTurn(string Role, string Text);
public sealed record ChatLink(string Label, string Url);
public sealed record ChatReply(string Reply, List<ChatLink> Links, List<string> Suggestions, bool AskLead, string? Interest, bool Ai);

/// <summary>
/// Website assistant. Always works without any paid service (keyword matching over the product knowledge that the
/// frontend build writes to wwwroot/chat-knowledge.json). When an Anthropic API key is saved in the admin panel,
/// replies are written by Claude, grounded in the same knowledge.
/// </summary>
public sealed partial class ChatService(IWebHostEnvironment env, IntegrationService integrations, ILogger<ChatService> log)
{
    private JsonDocument? _kb;
    private string _kbText = "";

    private JsonDocument Kb()
    {
        if (_kb is not null) return _kb;
        var file = Path.Combine(env.WebRootPath ?? "", "chat-knowledge.json");
        _kb = File.Exists(file) ? JsonDocument.Parse(File.ReadAllText(file)) : JsonDocument.Parse("{\"products\":[],\"services\":[],\"solutions\":[]}");
        _kbText = File.Exists(file) ? File.ReadAllText(file) : "{}";
        return _kb;
    }

    [GeneratedRegex(@"[^a-z0-9ऀ-ॿ ]+")] private static partial Regex NonWord();
    private static string Norm(string s) => NonWord().Replace(s.ToLowerInvariant(), " ");
    private static bool Has(string text, params string[] words) => words.Any(w => Regex.IsMatch(text, $@"(^|\s){Regex.Escape(w)}(\s|$)"));

    // product keywords (English + common Hindi/Hinglish words)
    private static readonly Dictionary<string, string[]> Synonyms = new()
    {
        ["nxt-radius"] = ["radius", "pppoe", "isp", "broadband", "mikrotik", "cisco", "nas", "billing", "subscriber", "subscribers", "internet", "lco", "fiber", "fibre", "coa", "syslog", "bandwidth"],
        ["nxt-hotspot"] = ["hotspot", "wifi", "wi", "captive", "voucher", "vouchers", "hotel", "guest", "otp", "campus", "hostel"],
        ["nxt-isp-crm"] = ["crm", "leased", "ill", "feasibility", "lead", "leads", "telecalling", "opportunity", "sales"],
        ["nxt-payroll"] = ["payroll", "salary", "pf", "esic", "esi", "payslip", "payslips", "tds", "attendance", "leave", "tankhwah"],
        ["nxt-hr"] = ["hr", "hrms", "employee", "employees", "staff", "department", "designation"],
        ["nxt-inventory"] = ["inventory", "stock", "warehouse", "tally", "pos", "purchase", "grn", "barcode", "erp", "godown", "batch", "expiry", "asset"],
        ["nxt-tasks"] = ["task", "tasks", "todo", "project", "deadline", "team", "work"],
        ["nxt-commerce"] = ["ecommerce", "commerce", "marketplace", "shop", "store", "vendor", "vendors", "online", "cart", "events", "tickets"],
        ["nxt-lifevault"] = ["personal", "udhar", "expense", "expenses", "budget", "password", "vault", "diary", "reminder", "documents"],
    };

    public ChatReply Answer(IReadOnlyList<ChatTurn> history)
    {
        var kb = Kb().RootElement;
        var last = history.LastOrDefault(t => t.Role == "user")?.Text ?? "";
        var q = " " + Norm(last) + " ";
        var products = kb.GetProperty("products").EnumerateArray().ToList();
        var links = new List<ChatLink>();
        var sugg = new List<string>();

        // product scoring
        string? best = null; var bestScore = 0;
        foreach (var p in products)
        {
            var slug = p.GetProperty("slug").GetString()!;
            var score = Synonyms.TryGetValue(slug, out var syn) ? syn.Count(w => Has(q, w)) * 3 : 0;
            var name = Norm(p.GetProperty("shortName").GetString()!);
            if (q.Contains(" " + name + " ")) score += 6;
            if (score > bestScore) { bestScore = score; best = slug; }
        }
        var directMatch = best is not null;

        bool greet = Has(q, "hi", "hii", "hello", "hey", "namaste", "namaskar", "hlo", "helo", "good", "नमस्ते");
        bool price = Has(q, "price", "pricing", "cost", "rate", "rates", "charges", "charge", "kitna", "kitne", "fees", "quote", "quotation", "budget", "paisa");
        bool demo = Has(q, "demo", "trial", "dikhao", "show", "test", "presentation");
        bool contact = Has(q, "contact", "call", "number", "phone", "mobile", "email", "mail", "whatsapp", "baat", "talk");
        bool careers = Has(q, "job", "jobs", "career", "careers", "vacancy", "vacancies", "hiring", "naukri", "internship", "resume");
        bool partner = Has(q, "franchise", "partner", "partnership", "reseller", "distributor", "dealer", "jodna", "join", "business", "associate");
        bool custom = Has(q, "custom", "develop", "development", "website", "app", "application", "software", "banwana", "banana", "erp", "automation", "mobile");
        bool thanks = Has(q, "thanks", "thank", "dhanyavad", "shukriya", "ok", "okay");
        bool about = Has(q, "who", "about", "company", "kaun");
        bool b2c = Has(q, "b2c", "b2b");

        // a product named in THIS message wins; otherwise strong intents win; otherwise continue with the product from earlier turns
        if (!directMatch && !careers && !partner && !custom && !about && !greet)
            foreach (var t in history.Reverse().Skip(1).Where(t => t.Role == "user"))
            {
                foreach (var (slug, syn) in Synonyms)
                    if (syn.Any(w => Has(" " + Norm(t.Text) + " ", w))) { best = slug; break; }
                if (best is not null) break;
            }
        var product = best is null || (!directMatch && (careers || partner)) ? (JsonElement?)null : products.First(p => p.GetProperty("slug").GetString() == best);
        if (directMatch && (careers || partner) && bestScore < 6) product = null;

        var sb = new StringBuilder();
        var askLead = price || demo || contact;

        if (product is { } pr)
        {
            var slug = pr.GetProperty("slug").GetString()!;
            var faq = BestFaq(pr, q);
            sb.Append($"**{pr.GetProperty("name").GetString()}** – {pr.GetProperty("tagline").GetString()}\n\n");
            if (faq is not null) sb.Append(faq).Append("\n\n");
            else
            {
                sb.Append(pr.GetProperty("summary").GetString()).Append("\n\n");
                foreach (var h in pr.GetProperty("highlights").EnumerateArray().Take(4)) sb.Append("• ").Append(h.GetString()).Append('\n');
            }
            if (price) sb.Append("\nPricing depends on the number of users/subscribers, modules and hosting. Share your name and mobile and our team will send you a quote.");
            links.Add(new("View " + pr.GetProperty("shortName").GetString(), "/products/" + slug));
            links.Add(new("Watch demo", "/products/" + slug + "#demo"));
            sugg.AddRange(["What does it cost?", "Book a live demo", "Can it be customised?"]);
            askLead = askLead || bestScore >= 3 && history.Count(t => t.Role == "user") >= 2;
            return new ChatReply(sb.ToString().Trim(), links, sugg, askLead, slug, false);
        }
        if (careers)
            return new ChatReply("We post open positions on our Careers page. You can also subscribe with your email – you will get a mail automatically as soon as a new job is published.", [new("Open Careers", "/careers")], ["What products do you have?"], false, "careers", false);
        if (partner)
            return new ChatReply("We welcome franchise, reseller (LCO) and referral partners for NXT Radius, NXT Hotspot and our other products. Fill the partner form and our partnership team will contact you.", [new("Become a partner", "/partners")], ["Which products can I sell?", "What is NXT Radius?"], true, "franchise-partnership", false);
        if (custom)
            return new ChatReply("Yes – besides ready products we build custom software, ERP systems, websites, mobile apps and business automation. Tell us your requirement and we will suggest the best approach, timeline and budget.", [new("Our services", "/services"), new("Discuss your project", "/contact?product=custom-software&type=Customization")], ["Do you build ERP?", "What products do you have?"], true, "custom-software", false);
        if (price || demo || contact)
            return new ChatReply("Happy to help! Share your name and mobile number and our team will contact you with a live demo and pricing. Which product are you interested in?", [new("All products", "/products")], ["NXT Radius (ISP billing)", "NXT Hotspot (WiFi)", "Payroll & HR", "Inventory ERP"], true, null, false);
        if (about || b2c)
            return new ChatReply("NXT RADIUS (Network eXcellence & Technology) builds ready-to-deploy business software – B2B products for ISPs, HR, payroll, inventory, CRM and e-commerce, and B2C apps like NXT LifeVault – plus custom software and ERP development.", [new("About us", "/about"), new("All products", "/products")], ["Show me ISP software", "Do you build custom software?"], false, null, false);
        if (thanks)
            return new ChatReply("You're welcome! 🙏 Anything else I can help you with?", [], ["Book a demo", "Talk to sales"], false, null, false);
        if (greet || history.Count(t => t.Role == "user") <= 1)
            return new ChatReply("Namaste! 🙏 I'm the NXT assistant. I can tell you about our ISP billing & RADIUS software, WiFi hotspot, payroll, HR, inventory ERP, tasks, e-commerce and custom development. What are you looking for?", [], ["ISP / RADIUS software", "WiFi hotspot", "Payroll & HR", "Custom software / ERP"], false, null, false);

        // fall back: best FAQ across all products
        foreach (var p in products)
            if (BestFaq(p, q) is { } a)
                return new ChatReply(a, [new("View " + p.GetProperty("shortName").GetString(), "/products/" + p.GetProperty("slug").GetString())], ["Book a demo"], false, p.GetProperty("slug").GetString(), false);
        return new ChatReply("I may not have understood that fully. Could you tell me which kind of software you need – ISP/RADIUS, WiFi hotspot, payroll/HR, inventory/ERP, tasks, e-commerce or something custom? Or share your name and mobile and our team will call you.", [new("All products", "/products"), new("Contact us", "/contact")], ["ISP / RADIUS software", "Custom software / ERP"], true, null, false);
    }

    private static string? BestFaq(JsonElement product, string q)
    {
        static string Stem(string w) => w.Length > 5 && w.EndsWith("ed") ? w[..^2] : w.Length > 4 && w.EndsWith('s') ? w[..^1] : w;
        var words = q.Split(' ', StringSplitOptions.RemoveEmptyEntries).Where(w => w.Length > 3 && !Stop.Contains(w)).Select(Stem).ToHashSet();
        if (words.Count == 0) return null;
        string? best = null; var bestScore = 0;
        foreach (var f in product.GetProperty("faqs").EnumerateArray())
        {
            var fq = Norm(f.GetProperty("q").GetString()!).Split(' ', StringSplitOptions.RemoveEmptyEntries).Where(w => w.Length > 3 && !Stop.Contains(w)).Select(Stem);
            var score = fq.Distinct().Count(words.Contains);
            if (score > bestScore) { bestScore = score; best = f.GetProperty("a").GetString(); }
        }
        return best;
    }

    private static readonly HashSet<string> Stop = ["with", "this", "that", "your", "have", "does", "what", "which", "will", "from", "they", "there", "about", "into", "kya", "hai", "chahiye", "mein", "kaise", "software", "need", "want", "please", "tell"];

    private const string Rules = """
        You are "NXT Assistant", the friendly website assistant of NXT RADIUS (Network eXcellence & Technology), an Indian software company.
        - Greet with "Namaste 🙏" in the first reply only. Reply in the user's language (English, Hindi or Hinglish), short and clear (max ~120 words), using simple bullet points when listing.
        - Answer ONLY from the company knowledge below (products, features, services, solutions, careers, partner programme). Never invent prices, client names, numbers or features that are not in the knowledge.
        - Pricing depends on users/subscribers, modules and hosting: for prices, demos or calls, ask the visitor to share their name and mobile number in the chat so the team can contact them.
        - For jobs point to /careers (email job alerts available); for franchise/reseller/partner enquiries point to /partners; for custom software, ERP, websites and apps point to /services.
        - Mention the relevant page path (e.g. /products/nxt-radius) when useful. Politely decline unrelated topics and bring the conversation back to how NXT software can help.
        Company knowledge (JSON):
        """;

    /// <summary>Claude-written reply grounded in the knowledge; null when AI is off or the call fails.</summary>
    public async Task<string?> AiAnswerAsync(IReadOnlyList<ChatTurn> history, CancellationToken ct)
    {
        var cfg = await integrations.GetAiConfigAsync(ct);
        if (!cfg.AiEnabled || string.IsNullOrWhiteSpace(cfg.ApiKey)) return null;
        Kb();
        try
        {
            var client = new AnthropicClient { ApiKey = cfg.ApiKey };
            var turns = history.TakeLast(12).SkipWhile(t => t.Role != "user").ToList();
            if (turns.Count == 0) return null;
            var msgs = new List<BetaMessageParam>();
            foreach (var t in turns)
                msgs.Add(t.Role == "assistant" ? new BetaAssistantMessageParam { Content = t.Text } : new BetaUserMessageParam { Content = t.Text });
            var useFallback = cfg.Model is "claude-opus-5-5" or "claude-sonnet-5-5";
            var p = new MessageCreateParams
            {
                Model = cfg.Model,
                MaxTokens = 1024,
                System = new List<BetaTextBlockParam> { new() { Text = Rules + "\n" + _kbText, CacheControl = new BetaCacheControlEphemeral() } },
                OutputConfig = new BetaOutputConfig { Effort = Effort.Low },
                Messages = msgs,
            };
            if (useFallback) p = p with { Betas = ["server-side-fallback-2026-07-01"], Fallbacks = new Default() };
            var res = await client.Beta.Messages.Create(p, ct);
            if (res.StopReason == "refusal") return null;
            var text = string.Join("\n", res.Content.Select(b => b.Value).OfType<BetaTextBlock>().Select(b => b.Text)).Trim();
            return text.Length > 0 ? text : null;
        }
        catch (Exception ex)
        {
            log.LogWarning(ex, "AI chat reply failed – falling back to built-in answers");
            return null;
        }
    }
}

# NXT RADIUS – Company & Product Website

Website for **NXT RADIUS (Network eXcellence & Technology)** at https://nxtradius.com.
It presents nine ready products with their own landing pages, real screenshots, demo videos, industry solutions and enquiry forms. Every enquiry is emailed to **ssharma7650@gmail.com** through Gmail SMTP. There is no database.

| Part | Technology | Folder |
|---|---|---|
| Website | React 19 + Vite + TypeScript + Bootstrap 5 + React Router + Lucide icons, prerendered to static HTML | `frontend/` |
| Enquiry API + web server | ASP.NET Core 10 (minimal API), MailKit SMTP, built-in rate limiter | `server/NxtRadius.Web/` |
| Tests | xUnit + WebApplicationFactory (15 tests) | `server/NxtRadius.Web.Tests/` |
| Media and video tools | Python (Pillow) image pipeline, Playwright + ffmpeg video renderer | `tools/` |

## Pages

`/` home (auto-sliding RADIUS hero) · `/products` (search, category filter, comparison) · `/products/<slug>` × 9 ·
`/solutions` · `/about` · `/contact` · `/privacy` · 404 page.

Products (all under the NXT brand): `nxt-radius`, `nxt-hotspot`, `nxt-isp-crm`, `nxt-payroll`, `nxt-hr`, `nxt-inventory`, `nxt-tasks`, `nxt-commerce`, `nxt-lifevault`.

## Editing content (the CMS)

All product content lives in **`frontend/src/content/products.ts`**: names, taglines, features, modules, benefits, FAQs, technologies, SEO title/description/keywords, screenshot list and demo video. Cards, product pages, menus, filters, comparison, sitemap and structured data all read from this file.
Company details, solutions by industry and enquiry types are in **`frontend/src/content/site.ts`**.

- **Add a screenshot:** put `name.webp` (about 1600 px wide) and `name-sm.webp` (720 px) into `frontend/public/media/<slug>/` and add `{ file: 'name', caption: '…' }` to `screenshots`.
- **Add or replace a demo video:** put `demo.mp4`, `demo.webm` and `demo-poster.webp` into `frontend/public/media/<slug>/` and set `video: { file: 'demo', poster: '<screenshot>', duration: '0:45' }`. Products without a recording (`video: null`) show a "book a live demo" slot.
- **Add a product:** copy one product object, change the `slug` and text; the page, menu entry and sitemap URL are created automatically. Use icon names that exist in `src/components/Icon.tsx` (Lucide icon names).

Rebuild after editing (`npm run build`).

## Gmail App Password – where to put it

**It is not set anywhere yet – you add it yourself.** It is never stored in the code or in git. Without it the site works, but the forms answer "enquiry service temporarily unavailable" and `/api/health` shows `"smtpConfigured": false`.

1. Create it: Google Account → **Security** → turn on **2-Step Verification** → **App passwords** → create one (name it e.g. "NXT website"). Copy the 16-character code (spaces can be removed). Your normal Gmail password will not work.
2. Put it in **one** of these places:

| Where you run the site | What to do |
|---|---|
| Visual Studio on your PC (recommended) | Right-click project **NxtRadius.Web** → **Manage User Secrets** → paste the JSON below → save |
| `dotnet run` / any PC | Copy `.env.example` to `server/NxtRadius.Web/.env` and fill in `Smtp__Password` (the `.env` file is git-ignored) |
| Live server (IIS / Plesk) | Plesk → the domain → **ASP.NET Core / Environment variables**: add `Smtp__Username` and `Smtp__Password`. Or uncomment the two lines in the server copy of `web.config` |

User Secrets JSON (Visual Studio):

```json
{
  "Smtp": {
    "Username": "ssharma7650@gmail.com",
    "Password": "abcdefghijklmnop"
  }
}
```

3. Check: open `/api/health` – it must show `"smtpConfigured": true`. Then send a test enquiry from the Contact page.

## Local development

Requirements: **Node.js 20+**, **.NET 10 SDK** (Visual Studio 2026 or `dotnet` CLI).

1. Build the website once (the .NET server then serves it automatically from `frontend/dist`):

   ```bash
   cd frontend && npm install && npm run build
   ```

2. Set the Gmail App Password (see above), then start the server – in Visual Studio press **F5** on `NxtRadius.Web`, or:

   ```bash
   dotnet run --project server/NxtRadius.Web
   ```

   Open http://localhost:5080 – website and enquiry forms both work.

3. Optional, for live editing of pages with hot reload (http://localhost:5173, `/api` is proxied to the server on 5080):

   ```bash
   cd frontend && npm run dev
   ```

Run the backend tests:

```bash
dotnet test server/NxtRadius.sln
```

## Production build & deployment (Windows IIS / Plesk)

The published folder is a single ASP.NET Core application that serves both the prerendered website (from `wwwroot`) and the enquiry API.

1. Build (on any machine with Node.js and the .NET 10 SDK):

   ```powershell
   .\publish.ps1
   ```

   (Linux/macOS: `./publish.sh`). Output: `publish/`.
2. On the server install the **ASP.NET Core 10 Hosting Bundle** (Plesk: *Hosting Settings → ASP.NET Core* or the Windows Server installer) and restart IIS.
3. Upload the contents of `publish/` to the site root (e.g. `httpdocs`). The included `web.config` runs the app in-process and keeps the existing `tempDirectory` setting.
4. Set `Smtp__Username` and `Smtp__Password` on the server as described in **Gmail App Password – where to put it** – never in a committed file.
5. Open `https://nxtradius.com/api/health` – it must show `"smtpConfigured": true, "recipientConfigured": true` (values are never shown).
6. Send a test enquiry from `/contact`; you should receive the enquiry and the visitor receives a confirmation.

### Gmail App Password

Google Account → **Security** → turn on **2-Step Verification** → **App passwords** → create one for "Mail". Use the 16-character code as `Smtp__Password`. Your normal Gmail password will not work.

### Settings (appsettings.json)

| Key | Default | Meaning |
|---|---|---|
| `Smtp:Host` / `Port` / `UseStartTls` | smtp.gmail.com / 587 / true | Gmail SMTP with STARTTLS |
| `Smtp:Username` / `Password` | empty | **set on the server only** |
| `Enquiry:Recipient` | ssharma7650@gmail.com | mailbox that receives enquiries |
| `Enquiry:SendAcknowledgement` | true | confirmation email to the visitor |
| `Enquiry:RateLimitPermits` / `RateLimitWindowMinutes` | 5 / 10 | max enquiries per IP per window |
| `Enquiry:MinFillMilliseconds` | 3000 | faster submissions are treated as bots |
| `Proxy:TrustForwardedHeaders` | false | set true behind Cloudflare / a reverse proxy |
| `Redirects` | {} | e.g. `{ "/customer": "https://app.nxtradius.com/customer" }` |
| `Cors:AllowedOrigins` | [] | only if the website is hosted on a different domain than the API |

If the frontend is hosted separately, build it with `VITE_API_BASE=https://api-host` and add that site to `Cors:AllowedOrigins`.

## Enquiry flow and security

- Fields: name, company, email, mobile, product, enquiry type (Request a Demo, Pricing, Purchase, Customization, Technical Support, General), message.
- Validated in the browser **and** on the server (length limits, email/mobile format, product slug and enquiry-type whitelist, link limit).
- Spam protection: hidden honeypot field, minimum fill time, per-IP rate limit (HTTP 429), 32 KB request limit. Bots receive a normal response but nothing is sent.
- Line breaks and control characters are stripped from single-line fields (no email header injection); all user text is HTML-encoded in the emails.
- Owner email subject: `[Enquiry type] Product – Name (Company)`, with Reply-To set to the visitor. The visitor gets a branded acknowledgement (best effort – its failure never loses the enquiry).
- SMTP failure → HTTP 502 with a friendly message; missing configuration → HTTP 503. Nothing is stored.
- SMTP credentials exist only on the server; `/api/health` reports only whether they are set. Security headers (CSP, nosniff, frame options, referrer policy) are added to every response.

## SEO

Every route is prerendered to static HTML at build time (`frontend/scripts/prerender.mjs`) with a unique title, meta description, keywords, canonical URL, Open Graph and Twitter tags and JSON-LD (Organization, WebSite, SoftwareApplication, FAQPage, BreadcrumbList, ItemList). The build also writes `sitemap.xml`, `robots.txt` and `site.webmanifest`. Set `SITE_URL` when building for another domain.

## Media and demo videos

- `tools/build_media.py` – converts the original screenshots from the product repositories into optimised WebP (full + thumbnail) and creates the logo/favicon set from the supplied logo files.
- `tools/video/render.cjs` + `showcase.html` – renders each product's showcase video frame by frame from its real screenshots (Ken Burns zoom, caption overlays, intro/outro) and encodes MP4 (H.264) + WebM (VP9) + poster. Run it against a running preview of the site:

  ```bash
  cd frontend && npm run build && npx vite preview --port 4173
  ```

  ```bash
  node tools/video/render.cjs http://localhost:4173 nxt-radius
  ```

Screenshot sources: NXT Radius screens were captured from the real RadiusSoftware.Web application with demo data; Hotspot, Inventory, Tasks and LifeVault screenshots come from the projects' own documentation/assets. `tools/rebrand/rebrand.py` replaces the old app logos in the Tasks and LifeVault screenshots with NXT badges (run it after `build_media.py`). NXT Payroll, NXT HR, NXT ISP CRM and NXT Commerce have no clean screenshots yet – their pages show clearly labelled illustrative layouts and a "book a live demo" slot until real NXT-branded screenshots/recordings are added.

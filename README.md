# NXT RADIUS – Company & Product Website + Admin Panel

Website for **NXT RADIUS (Network eXcellence & Technology)** at https://nxtradius.com with nine NXT products, services, industry solutions, demo videos, enquiry forms and an **admin panel** to manage enquiries and change the website's theme and layout.

| Part | Technology | Folder |
|---|---|---|
| Website + admin panel | React 19 + Vite + TypeScript + Bootstrap 5, prerendered to static HTML | `frontend/` |
| Server | ASP.NET Core 10, EF Core + PostgreSQL, MailKit (Gmail SMTP) | `server/NxtRadius.Web/` |
| Tests | xUnit (21 tests, use a throw-away PostgreSQL database) | `server/NxtRadius.Web.Tests/` |
| Media / video tools | Pillow image pipeline, Playwright + ffmpeg video renderer | `tools/` |

## Run everything with one click

Requirements: **.NET 10 SDK**, **Node.js 20+**, **PostgreSQL** running on `localhost:5432`.

- **Visual Studio:** open `server/NxtRadius.sln`, press **F5**. The first build runs `npm install` automatically; the server starts the React dev server and the browser opens the website.
- **Command line:**

  ```bash
  dotnet run --project server/NxtRadius.Web
  ```

  Open http://localhost:5080 (it forwards to the live-reloading site on http://localhost:5173).

On start-up the server **creates the database `nxtradiusportal` if it does not exist, applies all migrations and seeds the admin user and default theme** – nothing to run by hand.

Connection string (`server/NxtRadius.Web/appsettings.json` → `ConnectionStrings:Default`):
`Host=localhost;Port=5432;Database=nxtradiusportal;Username=postgres;Password=root@123;...`

The profile **"NxtRadius.Web (built site only)"** serves the production build from `frontend/dist` instead of the dev server (run `npm run build` in `frontend` first).

## Admin panel – http://localhost:5080/admin

| | |
|---|---|
| Username | `ssharma7650@gmail.com` (typing `ssharma7650@gmail` also works) |
| Password | `Admin@nxtradius` – **change it after the first login** (Admin → Account) |

- **Dashboard** – totals, new, today, last 7 days, chart, by type/product, latest enquiries.
- **Enquiries & leads** – every form submission, franchise/partner request and chatbot lead is stored in PostgreSQL: search, filter by status and type, notes, reply by email, delete, CSV export.
- **Visitors** – page views and unique visitors per day (IST), top pages, referrers and recent visitors with IP address.
- **Careers** – post / edit / close job vacancies; publishing a job (or "Notify subscribers") emails everyone subscribed on the Careers page; view applications and download resumes (stored in `App_Data/resumes`, never public); subscriber list.
- **Email & AI** – Gmail SMTP settings (host, port, username, **App Password**, recipient) with a **Send test email** button, and the website chatbot: on/off, optional Claude API key and model. Without an API key the chatbot still answers from the product catalogue using built-in rules.
- **Theme & layout** – colour presets or custom colours, fonts, corner radius, and layouts: home hero (auto slider / centered / dark photo), header (light / glass / dark), page width (full / wide / boxed), footer (dark / gradient / light), cards, buttons, background photos and animations on/off. Live preview for desktop and mobile; **Save** publishes instantly.
- **Company & banner** – "NXT RADIUS in numbers" counters (count up from 0 when scrolled into view), company name, tagline, optional public phone / business email / address (nothing is shown when empty), social links, announcement banner.
- **Account** – change password.

The seed credentials come from `Admin:Username` / `Admin:Password` and are used only when the database has no admin yet.

## Pages

`/` home (hero layout chosen in admin) · `/products` (search, category filter, comparison) · `/products/<slug>` × 9 · `/services` ·
`/solutions` · `/about` · `/partners` (franchise / reseller form) · `/careers` (jobs, apply, job alerts) · `/contact` · `/privacy` · 404 page · `/admin` (admin panel, not indexed).

Products (all under the NXT brand): `nxt-radius`, `nxt-hotspot`, `nxt-isp-crm`, `nxt-payroll`, `nxt-hr`, `nxt-inventory`, `nxt-tasks`, `nxt-commerce`, `nxt-lifevault`.

## Editing content (the CMS)

All product content lives in **`frontend/src/content/products.ts`**: names, taglines, features, modules, benefits, FAQs, technologies, SEO title/description/keywords, screenshot list and demo video. Cards, product pages, menus, filters, comparison, sitemap and structured data all read from this file.
Company details, solutions by industry and enquiry types are in **`frontend/src/content/site.ts`**.

- **Add a screenshot:** put `name.webp` (about 1600 px wide) and `name-sm.webp` (720 px) into `frontend/public/media/<slug>/` and add `{ file: 'name', caption: '…' }` to `screenshots`.
- **Add or replace a demo video:** put `demo.mp4`, `demo.webm` and `demo-poster.webp` into `frontend/public/media/<slug>/` and set `video: { file: 'demo', poster: '<screenshot>', duration: '0:45' }`. Products without a recording (`video: null`) show a "book a live demo" slot.
- **Add a product:** copy one product object, change the `slug` and text; the page, menu entry and sitemap URL are created automatically. Use icon names that exist in `src/components/Icon.tsx` (Lucide icon names).

Rebuild after editing (`npm run build`).

## Gmail App Password – where to put it

**It is not set anywhere yet – you add it yourself.** It is never stored in the code or in git. Without it every enquiry is still saved in the admin panel, but no email is sent and `/api/health` shows `"smtpConfigured": false`.

**Easiest:** Admin → **Email & AI** → enter the Gmail address and the App Password → Save → **Send test email**. Settings saved there are stored (encrypted) in PostgreSQL and override the options below. The server must be allowed to make outbound connections to `smtp.gmail.com` on port **587**.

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

## Tests

```bash
dotnet test server/NxtRadius.sln
```

## Deploy on this Windows IIS server (one command)

Run **Command Prompt as Administrator** in the repo folder:

```bash
deploy-iis.bat -Ssl -Email you@example.com
```

`deploy\deploy-iis.ps1` builds everything, creates its **own** app pool and IIS site `NXT-Radius-Web` (`C:\inetpub\nxtradius`) bound only to `nxtradius.com` / `www.nxtradius.com` (it stops if another site already uses those names – other sites are never changed), sets the pool to *AlwaysRunning* with no idle timeout, asks once for the Gmail App Password (stored only in `appsettings.Production.json` on the server), then gets a Let's Encrypt certificate with win-acme and switches on HTTP→HTTPS redirect. Run `deploy-iis.bat` again after every `git pull` to update; settings and certificate are kept.

## Production build & deployment (Windows IIS / Plesk)

The published folder is a single ASP.NET Core application that serves both the prerendered website (from `wwwroot`) and the enquiry API.

1. Build (on any machine with Node.js and the .NET 10 SDK) – `dotnet publish` also builds the website into `wwwroot`:

   ```powershell
   .\publish.ps1
   ```

   (Linux/macOS: `./publish.sh`). Output: `publish/`.
   Make sure PostgreSQL is reachable from the server and the connection string is right (set `ConnectionStrings__Default` as an environment variable on the server if it differs).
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
- Every enquiry is saved in PostgreSQL first, then emailed (when SMTP is configured). If email fails the enquiry is still safe in the admin panel; only when both fail does the visitor get an error (502/503).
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

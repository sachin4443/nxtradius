/* Renders product showcase videos frame-by-frame from the real screenshots.
 * Usage: node tools/video/render.cjs <siteBaseUrl e.g. http://localhost:4173> [slug...]
 * Needs: playwright (chromium) and ffmpeg on PATH. Output: frontend/public/media/<slug>/demo.{mp4,webm} + demo-poster.webp */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'); const path = require('path');
const BASE = process.argv[2] || 'http://localhost:4173';
const OUT = path.join(__dirname, '..', '..', 'frontend', 'public', 'media');
const FPS = 24;
const img = (slug, f) => `${BASE}/media/${slug}/${f}.webp`;
const V = {
  'nxt-radius': { product: 'NXT Radius', short: 'NXT Radius', tagline: 'ISP billing with a built-in RADIUS server, MikroTik & Cisco automation', scenes: [
    ['dashboard', 'Live ISP dashboard', 'Online now, expiring today and this week, recharges and site-wise collections at a glance.'],
    ['subscribers', 'Subscriber management', 'PPPoE accounts with live status, package, expiry and one-click recharge, suspend or disconnect.'],
    ['nas-mikrotik-cisco', 'MikroTik and Cisco NAS', 'Detect a router, review the generated configuration and push RADIUS, CoA and IP pools.'],
    ['packages', 'Packages and speed control', 'Upload/download speed, validity and price per plan – applied live through CoA.'],
    ['login', 'Secure admin access', 'Branded login with optional authenticator 2FA, role-based menus and an audit log.'],
    ['customer-portal', 'Customer self-care portal', 'Subscribers check usage and recharge online with Razorpay – expiry extends instantly.'],
  ]},
  'nxt-hotspot': { product: 'NXT Hotspot', short: 'NXT Hotspot', tagline: 'Guest WiFi with captive portal, vouchers, OTP and room login', scenes: [
    ['dashboard', 'Organisation dashboard', 'Sites, subscribers, active sessions and wallet balance for every venue.'],
    ['captive-portal', 'Branded captive portal', 'Guests sign in with hotel room, mobile OTP or voucher – in English or Hindi.', 'phone'],
    ['wifi-networks', 'WiFi networks', 'Configure networks and login methods per site.'],
    ['packages', 'Internet packages', 'Time, speed and data limits with fair-usage enforcement by the RADIUS engine.'],
    ['vouchers', 'Vouchers', 'Generate vouchers for the front desk in seconds.'],
    ['active-sessions', 'Active sessions', 'Live sessions from RADIUS accounting, with disconnect on demand.'],
    ['organizations', 'Multi-tenant control', 'Super Admin manages organisations, plans, SMS and email templates.'],
  ]},
  'nxt-inventory': { product: 'NXT Inventory', short: 'NXT Inventory', tagline: 'Purchase, stock, sales, assets and Tally on an immutable ledger', scenes: [
    ['dashboard', 'Organisation dashboard', 'Stock value, purchases, sales and alerts in one view.'],
    ['purchase-order', 'Purchase orders', 'Create POs, receive GRNs and post stock automatically.'],
    ['current-stock', 'Multi-warehouse stock', 'Current stock per warehouse with transfers and audits.'],
    ['stock-ledger', 'Immutable stock ledger', 'Every movement is a ledger entry – full history, no silent edits.'],
    ['pos', 'POS billing', 'Fast point-of-sale cart with barcode support.'],
    ['batches-expiry', 'Batches and expiry', 'Track batches, expiry dates and reorder alerts.'],
    ['tally', 'Tally integration', 'Map ledgers and sync with Tally – no double entry.'],
    ['mobile', 'Works on mobile', 'Responsive layouts for warehouse and sales teams.', 'phone'],
  ]},
  'nxt-tasks': { product: 'NXT Tasks', short: 'NXT Tasks', tagline: 'Task and team management with reminders and performance insights', scenes: [
    ['dashboard', 'Performance dashboard', 'Completion and on-time rates, status chart and weekly trend.'],
    ['my-tasks', 'My Tasks', 'Each employee sees open, overdue and due-soon tasks.'],
    ['task-detail', 'Task detail', 'Comments, work updates, history and attachments on every task.'],
    ['update-progress', 'Progress updates', 'Update status and progress with a note in one step.'],
    ['team', 'Teams', 'Team leads track members, open tasks and overdue work.'],
    ['users-approval', 'User approvals', 'Self-registration with admin approval and Excel import.'],
  ]},
  'nxt-lifevault': { product: 'NXT LifeVault', short: 'NXT LifeVault', tagline: 'Money, documents, passwords and reminders – in one secure app', scenes: [
    ['dashboard', 'Personal dashboard', 'Income, expenses, budget, money to receive and upcoming reminders.'],
    ['expenses', 'Expenses', 'Record and categorise daily spending.'],
    ['documents', 'Document vault', 'Keep important documents safe and viewable anywhere.'],
    ['udhar', 'Udhar manager', 'Track money to receive and money to pay.'],
    ['calendar', 'Calendar & reminders', 'Never miss a bill, renewal or meeting.'],
    ['chat', 'Friends & private chat', 'Real-time private chat with your contacts.'],
  ]},
  'nxt-payroll': { product: 'NXT Payroll', short: 'NXT Payroll', tagline: 'Attendance to payslip – Indian payroll with PF, ESIC, PT and TDS (illustrative screens)', scenes: [
    ['dashboard', 'Payroll dashboard', 'Headcount, monthly cost and today’s attendance at a glance.'],
    ['payroll-run', 'One-click payroll run', 'Salaries with PF, ESIC, Professional Tax and TDS calculated together.'],
    ['payslip', 'Payslips', 'Clear earnings and deductions – available in the employee portal.'],
    ['attendance', 'Attendance & roster', 'Daily register with shifts, locations and leave.'],
  ]},
  'nxt-hr': { product: 'NXT HR', short: 'NXT HR', tagline: 'A complete employee master with role-based access and audit (illustrative screens)', scenes: [
    ['dashboard', 'HR dashboard', 'Headcount, new joiners and recent changes.'],
    ['employee-master', '9-tab employee master', 'Job, address, family, education, bank, PF/ESI and documents.'],
    ['employee-list', 'Employee list', 'Search and manage every employee record.'],
    ['audit-log', 'Audit log', 'Every create, update and delete is recorded.'],
  ]},
  'nxt-isp-crm': { product: 'NXT ISP CRM', short: 'NXT ISP CRM', tagline: 'From first enquiry to live link and invoice (illustrative screens)', scenes: [
    ['pipeline', 'Opportunity pipeline', 'Lead, feasibility, approval, PO and delivery in one view.'],
    ['feasibility', 'Feasibility', 'Network team records media, distance and result.'],
    ['delivery', 'Delivery testing', 'Engineer schedules, testing and RA acceptance.'],
    ['change-requests', 'Change requests', 'Upgrades, shifting, extra IPs and cancellations tracked.'],
  ]},
  'nxt-commerce': { product: 'NXT Commerce', short: 'NXT Commerce', tagline: 'Multi-vendor marketplace, events and member portal (illustrative screens)', scenes: [
    ['dashboard', 'Marketplace dashboard', 'Orders, GMV, vendors and ticket sales.'],
    ['storefront', 'Storefront', 'Products from KYC-verified vendors.'],
    ['orders', 'Orders & payments', 'Razorpay or COD, invoices and returns.'],
    ['events', 'Clubs & events', 'Ticket tiers, memberships and QR passes.'],
  ]},
};
(async () => {
  const slugs = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(V);
  const html = fs.readFileSync(path.join(__dirname, 'showcase.html'), 'utf8');
  const br = await chromium.launch();
  for (const slug of slugs) {
    const v = V[slug]; const dir = path.join(OUT, slug);
    const cfg = { product: v.product, short: v.short, tagline: v.tagline, url: 'nxtradius.com', logo: `${BASE}/brand/logo.webp`,
      scenes: v.scenes.map(([f, title, text, kind]) => ({ img: img(slug, f), title, text, kind: kind || 'desktop' })) };
    const pg = await br.newPage({ viewport: { width: 1280, height: 720 } });
    await pg.goto(BASE + '/'); // same origin for images
    await pg.setContent(html.replace('<script>\n// window.CONFIG', `<script>window.CONFIG=${JSON.stringify(cfg)};</script><script>\n// window.CONFIG`), { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    const total = await pg.evaluate(() => window.TOTAL);
    const frames = Math.round(total * FPS);
    const raw = path.join(dir, 'demo.mp4');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', raw]);
    for (let i = 0; i < frames; i++) {
      await pg.evaluate((s) => window.seek(s), i / FPS);
      const buf = await pg.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i === Math.round((3.6 + 2.2) * FPS)) fs.writeFileSync(path.join(dir, 'poster.jpg'), buf);
    }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r));
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '38', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '4', path.join(dir, 'demo.webm')]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, 'poster.jpg'), '-c:v', 'libwebp', '-quality', '82', path.join(dir, 'demo-poster.webp')]);
    fs.unlinkSync(path.join(dir, 'poster.jpg'));
    console.log(slug, `${total.toFixed(1)}s`, (fs.statSync(raw).size / 1e6).toFixed(2) + 'MB mp4', (fs.statSync(path.join(dir, 'demo.webm')).size / 1e6).toFixed(2) + 'MB webm');
    await pg.close();
  }
  await br.close();
})();

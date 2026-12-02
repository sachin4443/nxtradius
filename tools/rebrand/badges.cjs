// Renders transparent NXT product badges used by rebrand.py. Usage: node badges.cjs <outDir> <markPng>
const { chromium } = require('playwright'); const fs = require('fs');
const [,, out, mark] = process.argv;
const b64 = fs.readFileSync(mark).toString('base64');
const badges = { 'nxt-tasks': ['NXT Tasks', 22, 42], 'nxt-lifevault': ['NXT LifeVault', 24, 52] };
(async () => {
  const br = await chromium.launch(); const pg = await br.newPage({ deviceScaleFactor: 1 });
  for (const [k, [text, size, icon]] of Object.entries(badges)) {
    await pg.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Sora:wght@700&display=swap" rel="stylesheet"></head>
      <body style="margin:0;background:transparent"><div id="b" style="display:inline-flex;align-items:center;gap:10px;padding:2px 4px;font:700 ${size}px Sora,sans-serif;color:#0f1b3d;letter-spacing:-.02em">
      <img src="data:image/png;base64,${b64}" style="width:${icon}px;height:${icon}px">${text.replace('NXT ', '<span style="color:#1f5eff">NXT</span>&nbsp;')}</div></body></html>`, { waitUntil: 'networkidle' });
    await pg.evaluate(() => document.fonts.ready);
    await pg.locator('#b').screenshot({ path: `${out}/${k}.png`, omitBackground: true });
  }
  await br.close();
})();

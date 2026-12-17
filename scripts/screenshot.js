const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('pageerror', err => errors.push(err.message));

  await page.goto('http://127.0.0.1:4193/', { waitUntil: 'load' });
  await page.waitForFunction(() => {
    const hero = document.querySelector('wc-three-hero');
    const fps = hero && hero.shadowRoot && hero.shadowRoot.querySelector('#fps');
    return fps && /\d+\s*FPS/.test(fps.textContent || '');
  }, null, { timeout: 15000 });
  await page.waitForFunction(() => {
    const hero = document.querySelector('wc-three-hero');
    const fps = hero && hero.shadowRoot && hero.shadowRoot.querySelector('#fps');
    const n = parseInt((fps && fps.textContent) || '0', 10);
    return n >= 5;
  }, null, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1200);

  const out = path.resolve(__dirname, '../docs/demo.png');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.screenshot({ path: out, fullPage: false });

  // Comprobación de contenido de la captura
  const stats = await page.evaluate(() => {
    const hero = document.querySelector('wc-three-hero');
    const canvas = hero.shadowRoot.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    const copy = document.createElement('canvas');
    copy.width = 300;
    copy.height = 200;
    const ctx = copy.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 300, 200);
    ctx.drawImage(canvas, 0, 0, 300, 200);
    const d = ctx.getImageData(0, 0, 300, 200).data;
    let colored = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 25) colored++;
    }
    const cards = [...document.querySelectorAll('wc-feature-card')];
    const cardsWithText = cards.filter(c =>
      ['icon', 'title', 'description', 'code'].every(s => {
        const el = c.querySelector(`[slot="${s}"]`);
        if (!el) return false;
        return s === 'icon' ? el.innerHTML.trim().length > 0 : el.textContent.trim().length > 0;
      })
    ).length;
    return { coloredRatio: colored / (300 * 200), cards: cards.length, cardsWithText, canvas: [rect.width, rect.height] };
  });

  const png = fs.readFileSync(out);
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  console.log(JSON.stringify({ errors, stats, bytes: png.length, width, height }, null, 2));

  await page.screenshot({ path: '/tmp/opencode/full-demo.png', fullPage: true });
  await browser.close();
  if (errors.length || stats.cardsWithText !== stats.cards || stats.coloredRatio < 0.005) process.exit(1);
})();

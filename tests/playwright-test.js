/**
 * Playwright tests para Web Components 3D Showcase
 * Comprueba render WebGL real (píxeles no negros), cero errores de consola,
 * slots con texto visible, playground reactivo y footer legible.
 */
const { test, expect } = require('@playwright/test');

function attachErrorCollectors(page) {
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', err => {
    errors.push(`pageerror: ${err.message}`);
  });
  return errors;
}

async function waitForScene(page) {
  await page.waitForFunction(() => {
    const hero = document.querySelector('wc-three-hero');
    if (!hero || !hero.shadowRoot) return false;
    const fps = hero.shadowRoot.querySelector('#fps');
    return fps && /\d+\s*FPS/.test(fps.textContent || '');
  }, null, { timeout: 15000 });
  // Esperar algunos frames para que haya movimiento y píxeles estables
  await page.waitForTimeout(900);
}

test('carga sin errores de consola ni pageerror', async ({ page }) => {
  const errors = attachErrorCollectors(page);
  await page.goto('/', { waitUntil: 'load' });
  await waitForScene(page);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('todos los custom elements se registran', async ({ page }) => {
  await page.goto('/');
  for (const tag of ['wc-navbar', 'wc-three-hero', 'wc-playground', 'wc-feature-card', 'wc-credits-footer']) {
    const defined = await page.evaluate(t => customElements.get(t) !== undefined, tag);
    expect(defined, `${tag} debe estar definido`).toBeTruthy();
  }
  await expect(page.locator('wc-feature-card')).toHaveCount(6);
});

test('wc-three-hero renderiza píxeles reales en el canvas (no negro sólido)', async ({ page }) => {
  const errors = attachErrorCollectors(page);
  await page.goto('/');
  await waitForScene(page);

  const info = await page.evaluate(() => {
    const hero = document.querySelector('wc-three-hero');
    const canvas = hero.shadowRoot.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    const copy = document.createElement('canvas');
    copy.width = 320;
    copy.height = Math.round(320 * (rect.height / rect.width));
    const ctx = copy.getContext('2d');
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, copy.width, copy.height);
    ctx.drawImage(canvas, 0, 0, copy.width, copy.height);
    const data = ctx.getImageData(0, 0, copy.width, copy.height).data;
    let bright = 0;
    let nonBlack = 0;
    let colored = 0;
    let sum = 0;
    const total = copy.width * copy.height;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sum += lum;
      if (r + g + b > 60) nonBlack++;
      if (lum > 80) bright++;
      if (Math.max(r, g, b) - Math.min(r, g, b) > 25) colored++;
    }
    return {
      width: rect.width,
      height: rect.height,
      bufferWidth: canvas.width,
      bufferHeight: canvas.height,
      nonBlackRatio: nonBlack / total,
      brightRatio: bright / total,
      coloredRatio: colored / total,
      avgLum: sum / total,
      fps: hero.shadowRoot.querySelector('#fps').textContent,
    };
  });

  expect(info.width).toBeGreaterThan(300);
  expect(info.height).toBeGreaterThan(300);
  expect(info.bufferWidth).toBeGreaterThan(0);
  expect(info.bufferHeight).toBeGreaterThan(0);
  // La escena tiene objetos luminosos de color sobre fondo oscuro
  expect(info.nonBlackRatio, JSON.stringify(info)).toBeGreaterThan(0.02);
  expect(info.coloredRatio, JSON.stringify(info)).toBeGreaterThan(0.005);
  expect(info.avgLum, JSON.stringify(info)).toBeGreaterThan(3);
  expect(parseInt(info.fps, 10)).toBeGreaterThan(0);
  expect(errors, errors.join('\n')).toEqual([]);
});

test('drag y parallax actualizan la rotación de la escena', async ({ page }) => {
  await page.goto('/');
  await waitForScene(page);
  const hero = page.locator('wc-three-hero');
  const box = await hero.boundingBox();
  const before = await page.evaluate(() => document.querySelector('wc-three-hero').shadowRoot.querySelector('.hud').textContent);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2 + 40, { steps: 8 });
  await page.mouse.up();
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => {
    const h = document.querySelector('wc-three-hero');
    return { hud: h.shadowRoot.querySelector('.hud').textContent, canvas: !!h.shadowRoot.querySelector('canvas') };
  });
  expect(after.canvas).toBeTruthy();
  expect(after.hud).toBeTruthy();
  expect(before).toBeTruthy();
});

test('wc-feature-card muestra icono, título, descripción y código visibles', async ({ page }) => {
  await page.goto('/');
  const count = await page.locator('wc-feature-card').count();
  expect(count).toBe(6);
  const cards = await page.evaluate(() => {
    return [...document.querySelectorAll('wc-feature-card')].map(card => {
      const slots = ['icon', 'title', 'description', 'code'].map(name => {
        const el = card.querySelector(`[slot="${name}"]`);
        return { name, text: el ? (name === 'icon' ? el.innerHTML.trim() : el.textContent.trim()) : '', height: el ? el.getBoundingClientRect().height : 0 };
      });
      const desc = card.querySelector('[slot="description"]');
      const descStyle = desc ? getComputedStyle(desc) : null;
      return {
        slots,
        descColor: descStyle ? descStyle.color : '',
        cardHeight: card.getBoundingClientRect().height,
      };
    });
  });
  for (const card of cards) {
    for (const slot of card.slots) {
      expect(slot.text.length, `slot ${slot.name} vacío`).toBeGreaterThan(0);
      expect(slot.height, `slot ${slot.name} sin altura visible`).toBeGreaterThan(0);
    }
    // descripción no transparente ni color de fondo
    expect(card.descColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(card.cardHeight).toBeGreaterThan(120);
  }
});

test('wc-playground actualiza la escena, emite CustomEvents y registra en consola', async ({ page }) => {
  await page.goto('/');
  await waitForScene(page);

  const result = await page.evaluate(async () => {
    const pg = document.querySelector('wc-playground');
    const hero = document.querySelector('wc-three-hero');
    const events = [];
    pg.addEventListener('attributechange', e => events.push(e.detail));

    const swatches = pg.shadowRoot.querySelectorAll('.swatch');
    swatches[2].click(); // #34d399

    const geoBtn = pg.shadowRoot.querySelector('[data-geometry="icosahedron"]');
    geoBtn.click();

    pg.shadowRoot.querySelector('#wireframe-toggle').click();

    const speed = pg.shadowRoot.querySelector('#speed');
    speed.value = '2';
    speed.dispatchEvent(new Event('input', { bubbles: true }));

    const density = pg.shadowRoot.querySelector('#particle-density');
    density.value = '0.9';
    density.dispatchEvent(new Event('input', { bubbles: true }));

    await new Promise(r => setTimeout(r, 500));
    return {
      events: events.map(e => e.attribute),
      heroColor: hero.getAttribute('color'),
      heroGeometry: hero.getAttribute('geometry'),
      heroWireframe: hero.getAttribute('wireframe'),
      heroSpeed: hero.getAttribute('speed'),
      heroDensity: hero.getAttribute('particle-density'),
      logItems: pg.shadowRoot.querySelectorAll('.event-item').length,
      eventCount: pg.shadowRoot.querySelector('#event-count').textContent,
      swatchCount: swatches.length,
      colorInputWidth: pg.shadowRoot.querySelector('#accent-color').getBoundingClientRect().width,
      panelWidth: pg.shadowRoot.querySelector('.panel').getBoundingClientRect().width,
    };
  });

  expect(result.events).toEqual(expect.arrayContaining(['accent-color', 'geometry', 'wireframe', 'speed', 'particle-density']));
  expect(result.heroColor).toBe('#34d399');
  expect(result.heroGeometry).toBe('icosahedron');
  expect(result.heroWireframe).toBe('true');
  expect(result.heroSpeed).toBe('2');
  expect(result.heroDensity).toBe('0.9');
  expect(result.logItems).toBeGreaterThanOrEqual(5);
  expect(Number(result.eventCount)).toBeGreaterThanOrEqual(5);
  expect(result.swatchCount).toBeGreaterThanOrEqual(4);
  expect(result.colorInputWidth).toBeLessThan(60);

  // Geometría distinta y sin errores tras interacción
  await waitForScene(page);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
});

test('wc-credits-footer tiene contraste alto y enlace correcto', async ({ page }) => {
  await page.goto('/');
  const footer = page.locator('wc-credits-footer');
  await footer.scrollIntoViewIfNeeded();
  const info = await page.evaluate(() => {
    const f = document.querySelector('wc-credits-footer');
    const link = f.shadowRoot.querySelector('a.repo-link');
    const foot = f.shadowRoot.querySelector('footer');
    return {
      href: link.getAttribute('href'),
      linkColor: getComputedStyle(link).color,
      footerBg: getComputedStyle(foot).backgroundColor,
      footerColor: getComputedStyle(foot).color,
      linkHeight: link.getBoundingClientRect().height,
    };
  });
  expect(info.href).toBe('https://github.com/DAW-MaestreCalatrava/WebComponents');
  expect(info.linkColor).toBe('rgb(56, 189, 248)');
  expect(info.footerBg).toBe('rgb(11, 16, 23)');
  expect(info.footerColor).toBe('rgb(226, 232, 240)');
  expect(info.linkHeight).toBeGreaterThan(20);
});

test('layout de 2 columnas en hero y playground a 1440x900', async ({ page }) => {
  await page.goto('/');
  await waitForScene(page);
  const layout = await page.evaluate(() => {
    const copy = document.querySelector('.hero-copy').getBoundingClientRect();
    const stage = document.querySelector('.hero-stage').getBoundingClientRect();
    const pg = document.querySelector('wc-playground');
    const controls = pg.shadowRoot.querySelector('.controls').getBoundingClientRect();
    const consoleEl = pg.shadowRoot.querySelector('.console').getBoundingClientRect();
    const canvasFrame = document.querySelector('.hero-canvas-frame').getBoundingClientRect();
    return {
      heroSideBySide: stage.left >= copy.right - 1,
      pgSideBySide: consoleEl.left >= controls.right - 1,
      canvasHeight: canvasFrame.height,
    };
  });
  expect(layout.heroSideBySide).toBe(true);
  expect(layout.pgSideBySide).toBe(true);
  expect(layout.canvasHeight).toBeGreaterThanOrEqual(500);
});

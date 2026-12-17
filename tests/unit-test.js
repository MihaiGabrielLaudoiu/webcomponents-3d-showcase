/**
 * Unit tests estáticos (Node test runner, sin dependencias externas)
 * Verifica estructura, Three.js local, licencia AGPL y slots de las tarjetas.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(root, rel));

test('todos los ficheros esenciales existen', () => {
  for (const file of [
    'index.html',
    'LICENSE',
    'README.md',
    'README.es.md',
    'vendor/three/three.module.min.js',
    'components/navbar.js',
    'components/three-hero.js',
    'components/playground.js',
    'components/feature-card.js',
    'components/credits-footer.js',
    'docs/demo.png',
  ]) {
    assert.ok(exists(file), `falta ${file}`);
  }
});

test('Three.js se sirve localmente desde vendor/ y no hay CDNs externos', () => {
  const html = read('index.html');
  const hero = read('components/three-hero.js');
  assert.match(hero, /from\s+['"]\.\.\/vendor\/three\/three\.module\.min\.js['"]/);
  assert.ok(fs.statSync(path.join(root, 'vendor/three/three.module.min.js')).size > 500000);
  assert.ok(!/cdn\.tailwindcss\.com/.test(html), 'no debe depender de Tailwind CDN');
  assert.ok(!/unpkg\.com|cdn\.jsdelivr\.net|cdnjs\./.test(html + hero), 'no debe depender de CDNs');
});

test('index.html define los 5 custom elements y los módulos locales', () => {
  const html = read('index.html');
  for (const tag of ['wc-navbar', 'wc-three-hero', 'wc-playground', 'wc-feature-card', 'wc-credits-footer']) {
    assert.ok(html.includes(`<${tag}`), `falta <${tag}>`);
  }
  for (const cmp of ['navbar', 'three-hero', 'playground', 'feature-card', 'credits-footer']) {
    assert.ok(html.includes(`src="./components/${cmp}.js"`), `falta script de ${cmp}`);
  }
});

test('wc-three-hero tiene escena rica: luces, partículas >= 600, geometrías y parallax', () => {
  const hero = read('components/three-hero.js');
  for (const token of ['TorusKnotGeometry', 'IcosahedronGeometry', 'OctahedronGeometry', 'DirectionalLight', 'PointLight', 'TorusGeometry', 'PointsMaterial', 'pointermove', 'requestAnimationFrame', 'FPS']) {
    assert.ok(hero.includes(token), `three-hero debe incluir ${token}`);
  }
  const countMatch = hero.match(/const count = Math\.round\((\d+) \+ this\._particleDensity \* (\d+)\)/);
  assert.ok(countMatch, 'debe calcular el número de partículas');
  assert.ok(Number(countMatch[1]) >= 600, 'mínimo 600 partículas');
});

test('wc-playground usa swatches, geometría y wireframe (sin input color a ancho completo)', () => {
  const pg = read('components/playground.js');
  assert.ok(pg.includes('swatch'), 'debe tener swatches de color');
  assert.ok(pg.includes("data-geometry"), 'debe tener selector de geometría');
  assert.ok(pg.includes('TorusKnot') && pg.includes('Icosahedron') && pg.includes('Octahedron'));
  assert.ok(pg.includes('wireframe-toggle'));
  const css = pg.slice(pg.indexOf('<style>'), pg.indexOf('</style>'));
  assert.ok(!/color-picker\s*\{[^}]*width:\s*100%/.test(css), 'el input color no debe medir 100%');
});

test('wc-feature-card slots coinciden con index.html', () => {
  const html = read('index.html');
  const card = read('components/feature-card.js');
  const slotNames = [...card.matchAll(/<slot\s+name="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(slotNames.sort(), ['code', 'description', 'icon', 'title']);
  const tags = [...html.matchAll(/<wc-feature-card[\s\S]*?<\/wc-feature-card>/g)].map(m => m[0]);
  assert.equal(tags.length, 6, 'deben existir 6 tarjetas');
  for (const tag of tags) {
    for (const name of ['icon', 'title', 'description', 'code']) {
      assert.ok(tag.includes(`slot="${name}"`), `tarjeta sin slot ${name}`);
    }
  }
});

test('wc-credits-footer enlaza al repositorio de referencia con alto contraste', () => {
  const footer = read('components/credits-footer.js');
  assert.ok(footer.includes('https://github.com/DAW-MaestreCalatrava/WebComponents'));
  assert.ok(footer.includes('#0b1017'));
  assert.ok(footer.includes('#38bdf8'));
  assert.ok(footer.includes('#e2e8f0'));
});

test('LICENSE contiene el texto completo oficial de GNU AGPL-3.0', () => {
  const license = read('LICENSE');
  assert.ok(license.includes('GNU AFFERO GENERAL PUBLIC LICENSE'));
  assert.ok(license.includes('Version 3, 19 November 2007'));
  assert.ok(license.includes('END OF TERMS AND CONDITIONS'));
  assert.ok(license.length > 30000, 'el texto completo de la licencia es extenso');
});

test('docs/demo.png es un PNG real de 1440x900', () => {
  const png = fs.readFileSync(path.join(root, 'docs/demo.png'));
  assert.deepEqual([...png.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'cabecera PNG');
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  assert.equal(width, 1440);
  assert.equal(height, 900);
  assert.ok(png.length > 50000, 'la captura debe tener contenido real');
});

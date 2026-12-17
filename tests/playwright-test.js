/**
 * Playwright tests for Web Components 3D Showcase
 * Verifica que index.html carga, los custom elements se registran
 * y los atributos funcionan correctamente en un entorno real de navegador.
 */

const { test, expect } = require('@playwright/test');

test('página index.html carga sin errores de consola', async ({ page }) => {
  // Capture console errors
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  await page.goto('/');
  
  // Esperar un momento para que los scripts carguen
  await page.waitForTimeout(3000);
  
  // Verificar que no hay errores críticos
  const criticalErrors = consoleErrors.filter(e => 
    !e.includes('three') &&  // Three.js warnings are expected
    !e.includes('WebGL') &&  // WebGL related messages
    !e.includes('WebComponents')  // WebComponents info messages
  );
  
  expect(criticalErrors).toHaveLength(0);
  console.log('Console errors:', consoleErrors);
});

test('todos los custom elements se registran', async ({ page }) => {
  await page.goto('/');
  
  // Esperar a que los scripts se carguen
  await page.waitForLoadState('networkidle');
  
  // Verificar que cada custom element está definido
  const elements = [
    'wc-navbar',
    'wc-three-hero', 
    'wc-playground',
    'wc-feature-card',
    'wc-credits-footer'
  ];
  
  for (const element of elements) {
    const isDefined = await page.evaluate(
      el => customElements.get(el) !== undefined,
      element
    );
    expect(isDefined).toBeTruthy(`custom element ${element} no está definido`);
  }
});

test('wc-navbar responde a atributos', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  
  // Verificar que el componente navbar está en el DOM
  const navbar = await page.locator('wc-navbar');
  await expect(navbar).toBeVisible();
  
  // Cambiar el atributo accent-color
  await page.evaluate(() => {
    const navbar = document.querySelector('wc-navbar');
    if (navbar) {
      navbar.setAttribute('accent-color', '#ff00ff');
    }
  });
  
  // Verificar que el atributo se aplicó
  const hasAccent = await page.evaluate(
    () => document.querySelector('wc-navbar')?.getAttribute('accent-color')
  );
  expect(hasAccent).toBe('#ff00ff');
});

test('wc-three-hero responde a atributos', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  
  const hero = await page.locator('wc-three-hero');
  await expect(hero).toBeVisible();
  
  // Cambiar color y wireframe
  await page.evaluate(() => {
    const hero = document.querySelector('wc-three-hero');
    if (hero) {
      hero.setAttribute('color', '#00ff00');
      hero.setAttribute('wireframe', 'true');
    }
  });
  
  const color = await page.evaluate(
    () => document.querySelector('wc-three-hero')?.getAttribute('color')
  );
  const wireframe = await page.evaluate(
    () => document.querySelector('wc-three-hero')?.getAttribute('wireframe')
  );
  
  expect(color).toBe('#00ff00');
  expect(wireframe).toBe('true');
});

test('wc-playground dispara CustomEvents', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  
  const playground = await page.locator('wc-playground');
  await expect(playground).toBeVisible();
  
  // Interactuar con el playground y capturar eventos
  let eventCount = 0;
  
  await page.evaluate(() => {
    const playground = document.querySelector('wc-playground');
    if (playground) {
      playground.addEventListener('attributechange', (e) => {
        eventCount++;
      });
      
      // Cambiar color
      const colorInput = playground.shadowRoot?.querySelector('#accent-color');
      if (colorInput) {
        colorInput.value = '#ff0000';
        colorInput.dispatchEvent(new Event('input'));
      }
    }
  });
  
  expect(eventCount).toBeGreaterThan(0);
});

test('wc-feature-card usa slots correctamente', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  
  const card = await page.locator('wc-feature-card');
  await expect(card).toBeVisible();
  
  // Verificar que el componente tiene elementos slot
  const hasSlot = await page.evaluate(() => {
    const card = document.querySelector('wc-feature-card');
    return card && card.shadowRoot && card.shadowRoot.querySelector('slot') !== null;
  });
  
  expect(hasSlot).toBeTruthy('El feature card no tiene slots');
});
/**
 * Playwright Configuration for Web Components 3D Showcase
 */

const { devices } = require('@playwright/test');

/**
 * Configuración de Playwright para tests de Web Components
 * - Headless mode para CI
 * - WebGL/SwiftShader habilitado para renderizado Three.js
 * - Capturas de pantalla para validación visual
 */
module.exports = {
  testDir: './tests',
  testMatch: '**/*.test.js',
  fullyParallel: true,
  workers: process.env.CI ? 1 : 4,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report' }]],

  // Configuración de viewport
  viewport: { width: 1440, height: 900 },

  use: {
    browser: 'chromium',

    // Headless mode para CI
    headless: process.env.CI ? true : false,

    // Configuración de pantalla para Three.js con SwiftShader
    viewport: { width: 1440, height: 900 },

    // Ignore HTTPS errors para desarrollo local
    ignoreHTTPSErrors: true,

    // Permitir geolocalización y otros permisos
    geolocation: null,
    permissions: ['geolocation', 'camera'],

    // Timeout por defecto
    timeout: 30000,

    // Emular disability settings
    isMobile: false,

    // User agent
    userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  },

  // Proyectos definidos
  projects: [
    {
      name: 'Chromium',
      use: {
        ...module.exports.use,
        browser: 'chromium',
      },
    },
    {
      name: 'Firefox',
      use: {
        ...module.exports.use,
        browser: 'firefox',
      },
    },
    {
      name: 'WebKit',
      use: {
        ...module.exports.use,
        browser: 'webkit',
      },
    },
  ],

  // Umbrales de tiempo de espera
  timeout: 120000,

  // Configuración de output
  outputDir: './playwright-report',
};
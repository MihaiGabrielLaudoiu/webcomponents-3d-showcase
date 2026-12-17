# Web Components 3D Showcase

<selectlanguage>
  <a href="README.md">English</a> | <a href="README.es.md">Español</a>
</selectlanguage>

**Mihai Gabriel Laudoiu** - A spectacular demonstration of native Web Components (Custom Elements + Shadow DOM + `<template>` + slots + reactive attributes + CustomEvents) integrated with Three.js.

![AGPL-3.0 License](https://img.shields.io/badge/license-AGPL--3.0-blue.svg)
![Web Components](https://img.shields.io/badge/web%20components-native-orange.svg)
![Three.js](https://img.shields.io/badge/three.js-integrated-green.svg)

## 🌟 Overview

This project showcases **native Web Components** technology combined with **Three.js** for interactive 3D graphics, all in a single `index.html` file with modular JavaScript. No build step required - local ES modules and a vendored copy of Three.js (no external CDN).

## 📦 Features

- **`<wc-navbar>`** - Top navigation bar with live state and CustomEvents
- **`<wc-three-hero>`** - Three.js interactive 3D scene with Shadow DOM, particle effects, and reactive attributes
- **`<wc-playground>`** - Interactive playground to change attributes in real-time and observe CustomEvents
- **`<wc-feature-card>`** - Reusable cards with `<slot>` for title, icon, and description
- **`<wc-credits-footer>`** - Footer with explicit credits to the reference class

## 🚀 Quick Start

```bash
# Servir localmente
python3 -m http.server

# Abrir en el navegador
open http://localhost:8000
```

## 📁 Project Structure

```
webcomponents-3d-showcase/
├── index.html          # Main page with all Web Components
├── components/
│   ├── navbar.js       # wc-navbar component
│   ├── three-hero.js   # wc-three-hero component
│   ├── playground.js   # wc-playground component
│   ├── feature-card.js # wc-feature-card component
│   └── credits-footer.js # wc-credits-footer component
├── tests/
│   ├── unit-test.js           # Unit tests
│   └── playwright-test.js     # Playwright integration tests
├── .github/
│   └── workflows/
│       └── ci.yml             # GitHub Actions CI
├── package.json
├── LICENSE                    # AGPL-3.0 license
├── README.md                  # English README
└── README.es.md               # Spanish README
```

## 🛠️ Technical Stack

- **Web Components Native**: Custom Elements API, Shadow DOM, `<template>`, slots, `observedAttributes`, `attributeChangedCallback`, lifecycle hooks
- **Three.js**: local ESM import from `vendor/three/three.module.min.js` (offline, no CDN)
- **ES Modules**: No build step, local vendor imports
- **Native CSS**: CSS variables and encapsulated Shadow DOM (no Tailwind CDN)
- **Playwright**: End-to-end testing
- **GitHub Actions**: Continuous Integration

## 📖 How Web Components Work in This Project

Each component follows the same pattern:

1. **Class extending `HTMLElement`**
2. **`constructor()`**: Initialize state, attach Shadow DOM, set `observedAttributes`
3. **`static get observedAttributes()`**: Define which attributes to watch
4. **`attributeChangedCallback(name, oldValue, newValue)`**: React to attribute changes and re-render
5. **`connectedCallback()`**: Called when element is added to DOM - initialize resources
6. **`disconnectedCallback()`**: Called when element is removed from DOM - cleanup
7. **`render()`**: Build Shadow DOM innerHTML with styles and structure
8. **`customElements.define('tag-name', Class)`**: Register the component

## 🌐 Live Demo

Serve the directory and open `http://localhost:8000`:

```bash
cd webcomponents-3d-showcase
python3 -m http.server
# Then open: http://localhost:8000
```

Interact with the playground to change:
- **Color acento** - Change the accent color
- **Velocidad 3D** - Control the animation speed
- **Modo wireframe** - Toggle wireframe mode
- **Densidad de partículas** - Adjust particle density

## 🧪 Tests

```bash
npm ci
npx playwright install chromium
npm test   # unit (node --test) + Playwright con WebGL/SwiftShader
```

## 📜 License


**AGPL-3.0** - See the [LICENSE](LICENSE) file for details.

## 📊 Arquitectura del componente

```mermaid
componentDiagram
    participant WC_navbar as "<wc-navbar>"
    participant WC_three as "<wc-three-hero>"
    participant WC_playground as "<wc-playground>"
    participant WC_card as "<wc-feature-card>"
    participant WC_credits as "<wc-credits-footer>"
    
    WC_navbar -->|navigate event| WC_playground
    WC_three -->|attributechange event| WC_playground
    WC_card -->|slot content| WC_playground
    
    note WC_three : Three.js + Shadow DOM\nobservedAttributes + attributeChangedCallback
    note WC_playground : Interactive controls\nCustomEvents dispatch
```

## 📞 Reference

- Original class: **[DAW-MaestreCalatrava](https://github.com/DAW-MaestreCalatrava)**
- Reference project: **[WebComponents](https://github.com/DAW-MaestreCalatrava/WebComponents)**
- This project: **MihaiGabrielLaudoiu/webcomponents-3d-showcase**

## 📸 Demo

![Web Components 3D Showcase Demo](docs/demo.png)

*Screenshot de la página ejecutándose a 1440x900 con WebGL renderizado*
# Web Components 3D Showcase

<selectlanguage>
  <a href="README.md">English</a> | <a href="README.es.md">Español</a>
</selectlanguage>

**Mihai Gabriel Laudoiu** - Una demostración espectacular de Componentes Web nativos (Custom Elements + Shadow DOM + `<template>` + slots + atributos reactivos + CustomEvents) integrados con Three.js.

![AGPL-3.0 License](https://img.shields.io/badge/licencia-AGPL--3.0-azul.svg)
![Web Components](https://img.shields.io/badge/componentes%20web-nativos-naranja.svg)
![Three.js](https://img.shields.io/badge/three.js-integrado-verde.svg)

## 🌟 Descripción general

Este proyecto muestra la tecnología **Web Components nativa** combinada con **Three.js** para gráficos 3D interactivos, todo en un solo archivo `index.html` con módulos JavaScript modulares. No se requiere paso de compilación - módulos ES locales y Three.js incluido en `vendor/` (sin CDN externo).

## 📦 Características

- **`<wc-navbar>`** - Barra de navegación superior con estado en vivo y CustomEvents
- **`<wc-three-hero>`** - Escena Three.js interactiva con Shadow DOM, efectos de partículas y atributos reactivos
- **`<wc-playground>`** - Playground interactivo para cambiar atributos en tiempo real y observar CustomEvents
- **`<wc-feature-card>`** - Tarjetas reutilizables con `<slot>` para título, icono y descripción
- **`<wc-credits-footer>`** - Pie con créditos explícitos a la clase referencia

## 🚀 Inicio rápido

```bash
# Servir localmente
python3 -m http.server

# Abrir en el navegador
open http://localhost:8000
```

## 📁 Estructura del proyecto

```
webcomponents-3d-showcase/
├── index.html           # Página principal con todos los Web Components
├── components/
│   ├── navbar.js       # Componente wc-navbar
│   ├── three-hero.js   # Componente wc-three-hero
│   ├── playground.js   # Componente wc-playground
│   ├── feature-card.js # Componente wc-feature-card
│   └── credits-footer.js # Componente wc-credits-footer
├── tests/
│   ├── unit-test.js           # Tests unitarios
│   └── playwright-test.js     # Tests de integración Playwright
├── .github/
│   └── workflows/
│       └── ci.yml             # GitHub Actions CI
├── package.json
├── LICENSE                    # Licencia AGPL-3.0
├── README.md                  # README en inglés
└── README.es.md               # README en español
```

## 🛠️ Pila tecnológica

- **Web Components Nativas**: API Custom Elements, Shadow DOM, `<template>`, slots, `observedAttributes`, `attributeChangedCallback`, hooks de lifecycle
- **Three.js**: Gráficos 3D mediante import ESM con fallback a WebGL
- **Módulos ESM**: Sin paso de compilación, Three.js local en `vendor/`
- **CSS nativo**: variables CSS y Shadow DOM encapsulado (sin Tailwind CDN)
- **Playwright**: Tests de extremo a extremo
- **GitHub Actions**: Integración Continua

## 📖 Cómo funcionan los Web Components en este proyecto

Cada componente sigue el mismo patrón:

1. **Clase que extiende `HTMLElement`**
2. **`constructor()`**: Inicializar estado, adjurar Shadow DOM, establecer `observedAttributes`
3. **`static get observedAttributes()`**: Definir qué atributos observar
4. **`attributeChangedCallback(name, oldValue, newValue)`**: Reactar a cambios de atributos y volver a renderizar
5. **`connectedCallback()`**: Se llama cuando el elemento se agrega al DOM - inicializar recursos
6. **`disconnectedCallback()`**: Se llama cuando el elemento se elimina del DOM - limpiar
7. **`render()`**: Construir el innerHTML del Shadow DOM con estilos y estructura
8. **`customElements.define('tag-name', Class)`**: Registrar el componente

## 🌐 Demo en vivo

Sirve el directorio y abre `http://localhost:8000`:

```bash
cd webcomponents-3d-showcase
python3 -m http.server
# Luego abre: http://localhost:8000
```

Interactúa con el playground para cambiar:
- **Color acento** - Cambiar el color de acento
- **Velocidad 3D** - Controlar la velocidad de animación
- **Modo wireframe** - Alternar modo wireframe
- **Densidad de partículas** - Ajustar la densidad de partículas

## 🧪 Tests

```bash
npm ci
npx playwright install chromium
npm test   # unit (node --test) + Playwright con WebGL/SwiftShader
```

## 📜 Licencia


**AGPL-3.0** - Consulta el archivo [LICENSE](LICENSE) para más detalles.

## 📊 Arquitectura del componente

```mermaid
componentDiagram
    participant WC_navbar as "<wc-navbar>"
    participant WC_three as "<wc-three-hero>"
    participant WC_playground as "<wc-playground>"
    participant WC_card as "<wc-feature-card>"
    participant WC_credits as "<wc-credits-footer>"
    
    WC_navbar -->|event navigate| WC_playground
    WC_three -->|event attributechange| WC_playground
    WC_card -->|slot content| WC_playground
    
    note WC_three : Three.js + Shadow DOM\nobservedAttributes + attributeChangedCallback
    note WC_playground : Controles interactivos\nCustomEvents dispatch
```

## 📞 Referencia

- Clase original: **[DAW-MaestreCalatrava](https://github.com/DAW-MaestreCalatrava)**
- Proyecto referencia: **[WebComponents](https://github.com/DAW-MaestreCalatrava/WebComponents)**
- Este proyecto: **MihaiGabrielLaudoiu/webcomponents-3d-showcase**

## 📸 Demo

![Web Components 3D Showcase Demo](docs/demo.png)

*Screenshot de la página ejecutándose a 1440x900 con WebGL renderizado*
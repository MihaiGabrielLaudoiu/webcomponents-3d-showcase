/**
 * wc-navbar - Top navigation bar with live state
 * Web Component con Shadow DOM, observedAttributes y CustomEvents
 * Inspirado en: DAW-MaestreCalatrava/WebComponents
 */

class Navbar extends HTMLElement {
  constructor() {
    super();

    // Observar cambios de atributos para actualizar el estado
    this.observedAttributes = ['accent-color', 'show-status'];

    // Crear Shadow DOM abierto para encapsular la estructura y estilos
    this.attachShadow({ mode: 'open' });

    // Estado interno
    this._state = {
      isActive: true,
      lastUpdate: new Date().toLocaleTimeString(),
    };

    // Renderizar inicialmente
    this.render();
  }

  // Atributos que el componente observará para cambios reactivos
  static get observedAttributes() {
    return ['accent-color', 'show-status'];
  }

  // Responder a cambios de atributos observados
  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      if (name === 'accent-color') {
        this._state.accentColor = newValue || '#00d4aa';
      } else if (name === 'show-status') {
        this._state.showStatus = newValue !== 'false';
      }
      this.render();
    }
  }

  // Ejecutarse cuando el elemento se conecta al DOM
  connectedCallback() {
    this.render();
    this._setupEventListeners();
  }

  // Ejecutarse cuando el elemento se desconecta del DOM
  disconnectedCallback() {
    this._cleanupEventListeners();
  }

  // Renderizar el componente Shadow DOM
  render() {
    const accentColor = this._state.accentColor || '#00d4aa';
    const showStatus = this._state.showStatus !== false;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: "Segoe UI", Tahoma, Arial, sans-serif;
        }

        .navbar {
          background: linear-gradient(135deg, var(--bg-secondary), var(--bg));
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border-bottom: 1px solid var(--border);
          padding: 1rem 1.5rem;
        }

        .navbar-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .nav-brand {
          font-size: 1.25rem;
          font-weight: bold;
          color: var(--fg);
          text-decoration: none;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .nav-brand span {
          color: var(--accent);
        }

        .nav-links {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .nav-link {
          position: relative;
          color: var(--muted);
          text-decoration: none;
          font-size: 0.875rem;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          transition: all 0.3s ease;
        }

        .nav-link:hover {
          color: var(--fg);
          background: rgba(0, 212, 170, 0.1);
        }

        .nav-link.active {
          color: var(--bg);
          background: var(--accent);
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: rgba(0, 212, 170, 0.1);
          border-radius: 20px;
          font-size: 0.75rem;
          color: var(--accent);
        }

        .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--accent);
          animation: pulse 2s ease-in-out infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        /* Responsive */
        @media (max-width: 640px) {
          .nav-links {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: var(--bg-secondary);
            border-top: 1px solid var(--border);
            padding: 1rem;
            flex-direction: column;
            gap: 0.5rem;
          }

          .nav-links.active {
            display: flex;
          }
        }
      </style>

      <div class="navbar">
        <div class="nav-content">
          <a href="#!" class="nav-brand">
            <span>MGL</span>
            <span>WebComponents 3D</span>
          </a>

          <nav class="nav-links">
            <a href="#hero" class="nav-link">Inicio</a>
            <a href="#features" class="nav-link">Features</a>
            <a href="#playground" class="nav-link">Playground</a>
          </nav>
        </div>

        <div class="status-indicator">
          <span class="dot"></span>
          <span id="status-text">En línea</span>
        </div>
      </div>
    `;
  }

  // Configurar event listeners
  _setupEventListeners() {
    // Hacer el componente interactivo
    const navLinks = this.shadowRoot.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        this.dispatchEvent(new CustomEvent('navigate', {
          detail: { target: link.getAttribute('href') },
          bubbles: true,
          composed: true
        }));
      });
    });
  }

  _cleanupEventListeners() {
    // Limpiar listeners cuando el componente se desconecta
  }
}

// Registrar el componente personalizado
customElements.define('wc-navbar', Navbar);
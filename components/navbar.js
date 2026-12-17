/**
 * wc-navbar - Barra de navegación con estado en vivo
 */
class Navbar extends HTMLElement {
  constructor() {
    super();
    this._state = { accentColor: '#38bdf8', showStatus: true };
    this.attachShadow({ mode: 'open' });
    this._render();
  }

  static get observedAttributes() {
    return ['accent-color', 'show-status'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    if (name === 'accent-color') this._state.accentColor = newValue || '#38bdf8';
    else if (name === 'show-status') this._state.showStatus = newValue !== 'false';
    this._render();
  }

  connectedCallback() {
    if (!this.shadowRoot.querySelector('.navbar')) this._render();
    this._bind();
  }

  disconnectedCallback() {}

  _render() {
    const showStatus = this._state.showStatus;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        }
        .navbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(11, 16, 23, 0.78);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        }
        .navbar-content {
          max-width: 1160px;
          margin: 0 auto;
          padding: 12px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .nav-brand {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          color: #f8fafc;
          text-decoration: none;
          font-weight: 700;
          font-size: 15px;
          letter-spacing: -0.01em;
        }
        .brand-mark {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 9px;
          background: linear-gradient(135deg, var(--accent, #38bdf8), #a78bfa);
          color: #06121f;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.02em;
        }
        .brand-sub { color: #94a3b8; font-weight: 500; }
        .nav-links {
          display: flex;
          gap: 4px;
          align-items: center;
        }
        .nav-link {
          color: #94a3b8;
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          padding: 7px 12px;
          border-radius: 8px;
          transition: color 0.2s ease, background 0.2s ease;
        }
        .nav-link:hover {
          color: #f8fafc;
          background: rgba(148, 163, 184, 0.1);
        }
        .nav-right { display: flex; align-items: center; gap: 12px; }
        .status-indicator {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 6px 11px;
          border-radius: 999px;
          font-size: 11.5px;
          font-weight: 600;
          color: var(--accent, #38bdf8);
          background: rgba(56, 189, 248, 0.1);
          border: 1px solid rgba(56, 189, 248, 0.25);
        }
        .dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 8px #34d399;
          animation: pulse 2s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @media (max-width: 640px) {
          .nav-links { display: none; }
          .brand-sub { display: none; }
        }
      </style>
      <div class="navbar">
        <div class="navbar-content">
          <a href="#inicio" class="nav-brand">
            <span class="brand-mark">MGL</span>
            <span>WebComponents 3D</span>
            <span class="brand-sub">showcase</span>
          </a>
          <nav class="nav-links" aria-label="Navegación principal">
            <a href="#inicio" class="nav-link">Inicio</a>
            <a href="#playground" class="nav-link">Playground</a>
            <a href="#features" class="nav-link">Features</a>
          </nav>
          ${showStatus ? `
          <div class="status-indicator">
            <span class="dot"></span>
            <span id="status-text">Web Components activos</span>
          </div>` : ''}
        </div>
      </div>
    `;
  }

  _bind() {
    this.shadowRoot.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        this.dispatchEvent(new CustomEvent('navigate', {
          detail: { target: link.getAttribute('href') },
          bubbles: true,
          composed: true,
        }));
      });
    });
  }
}

if (!customElements.get('wc-navbar')) {
  customElements.define('wc-navbar', Navbar);
}

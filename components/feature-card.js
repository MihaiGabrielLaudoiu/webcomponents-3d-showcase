/**
 * wc-feature-card - Tarjeta de característica con slots nativos
 * Slots: icon, title, description, code
 */
class FeatureCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._render();
  }

  static get observedAttributes() {
    return ['titulo', 'icono', 'descripcion'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    if (name === 'titulo') this._titulo = newValue;
    else if (name === 'icono') this._icono = newValue;
    else if (name === 'descripcion') this._descripcion = newValue;
    this._render();
  }

  connectedCallback() {
    if (!this.shadowRoot.querySelector('.feature-card')) this._render();
  }

  disconnectedCallback() {}

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
          height: 100%;
        }
        .feature-card {
          height: 100%;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 20px;
          border-radius: 16px;
          background: linear-gradient(160deg, rgba(17, 25, 40, 0.9), rgba(11, 16, 23, 0.92));
          border: 1px solid rgba(148, 163, 184, 0.14);
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.22);
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
          box-sizing: border-box;
        }
        .feature-card:hover {
          transform: translateY(-4px);
          border-color: color-mix(in srgb, var(--accent, #38bdf8) 45%, transparent);
          box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(56, 189, 248, 0.08);
        }
        .card-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .card-icon {
          width: 38px;
          height: 38px;
          flex: none;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: rgba(56, 189, 248, 0.1);
          border: 1px solid rgba(56, 189, 248, 0.22);
          color: var(--accent, #38bdf8);
          font-size: 18px;
        }
        .card-icon ::slotted(svg) {
          width: 20px;
          height: 20px;
          stroke: currentColor;
          fill: none;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .card-title {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
          color: #f1f5f9;
          letter-spacing: -0.01em;
        }
        .card-title ::slotted(*) {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
          color: #f1f5f9;
        }
        .card-description {
          font-size: 13px;
          line-height: 1.55;
          color: #94a3b8;
          margin: 0;
          flex: 1;
        }
        .card-description ::slotted(*) {
          margin: 0;
          font-size: 13px;
          line-height: 1.55;
          color: #94a3b8;
        }
        .card-code {
          margin-top: 2px;
          border-radius: 10px;
          background: #05080f;
          border: 1px solid rgba(148, 163, 184, 0.14);
          padding: 10px 12px;
          overflow-x: auto;
        }
        .card-code ::slotted(*) {
          margin: 0;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 11px;
          line-height: 1.55;
          color: #7dd3fc;
          white-space: pre;
        }
        .card-code ::slotted(code) {
          color: inherit;
          font: inherit;
        }
      </style>
      <article class="feature-card">
        <div class="card-header">
          <div class="card-icon">
            <slot name="icon">${this._icono || '◆'}</slot>
          </div>
          <div class="card-title">
            <slot name="title">${this._titulo || 'Título'}</slot>
          </div>
        </div>
        <div class="card-description">
          <slot name="description">${this._descripcion || 'Descripción del componente'}</slot>
        </div>
        <div class="card-code">
          <slot name="code"><code>// ejemplo</code></slot>
        </div>
      </article>
    `;
  }
}

if (!customElements.get('wc-feature-card')) {
  customElements.define('wc-feature-card', FeatureCard);
}

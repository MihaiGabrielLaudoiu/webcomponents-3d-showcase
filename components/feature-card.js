/**
 * wc-feature-card - Reusable feature card with slots
 * Web Component reutilizable con Shadow DOM, slots y lifecycle hooks
 * Inspirado en: DAW-MaestreCalatrava/WebComponents
 */

class FeatureCard extends HTMLElement {
  constructor() {
    super();

    // Atributos observables
    this.observedAttributes = ['titulo', 'icono', 'descripcion'];

    // Shadow DOM para encapsulación
    this.attachShadow({ mode: 'open' });

    // Renderizar inicialmente
    this.render();
  }

  static get observedAttributes() {
    return ['titulo', 'icono', 'descripcion'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      if (name === 'titulo') {
        this._titulo = newValue;
      } else if (name === 'icono') {
        this._icono = newValue;
      } else if (name === 'descripcion') {
        this._descripcion = newValue;
      }
      this.render();
    }
  }

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    // Limpiar recursos si es necesario
  }

  render() {
    const titulo = this._titulo || 'Título';
    const icono = this._icono || '🔧';
    const descripcion = this._descripcion || 'Descripción del componente';

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: "Segoe UI", Tahoma, Arial, sans-serif;
        }

        .feature-card {
          background: var(--card);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 1.5rem;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .feature-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
        }

        .card-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .card-icon {
          font-size: 1.5rem;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .card-title {
          font-size: 1.1rem;
          font-weight: bold;
          color: var(--fg);
        }

        .card-description {
          font-size: 0.875rem;
          color: var(--muted);
          line-height: 1.5;
        }

        /* Slot content area */
        .slot-content {
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--border);
        }
      </style>

      <div class="feature-card">
        <div class="card-header">
          <div class="card-icon">${icono}</div>
          <div class="card-title">${titulo}</div>
        </div>

        <div class="slot-content">
          <slot name="icono"></slot>
          <slot name="titulo"></slot>
          <slot name="descripcion"></slot>
        </div>
      </div>
    `;
  }
}

// Registrar el componente personalizado
customElements.define('wc-feature-card', FeatureCard);
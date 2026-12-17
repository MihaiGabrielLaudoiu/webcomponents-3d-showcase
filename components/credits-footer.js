/**
 * wc-credits-footer - Footer with credits to the class
 * Web Component con Shadow DOM y mención explícita a DAW-MaestreCalatrava
 * Inspirado en: DAW-MaestreCalatrava/WebComponents
 */

class CreditsFooter extends HTMLElement {
  constructor() {
    super();

    // Atributos observables
    this.observedAttributes = ['show-link'];

    // Shadow DOM para encapsulación
    this.attachShadow({ mode: 'open' });

    // Estado interno
    this._showLink = true;

    this.render();
  }

  static get observedAttributes() {
    return ['show-link'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      if (name === 'show-link') {
        this._showLink = newValue !== 'false';
      }
      this.render();
    }
  }

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    // Limpiar recursos
  }

  render() {
    const showLink = this._showLink;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: "Segoe UI", Tahoma, Arial, sans-serif;
          padding: 2rem 0;
          border-top: 1px solid var(--border);
        }

        .credits-footer {
          max-width: 1200px;
          margin: 0 auto;
          padding: 1.5rem;
          background: var(--bg-secondary);
          border-radius: 12px;
          text-align: center;
        }

        .credits-text {
          font-size: 0.875rem;
          color: var(--muted);
          margin: 0;
        }

        .credits-text a {
          color: var(--accent);
          text-decoration: none;
          font-weight: bold;
          transition: text-decoration 0.3s ease;
        }

        .credits-text a:hover {
          text-decoration: underline;
        }

        .separator {
          margin: 1rem 0;
          height: 1px;
          background: var(--border);
        }

        .class-name {
          color: var(--fg);
          font-weight: bold;
          font-size: 1rem;
        }
      </style>

      <div class="credits-footer">
        <p class="credits-text">
          Desarrollado por la clase <span class="class-name">DAW-MaestreCalatrava</span> como proyecto de referencia.
        </p>
        <p class="credits-text">
          Consulta el repositorio original en:
        </p>
        <div style="margin: 1rem 0;">
          <a href="https://github.com/DAW-MaestreCalatrava/WebComponents" target="_blank" rel="noopener" class="credits-link">
            GitHub: DAW-MaestreCalatrava/WebComponents
          </a>
        </div>
        <p class="credits-text" style="font-size: 0.75rem; color: var(--muted);">
          Proyecto: webcomponents-3d-showcase por Mihai Gabriel Laudoiu
        </p>
      </div>
    `;
  }
}

// Registrar el componente personalizado
customElements.define('wc-credits-footer', CreditsFooter);
/**
 * wc-credits-footer - Footer de créditos con alto contraste
 */
class CreditsFooter extends HTMLElement {
  constructor() {
    super();
    this._showLink = true;
    this.attachShadow({ mode: 'open' });
    this._render();
  }

  static get observedAttributes() {
    return ['show-link'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    if (name === 'show-link') {
      this._showLink = newValue !== 'false';
      this._render();
    }
  }

  connectedCallback() {
    if (!this.shadowRoot.querySelector('footer')) this._render();
  }

  disconnectedCallback() {}

  _render() {
    const showLink = this._showLink;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        }
        footer {
          background: #0b1017;
          border-top: 1px solid rgba(148, 163, 184, 0.18);
          padding: 34px 20px 30px;
          color: #e2e8f0;
        }
        .inner {
          max-width: 1160px;
          margin: 0 auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          text-align: center;
        }
        .credit-main {
          margin: 0;
          font-size: 14px;
          color: #e2e8f0;
        }
        .class-name {
          color: #f8fafc;
          font-weight: 700;
        }
        .repo-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 9px 16px;
          border-radius: 999px;
          background: rgba(56, 189, 248, 0.1);
          border: 1px solid rgba(56, 189, 248, 0.35);
          color: #38bdf8;
          text-decoration: none;
          font-size: 13.5px;
          font-weight: 600;
          transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .repo-link:hover {
          background: #38bdf8;
          color: #06121f;
          border-color: #38bdf8;
        }
        .repo-link svg {
          width: 16px;
          height: 16px;
          fill: currentColor;
        }
        .credit-sub {
          margin: 0;
          font-size: 12px;
          color: #cbd5e1;
        }
        .credit-sub strong { color: #e2e8f0; }
      </style>
      <footer>
        <div class="inner">
          <p class="credit-main">
            Desarrollado por la clase <span class="class-name">DAW-MaestreCalatrava</span> como proyecto de referencia.
          </p>
          ${showLink ? `
          <a class="repo-link" href="https://github.com/DAW-MaestreCalatrava/WebComponents" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>
            github.com/DAW-MaestreCalatrava/WebComponents
          </a>` : ''}
          <p class="credit-sub">
            <strong>webcomponents-3d-showcase</strong> · Mihai Gabriel Laudoiu · Licencia AGPL-3.0
          </p>
        </div>
      </footer>
    `;
  }
}

if (!customElements.get('wc-credits-footer')) {
  customElements.define('wc-credits-footer', CreditsFooter);
}

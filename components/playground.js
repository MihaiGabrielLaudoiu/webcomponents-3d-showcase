/**
 * wc-playground - Interactive playground for Web Components attributes
 * Panel interactivo donde los usuarios pueden cambiar atributos en tiempo real
 * y ver los CustomEvents disparados
 * Inspirado en: DAW-MaestreCalatrava/WebComponents
 */

class Playground extends HTMLElement {
  constructor() {
    super();

    // Atributos observables
    this.observedAttributes = ['accent-color', 'speed', 'wireframe', 'particle-density'];

    // Estado por defecto
    this._defaultValues = {
      accentColor: '#00d4aa',
      speed: 1,
      wireframe: false,
      particleDensity: 0.5,
    };

    this._state = { ...this._defaultValues };

    this.attachShadow({ mode: 'open' });
    this.render();
  }

  static get observedAttributes() {
    return ['accent-color', 'speed', 'wireframe', 'particle-density'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      if (name === 'accent-color') {
        this._state.accentColor = newValue || '#00d4aa';
      } else if (name === 'speed') {
        this._state.speed = Math.max(0.1, Math.min(5, parseFloat(newValue) || 1));
      } else if (name === 'wireframe') {
        this._state.wireframe = newValue === 'true';
      } else if (name === 'particle-density') {
        this._state.particleDensity = Math.max(0, Math.min(1, parseFloat(newValue) || 0.5));
      }
      this.render();
    }
  }

  connectedCallback() {
    this.render();
    this._setupControls();
  }

  disconnectedCallback() {
    this._cleanupControls();
  }

  render() {
    const { accentColor, speed, wireframe, particleDensity } = this._state;

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: "Segoe UI", Tahoma, Arial, sans-serif;
        }

        .playground-panel {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .playground-panel h3 {
          margin: 0 0 1.5rem 0;
          font-size: 1.25rem;
          color: var(--fg);
          border-bottom: 1px solid var(--border);
          padding-bottom: 0.75rem;
        }

        .control-group {
          margin-bottom: 1rem;
        }

        .control-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-size: 0.875rem;
          color: var(--muted);
        }

        .control-group .range-value {
          display: flex;
          justify-content: space-between;
          margin-top: 0.25rem;
          font-size: 0.75rem;
          color: var(--muted);
        }

        .color-picker {
          width: 100%;
          height: 2rem;
          padding: 0.25rem;
          border: 1px solid var(--border);
          border-radius: 6px;
          background: var(--bg);
          color: var(--fg);
          font-family: inherit;
        }

        .slider {
          -webkit-appearance: none;
          width: 100%;
          height: 6px;
          border-radius: 3px;
          background: var(--border);
          outline: none;
        }

        .slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--accent);
          cursor: pointer;
          margin-top: -6px;
          transition: transform 0.2s ease;
        }

        .slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }

        .slider::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--accent);
          cursor: pointer;
        }

        .toggle-switch {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 20px;
          cursor: pointer;
          font-size: 0.875rem;
        }

        .toggle-switch.active {
          background: var(--accent);
          color: var(--bg);
        }

        .event-log {
          margin-top: 1rem;
          padding: 0.75rem;
          background: var(--bg);
          border: 1px solid var(--border);
          border-radius: 8px;
          max-height: 200px;
          overflow-y: auto;
          font-size: 0.75rem;
          color: var(--muted);
        }

        .event-item {
          margin: 0.25rem 0;
          display: flex;
          justify-content: space-between;
        }

        .event-name {
          font-weight: bold;
          color: var(--accent);
        }

        .event-detail {
          color: var(--muted);
        }

        /* Responsive */
        @media (max-width: 480px) {
          .playground-panel {
            padding: 1rem;
          }
        }
      </style>

      <div class="playground-panel">
        <h3>Playground interactivo</h3>

        <!-- Color acento -->
        <div class="control-group">
          <label for="accent-color">Color acento</label>
          <input type="color" id="accent-color" class="color-picker" value="${accentColor}" />
          <div class="range-value">
            <span>Personalizado</span>
            <span id="accent-color-value">${accentColor}</span>
          </div>
        </div>

        <!-- Velocidad 3D -->
        <div class="control-group">
          <label for="speed">Velocidad 3D</label>
          <input type="range" id="speed" class="slider" min="0.1" max="5" step="0.1" value="${speed}" />
          <div class="range-value">
            <span>0.1x</span>
            <span id="speed-value">${speed.toFixed(1)}x</span>
            <span>5x</span>
          </div>
        </div>

        <!-- Modo wireframe -->
        <div class="control-group">
          <label>
            <div class="toggle-switch ${wireframe ? 'active' : ''}" id="wireframe-toggle">
              <span>Modo wireframe</span>
              <span>Activado</span>
            </div>
          </label>
        </div>

        <!-- Densidad de partículas -->
        <div class="control-group">
          <label for="particle-density">Densidad de partículas</label>
          <input type="range" id="particle-density" class="slider" min="0" max="1" step="0.1" value="${particleDensity}" />
          <div class="range-value">
            <span>0.1x</span>
            <span id="particle-density-value">${particleDensity.toFixed(1)}x</span>
            <span>1.0x</span>
          </div>
        </div>

        <!-- Log de eventos CustomEvent -->
        <div class="event-log" id="event-log">
          <span>Eventos disparados: <span id="event-count">0</span></span>
        </div>
      </div>
    `;

    // Adding event listeners after render
    this._setupEventListeners();
  }

  // Configurar event listeners controles
  _setupEventListeners() {
    const self = this;

    // Color picker
    const colorInput = this.shadowRoot.querySelector('#accent-color');
    if (colorInput) {
      colorInput.addEventListener('input', (e) => {
        const color = e.target.value;
        this._state.accentColor = color;
        this.setAttribute('accent-color', color);
        this.dispatchEvent(new CustomEvent('attributechange', {
          detail: { attribute: 'accent-color', value: color },
          bubbles: true,
          composed: true
        }));
      });
    }

    // Speed slider
    const speedInput = this.shadowRoot.querySelector('#speed');
    if (speedInput) {
      speedInput.addEventListener('input', (e) => {
        const speed = parseFloat(e.target.value);
        this._state.speed = speed;
        this.setAttribute('speed', speed.toString());
        this.dispatchEvent(new CustomEvent('attributechange', {
          detail: { attribute: 'speed', value: speed },
          bubbles: true,
          composed: true
        }));
      });
    }

    // Wireframe toggle
    const toggle = this.shadowRoot.querySelector('#wireframe-toggle');
    if (toggle) {
      toggle.addEventListener('click', () => {
        this._state.wireframe = !this._state.wireframe;
        this.setAttribute('wireframe', this._state.wireframe ? 'true' : 'false');
        this.dispatchEvent(new CustomEvent('attributechange', {
          detail: { attribute: 'wireframe', value: this._state.wireframe },
          bubbles: true,
          composed: true
        }));
        toggle.classList.toggle('active', this._state.wireframe);
      });
    }

    // Particle density slider
    const densityInput = this.shadowRoot.querySelector('#particle-density');
    if (densityInput) {
      densityInput.addEventListener('input', (e) => {
        const density = parseFloat(e.target.value);
        this._state.particleDensity = density;
        this.setAttribute('particle-density', density.toString());
        this.dispatchEvent(new CustomEvent('attributechange', {
          detail: { attribute: 'particle-density', value: density },
          bubbles: true,
          composed: true
        }));
      });
    }

    // Listen for attribute changes from other components
    this.addEventListener('attributechange', (e) => {
      this._logEvent(e.detail);
    });
  }

  _logEvent(detail) {
    const eventLog = this.shadowRoot.querySelector('#event-log');
    const eventCount = this.shadowRoot.querySelector('#event-count');
    
    if (eventLog && eventCount) {
      const count = parseInt(eventCount.textContent) + 1;
      eventCount.textContent = count;
      
      const time = new Date().toLocaleTimeString();
      const eventItem = document.createElement('div');
      eventItem.className = 'event-item';
      eventItem.innerHTML = `
        <span class="event-name">${detail.attribute}</span>
        <span class="event-detail">(${detail.value})</span>
      `;
      eventLog.insertBefore(eventItem, eventLog.firstChild);
      
      // Mantener solo los últimos 10 eventos
      const items = eventLog.querySelectorAll('.event-item');
      if (items.length > 10) {
        eventLog.removeChild(items[items.length - 1]);
      }
    }
  }

  _cleanupEventListeners() {
    // Limpiar listeners
  }
}

// Registrar el componente personalizado
customElements.define('wc-playground', Playground);
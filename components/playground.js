/**
 * wc-playground - Panel de control compacto en 2 columnas
 * Izquierda: controles (swatches, sliders, geometría, wireframe)
 * Derecha: consola en vivo de CustomEvents y atributos reactivos
 */
class Playground extends HTMLElement {
  constructor() {
    super();
    this._state = {
      accentColor: '#38bdf8',
      speed: 1,
      wireframe: false,
      particleDensity: 0.5,
      geometry: 'torusknot',
    };
    this._eventCount = 0;
    this._swatches = ['#38bdf8', '#a78bfa', '#34d399', '#fb7185', '#fbbf24', '#f472b6'];
    this._geometries = [
      { id: 'torusknot', label: 'TorusKnot' },
      { id: 'icosahedron', label: 'Icosahedron' },
      { id: 'octahedron', label: 'Octahedron' },
    ];
    this.attachShadow({ mode: 'open' });
  }

  static get observedAttributes() {
    return ['accent-color', 'speed', 'wireframe', 'particle-density', 'geometry'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    if (name === 'accent-color') this._state.accentColor = newValue || '#38bdf8';
    else if (name === 'speed') {
      const v = parseFloat(newValue);
      this._state.speed = Number.isFinite(v) ? Math.max(0.1, Math.min(5, v)) : 1;
    } else if (name === 'wireframe') this._state.wireframe = newValue === 'true';
    else if (name === 'particle-density') {
      const v = parseFloat(newValue);
      this._state.particleDensity = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.5;
    } else if (name === 'geometry') this._state.geometry = newValue || 'torusknot';
    if (this.shadowRoot && this.shadowRoot.querySelector('.panel')) {
      this._syncUI();
    }
  }

  connectedCallback() {
    this._render();
    this._bind();
    this._applyState(false);
  }

  disconnectedCallback() {
    if (this._onExternal) {
      document.removeEventListener('attributechange', this._onExternal);
      this._onExternal = null;
    }
  }

  _render() {
    const s = this._state;
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
          color: #e2e8f0;
        }
        .panel {
          background: linear-gradient(160deg, rgba(17, 25, 40, 0.92), rgba(11, 16, 23, 0.94));
          border: 1px solid rgba(148, 163, 184, 0.16);
          border-radius: 18px;
          padding: 18px;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
        }
        .head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 14px;
          padding-bottom: 12px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14);
        }
        .head h2 {
          margin: 0;
          font-size: 15px;
          font-weight: 700;
          letter-spacing: 0.01em;
        }
        .head .pill {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10.5px;
          color: #94a3b8;
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 999px;
          padding: 4px 9px;
          background: rgba(15, 23, 42, 0.6);
        }
        .grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
          gap: 16px;
        }
        .controls { display: flex; flex-direction: column; gap: 12px; }
        .group label.title,
        .group .title {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #94a3b8;
          margin-bottom: 7px;
          font-weight: 600;
        }
        .title .val {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          color: var(--accent, #38bdf8);
          font-size: 11px;
          letter-spacing: 0;
        }
        .swatches {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          align-items: center;
        }
        .swatch {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 2px solid transparent;
          cursor: pointer;
          padding: 0;
          box-shadow: inset 0 0 0 2px rgba(7, 11, 20, 0.85);
          transition: transform 0.15s ease, border-color 0.15s ease;
        }
        .swatch:hover { transform: scale(1.12); }
        .swatch.active {
          border-color: #f8fafc;
          transform: scale(1.1);
        }
        .color-custom {
          width: 30px;
          height: 26px;
          border: 1px dashed rgba(148, 163, 184, 0.45);
          border-radius: 7px;
          background: transparent;
          cursor: pointer;
          padding: 0;
        }
        input[type="range"] {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          height: 5px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.22);
          outline: none;
          accent-color: var(--accent, #38bdf8);
        }
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          background: var(--accent, #38bdf8);
          border: 2px solid #0b1017;
          cursor: pointer;
          box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.25);
        }
        input[type="range"]::-moz-range-thumb {
          width: 13px;
          height: 13px;
          border-radius: 50%;
          background: var(--accent, #38bdf8);
          border: 2px solid #0b1017;
          cursor: pointer;
        }
        .range-scale {
          display: flex;
          justify-content: space-between;
          font-size: 10px;
          color: #64748b;
          margin-top: 4px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        }
        .segmented {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 5px;
          background: rgba(2, 6, 12, 0.55);
          padding: 4px;
          border-radius: 10px;
          border: 1px solid rgba(148, 163, 184, 0.14);
        }
        .seg-btn {
          appearance: none;
          border: 0;
          border-radius: 7px;
          padding: 7px 4px;
          font-size: 11px;
          font-weight: 600;
          background: transparent;
          color: #94a3b8;
          cursor: pointer;
          transition: background 0.15s ease, color 0.15s ease;
          font-family: inherit;
        }
        .seg-btn:hover { color: #e2e8f0; }
        .seg-btn.active {
          background: var(--accent, #38bdf8);
          color: #06121f;
        }
        .toggle-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding: 8px 10px;
          border-radius: 10px;
          background: rgba(2, 6, 12, 0.45);
          border: 1px solid rgba(148, 163, 184, 0.14);
        }
        .toggle-row span { font-size: 12.5px; color: #cbd5e1; }
        .switch {
          position: relative;
          width: 38px;
          height: 21px;
          border-radius: 999px;
          background: rgba(148, 163, 184, 0.28);
          border: 0;
          cursor: pointer;
          padding: 0;
          transition: background 0.2s ease;
          flex: none;
        }
        .switch::after {
          content: "";
          position: absolute;
          top: 3px;
          left: 3px;
          width: 15px;
          height: 15px;
          border-radius: 50%;
          background: #f8fafc;
          transition: transform 0.2s ease;
        }
        .switch.active { background: var(--accent, #38bdf8); }
        .switch.active::after { transform: translateX(17px); background: #06121f; }
        .console {
          display: flex;
          flex-direction: column;
          background: #05080f;
          border: 1px solid rgba(148, 163, 184, 0.16);
          border-radius: 12px;
          overflow: hidden;
          min-height: 240px;
        }
        .console-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 8px 11px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.12);
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10.5px;
          color: #94a3b8;
          background: rgba(15, 23, 42, 0.5);
        }
        .console-head .count { color: var(--accent, #38bdf8); }
        .attrs {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
          padding: 8px 10px;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1);
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10px;
        }
        .attr-chip {
          color: #cbd5e1;
          background: rgba(148, 163, 184, 0.1);
          border: 1px solid rgba(148, 163, 184, 0.14);
          padding: 2px 6px;
          border-radius: 5px;
        }
        .attr-chip b { color: var(--accent, #38bdf8); font-weight: 600; }
        .log {
          flex: 1;
          overflow-y: auto;
          max-height: 190px;
          padding: 8px 10px;
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          font-size: 10.5px;
          line-height: 1.65;
          color: #94a3b8;
        }
        .log .empty { color: #64748b; }
        .event-item {
          display: flex;
          gap: 6px;
          align-items: baseline;
          padding: 2px 0;
          border-bottom: 1px dashed rgba(148, 163, 184, 0.08);
        }
        .event-item .time { color: #475569; flex: none; }
        .event-item .name { color: var(--accent, #38bdf8); font-weight: 600; }
        .event-item .detail { color: #cbd5e1; overflow-wrap: anywhere; }
        @media (max-width: 720px) {
          .grid { grid-template-columns: 1fr; }
        }
      </style>
      <div class="panel">
        <div class="head">
          <h2>Playground reactivo</h2>
          <span class="pill">&lt;wc-playground&gt;</span>
        </div>
        <div class="grid">
          <div class="controls">
            <div class="group">
              <div class="title"><span>Color acento</span><span class="val" id="color-val">${s.accentColor}</span></div>
              <div class="swatches" id="swatches">
                ${this._swatches.map(c => `<button type="button" class="swatch" data-color="${c}" style="background:${c}" aria-label="Color ${c}"></button>`).join('')}
                <input type="color" id="accent-color" class="color-custom" value="${s.accentColor}" aria-label="Color personalizado" />
              </div>
            </div>
            <div class="group">
              <div class="title"><span>Velocidad 3D</span><span class="val" id="speed-val">${s.speed.toFixed(1)}x</span></div>
              <input type="range" id="speed" min="0.1" max="3" step="0.1" value="${s.speed}" />
              <div class="range-scale"><span>0.1x</span><span>3.0x</span></div>
            </div>
            <div class="group">
              <div class="title"><span>Densidad de partículas</span><span class="val" id="density-val">${Math.round(s.particleDensity * 100)}%</span></div>
              <input type="range" id="particle-density" min="0" max="1" step="0.05" value="${s.particleDensity}" />
              <div class="range-scale"><span>700</span><span>1500 partículas</span></div>
            </div>
            <div class="group">
              <div class="title"><span>Geometría</span></div>
              <div class="segmented" id="geometry">
                ${this._geometries.map(g => `<button type="button" class="seg-btn" data-geometry="${g.id}">${g.label}</button>`).join('')}
              </div>
            </div>
            <div class="toggle-row">
              <span>Modo wireframe</span>
              <button type="button" class="switch" id="wireframe-toggle" role="switch" aria-label="Modo wireframe"></button>
            </div>
          </div>
          <div class="console">
            <div class="console-head">
              <span>CustomEvents · attributechange</span>
              <span>eventos: <span class="count" id="event-count">0</span></span>
            </div>
            <div class="attrs" id="attrs">
              <span class="attr-chip">color=<b>${s.accentColor}</b></span>
              <span class="attr-chip">speed=<b>${s.speed.toFixed(1)}</b></span>
              <span class="attr-chip">wireframe=<b>${s.wireframe}</b></span>
              <span class="attr-chip">density=<b>${s.particleDensity.toFixed(2)}</b></span>
              <span class="attr-chip">geometry=<b>${s.geometry}</b></span>
            </div>
            <div class="log" id="event-log">
              <div class="empty">Interactúa con los controles para ver los atributos reactivos y los CustomEvent emitidos…</div>
            </div>
          </div>
        </div>
      </div>
    `;
    this._syncUI();
  }

  _bind() {
    const root = this.shadowRoot;

    root.querySelectorAll('.swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        this._update('accent-color', btn.dataset.color, btn.dataset.color);
      });
    });

    const colorInput = root.querySelector('#accent-color');
    colorInput.addEventListener('input', e => {
      this._update('accent-color', e.target.value, e.target.value);
    });

    const speedInput = root.querySelector('#speed');
    speedInput.addEventListener('input', e => {
      const speed = parseFloat(e.target.value);
      this._update('speed', speed.toString(), speed);
    });

    const densityInput = root.querySelector('#particle-density');
    densityInput.addEventListener('input', e => {
      const density = parseFloat(e.target.value);
      this._update('particle-density', density.toString(), density);
    });

    root.querySelectorAll('.seg-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this._update('geometry', btn.dataset.geometry, btn.dataset.geometry);
      });
    });

    root.querySelector('#wireframe-toggle').addEventListener('click', () => {
      const next = !this._state.wireframe;
      this._update('wireframe', next ? 'true' : 'false', next);
    });

    this._onExternal = e => {
      if (e.target === this) return;
      const detail = e.detail;
      if (detail && detail.attribute) this._logEvent(detail.attribute, detail.value, detail.source || 'external');
    };
    document.addEventListener('attributechange', this._onExternal);
  }

  _update(attribute, attrValue, stateValue) {
    if (attribute === 'accent-color') this._state.accentColor = stateValue;
    else if (attribute === 'speed') this._state.speed = stateValue;
    else if (attribute === 'wireframe') this._state.wireframe = stateValue;
    else if (attribute === 'particle-density') this._state.particleDensity = stateValue;
    else if (attribute === 'geometry') this._state.geometry = stateValue;

    this.setAttribute(attribute, attrValue);
    this._applyState(true);
    this.dispatchEvent(new CustomEvent('attributechange', {
      detail: { attribute, value: stateValue },
      bubbles: true,
      composed: true,
    }));
    this._logEvent(attribute, stateValue, 'local');
  }

  _applyState(broadcast) {
    const s = this._state;
    document.documentElement.style.setProperty('--accent', s.accentColor);
    document.documentElement.style.setProperty('--glow', s.accentColor + '55');
    const hero = document.querySelector('wc-three-hero');
    if (hero) {
      hero.setAttribute('color', s.accentColor);
      hero.setAttribute('speed', s.speed.toString());
      hero.setAttribute('wireframe', s.wireframe ? 'true' : 'false');
      hero.setAttribute('particle-density', s.particleDensity.toString());
      hero.setAttribute('geometry', s.geometry);
    }
    if (this.shadowRoot && this.shadowRoot.querySelector('.panel')) this._syncUI();
    if (broadcast) {
      // El evento document-level permite sincronizar otros componentes
      this.dispatchEvent(new CustomEvent('playground-state', {
        detail: { ...s },
        bubbles: true,
        composed: true,
      }));
    }
  }

  _syncUI() {
    const root = this.shadowRoot;
    if (!root) return;
    const s = this._state;
    const colorVal = root.querySelector('#color-val');
    if (colorVal) colorVal.textContent = s.accentColor;
    const speedVal = root.querySelector('#speed-val');
    if (speedVal) speedVal.textContent = `${s.speed.toFixed(1)}x`;
    const densityVal = root.querySelector('#density-val');
    if (densityVal) densityVal.textContent = `${Math.round(s.particleDensity * 100)}%`;

    root.querySelectorAll('.swatch').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.color.toLowerCase() === s.accentColor.toLowerCase());
    });
    const colorInput = root.querySelector('#accent-color');
    if (colorInput && colorInput.value.toLowerCase() !== s.accentColor.toLowerCase()) colorInput.value = s.accentColor;
    const speedInput = root.querySelector('#speed');
    if (speedInput && parseFloat(speedInput.value) !== s.speed) speedInput.value = s.speed;
    const densityInput = root.querySelector('#particle-density');
    if (densityInput && parseFloat(densityInput.value) !== s.particleDensity) densityInput.value = s.particleDensity;
    root.querySelectorAll('.seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.geometry === s.geometry);
    });
    const toggle = root.querySelector('#wireframe-toggle');
    if (toggle) {
      toggle.classList.toggle('active', s.wireframe);
      toggle.setAttribute('aria-checked', String(s.wireframe));
    }
    const attrs = root.querySelector('#attrs');
    if (attrs) {
      attrs.innerHTML = `
        <span class="attr-chip">color=<b>${s.accentColor}</b></span>
        <span class="attr-chip">speed=<b>${s.speed.toFixed(1)}</b></span>
        <span class="attr-chip">wireframe=<b>${s.wireframe}</b></span>
        <span class="attr-chip">density=<b>${s.particleDensity.toFixed(2)}</b></span>
        <span class="attr-chip">geometry=<b>${s.geometry}</b></span>
      `;
    }
  }

  _logEvent(attribute, value, source) {
    const log = this.shadowRoot.querySelector('#event-log');
    const countEl = this.shadowRoot.querySelector('#event-count');
    if (!log || !countEl) return;

    this._eventCount++;
    countEl.textContent = String(this._eventCount);

    const empty = log.querySelector('.empty');
    if (empty) empty.remove();

    const item = document.createElement('div');
    item.className = 'event-item';
    const time = new Date().toLocaleTimeString();
    item.innerHTML = `
      <span class="time">${time}</span>
      <span class="name">${attribute}</span>
      <span class="detail">= ${value}${source ? ` · ${source}` : ''}</span>
    `;
    log.prepend(item);
    const items = log.querySelectorAll('.event-item');
    if (items.length > 18) items[items.length - 1].remove();
  }
}

if (!customElements.get('wc-playground')) {
  customElements.define('wc-playground', Playground);
}

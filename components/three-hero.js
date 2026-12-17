/**
 * wc-three-hero - Escena Three.js interactiva con Shadow DOM
 * Three.js se importa localmente desde vendor/ (sin CDN).
 */
import * as THREE from '../vendor/three/three.module.min.js';

const GEOMETRY_BUILDERS = {
  torusknot: () => new THREE.TorusKnotGeometry(1.02, 0.32, 180, 32),
  icosahedron: () => new THREE.IcosahedronGeometry(1.45, 1),
  octahedron: () => new THREE.OctahedronGeometry(1.55, 2),
};

class ThreeHero extends HTMLElement {
  constructor() {
    super();
    this._speed = 1;
    this._color = '#38bdf8';
    this._wireframe = false;
    this._particleDensity = 0.5;
    this._geometryName = 'torusknot';

    this._renderer = null;
    this._scene = null;
    this._camera = null;
    this._shapeGroup = null;
    this._mesh = null;
    this._wireMesh = null;
    this._rings = [];
    this._particles = null;
    this._raf = null;
    this._resizeObserver = null;
    this._clock = null;

    this._rot = { x: 0.25, y: 0 };
    this._drag = { active: false, lastX: 0, lastY: 0, velX: 0, velY: 0 };
    this._pointer = { x: 0, y: 0 };
    this._parallax = { x: 0, y: 0 };
    this._fps = { frames: 0, last: 0 };

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onDragMove = this._onDragMove.bind(this);
    this._tick = this._tick.bind(this);

    this.attachShadow({ mode: 'open' });
    this._render();
  }

  static get observedAttributes() {
    return ['speed', 'color', 'wireframe', 'particle-density', 'geometry'];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue === newValue) return;
    switch (name) {
      case 'speed': {
        const v = parseFloat(newValue);
        this._speed = Number.isFinite(v) ? Math.max(0.1, Math.min(5, v)) : 1;
        break;
      }
      case 'color':
        this._color = newValue || '#38bdf8';
        this._applyColor();
        break;
      case 'wireframe':
        this._wireframe = newValue === 'true' || newValue === '';
        this._applyWireframe();
        break;
      case 'particle-density': {
        const d = parseFloat(newValue);
        this._particleDensity = Number.isFinite(d) ? Math.max(0, Math.min(1, d)) : 0.5;
        if (this._scene) this._buildParticles();
        break;
      }
      case 'geometry': {
        const g = (newValue || 'torusknot').toLowerCase();
        this._geometryName = GEOMETRY_BUILDERS[g] ? g : 'torusknot';
        if (this._scene) this._buildShape();
        break;
      }
    }
  }

  connectedCallback() {
    this._initThree();
  }

  disconnectedCallback() {
    this._cleanupThree();
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          height: 100%;
          min-height: 320px;
          font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        }
        .stage {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 18px;
          overflow: hidden;
          background:
            radial-gradient(circle at 30% 25%, rgba(56, 189, 248, 0.18), transparent 55%),
            radial-gradient(circle at 75% 80%, rgba(167, 139, 250, 0.16), transparent 55%),
            #070b14;
        }
        canvas {
          display: block;
          width: 100%;
          height: 100%;
          cursor: grab;
          touch-action: none;
        }
        canvas:active { cursor: grabbing; }
        .hud {
          position: absolute;
          top: 14px;
          right: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 7px 12px;
          border-radius: 999px;
          background: rgba(7, 11, 20, 0.62);
          border: 1px solid rgba(148, 163, 184, 0.25);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          color: #e2e8f0;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.02em;
          pointer-events: none;
        }
        .hud .dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #34d399;
          box-shadow: 0 0 10px #34d399;
          animation: pulse 2s ease-in-out infinite;
        }
        .hud .sep { opacity: 0.35; }
        .hud .status { color: var(--accent, #38bdf8); }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.35; }
        }
        .hint {
          position: absolute;
          left: 16px;
          bottom: 14px;
          font-size: 11.5px;
          color: rgba(226, 232, 240, 0.68);
          background: rgba(7, 11, 20, 0.55);
          border: 1px solid rgba(148, 163, 184, 0.18);
          border-radius: 999px;
          padding: 6px 12px;
          backdrop-filter: blur(10px);
          pointer-events: none;
        }
        .fallback {
          position: absolute;
          inset: 0;
          display: none;
          align-items: center;
          justify-content: center;
          padding: 24px;
          text-align: center;
          color: #94a3b8;
          font-size: 14px;
        }
        :host([data-fallback]) .fallback { display: flex; }
        @media (prefers-reduced-motion: reduce) {
          .hud .dot { animation: none; }
        }
      </style>
      <div class="stage">
        <canvas part="canvas" aria-label="Escena 3D interactiva Three.js"></canvas>
        <div class="hud" part="hud">
          <span class="dot"></span>
          <span id="fps">-- FPS</span>
          <span class="sep">·</span>
          <span class="status" id="status">WebGL · Three.js</span>
        </div>
        <div class="hint">Arrastra para rotar · mueve el ratón para parallax</div>
        <div class="fallback">WebGL no está disponible en este navegador.</div>
      </div>
    `;
  }

  _initThree() {
    if (this._renderer) return;
    const canvas = this.shadowRoot.querySelector('canvas');
    const stage = this.shadowRoot.querySelector('.stage');

    try {
      this._renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch (err) {
      this.setAttribute('data-fallback', '');
      return;
    }

    const rect = stage.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width || 800));
    const height = Math.max(1, Math.round(rect.height || 520));

    this._renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this._renderer.setSize(width, height, false);
    this._renderer.outputColorSpace = THREE.SRGBColorSpace;
    this._renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this._renderer.toneMappingExposure = 1.15;

    this._scene = new THREE.Scene();
    this._scene.background = new THREE.Color(0x070b14);
    this._scene.fog = new THREE.FogExp2(0x070b14, 0.055);

    this._camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this._camera.position.set(0, 0.25, 6.4);
    this._camera.lookAt(0, 0, 0);

    this._clock = new THREE.Clock();
    this._fps.last = performance.now();
    this._fps.frames = 0;

    // Iluminación luminosa con acentos
    const ambient = new THREE.AmbientLight(0x8fa3c8, 0.75);
    this._scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 6, 7);
    this._scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(this._color), 1.4);
    rimLight.position.set(-6, -2, -4);
    this._scene.add(rimLight);
    this._rimLight = rimLight;

    this._pointLightA = new THREE.PointLight(new THREE.Color(this._color), 55, 25, 2);
    this._pointLightA.position.set(3.2, 2.2, 3.5);
    this._scene.add(this._pointLightA);

    this._pointLightB = new THREE.PointLight(new THREE.Color(0xa78bfa), 45, 25, 2);
    this._pointLightB.position.set(-3.4, -2.4, 2.8);
    this._scene.add(this._pointLightB);

    this._buildRings();
    this._buildShape();
    this._buildParticles();

    // Eventos de interacción
    canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onDragMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointercancel', this._onPointerUp);
    stage.addEventListener('pointermove', this._onPointerMove);
    stage.addEventListener('pointerleave', () => {
      this._pointer.x = 0;
      this._pointer.y = 0;
    });

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this._onResize());
      this._resizeObserver.observe(stage);
    } else {
      this._onWindowResize = () => this._onResize();
      window.addEventListener('resize', this._onWindowResize);
    }

    this._raf = requestAnimationFrame(this._tick);
  }

  _buildShape() {
    if (!this._scene) return;
    if (this._shapeGroup) {
      this._scene.remove(this._shapeGroup);
      this._shapeGroup.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }

    const builder = GEOMETRY_BUILDERS[this._geometryName] || GEOMETRY_BUILDERS.torusknot;
    const geometry = builder();

    this._shapeGroup = new THREE.Group();

    const solidMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this._color),
      metalness: 0.45,
      roughness: 0.22,
      flatShading: true,
      emissive: new THREE.Color(this._color).multiplyScalar(0.12),
      wireframe: this._wireframe,
    });
    this._mesh = new THREE.Mesh(geometry, solidMaterial);
    this._shapeGroup.add(this._mesh);

    const wireMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(this._color).lerp(new THREE.Color(0xffffff), 0.55),
      wireframe: true,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    this._wireMesh = new THREE.Mesh(geometry, wireMaterial);
    this._wireMesh.scale.setScalar(1.015);
    this._shapeGroup.add(this._wireMesh);

    this._shapeGroup.rotation.set(this._rot.x, this._rot.y, 0);
    this._scene.add(this._shapeGroup);
  }

  _buildRings() {
    const ringSpecs = [
      { radius: 2.15, tube: 0.012, color: this._color, rx: Math.PI / 2.2, rz: 0.3 },
      { radius: 2.55, tube: 0.009, color: 0xa78bfa, rx: Math.PI / 3.1, rz: -0.6 },
      { radius: 1.8, tube: 0.008, color: 0xffffff, rx: -Math.PI / 2.6, rz: 0.9 },
    ];
    this._rings = ringSpecs.map(spec => {
      const geo = new THREE.TorusGeometry(spec.radius, spec.tube, 8, 180);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(spec.color),
        transparent: true,
        opacity: 0.55,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = spec.rx;
      ring.rotation.z = spec.rz;
      ring.userData = { baseRx: spec.rx, baseRz: spec.rz, speed: 0.25 + Math.random() * 0.4 };
      this._scene.add(ring);
      return ring;
    });
  }

  _buildParticles() {
    if (!this._scene) return;
    if (this._particles) {
      this._scene.remove(this._particles);
      this._particles.geometry.dispose();
      this._particles.material.dispose();
    }

    // Siempre 700..1500 partículas (>= 600) con profundidad real
    const count = Math.round(700 + this._particleDensity * 800);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const accent = new THREE.Color(this._color);
    const secondary = new THREE.Color(0xa78bfa);
    const white = new THREE.Color(0xffffff);

    for (let i = 0; i < count; i++) {
      const r = 2.6 + Math.pow(Math.random(), 0.65) * 7.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.75;
      positions[i * 3 + 2] = r * Math.cos(phi);

      const pick = Math.random();
      const c = pick < 0.5 ? accent : pick < 0.78 ? secondary : white;
      const dim = 0.55 + Math.random() * 0.45;
      colors[i * 3] = c.r * dim;
      colors[i * 3 + 1] = c.g * dim;
      colors[i * 3 + 2] = c.b * dim;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.055,
      sizeAttenuation: true,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this._particles = new THREE.Points(geo, mat);
    this._particles.rotation.z = 0.15;
    this._scene.add(this._particles);
  }

  _applyColor() {
    const color = new THREE.Color(this._color);
    if (this._mesh) {
      this._mesh.material.color.copy(color);
      this._mesh.material.emissive.copy(color).multiplyScalar(0.12);
      this._wireMesh.material.color.copy(color).lerp(new THREE.Color(0xffffff), 0.55);
    }
    if (this._rimLight) this._rimLight.color.copy(color);
    if (this._pointLightA) this._pointLightA.color.copy(color);
    if (this._rings && this._rings[0]) this._rings[0].material.color.copy(color);
    if (this._particles) this._buildParticles();
    const hud = this.shadowRoot && this.shadowRoot.querySelector('.status');
    if (hud) hud.style.color = this._color;
  }

  _applyWireframe() {
    if (this._mesh) {
      this._mesh.material.wireframe = this._wireframe;
      this._mesh.material.needsUpdate = true;
    }
    if (this._wireMesh) {
      this._wireMesh.visible = true;
      this._wireMesh.material.opacity = this._wireframe ? 0.12 : 0.28;
    }
  }

  _onPointerMove(e) {
    const rect = this.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this._pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  }

  _onPointerDown(e) {
    this._drag.active = true;
    this._drag.lastX = e.clientX;
    this._drag.lastY = e.clientY;
    this._drag.velX = 0;
    this._drag.velY = 0;
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch (_) { /* noop */ }
  }

  _onDragMove(e) {
    if (!this._drag.active) return;
    const dx = e.clientX - this._drag.lastX;
    const dy = e.clientY - this._drag.lastY;
    this._drag.lastX = e.clientX;
    this._drag.lastY = e.clientY;
    this._drag.velX = dx * 0.007;
    this._drag.velY = dy * 0.006;
    this._rot.y += this._drag.velX;
    this._rot.x = Math.max(-1.25, Math.min(1.25, this._rot.x + this._drag.velY));
  }

  _onPointerUp() {
    this._drag.active = false;
  }

  _onResize() {
    if (!this._renderer || !this._camera) return;
    const stage = this.shadowRoot.querySelector('.stage');
    const width = Math.max(1, stage.clientWidth);
    const height = Math.max(1, stage.clientHeight);
    this._renderer.setSize(width, height, false);
    this._camera.aspect = width / height;
    this._camera.updateProjectionMatrix();
  }

  _tick(now) {
    this._raf = requestAnimationFrame(this._tick);
    if (!this._renderer || !this._scene || !this._camera) return;

    const dt = Math.min(this._clock.getDelta(), 0.05);
    const speed = this._speed;
    const t = now * 0.001;

    // Rotación automática + inercia del arrastre
    if (!this._drag.active) {
      this._rot.y += 0.22 * speed * dt + this._drag.velX;
      this._rot.x += this._drag.velY * 0.4;
      this._drag.velX *= 0.94;
      this._drag.velY *= 0.9;
      // Retorno suave de X hacia una inclinación agradable
      this._rot.x += (0.22 - this._rot.x) * 0.012 * speed;
    }
    if (this._shapeGroup) {
      this._shapeGroup.rotation.y = this._rot.y;
      this._shapeGroup.rotation.x = this._rot.x;
      this._shapeGroup.position.y = Math.sin(t * 0.9 * speed) * 0.1;
    }

    if (this._rings) {
      this._rings.forEach((ring, i) => {
        ring.rotation.z += (0.18 + i * 0.08) * ring.userData.speed * speed * dt;
        ring.rotation.x = ring.userData.baseRx + Math.sin(t * 0.35 * speed + i) * 0.18;
        ring.rotation.y += 0.12 * speed * dt;
      });
    }

    if (this._particles) {
      this._particles.rotation.y += 0.035 * speed * dt;
      this._particles.rotation.x = Math.sin(t * 0.15) * 0.12;
    }

    // Parallax suave de cámara y luces
    this._parallax.x += (this._pointer.x - this._parallax.x) * 0.045;
    this._parallax.y += (this._pointer.y - this._parallax.y) * 0.045;
    this._camera.position.x = this._parallax.x * 0.7;
    this._camera.position.y = 0.25 - this._parallax.y * 0.45 + Math.sin(t * 0.5) * 0.05;
    this._camera.lookAt(0, 0.05, 0);

    if (this._pointLightA) {
      this._pointLightA.position.x = Math.cos(t * 0.8) * 3.6;
      this._pointLightA.position.z = Math.sin(t * 0.8) * 3.6;
      this._pointLightA.position.y = 2.2 + Math.sin(t * 1.1) * 1.2;
    }
    if (this._pointLightB) {
      this._pointLightB.position.x = Math.cos(t * 0.6 + Math.PI) * 3.9;
      this._pointLightB.position.z = Math.sin(t * 0.6 + Math.PI) * 3.4;
    }

    this._renderer.render(this._scene, this._camera);

    // Medidor FPS
    this._fps.frames++;
    if (now - this._fps.last >= 500) {
      const fps = Math.round((this._fps.frames * 1000) / (now - this._fps.last));
      const fpsEl = this.shadowRoot.querySelector('#fps');
      if (fpsEl) fpsEl.textContent = `${fps} FPS`;
      this._fps.last = now;
      this._fps.frames = 0;
    }
  }

  _cleanupThree() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    const canvas = this.shadowRoot && this.shadowRoot.querySelector('canvas');
    if (canvas) canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onDragMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointercancel', this._onPointerUp);
    if (this._onWindowResize) window.removeEventListener('resize', this._onWindowResize);

    if (this._scene) {
      this._scene.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material.dispose();
        }
      });
    }
    if (this._renderer) {
      this._renderer.dispose();
      this._renderer = null;
    }
    this._scene = null;
    this._camera = null;
  }

  getRenderer() { return this._renderer; }
  getScene() { return this._scene; }
  getCamera() { return this._camera; }
}

if (!customElements.get('wc-three-hero')) {
  customElements.define('wc-three-hero', ThreeHero);
}

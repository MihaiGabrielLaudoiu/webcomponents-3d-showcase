/**
 * wc-three-hero - Three.js hero component with Shadow DOM
 * Web Component con Three.js, controles interactivos y atributos observables
 * Inspirado en: DAW-MaestreCalatrava/WebComponents
 */

class ThreeHero extends HTMLElement {
  constructor() {
    super();

    // Atributos observables para controlar el componente
    this.observedAttributes = ['speed', 'color', 'wireframe', 'particle-density'];

    // Valores por defecto
    this._defaultSpeed = 1;
    this._speed = this._defaultSpeed;
    this._color = '#00d4aa';
    this._wireframe = false;
    this._particleDensity = 0.5;

    // Shadow DOM para encapsulación
    this.attachShadow({ mode: 'open' });

    // Referencias a la escena y el renderer
    this._renderer = null;
    this._scene = null;
    this._camera = null;
    this._controls = null;
    this._particles = null;

    this.render();
  }

  // Atributos observados por el componente
  static get observedAttributes() {
    return ['speed', 'color', 'wireframe', 'particle-density'];
  }

  // Manejar cambios de atributos
  attributeChangedCallback(name, oldValue, newValue) {
    switch (name) {
      case 'speed':
        this._speed = parseFloat(newValue) || this._defaultSpeed;
        break;
      case 'color':
        this._color = newValue || '#00d4aa';
        break;
      case 'wireframe':
        this._wireframe = newValue === 'true';
        break;
      case 'particle-density':
        this._particleDensity = Math.max(0, Math.min(1, parseFloat(newValue) || 0.5));
        break;
    }
    this.render();
  }

  // Conectado al DOM - inicializar Three.js
  connectedCallback() {
    this._initThree();
    this.render();
    this._setupAttributeObservers();
  }

  // Desconectado del DOM - limpiar
  disconnectedCallback() {
    this._cleanupThree();
  }

  // Inicializar Three.js
  _initThree() {
    // Crear el canvas dentro del Shadow DOM
    const canvas = document.createElement('canvas');
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          height: 100%;
        }

        .three-wrapper {
          width: 100%;
          height: 100%;
          background: var(--bg-secondary);
        }

        canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
      </style>
      <div class="three-wrapper"><canvas id="three-canvas"></canvas></div>
    `;

    // Inicializar WebGL renderer
    try {
      this._renderer = new THREE.WebGLRenderer({ canvas: this.shadowRoot.querySelector('#three-canvas'), antialias: true });
      this._renderer.setPixelRatio(window.devicePixelRatio);
      this._renderer.setSize(this.shadowRoot.querySelector('.three-wrapper').clientWidth, this.shadowRoot.querySelector('.three-wrapper').clientHeight);

      // Crear escena
      this._scene = new THREE.Scene();
      this._scene.background = new THREE.Color(0x0a0a15);

      // Crear cámara
      this._camera = new THREE.PerspectiveCamera(75, this._renderer.domElement.clientWidth / this._renderer.domElement.clientHeight, 0.1, 1000);
      this._camera.position.set(0, 2, 5);

      // Controles de órbita
      this._controls = new THREE.OrbitControls(this._camera, this._renderer.domElement);
      this._controls.enableDamping = true;
      this._controls.dampingFactor = 0.05;

      // Crear geometría 3D - icosaedro con partículas
      this._createScene();

      // Manejar redimensionamiento
      window.addEventListener('resize', () => this._onResize());
    } catch (e) {
      // WebGL no disponible - mostrar fallback
      this.shadowRoot.innerHTML += `<p style="color: var(--muted); padding: 2rem; text-align: center;">WebGL no disponible en este dispositivo</p>`;
    }
  }

  // Crear la escena 3D con geometría y partículas
  _createScene() {
    // Ícono principal - Icosaedro
    const geometry = new THREE.IcosahedronGeometry(1, 1);
    const material = new THREE.MeshStandardMaterial({
      color: this._color,
      wireframe: this._wireframe,
    });
    const mainMesh = new THREE.Mesh(geometry, material);
    mainMesh.position.y = 1;
    this._scene.add(mainMesh);

    // Luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this._scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    this._scene.add(directionalLight);

    // Punto de luz dinámico
    const pointLight = new THREE.PointLight(this._color, 0.5, 10);
    pointLight.position.set(0, 2, 0);
    this._scene.add(pointLight);

    // Campo de partículas
    const particleCount = Math.max(100, Math.min(2000, Math.floor(500 / this._particleDensity)));
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSizes = new Float32Array(particleCount);

    for (let i = 0; i < particleCount * 3; i++) {
      particlePositions[i] = (Math.random() - 0.5) * 10;
    }
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.1,
      color: this._color,
      transparent: true,
      opacity: 0.6,
    });

    this._particles = new THREE.Points(particleGeometry, particleMaterial);
    this._scene.add(this._particles);
  }

  // Manejar redimensionamiento de la ventana
  _onResize() {
    if (this._renderer && this._camera) {
      const wrapper = this.shadowRoot.querySelector('.three-wrapper');
      const width = wrapper.clientWidth;
      const height = wrapper.clientHeight;
      
      this._renderer.setSize(width, height);
      this._camera.aspect = width / height;
      this._camera.updateProjectionMatrix();
    }
  }

  // Configurar observers para atributos
  _setupAttributeObservers() {
    // Observar cambios en el atributo speed mediante mutation observer
    this._observer = new MutationObserver(() => {
      this.render();
    });
    
    this._observer.observe(this, {
      attributes: true,
      attributeFilter: ['speed', 'color', 'wireframe', 'particle-density']
    });
  }

  // Limpiar Three.js recursos
  _cleanupThree() {
    if (this._controls) {
      this._controls.dispose();
    }
    if (this._renderer) {
      this._renderer.dispose();
      this._renderer.forceContextLoss();
    }
    if (this._observer) {
      this._observer.disconnect();
    }
    
    // Limpiar listeners de resize
    window.removeEventListener('resize', () => this._onResize());
  }

  // Renderizar la escena Three.js
  render() {
    if (!this._renderer || !this._scene || !this._camera) return;

    // Actualizar material del icosaedro
    const meshes = this._scene.children.filter(c => c.isMesh);
    meshes.forEach(mesh => {
      mesh.material.color.set(this._color);
      mesh.material.wireframe = this._wireframe;
    });

    // Actualizar partículas
    if (this._particles) {
      const particleCount = this._particles.count;
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        // Animación sutil de partículas
        this._particles.geometry.attributes.position.ray3.value[i3] += 0.01 * this._speed;
        this._particles.geometry.attributes.position.ray3.value[i3 + 1] += 0.005 * this._speed;
        this._particles.geometry.attributes.position.ray3.value[i3 + 2] += 0.003 * this._speed;
      }
      this._particles.geometry.attributes.position.needsUpdate = true;
    }

    // Rotar el icosaedro
    this._scene.children.forEach(child => {
      if (child.isMesh) {
        child.rotation.y += 0.005 * this._speed;
        child.rotation.x += 0.002 * this._speed;
      }
    });

    // Actualizar controles
    this._controls.update();

    // Renderizar
    this._renderer.render(this._scene, this._camera);
  }

  // Método público para obtener la instancia de Three.js
  getRenderer() {
    return this._renderer;
  }

  // Método público para obtener la escena
  getScene() {
    return this._scene;
  }
}

// Registrar el componente personalizado
customElements.define('wc-three-hero', ThreeHero);
import * as THREE from 'three';
import gsap from 'gsap';
import { WebGLConfig } from '../config';

interface SceneOptions {
  registerSection: (id: string, element: HTMLElement) => void;
  reducedMotion: boolean;
  deviceTier: 'mobile' | 'tablet' | 'desktop';
  getParticleCount: (category: string) => number;
  getSectionPalette: (type: string) => any;
}

interface UpdateParams {
  delta: number;
  elapsed: number;
  scrollProgress: number;
  scrollDirection: 'up' | 'down';
  anchor: { progress: number; isVisible: boolean; bounds: DOMRect | null } | null;
  cursor: { x: number; y: number };
  cursorRaw: { x: number; y: number };
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
}

export class IntelligenceScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private options: SceneOptions;
  private reducedMotion: boolean;

  private gridLines: THREE.LineSegments[] = [];
  private horizonLine: THREE.Line | null = null;
  private particles: THREE.Points | null = null;
  private introTimeline: gsap.core.Timeline | null = null;
  private isInitialized = false;

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    renderer: THREE.WebGLRenderer,
    options: SceneOptions
  ) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.options = options;
    this.reducedMotion = options.reducedMotion;
  }

  init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    this.createGridLandscape();
    this.createHorizonLine();
    this.createAmbientParticles();
    this.setupIntroAnimation();
  }

  private createGridLandscape() {
    const gridCount = 40;
    const gridSize = 40;
    const palette = this.options.getSectionPalette('royal');

    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(gridCount * gridCount * 6 * 3);
    let idx = 0;

    for (let x = -gridSize / 2; x < gridSize / 2; x++) {
      for (let z = -gridSize / 2; z < gridSize / 2; z++) {
        const curve = Math.sin(z * 0.3) * 2;
        const y = -3 + curve;

        if (Math.random() < 0.7) {
          positions[idx++] = x;
          positions[idx++] = y;
          positions[idx++] = z;

          positions[idx++] = x + 1;
          positions[idx++] = y;
          positions[idx++] = z;
        }

        if (Math.random() < 0.7) {
          positions[idx++] = x;
          positions[idx++] = y;
          positions[idx++] = z;

          positions[idx++] = x;
          positions[idx++] = y;
          positions[idx++] = z + 1;
        }
      }
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions.slice(0, idx), 3));

    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(palette.line),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const grid = new THREE.LineSegments(geometry, material);
    grid.rotation.x = -Math.PI / 2.5;
    grid.position.z = 10;
    grid.userData = { baseRotation: grid.rotation.x };

    this.gridLines.push(grid);
    this.scene.add(grid);
  }

  private createHorizonLine() {
    const points = 200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(points * 3);

    for (let i = 0; i < points; i++) {
      const t = i / (points - 1);
      const x = (t - 0.5) * 80;
      const y = Math.sin(x * 0.1) * 1.5 - 2;
      const z = -30;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const palette = this.options.getSectionPalette('royal');
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(palette.glow),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.horizonLine = new THREE.Line(geometry, material);
    this.scene.add(this.horizonLine);
  }

  private createAmbientParticles() {
    const count = this.options.getParticleCount('intelligence');
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 60;
      const z = (Math.random() - 0.5) * 60 - 30;
      const curve = Math.sin(z * 0.3) * 2;
      const y = -3 + curve + (Math.random() - 0.5) * 2;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      sizes[i] = 0.3 + Math.random() * 1.0;
      speeds[i] = 0.1 + Math.random() * 0.3;
      phases[i] = Math.random() * Math.PI * 2;
      alphas[i] = 0.15 + Math.random() * 0.35;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSize;
        attribute float aSpeed;
        attribute float aPhase;
        attribute float aAlpha;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * aSpeed * 2.0 + aPhase) * 0.5;
          pos.z += cos(uTime * aSpeed * 1.5 + aPhase) * 0.3;
          pos.y += sin(uTime * aSpeed * 0.8 + aPhase) * 0.2;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * (0.4 + sin(uTime * 0.5 + aPhase) * 0.3);
          gl_PointSize = aSize * uPixelRatio * (80.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d) * vAlpha;
          vec3 color = vec3(0.66, 0.93, 0.88);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
      },
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  private setupIntroAnimation() {
    if (this.reducedMotion) {
      this.gridLines.forEach((g) => {
        (g.material as THREE.LineBasicMaterial).opacity = 0.3;
      });
      if (this.horizonLine) (this.horizonLine.material as THREE.LineBasicMaterial).opacity = 0.6;
      return;
    }

    this.introTimeline = gsap.timeline({ defaults: { ease: WebGLConfig.easing.expo } });

    this.introTimeline
      .to(
        this.gridLines.map((g) => (g.material as THREE.LineBasicMaterial)),
        { opacity: 0.3, duration: 1.5 },
        0
      )
      .to(
        this.horizonLine ? (this.horizonLine.material as THREE.LineBasicMaterial) : {},
        { opacity: 0.6, duration: 1.5 },
        0.5
      );

    if (this.particles) {
      this.introTimeline.to(
        (this.particles.material as THREE.ShaderMaterial).uniforms.uTime,
        { value: 1, duration: 1 },
        1
      );
    }
  }

  update(params: UpdateParams) {
    const { elapsed, anchor, camera } = params;

    if (!anchor?.isVisible) return;

    const sectionProgress = anchor.progress;
    const easedProgress = gsap.utils.interpolate(0, 1, sectionProgress);

    camera.position.z = gsap.utils.interpolate(8, -10, easedProgress);
    camera.position.y = gsap.utils.interpolate(0, -2, easedProgress);
    camera.rotation.x = gsap.utils.interpolate(0, 0.15, easedProgress);
    camera.lookAt(0, -3, camera.position.z - 10);

    this.gridLines.forEach((grid) => {
      const mat = grid.material as THREE.LineBasicMaterial;
      mat.opacity = 0.3 * (1 + Math.sin(elapsed * 0.2) * 0.1) * sectionProgress;

      const positions = grid.geometry.attributes.position;
      for (let i = 0; i < positions.count; i += 3) {
        const y = positions.getY(i);
        positions.setY(i, y + Math.sin(elapsed * 0.5 + i * 0.01) * 0.005 * (this.reducedMotion ? 0.1 : 1));
        if (i + 1 < positions.count) {
          const y2 = positions.getY(i + 1);
          positions.setY(i + 1, y2 + Math.sin(elapsed * 0.5 + (i + 1) * 0.01) * 0.005 * (this.reducedMotion ? 0.1 : 1));
        }
        if (i + 2 < positions.count) {
          const y3 = positions.getY(i + 2);
          positions.setY(i + 2, y3 + Math.sin(elapsed * 0.5 + (i + 2) * 0.01) * 0.005 * (this.reducedMotion ? 0.1 : 1));
        }
      }
      positions.needsUpdate = true;
    });

    if (this.horizonLine) {
      const positions = this.horizonLine.geometry.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const x = positions.getX(i);
        positions.setY(i, Math.sin(x * 0.1 + elapsed * 0.5) * 1.5 - 2);
      }
      positions.needsUpdate = true;

      const mat = this.horizonLine.material as THREE.LineBasicMaterial;
      mat.opacity = 0.6 * (1 + Math.sin(elapsed * 0.3) * 0.2) * sectionProgress;
    }

    if (this.particles) {
      const material = this.particles.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = elapsed;

      this.particles.rotation.y += 0.00005 * (this.reducedMotion ? 0.1 : 1);
    }
  }

  onResize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    if (this.particles) {
      (this.particles.material as THREE.ShaderMaterial).uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    }
  }

  dispose() {
    this.introTimeline?.kill();
    this.gridLines.forEach((g) => {
      g.geometry.dispose();
      (g.material as THREE.Material).dispose();
    });
    if (this.horizonLine) {
      this.horizonLine.geometry.dispose();
      (this.horizonLine.material as THREE.Material).dispose();
    }
    if (this.particles) {
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
    }
  }
}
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

export class JoinScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private options: SceneOptions;
  private reducedMotion: boolean;

  private infinityLoop: THREE.Line | null = null;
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

    this.createInfinityLoop();
    this.createFlowingParticles();
    this.setupIntroAnimation();
  }

  private createInfinityLoop() {
    const points = 400;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(points * 3);
    const basePositions = new Float32Array(points * 3);

    const scale = 3;

    for (let i = 0; i < points; i++) {
      const t = (i / (points - 1)) * Math.PI * 4;
      const x = Math.sin(t) * scale;
      const z = Math.sin(t * 2) * scale * 0.5;
      const y = Math.cos(t) * scale * 0.3;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z - 5;

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z - 5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aBasePosition', new THREE.BufferAttribute(basePositions, 3));

    const palette = this.options.getSectionPalette('royal');
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(palette.line),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      linewidth: 2,
    });

    this.infinityLoop = new THREE.Line(geometry, material);
    this.scene.add(this.infinityLoop);
  }

  private createFlowingParticles() {
    const count = this.options.getParticleCount('join');
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const progress = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const alphas = new Float32Array(count);
    const sizes = new Float32Array(count);
    const loopOffsets = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const p = Math.random();
      progress[i] = p;
      speeds[i] = 0.05 + Math.random() * 0.15;
      phases[i] = Math.random() * Math.PI * 2;
      alphas[i] = 0.3 + Math.random() * 0.5;
      sizes[i] = 1 + Math.random() * 2;
      loopOffsets[i] = Math.random() * Math.PI * 4;

      const t = p * Math.PI * 4 + loopOffsets[i];
      const scale = 3;
      positions[i * 3] = Math.sin(t) * scale;
      positions[i * 3 + 1] = Math.cos(t) * scale * 0.3;
      positions[i * 3 + 2] = Math.sin(t * 2) * scale * 0.5 - 5;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aProgress', new THREE.BufferAttribute(progress, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aLoopOffset', new THREE.BufferAttribute(loopOffsets, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aProgress;
        attribute float aSpeed;
        attribute float aPhase;
        attribute float aAlpha;
        attribute float aSize;
        attribute float aLoopOffset;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          float p = mod(aProgress + uTime * aSpeed, 1.0);
          float t = p * 6.28318 * 2.0 + aLoopOffset;
          float scale = 3.0;
          vec3 pos;
          pos.x = sin(t) * scale;
          pos.y = cos(t) * scale * 0.3;
          pos.z = sin(t * 2.0) * scale * 0.5 - 5.0;
          pos.x += sin(uTime * 2.0 + aPhase) * 0.1;
          pos.y += cos(uTime * 1.5 + aPhase) * 0.1;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * (0.5 + sin(uTime * 0.5 + aPhase) * 0.3);
          gl_PointSize = aSize * uPixelRatio * (50.0 / -mv.z);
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
      if (this.infinityLoop) (this.infinityLoop.material as THREE.LineBasicMaterial).opacity = 0.6;
      return;
    }

    this.introTimeline = gsap.timeline({ defaults: { ease: WebGLConfig.easing.expo } });

    this.introTimeline
      .to(
        this.infinityLoop ? (this.infinityLoop.material as THREE.LineBasicMaterial) : {},
        { opacity: 0.6, duration: 1.5 },
        0
      );

    if (this.particles) {
      this.introTimeline.to(
        (this.particles.material as THREE.ShaderMaterial).uniforms.uTime,
        { value: 1, duration: 1 },
        0.5
      );
    }
  }

  update(params: UpdateParams) {
    const { elapsed, anchor, cursor } = params;

    if (!anchor?.isVisible) return;

    if (this.infinityLoop) {
      const positions = this.infinityLoop.geometry.attributes.position;
      const basePositions = this.infinityLoop.geometry.attributes.aBasePosition;

      for (let i = 0; i < positions.count; i++) {
        const t = (i / (positions.count - 1)) * Math.PI * 4;
        const wave = Math.sin(elapsed * 2 + t) * 0.1;
        const cursorInfluenceX = cursor.x * 0.2 * (1 - Math.abs(Math.sin(t)));
        const cursorInfluenceY = cursor.y * 0.15 * (1 - Math.abs(Math.sin(t * 2)));

        positions.setX(i, basePositions.getX(i) + wave + cursorInfluenceX);
        positions.setY(i, basePositions.getY(i) + wave * 0.5 + cursorInfluenceY);
        positions.setZ(i, basePositions.getZ(i) + Math.sin(elapsed + t * 0.5) * 0.05);
      }
      positions.needsUpdate = true;

      const mat = this.infinityLoop.material as THREE.LineBasicMaterial;
      mat.opacity = 0.6 * (1 + Math.sin(elapsed * 0.3) * 0.2);
    }

    if (this.particles) {
      const material = this.particles.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = elapsed;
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
    if (this.infinityLoop) {
      this.infinityLoop.geometry.dispose();
      (this.infinityLoop.material as THREE.Material).dispose();
    }
    if (this.particles) {
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
    }
  }
}
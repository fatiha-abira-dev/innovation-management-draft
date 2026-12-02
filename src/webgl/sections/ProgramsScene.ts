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

export class ProgramsScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private options: SceneOptions;
  private reducedMotion: boolean;

  private frames: THREE.LineSegments[] = [];
  private particles: THREE.Points | null = null;
  private introTimeline: gsap.core.Timeline | null = null;
  private isInitialized = false;

  private hoverIndex = -1;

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

    this.createFrames();
    this.createParticles();
    this.setupIntroAnimation();
  }

  private createFrames() {
    const frameCount = 5;
    const positions = [-4.5, -2.25, 0, 2.25, 4.5];
    const palette = this.options.getSectionPalette('light');

    for (let i = 0; i < frameCount; i++) {
      const geometry = new THREE.BoxGeometry(1.5, 1.8, 0.05);
      const edges = new THREE.EdgesGeometry(geometry);

      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color(palette.line),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const frame = new THREE.LineSegments(edges, material);
      frame.position.set(positions[i], 0, 0);
      frame.scale.set(1, 1, 0.1);
      frame.userData = { index: i, baseX: positions[i], baseScale: 1, isFlat: true };

      this.frames.push(frame);
      this.scene.add(frame);
    }
  }

  private createParticles() {
    const count = this.options.getParticleCount('programs');
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const targetPositions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const alphas = new Float32Array(count);
    const frameIndices = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const frameIndex = Math.floor(Math.random() * 5);
      const frameX = [-4.5, -2.25, 0, 2.25, 4.5][frameIndex];

      positions[i * 3] = frameX + (Math.random() - 0.5) * 1.2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 1.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 1.5;

      targetPositions[i * 3] = positions[i * 3];
      targetPositions[i * 3 + 1] = positions[i * 3 + 1];
      targetPositions[i * 3 + 2] = positions[i * 3 + 2];

      speeds[i] = 0.3 + Math.random() * 0.5;
      phases[i] = Math.random() * Math.PI * 2;
      alphas[i] = 0.2 + Math.random() * 0.4;
      frameIndices[i] = frameIndex;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aTarget', new THREE.BufferAttribute(targetPositions, 3));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('aFrameIndex', new THREE.BufferAttribute(frameIndices, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute vec3 aTarget;
        attribute float aSpeed;
        attribute float aPhase;
        attribute float aAlpha;
        attribute float aFrameIndex;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform int uHoverIndex;
        varying float vAlpha;
        varying float vDistToHover;
        void main() {
          vec3 pos = position;
          int frameIdx = int(aFrameIndex);
          float hoverInfluence = 0.0;
          if (frameIdx == uHoverIndex && uHoverIndex >= 0) {
            hoverInfluence = 1.0;
          }
          float wave = sin(uTime * aSpeed * 2.0 + aPhase) * 0.3;
          pos.x += wave * (1.0 + hoverInfluence * 2.0);
          pos.y += cos(uTime * aSpeed * 1.5 + aPhase) * 0.2 * (1.0 + hoverInfluence * 2.0);
          pos.z += sin(uTime * aSpeed * 0.8 + aPhase) * 0.2;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * (0.5 + sin(uTime * 0.6 + aPhase) * 0.3);
          vDistToHover = float(frameIdx == uHoverIndex && uHoverIndex >= 0 ? 1.0 : 0.0);
          gl_PointSize = 3.0 * uPixelRatio * (30.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        varying float vDistToHover;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float alpha = smoothstep(0.5, 0.1, d) * vAlpha;
          vec3 color = mix(vec3(0.1, 0.25, 0.5), vec3(0.66, 0.93, 0.88), vDistToHover);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uHoverIndex: { value: -1 },
      },
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  private setupIntroAnimation() {
    if (this.reducedMotion) {
      this.frames.forEach((f) => {
        f.scale.set(1, 1, 1);
        (f.material as THREE.LineBasicMaterial).opacity = 0.5;
      });
      if (this.particles) (this.particles.material as THREE.ShaderMaterial).uniforms.uTime.value = 0;
      return;
    }

    this.introTimeline = gsap.timeline({ defaults: { ease: WebGLConfig.easing.expo } });

    this.introTimeline
      .to(this.frames.map((f) => f.scale), {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: WebGLConfig.easing.elasticSoft,
      }, 0)
      .to(
        this.frames.map((f) => (f.material as THREE.LineBasicMaterial)),
        { opacity: 0.5, duration: 0.6, stagger: 0.1 },
        0.1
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
    const { elapsed, anchor } = params;

    if (!anchor?.isVisible) return;

    this.frames.forEach((frame, i) => {
      const isHovered = this.hoverIndex === i;

      if (isHovered) {
        frame.scale.z = gsap.utils.interpolate(frame.scale.z, 1.5, 0.1);
        frame.scale.x = gsap.utils.interpolate(frame.scale.x, 1.1, 0.1);
        frame.scale.y = gsap.utils.interpolate(frame.scale.y, 1.1, 0.1);
        frame.rotation.y += 0.01 * (this.reducedMotion ? 0.1 : 1);
      } else {
        frame.scale.z = gsap.utils.interpolate(frame.scale.z, 1, 0.1);
        frame.scale.x = gsap.utils.interpolate(frame.scale.x, 1, 0.1);
        frame.scale.y = gsap.utils.interpolate(frame.scale.y, 1, 0.1);
      }

      const mat = frame.material as THREE.LineBasicMaterial;
      mat.opacity = gsap.utils.interpolate(mat.opacity, isHovered ? 1 : 0.5, 0.1);
    });

    if (this.particles) {
      const material = this.particles.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uHoverIndex.value = this.hoverIndex;
    }
  }

  setHoverIndex(index: number) {
    this.hoverIndex = index;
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
    this.frames.forEach((f) => {
      f.geometry.dispose();
      (f.material as THREE.Material).dispose();
    });
    if (this.particles) {
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
    }
  }
}
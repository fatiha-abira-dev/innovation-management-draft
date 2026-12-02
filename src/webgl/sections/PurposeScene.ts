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

export class PurposeScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private options: SceneOptions;
  private reducedMotion: boolean;

  private pillars: THREE.LineSegments[] = [];
  private thread: THREE.Line | null = null;
  private pulsePoint: THREE.Mesh | null = null;
  private particles: THREE.Points | null = null;
  private introTimeline: gsap.core.Timeline | null = null;
  private isInitialized = false;

  private hoverIndex = -1;
  private pulseProgress = 0;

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

    this.createPillars();
    this.createThread();
    this.createPulsePoint();
    this.createParticles();
    this.setupIntroAnimation();
  }

  private createPillars() {
    const pillarCount = 4;
    const positions = [-2.8, -0.9, 0.9, 2.8];
    const palette = this.options.getSectionPalette('light');

    for (let i = 0; i < pillarCount; i++) {
      const geometry = new THREE.CylinderGeometry(0.08, 0.12, 3.5, 8, 1, true);
      const edges = new THREE.EdgesGeometry(geometry);

      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color(palette.line),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const pillar = new THREE.LineSegments(edges, material);
      pillar.position.set(positions[i], 0, 0);
      pillar.scale.y = 0;
      pillar.userData = { index: i, baseX: positions[i], baseScale: 1 };

      this.pillars.push(pillar);
      this.scene.add(pillar);
    }
  }

  private createThread() {
    const points = 200;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(points * 3);

    for (let i = 0; i < points; i++) {
      const t = i / (points - 1);
      const x = -2.8 + t * 5.6;
      positions[i * 3] = x;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const palette = this.options.getSectionPalette('light');
    const material = new THREE.LineBasicMaterial({
      color: new THREE.Color(palette.particle),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.thread = new THREE.Line(geometry, material);
    this.scene.add(this.thread);
  }

  private createPulsePoint() {
    const geometry = new THREE.SphereGeometry(0.15, 16, 16);
    const palette = this.options.getSectionPalette('light');
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(palette.glow),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.pulsePoint = new THREE.Mesh(geometry, material);
    this.pulsePoint.visible = false;
    this.scene.add(this.pulsePoint);
  }

  private createParticles() {
    const count = this.options.getParticleCount('purpose');
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const t = Math.random();
      positions[i * 3] = -2.8 + t * 5.6;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
      speeds[i] = 0.3 + Math.random() * 0.5;
      phases[i] = Math.random() * Math.PI * 2;
      alphas[i] = 0.2 + Math.random() * 0.4;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSpeed;
        attribute float aPhase;
        attribute float aAlpha;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * aSpeed * 3.0 + aPhase) * 0.2;
          pos.y += cos(uTime * aSpeed * 2.0 + aPhase) * 0.1;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * (0.5 + sin(uTime * 0.8 + aPhase) * 0.3);
          gl_PointSize = 2.0 * uPixelRatio * (20.0 / -mv.z);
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
      this.pillars.forEach((p) => {
        p.scale.y = 1;
        (p.material as THREE.LineBasicMaterial).opacity = 0.6;
      });
      if (this.thread) (this.thread.material as THREE.LineBasicMaterial).opacity = 0.6;
      return;
    }

    this.introTimeline = gsap.timeline({ defaults: { ease: WebGLConfig.easing.expo } });

    this.introTimeline
      .to(this.pillars.map((p) => p.scale), {
        y: 1,
        duration: 1,
        stagger: 0.15,
        ease: WebGLConfig.easing.elasticSoft,
      }, 0)
      .to(
        this.pillars.map((p) => (p.material as THREE.LineBasicMaterial)),
        { opacity: 0.6, duration: 0.8, stagger: 0.15 },
        0.1
      )
      .to(
        this.thread ? (this.thread.material as THREE.LineBasicMaterial) : {},
        { opacity: 0.6, duration: 1 },
        0.5
      );

    if (this.particles) {
      this.introTimeline.to(
        (this.particles.material as THREE.ShaderMaterial).uniforms.uTime,
        { value: 1, duration: 1 },
        0.7
      );
    }
  }

  update(params: UpdateParams) {
    const { elapsed, anchor } = params;

    if (!anchor?.isVisible) return;

    this.pillars.forEach((pillar, i) => {
      const targetScale = this.hoverIndex === i ? 1.3 : 1;
      pillar.scale.y = gsap.utils.interpolate(pillar.scale.y, targetScale, 0.1);
      pillar.scale.x = gsap.utils.interpolate(pillar.scale.x, targetScale, 0.1);
      pillar.scale.z = gsap.utils.interpolate(pillar.scale.z, targetScale, 0.1);

      const mat = pillar.material as THREE.LineBasicMaterial;
      mat.opacity = gsap.utils.interpolate(mat.opacity, this.hoverIndex === i ? 1 : 0.6, 0.1);

      pillar.rotation.y = elapsed * 0.015 * (this.reducedMotion ? 0.1 : 1);
    });

    if (this.thread) {
      const positions = this.thread.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < positions.count; i++) {
        const t = i / (positions.count - 1);
        const x = -2.8 + t * 5.6;
        let y = 0;

        this.pillars.forEach((p, pi) => {
          const dist = Math.abs(x - p.position.x);
          const influence = Math.exp(-dist * 1.5) * (this.hoverIndex === pi ? 0.35 : 0.12);
          y += Math.sin(elapsed * 2 + pi) * influence;
        });

        y += Math.sin(elapsed * 1.2 + t * Math.PI * 3) * 0.04;

        if (this.hoverIndex >= 0) {
          const hoverPillar = this.pillars[this.hoverIndex];
          const hoverDist = Math.abs(x - hoverPillar.position.x);
          const hoverInfluence = Math.exp(-hoverDist * 2) * 0.2;
          y += Math.sin(elapsed * 3) * hoverInfluence;
        }

        positions.setY(i, y);
      }
      positions.needsUpdate = true;

      const mat = this.thread.material as THREE.LineBasicMaterial;
      mat.opacity = 0.6 * (1 + Math.sin(elapsed * 0.5) * 0.1);
    }

    if (this.pulsePoint && this.hoverIndex >= 0) {
      const pillar = this.pillars[this.hoverIndex];
      this.pulseProgress += 0.015 * (this.reducedMotion ? 0.1 : 1);
      this.pulsePoint.position.x = pillar.position.x;
      this.pulsePoint.position.y = Math.sin(this.pulseProgress * Math.PI * 2) * 1.5;
      this.pulsePoint.visible = true;
      this.pulsePoint.scale.setScalar(0.8 + Math.sin(this.pulseProgress * Math.PI * 4) * 0.3);
      (this.pulsePoint.material as THREE.MeshBasicMaterial).opacity = 0.4 + Math.sin(this.pulseProgress * Math.PI * 2) * 0.3;
    } else if (this.pulsePoint) {
      this.pulsePoint.visible = false;
    }

    if (this.particles) {
      const material = this.particles.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = elapsed;

      const positions = this.particles.geometry.attributes.position;
      const speeds = this.particles.geometry.attributes.aSpeed;
      const phases = this.particles.geometry.attributes.aPhase;

      for (let i = 0; i < positions.count; i++) {
        const speed = speeds.getX(i);
        const phase = phases.getX(i);
        positions.setX(i, -2.8 + ((elapsed * speed + phase) % 1) * 5.6);
      }
      positions.needsUpdate = true;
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
    this.pillars.forEach((p) => {
      p.geometry.dispose();
      (p.material as THREE.Material).dispose();
    });
    if (this.thread) {
      this.thread.geometry.dispose();
      (this.thread.material as THREE.Material).dispose();
    }
    if (this.pulsePoint) {
      this.pulsePoint.geometry.dispose();
      (this.pulsePoint.material as THREE.Material).dispose();
    }
    if (this.particles) {
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
    }
  }
}
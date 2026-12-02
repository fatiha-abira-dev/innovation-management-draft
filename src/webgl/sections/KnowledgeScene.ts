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

export class KnowledgeScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private options: SceneOptions;
  private reducedMotion: boolean;

  private cards: THREE.LineSegments[] = [];
  private particles: THREE.Points | null = null;
  private introTimeline: gsap.core.Timeline | null = null;
  private isInitialized = false;

  private ringRotation = 0;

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

    this.createOrbitingCards();
    this.createParticleStreams();
    this.setupIntroAnimation();
  }

  private createOrbitingCards() {
    const cardCount = 8;
    const radius = 4;
    const palette = this.options.getSectionPalette('dark');

    for (let i = 0; i < cardCount; i++) {
      const angle = (i / cardCount) * Math.PI * 2;
      const geometry = new THREE.BoxGeometry(1.2, 1.6, 0.05);
      const edges = new THREE.EdgesGeometry(geometry);

      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color(palette.line),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const card = new THREE.LineSegments(edges, material);
      card.position.set(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 1.5,
        Math.sin(angle) * radius
      );
      card.lookAt(0, 0, 0);
      card.scale.setScalar(0.5);
      card.userData = {
        index: i,
        angle,
        radius,
        baseAngle: angle,
        verticalOffset: (Math.random() - 0.5) * 1.5,
        speed: 0.1 + Math.random() * 0.15,
      };

      this.cards.push(card);
      this.scene.add(card);
    }
  }

  private createParticleStreams() {
    const count = this.options.getParticleCount('knowledge');
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const targetCardIndices = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const alphas = new Float32Array(count);
    const progress = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const cardIndex = Math.floor(Math.random() * this.cards.length);
      const angle = (cardIndex / this.cards.length) * Math.PI * 2;
      const radius = 4 + Math.random() * 2;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 2;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      targetCardIndices[i] = cardIndex;
      speeds[i] = 0.3 + Math.random() * 0.7;
      phases[i] = Math.random() * Math.PI * 2;
      alphas[i] = 0.15 + Math.random() * 0.35;
      progress[i] = Math.random();
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aTargetCard', new THREE.BufferAttribute(targetCardIndices, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('aProgress', new THREE.BufferAttribute(progress, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aTargetCard;
        attribute float aSpeed;
        attribute float aPhase;
        attribute float aAlpha;
        attribute float aProgress;
        uniform float uTime;
        uniform float uPixelRatio;
        uniform int uCardCount;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          float p = mod(aProgress + uTime * aSpeed * 0.5, 1.0);
          float angle = (aTargetCard / float(uCardCount)) * 6.28318 + uTime * 0.1;
          float radius = 4.0 + sin(uTime * aSpeed + aPhase) * 1.0;
          pos.x = cos(angle) * radius;
          pos.z = sin(angle) * radius;
          pos.y += sin(uTime * aSpeed * 2.0 + aPhase) * 0.3;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * (0.5 + sin(uTime * 0.5 + aPhase) * 0.3);
          gl_PointSize = 2.0 * uPixelRatio * (40.0 / -mv.z);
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
        uCardCount: { value: this.cards.length },
      },
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }

  private setupIntroAnimation() {
    if (this.reducedMotion) {
      this.cards.forEach((c) => {
        c.scale.setScalar(1);
        (c.material as THREE.LineBasicMaterial).opacity = 0.4;
      });
      if (this.particles) (this.particles.material as THREE.ShaderMaterial).uniforms.uTime.value = 0;
      return;
    }

    this.introTimeline = gsap.timeline({ defaults: { ease: WebGLConfig.easing.expo } });

    this.introTimeline
      .to(this.cards.map((c) => c.scale), {
        x: 1,
        y: 1,
        z: 1,
        duration: 1,
        stagger: 0.08,
        ease: WebGLConfig.easing.elasticSoft,
      }, 0)
      .to(
        this.cards.map((c) => (c.material as THREE.LineBasicMaterial)),
        { opacity: 0.4, duration: 0.8, stagger: 0.08 },
        0.2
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

    this.ringRotation += 0.0005 * (this.reducedMotion ? 0.1 : 1);

    this.cards.forEach((card, i) => {
      const data = card.userData;
      data.angle = data.baseAngle + this.ringRotation + Math.sin(elapsed * data.speed + i) * 0.1;
      card.position.x = Math.cos(data.angle) * data.radius;
      card.position.z = Math.sin(data.angle) * data.radius;
      card.lookAt(0, 0, 0);

      const mat = card.material as THREE.LineBasicMaterial;
      mat.opacity = 0.4 * (1 + Math.sin(elapsed * 0.5 + i) * 0.15);
    });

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
    this.cards.forEach((c) => {
      c.geometry.dispose();
      (c.material as THREE.Material).dispose();
    });
    if (this.particles) {
      this.particles.geometry.dispose();
      (this.particles.material as THREE.Material).dispose();
    }
  }
}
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

export class HeroScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private options: SceneOptions;
  private reducedMotion: boolean;
  private deviceTier: 'mobile' | 'tablet' | 'desktop';

  private tunnelFrames: THREE.LineSegments[] = [];
  private flowingLines: THREE.Line[] = [];
  private ambientParticles: THREE.Points | null = null;
  private introTimeline: gsap.core.Timeline | null = null;
  private isInitialized = false;

  private targetCameraZ: number = WebGLConfig.camera.hero.startZ;
  private currentCameraZ: number = WebGLConfig.camera.hero.startZ;
  private cameraDrift = { x: 0, y: 0 };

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
    this.deviceTier = options.deviceTier;
  }

  init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    this.createTunnelFrames();
    this.createFlowingLines();
    this.createAmbientParticles();
    this.setupIntroAnimation();
  }

  private createTunnelFrames() {
    const frameCount = this.deviceTier === 'mobile' ? 12 : this.deviceTier === 'tablet' ? 18 : 24;
    const maxDepth = 40;
    const frameSpacing = maxDepth / frameCount;

    const palette = this.options.getSectionPalette('dark');
    const lineColor = new THREE.Color(palette.line);
    const lineColorAlt = new THREE.Color(palette.particle);

    for (let i = 0; i < frameCount; i++) {
      const depth = -i * frameSpacing;
      const scale = 1 + i * 0.08;
      const size = 4 * scale;

      const geometry = new THREE.BoxGeometry(size, size * 0.6, 0.05);
      const edges = new THREE.EdgesGeometry(geometry);

      const material = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? lineColor : lineColorAlt,
        transparent: true,
        opacity: 0.15 * (1 - i / frameCount) * 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const frame = new THREE.LineSegments(edges, material);
      frame.position.z = depth;
      frame.scale.setScalar(0.1);
      frame.userData = { baseScale: scale, index: i, depth, frameSpacing };

      this.tunnelFrames.push(frame);
      this.scene.add(frame);
    }
  }

  private createFlowingLines() {
    const lineCount = this.deviceTier === 'mobile' ? 8 : this.deviceTier === 'tablet' ? 14 : 20;
    const palette = this.options.getSectionPalette('dark');
    const lineColor = new THREE.Color(palette.line);
    const lineColorAlt = new THREE.Color(palette.particle);

    for (let i = 0; i < lineCount; i++) {
      const points = 120;
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(points * 3);

      const amplitude = 0.8 + Math.random() * 1.2;
      const frequency = 0.5 + Math.random() * 1.5;
      const speed = 0.3 + Math.random() * 0.7;
      const offsetZ = Math.random() * 40;
      const offsetY = (Math.random() - 0.5) * 2;
      const twist = (Math.random() - 0.5) * 0.3;

      for (let j = 0; j < points; j++) {
        const t = j / (points - 1);
        const z = -t * 40 - offsetZ;
        const x = Math.sin(t * Math.PI * frequency + twist * t) * amplitude * (1 - t * 0.5);
        const y = Math.cos(t * Math.PI * frequency * 0.7) * amplitude * 0.5 * (1 - t * 0.3) + offsetY;

        positions[j * 3] = x;
        positions[j * 3 + 1] = y;
        positions[j * 3 + 2] = z;
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const material = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? lineColor : lineColorAlt,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const line = new THREE.Line(geometry, material);
      line.userData = { amplitude, frequency, speed, offsetZ, offsetY, twist, basePositions: positions.slice() };
      this.flowingLines.push(line);
      this.scene.add(line);
    }
  }

  private createAmbientParticles() {
    const count = this.options.getParticleCount('ambient');
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const radius = 2 + Math.random() * 15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi) - 20;

      sizes[i] = 0.5 + Math.random() * 1.5;
      alphas[i] = 0.1 + Math.random() * 0.3;
      speeds[i] = 0.1 + Math.random() * 0.3;
      phases[i] = Math.random() * Math.PI * 2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        attribute float aSpeed;
        attribute float aPhase;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          pos.x += sin(uTime * aSpeed * 2.0 + aPhase) * 0.3;
          pos.y += cos(uTime * aSpeed * 1.5 + aPhase) * 0.2;
          pos.z += sin(uTime * aSpeed * 0.5 + aPhase) * 0.5;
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

    this.ambientParticles = new THREE.Points(geometry, material);
    this.scene.add(this.ambientParticles);
  }

  private setupIntroAnimation() {
    if (this.reducedMotion) {
      this.tunnelFrames.forEach((f) => f.scale.setScalar(f.userData.baseScale));
      this.flowingLines.forEach((l) => (l.material as THREE.LineBasicMaterial).opacity = 0.25);
      if (this.ambientParticles) (this.ambientParticles.material as THREE.ShaderMaterial).uniforms.uTime.value = 0;
      return;
    }

    this.introTimeline = gsap.timeline({ defaults: { ease: WebGLConfig.easing.expo } });

    this.introTimeline
      .to(this.tunnelFrames.map((f) => f.scale), {
        x: (i) => this.tunnelFrames[i].userData.baseScale,
        y: (i) => this.tunnelFrames[i].userData.baseScale,
        z: (i) => this.tunnelFrames[i].userData.baseScale,
        duration: WebGLConfig.durations.intro,
        stagger: 0.04,
        ease: WebGLConfig.easing.elasticSoft,
      }, 0)
      .to(
        this.tunnelFrames.map((f) => (f.material as THREE.LineBasicMaterial)),
        { opacity: (i) => 0.15 * (1 - i / this.tunnelFrames.length) * 0.8, duration: 0.8, stagger: 0.02 },
        0.3
      )
      .to(
        this.flowingLines.map((l) => (l.material as THREE.LineBasicMaterial)),
        { opacity: 0.25, duration: 1, stagger: 0.03 },
        0.5
      );

    if (this.ambientParticles) {
      this.introTimeline.to(
        (this.ambientParticles.material as THREE.ShaderMaterial).uniforms.uTime,
        { value: 1, duration: 1 },
        0.7
      );
    }
  }

  update(params: UpdateParams) {
    const { elapsed, cursor, anchor, camera } = params;

    if (!anchor?.isVisible) return;

    const sectionProgress = anchor.progress;
    const easedProgress = gsap.utils.interpolate(0, 1, sectionProgress);

    this.targetCameraZ = WebGLConfig.camera.hero.startZ - easedProgress * 35;

    this.cameraDrift.x = gsap.utils.interpolate(this.cameraDrift.x, cursor.x * 0.8, 0.02);
    this.cameraDrift.y = gsap.utils.interpolate(this.cameraDrift.y, cursor.y * 0.5, 0.02);

    this.currentCameraZ = gsap.utils.interpolate(this.currentCameraZ, this.targetCameraZ, 0.05);
    camera.position.z = this.currentCameraZ;
    camera.position.x = this.cameraDrift.x;
    camera.position.y = this.cameraDrift.y;
    camera.lookAt(0, 0, this.currentCameraZ - 10);

    this.tunnelFrames.forEach((frame, i) => {
      const rotationSpeed = 0.002 * (i % 2 === 0 ? 1 : -1) * (1 + i * 0.02);
      frame.rotation.z += rotationSpeed * (this.reducedMotion ? 0.1 : 1);
      frame.rotation.y += rotationSpeed * 0.5 * (this.reducedMotion ? 0.1 : 1);
    });

    this.flowingLines.forEach((line) => {
      const data = line.userData;
      const positions = line.geometry.attributes.position as THREE.BufferAttribute;
      const basePositions = data.basePositions;

      for (let j = 0; j < basePositions.length / 3; j++) {
        const t = j / (basePositions.length / 3 - 1);
        const timeOffset = elapsed * data.speed;
        const wave = Math.sin(t * Math.PI * data.frequency + timeOffset + data.twist * t) * data.amplitude * (1 - t * 0.5);
        const driftX = cursor.x * 0.5 * (1 - t);
        const driftY = cursor.y * 0.3 * (1 - t);

        positions.setX(j, basePositions[j * 3] + wave + driftX);
        positions.setY(j, basePositions[j * 3 + 1] + Math.cos(t * Math.PI * data.frequency * 0.7 + timeOffset) * data.amplitude * 0.5 * (1 - t * 0.3) + driftY);
        positions.setZ(j, basePositions[j * 3 + 2]);
      }
      positions.needsUpdate = true;

      const mat = line.material as THREE.LineBasicMaterial;
      mat.opacity = 0.25 * (1 - easedProgress * 0.5);
    });

    if (this.ambientParticles) {
      const material = this.ambientParticles.material as THREE.ShaderMaterial;
      material.uniforms.uTime.value = elapsed;

      this.ambientParticles.rotation.y += 0.0001 * (this.reducedMotion ? 0.1 : 1);
      this.ambientParticles.rotation.x += 0.00005 * (this.reducedMotion ? 0.1 : 1);
    }
  }

  onResize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    if (this.ambientParticles) {
      (this.ambientParticles.material as THREE.ShaderMaterial).uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    }
  }

  dispose() {
    this.introTimeline?.kill();
    this.tunnelFrames.forEach((f) => {
      f.geometry.dispose();
      (f.material as THREE.Material).dispose();
    });
    this.flowingLines.forEach((l) => {
      l.geometry.dispose();
      (l.material as THREE.Material).dispose();
    });
    if (this.ambientParticles) {
      this.ambientParticles.geometry.dispose();
      (this.ambientParticles.material as THREE.Material).dispose();
    }
  }
}
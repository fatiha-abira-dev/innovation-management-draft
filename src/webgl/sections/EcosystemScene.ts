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

export class EcosystemScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private options: SceneOptions;
  private reducedMotion: boolean;

  private globePoints: THREE.Points | null = null;
  private connectionLines: THREE.LineSegments | null = null;
  private orbitParticles: THREE.Points | null = null;
  private introTimeline: gsap.core.Timeline | null = null;
  private isInitialized = false;

  private globeRotation = { x: 0, y: 0 };
  private targetRotation = { x: 0, y: 0 };
  private isDragging = false;
  private lastMouse = { x: 0, y: 0 };

  private nodes: THREE.Vector3[] = [];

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

    this.createGlobe();
    this.createConnections();
    this.createOrbitParticles();
    this.setupInteraction();
    this.setupIntroAnimation();
  }

  private createGlobe() {
    const count = this.options.getParticleCount('ecosystem');
    const radius = 2.5;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    this.nodes = [];

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      this.nodes.push(new THREE.Vector3(x, y, z));

      sizes[i] = 1.5 + Math.random() * 2;
      alphas[i] = 0.3 + Math.random() * 0.5;
      speeds[i] = 0.05 + Math.random() * 0.15;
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
          vec3 axis = normalize(vec3(0.1, 1.0, 0.1));
          float angle = uTime * aSpeed;
          mat3 rot = mat3(
            cos(angle) + axis.x * axis.x * (1.0 - cos(angle)),
            axis.x * axis.y * (1.0 - cos(angle)) - axis.z * sin(angle),
            axis.x * axis.z * (1.0 - cos(angle)) + axis.y * sin(angle),
            axis.y * axis.x * (1.0 - cos(angle)) + axis.z * sin(angle),
            cos(angle) + axis.y * axis.y * (1.0 - cos(angle)),
            axis.y * axis.z * (1.0 - cos(angle)) - axis.x * sin(angle),
            axis.z * axis.x * (1.0 - cos(angle)) - axis.y * sin(angle),
            axis.z * axis.y * (1.0 - cos(angle)) + axis.x * sin(angle),
            cos(angle) + axis.z * axis.z * (1.0 - cos(angle))
          );
          pos = rot * pos;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * (0.5 + sin(uTime * 0.3 + aPhase) * 0.3);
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

    this.globePoints = new THREE.Points(geometry, material);
    this.scene.add(this.globePoints);
  }

  private createConnections() {
    const maxDistance = 4.5;
    const positions: number[] = [];
    const alphas: number[] = [];
    const speeds: number[] = [];
    const phases: number[] = [];

    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const dist = this.nodes[i].distanceTo(this.nodes[j]);
        if (dist < maxDistance) {
          positions.push(this.nodes[i].x, this.nodes[i].y, this.nodes[i].z);
          positions.push(this.nodes[j].x, this.nodes[j].y, this.nodes[j].z);
          const alpha = (1 - dist / maxDistance) * 0.4;
          alphas.push(alpha, alpha);
          speeds.push(0.5 + Math.random() * 1, 0.5 + Math.random() * 1);
          phases.push(Math.random() * Math.PI * 2, Math.random() * Math.PI * 2);
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('aAlpha', new THREE.Float32BufferAttribute(alphas, 1));
    geometry.setAttribute('aSpeed', new THREE.Float32BufferAttribute(speeds, 1));
    geometry.setAttribute('aPhase', new THREE.Float32BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aAlpha;
        attribute float aSpeed;
        attribute float aPhase;
        uniform float uTime;
        varying float vAlpha;
        void main() {
          vec3 pos = position;
          vec3 axis = normalize(vec3(0.1, 1.0, 0.1));
          float angle = uTime * aSpeed;
          mat3 rot = mat3(
            cos(angle) + axis.x * axis.x * (1.0 - cos(angle)),
            axis.x * axis.y * (1.0 - cos(angle)) - axis.z * sin(angle),
            axis.x * axis.z * (1.0 - cos(angle)) + axis.y * sin(angle),
            axis.y * axis.x * (1.0 - cos(angle)) + axis.z * sin(angle),
            cos(angle) + axis.y * axis.y * (1.0 - cos(angle)),
            axis.y * axis.z * (1.0 - cos(angle)) - axis.x * sin(angle),
            axis.z * axis.x * (1.0 - cos(angle)) - axis.y * sin(angle),
            axis.z * axis.y * (1.0 - cos(angle)) + axis.x * sin(angle),
            cos(angle) + axis.z * axis.z * (1.0 - cos(angle))
          );
          pos = rot * pos;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * (0.3 + sin(uTime * 0.5 + aPhase) * 0.2);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          gl_FragColor = vec4(0.66, 0.93, 0.88, vAlpha);
        }
      `,
      uniforms: {
        uTime: { value: 0 },
      },
    });

    this.connectionLines = new THREE.LineSegments(geometry, material);
    this.scene.add(this.connectionLines);
  }

  private createOrbitParticles() {
    const count = 50;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const radii = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const radius = 3 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      radii[i] = radius;
      speeds[i] = 0.02 + Math.random() * 0.05;
      phases[i] = Math.random() * Math.PI * 2;
      alphas[i] = 0.15 + Math.random() * 0.3;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aRadius', new THREE.BufferAttribute(radii, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float aRadius;
        attribute float aSpeed;
        attribute float aPhase;
        attribute float aAlpha;
        uniform float uTime;
        uniform float uPixelRatio;
        varying float vAlpha;
        void main() {
          float angle = uTime * aSpeed + aPhase;
          vec3 pos = position;
          float r = aRadius;
          pos.x = r * sin(angle) * cos(aPhase * 2.0);
          pos.y = r * sin(angle) * sin(aPhase * 2.0);
          pos.z = r * cos(angle);
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vAlpha = aAlpha * (0.5 + sin(uTime * 0.4 + aPhase) * 0.3);
          gl_PointSize = 2.0 * uPixelRatio * (50.0 / -mv.z);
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

    this.orbitParticles = new THREE.Points(geometry, material);
    this.scene.add(this.orbitParticles);
  }

  private setupInteraction() {
    const onMouseDown = (event: MouseEvent) => {
      if (event.button !== 0) return;
      this.isDragging = true;
      this.lastMouse = { x: event.clientX, y: event.clientY };
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!this.isDragging) return;
      const dx = event.clientX - this.lastMouse.x;
      const dy = event.clientY - this.lastMouse.y;

      this.targetRotation.y -= dx * 0.005;
      this.targetRotation.x -= dy * 0.005;
      this.targetRotation.x = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.targetRotation.x));

      this.lastMouse = { x: event.clientX, y: event.clientY };
    };

    const onMouseUp = () => {
      this.isDragging = false;
    };

    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    this.cleanupInteraction = () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }

  private cleanupInteraction: () => void = () => {};

  private setupIntroAnimation() {
    if (this.reducedMotion) {
      if (this.globePoints) (this.globePoints.material as THREE.ShaderMaterial).uniforms.uTime.value = 0;
      if (this.connectionLines) (this.connectionLines.material as THREE.ShaderMaterial).uniforms.uTime.value = 0;
      return;
    }

    this.introTimeline = gsap.timeline({ defaults: { ease: WebGLConfig.easing.expo } });

    this.introTimeline
      .fromTo(
        this.globePoints ? (this.globePoints.material as THREE.ShaderMaterial).uniforms.uTime : {},
        { value: 0 },
        { value: 1, duration: 1.5 },
        0
      )
      .fromTo(
        this.connectionLines ? (this.connectionLines.material as THREE.ShaderMaterial).uniforms.uTime : {},
        { value: 0 },
        { value: 1, duration: 1.5 },
        0.3
      );

    if (this.orbitParticles) {
      this.introTimeline.fromTo(
        (this.orbitParticles.material as THREE.ShaderMaterial).uniforms.uTime,
        { value: 0 },
        { value: 1, duration: 1.5 },
        0.5
      );
    }
  }

  update(params: UpdateParams) {
    const { elapsed, anchor } = params;

    if (!anchor?.isVisible) return;

    this.globeRotation.x = gsap.utils.interpolate(this.globeRotation.x, this.targetRotation.x, 0.05);
    this.globeRotation.y = gsap.utils.interpolate(this.globeRotation.y, this.targetRotation.y, 0.05);

    if (!this.isDragging) {
      this.targetRotation.y += 0.0002 * (this.reducedMotion ? 0.1 : 1);
    }

    if (this.globePoints) {
      const mat = this.globePoints.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = elapsed;
      this.globePoints.rotation.x = this.globeRotation.x;
      this.globePoints.rotation.y = this.globeRotation.y;
    }

    if (this.connectionLines) {
      const mat = this.connectionLines.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = elapsed;
      this.connectionLines.rotation.x = this.globeRotation.x;
      this.connectionLines.rotation.y = this.globeRotation.y;
    }

    if (this.orbitParticles) {
      const mat = this.orbitParticles.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = elapsed;
      this.orbitParticles.rotation.x = this.globeRotation.x;
      this.orbitParticles.rotation.y = this.globeRotation.y;
    }
  }

  onResize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    if (this.globePoints) {
      (this.globePoints.material as THREE.ShaderMaterial).uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    }
    if (this.orbitParticles) {
      (this.orbitParticles.material as THREE.ShaderMaterial).uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
    }
  }

  dispose() {
    this.introTimeline?.kill();
    this.cleanupInteraction();
    if (this.globePoints) {
      this.globePoints.geometry.dispose();
      (this.globePoints.material as THREE.Material).dispose();
    }
    if (this.connectionLines) {
      this.connectionLines.geometry.dispose();
      (this.connectionLines.material as THREE.Material).dispose();
    }
    if (this.orbitParticles) {
      this.orbitParticles.geometry.dispose();
      (this.orbitParticles.material as THREE.Material).dispose();
    }
  }
}
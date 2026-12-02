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

export class ChallengesScene {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private options: SceneOptions;
  private reducedMotion: boolean;

  private cards: THREE.LineSegments[] = [];
  private shaderMeshes: THREE.Mesh[] = [];
  private introTimeline: gsap.core.Timeline | null = null;
  private isInitialized = false;

  private cursorInfluence = { x: 0, y: 0 };

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    _renderer: THREE.WebGLRenderer,
    options: SceneOptions
  ) {
    this.scene = scene;
    this.camera = camera;
    this.options = options;
    this.reducedMotion = options.reducedMotion;
  }

  init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    this.createShaderCards();
    this.setupIntroAnimation();
  }

  private createShaderCards() {
    const cardCount = 5;
    const positions = [-4, -2, 0, 2, 4];
    const palette = this.options.getSectionPalette('dark');

    for (let i = 0; i < cardCount; i++) {
      const geometry = new THREE.PlaneGeometry(1.6, 2.2);
      const edges = new THREE.EdgesGeometry(geometry);

      const wireMaterial = new THREE.LineBasicMaterial({
        color: new THREE.Color(palette.line),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const wireframe = new THREE.LineSegments(edges, wireMaterial);
      wireframe.position.set(positions[i], 0, 0);
      wireframe.scale.set(0.5, 0.5, 1);
      wireframe.userData = { index: i, baseX: positions[i] };

      const shaderGeometry = new THREE.PlaneGeometry(1.58, 2.18);
      const shaderMaterial = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uCursor: { value: new THREE.Vector2(0, 0) },
          uCardIndex: { value: i },
          uProgress: { value: 0 },
          uColorA: { value: new THREE.Color(palette.line) },
          uColorB: { value: new THREE.Color(palette.particle) },
          uColorC: { value: new THREE.Color(palette.glow) },
          uResolution: { value: new THREE.Vector2(1.58, 2.18) },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec2 uCursor;
          uniform int uCardIndex;
          uniform float uProgress;
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          uniform vec3 uColorC;
          uniform vec2 uResolution;
          varying vec2 vUv;
          
          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
          }
          
          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                       mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          
          float fbm(vec2 p) {
            float value = 0.0;
            float amplitude = 0.5;
            for (int i = 0; i < 5; i++) {
              value += amplitude * noise(p);
              p *= 2.0;
              amplitude *= 0.5;
            }
            return value;
          }
          
          void main() {
            vec2 uv = vUv;
            float progress = uProgress;
            
            vec2 cursorUV = (uCursor + 1.0) * 0.5;
            float distToCursor = distance(uv, cursorUV);
            
            float n = fbm(uv * 8.0 + uTime * 0.15 + float(uCardIndex) * 0.7);
            float ripple = sin(distToCursor * 20.0 - uTime * 3.0) * exp(-distToCursor * 8.0) * 0.3;
            
            float mask = smoothstep(0.05, 0.95, uv.y) * smoothstep(1.0, 0.05, uv.y);
            mask *= smoothstep(0.05, 0.95, uv.x) * smoothstep(1.0, 0.05, uv.x);
            
            vec3 color = mix(uColorA, uColorB, n + ripple);
            color = mix(color, uColorC, ripple * 2.0);
            
            float alpha = (n + ripple) * mask * progress * 0.4;
            gl_FragColor = vec4(color, alpha);
          }
        `,
      });

      const shaderMesh = new THREE.Mesh(shaderGeometry, shaderMaterial);
      shaderMesh.position.set(positions[i], 0, 0);
      shaderMesh.scale.set(0.5, 0.5, 1);
      shaderMesh.userData = { index: i, baseX: positions[i] };

      this.cards.push(wireframe);
      this.shaderMeshes.push(shaderMesh);
      this.scene.add(wireframe);
      this.scene.add(shaderMesh);
    }
  }

  private setupIntroAnimation() {
    if (this.reducedMotion) {
      this.cards.forEach((c) => {
        c.scale.set(1, 1, 1);
        (c.material as THREE.LineBasicMaterial).opacity = 0.4;
      });
      this.shaderMeshes.forEach((m) => {
        m.scale.set(1, 1, 1);
        (m.material as THREE.ShaderMaterial).uniforms.uProgress.value = 1;
      });
      return;
    }

    this.introTimeline = gsap.timeline({ defaults: { ease: WebGLConfig.easing.expo } });

    this.introTimeline
      .to(this.cards.map((c) => c.scale), {
        x: 1,
        y: 1,
        z: 1,
        duration: 0.8,
        stagger: 0.1,
        ease: WebGLConfig.easing.elasticSoft,
      }, 0)
      .to(
        this.cards.map((c) => (c.material as THREE.LineBasicMaterial)),
        { opacity: 0.4, duration: 0.6, stagger: 0.1 },
        0.1
      )
      .to(
        this.shaderMeshes.map((m) => m.scale),
        { x: 1, y: 1, z: 1, duration: 0.8, stagger: 0.1, ease: WebGLConfig.easing.elasticSoft },
        0.2
      )
      .to(
        this.shaderMeshes.map((m) => (m.material as THREE.ShaderMaterial).uniforms.uProgress),
        { value: 1, duration: 1, stagger: 0.1 },
        0.3
      );
  }

  update(params: UpdateParams) {
    const { elapsed, cursor, anchor } = params;

    if (!anchor?.isVisible) return;

    this.cursorInfluence.x = gsap.utils.interpolate(this.cursorInfluence.x, cursor.x * 0.5, 0.1);
    this.cursorInfluence.y = gsap.utils.interpolate(this.cursorInfluence.y, cursor.y * 0.5, 0.1);

    const cursorWorld = new THREE.Vector2(this.cursorInfluence.x * 3, -this.cursorInfluence.y * 2);

    this.cards.forEach((card, i) => {
      const data = card.userData;
      const targetX = data.baseX + Math.sin(elapsed * 0.5 + i) * 0.05;
      card.position.x = gsap.utils.interpolate(card.position.x, targetX, 0.05);

      const mat = card.material as THREE.LineBasicMaterial;
      mat.opacity = 0.4 * (1 + Math.sin(elapsed * 0.8 + i) * 0.15);
      card.rotation.z = Math.sin(elapsed * 0.3 + i) * 0.02;
    });

    this.shaderMeshes.forEach((mesh, i) => {
      const data = mesh.userData;
      const targetX = data.baseX + Math.sin(elapsed * 0.5 + i) * 0.05;
      mesh.position.x = gsap.utils.interpolate(mesh.position.x, targetX, 0.05);

      const mat = mesh.material as THREE.ShaderMaterial;
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uCursor.value.set(cursorWorld.x, cursorWorld.y);

      mesh.rotation.z = Math.sin(elapsed * 0.3 + i) * 0.02;
    });
  }

  onResize(width: number, height: number) {
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    this.introTimeline?.kill();
    this.cards.forEach((c) => {
      c.geometry.dispose();
      (c.material as THREE.Material).dispose();
    });
    this.shaderMeshes.forEach((m) => {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    });
  }
}
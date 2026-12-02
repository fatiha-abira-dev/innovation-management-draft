import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AnimationConfig } from './config';

gsap.registerPlugin(ScrollTrigger);

export interface SceneAnchor {
  id: string;
  element: HTMLElement | null;
  progress: number;
  isVisible: boolean;
  bounds: DOMRect | null;
}

export interface SceneContext {
  THREE: typeof THREE;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  clock: THREE.Clock;
  mouse: { x: number; y: number };
  config: typeof AnimationConfig;
}

export interface SceneController {
  update: (t: number, dt: number, scrollProgress: number) => void;
  dispose: () => void;
  onResize?: (width: number, height: number) => void;
}

export type CreateSceneFn = (context: SceneContext) => SceneController;

interface RegisteredScene {
  id: string;
  anchor: HTMLElement;
  controller: SceneController | null;
  scrollTrigger: ScrollTrigger | null;
  bounds: DOMRect | null;
  isVisible: boolean;
  progress: number;
}

class AnimationEngine {
  private static instance: AnimationEngine | null = null;
  private canvas: HTMLCanvasElement | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private clock: THREE.Clock | null = null;
  private lenis: Lenis | null = null;
  private animationFrame: number = 0;
  private reducedMotion: boolean = false;
  private debugMode: boolean = false;

  private registeredScenes: Map<string, RegisteredScene> = new Map();
  private mouse = { x: 0, y: 0 };
  private smoothedMouse = { x: 0, y: 0 };
  private mouseTarget = { x: 0, y: 0 };

  private scrollProgress = 0;
  private targetScrollProgress = 0;
  private scrollDirection: 'up' | 'down' = 'down';

  private constructor() {}

  static getInstance(): AnimationEngine {
    if (!AnimationEngine.instance) {
      AnimationEngine.instance = new AnimationEngine();
    }
    return AnimationEngine.instance;
  }

  init(canvas: HTMLCanvasElement): void {
    if (this.canvas) return;
    this.canvas = canvas;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.debugMode = new URLSearchParams(window.location.search).has('debug');

    this.setupRenderer();
    this.setupScene();
    this.setupCamera();
    this.setupClock();
    this.setupLenis();
    this.setupEventListeners();
    this.setupScrollTrigger();
    this.startRenderLoop();

    if (this.debugMode) {
      this.enableDebugMode();
    }
  }

  private setupRenderer(): void {
    if (!this.canvas) return;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, AnimationConfig.performance.maxPixelRatio));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.sortObjects = true;
  }

  private setupScene(): void {
    this.scene = new THREE.Scene();
  }

  private setupCamera(): void {
    this.camera = new THREE.PerspectiveCamera(
      AnimationConfig.camera.hero.fov,
      window.innerWidth / window.innerHeight,
      AnimationConfig.camera.hero.near,
      AnimationConfig.camera.hero.far
    );
    this.camera.position.set(0, 0, AnimationConfig.camera.hero.startZ);
  }

  private setupClock(): void {
    this.clock = new THREE.Clock();
  }

  private setupLenis(): void {
    if (this.reducedMotion) return;
    this.lenis = new Lenis({
      lerp: AnimationConfig.scroll.lerp,
      smoothWheel: AnimationConfig.scroll.smoothWheel,
      wheelMultiplier: AnimationConfig.scroll.wheelMultiplier,
      touchMultiplier: AnimationConfig.scroll.touchMultiplier,
    });
    this.lenis.on('scroll', ScrollTrigger.update);
    const lenisLoop = (time: number) => {
      this.lenis?.raf(time);
      requestAnimationFrame(lenisLoop);
    };
    requestAnimationFrame(lenisLoop);
  }

  private setupEventListeners(): void {
    window.addEventListener('resize', this.onResize.bind(this));
    window.addEventListener('pointermove', this.onPointerMove.bind(this));
    window.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: true });
  }

  private setupScrollTrigger(): void {
    ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        this.targetScrollProgress = self.progress;
        this.scrollDirection = self.direction === 1 ? 'down' : 'up';
      },
    });
  }

  private startRenderLoop(): void {
    const animate = () => {
      this.animationFrame = requestAnimationFrame(animate);

      if (AnimationConfig.performance.hiddenPause && document.hidden) return;
      if (AnimationConfig.performance.offscreenPause) {
        const anyVisible = Array.from(this.registeredScenes.values()).some((s) => s.isVisible);
        if (!anyVisible) return;
      }

      const delta = this.clock?.getDelta() ?? 0;
      const elapsed = this.clock?.getElapsedTime() ?? 0;

      this.scrollProgress = gsap.utils.interpolate(this.scrollProgress, this.targetScrollProgress, 0.1);

      this.smoothedMouse.x = gsap.utils.interpolate(this.smoothedMouse.x, this.mouseTarget.x, AnimationConfig.cursor.lerp);
      this.smoothedMouse.y = gsap.utils.interpolate(this.smoothedMouse.y, this.mouseTarget.y, AnimationConfig.cursor.lerp);

      this.updateRegisteredScenes(delta, elapsed);
      this.renderer?.render(this.scene!, this.camera!);
    };
    animate();
  }

  private updateRegisteredScenes(delta: number, elapsed: number): void {
    this.registeredScenes.forEach((registeredScene) => {
      if (!registeredScene.controller) return;

      const anchor = registeredScene.anchor;
      if (!anchor) return;

      const rect = anchor.getBoundingClientRect();
      registeredScene.bounds = rect;

      const viewportHeight = window.innerHeight;
      const elementTop = rect.top;
      const elementBottom = rect.bottom;
      const elementHeight = rect.height;

      registeredScene.isVisible = elementBottom > 0 && elementTop < viewportHeight;

      if (elementHeight > viewportHeight) {
        registeredScene.progress = Math.max(0, Math.min(1, -elementTop / (elementHeight - viewportHeight)));
      } else {
        const center = elementTop + elementHeight / 2;
        registeredScene.progress = Math.max(0, Math.min(1, 1 - center / viewportHeight));
      }

      if (registeredScene.isVisible || registeredScene.progress > 0 && registeredScene.progress < 1) {
        registeredScene.controller.update(elapsed, delta, this.scrollProgress);
      }
    });
  }

  private onResize(): void {
    if (!this.renderer || !this.camera || !this.canvas) return;
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.registeredScenes.forEach((s) => s.controller?.onResize?.(window.innerWidth, window.innerHeight));
  }

  private onPointerMove(event: PointerEvent): void {
    if (event.pointerType === 'touch') return;
    this.mouseTarget.x = (event.clientX / window.innerWidth - 0.5) * 2;
    this.mouseTarget.y = -(event.clientY / window.innerHeight - 0.5) * 2;
    this.mouse.x = this.mouseTarget.x;
    this.mouse.y = this.mouseTarget.y;
  }

  private onTouchMove(event: TouchEvent): void {
    if (event.touches.length > 0) {
      const touch = event.touches[0];
      this.mouseTarget.x = (touch.clientX / window.innerWidth - 0.5) * 2;
      this.mouseTarget.y = -(touch.clientY / window.innerHeight - 0.5) * 2;
    }
  }

  private enableDebugMode(): void {
    const style = document.createElement('style');
    style.textContent = `
      .animation-debug-anchor {
        outline: 2px solid #A7F3DC;
        outline-offset: -2px;
        position: relative;
      }
      .animation-debug-anchor::before {
        content: attr(data-animation-id);
        position: absolute;
        top: -20px;
        left: 0;
        background: #A7F3DC;
        color: #0B1730;
        font-size: 10px;
        padding: 2px 4px;
        font-family: monospace;
        z-index: 9999;
      }
    `;
    document.head.appendChild(style);
  }

  registerScene(anchorElement: HTMLElement, createSceneFn: CreateSceneFn): string {
    const id = anchorElement.dataset.animationId || `scene-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    anchorElement.dataset.animationId = id;

    if (this.debugMode) {
      anchorElement.classList.add('animation-debug-anchor');
    }

    const context: SceneContext = {
      THREE,
      scene: this.scene!,
      camera: this.camera!,
      clock: this.clock!,
      mouse: this.smoothedMouse,
      config: AnimationConfig,
    };

    const controller = createSceneFn(context);

    const scrollTrigger = ScrollTrigger.create({
      trigger: anchorElement,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (self) => {
        const registered = this.registeredScenes.get(id);
        if (registered) {
          registered.progress = self.progress;
          registered.isVisible = self.isActive;
        }
      },
      onToggle: (self) => {
        const registered = this.registeredScenes.get(id);
        if (registered) {
          registered.isVisible = self.isActive;
        }
      },
    });

    this.registeredScenes.set(id, {
      id,
      anchor: anchorElement,
      controller,
      scrollTrigger,
      bounds: null,
      isVisible: false,
      progress: 0,
    });

    if (this.debugMode) {
      console.log(`[AnimationEngine] Registered scene: ${id}`);
    }

    return id;
  }

  unregisterScene(id: string): void {
    const registered = this.registeredScenes.get(id);
    if (registered) {
      registered.controller?.dispose();
      registered.scrollTrigger?.kill();
      registered.anchor.classList.remove('animation-debug-anchor');
      this.registeredScenes.delete(id);
    }
  }

  getMouse(): { x: number; y: number } {
    return { ...this.smoothedMouse };
  }

  getRawMouse(): { x: number; y: number } {
    return { ...this.mouse };
  }

  getScrollProgress(): number {
    return this.scrollProgress;
  }

  getScrollDirection(): 'up' | 'down' {
    return this.scrollDirection;
  }

  isReducedMotion(): boolean {
    return this.reducedMotion;
  }

  destroy(): void {
    cancelAnimationFrame(this.animationFrame);
    window.removeEventListener('resize', this.onResize.bind(this));
    window.removeEventListener('pointermove', this.onPointerMove.bind(this));
    window.removeEventListener('touchmove', this.onTouchMove.bind(this));
    this.lenis?.destroy();
    ScrollTrigger.getAll().forEach((t) => t.kill());
    this.registeredScenes.forEach((s) => {
      s.controller?.dispose();
      s.scrollTrigger?.kill();
    });
    this.registeredScenes.clear();
    this.renderer?.dispose();
    this.canvas = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.clock = null;
    this.lenis = null;
  }
}

export const animationEngine = AnimationEngine.getInstance();

export function registerScene(anchorElement: HTMLElement, createSceneFn: CreateSceneFn): string {
  return animationEngine.registerScene(anchorElement, createSceneFn);
}

export function unregisterScene(id: string): void {
  animationEngine.unregisterScene(id);
}

export function getMouse(): { x: number; y: number } {
  return animationEngine.getMouse();
}

export function getRawMouse(): { x: number; y: number } {
  return animationEngine.getRawMouse();
}

export function getScrollProgress(): number {
  return animationEngine.getScrollProgress();
}

export function getScrollDirection(): 'up' | 'down' {
  return animationEngine.getScrollDirection();
}

export function isReducedMotion(): boolean {
  return animationEngine.isReducedMotion();
}
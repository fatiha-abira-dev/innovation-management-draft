import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  WebGLConfig,
  getDeviceTier,
  getParticleCount,
  getSectionPalette,
} from './config';
import { HeroScene } from './sections/HeroScene';
import { PurposeScene } from './sections/PurposeScene';
import { ChallengesScene } from './sections/ChallengesScene';
import { IntelligenceScene } from './sections/IntelligenceScene';
import { EcosystemScene } from './sections/EcosystemScene';
import { ProgramsScene } from './sections/ProgramsScene';
import { KnowledgeScene } from './sections/KnowledgeScene';
import { JoinScene } from './sections/JoinScene';

gsap.registerPlugin(ScrollTrigger);

interface SectionAnchor {
  id: string;
  element: HTMLElement | null;
  progress: number;
  isVisible: boolean;
  bounds: DOMRect | null;
}

type ParticleCategory = 'ambient' | 'challenges' | 'ecosystem' | 'hero' | 'intelligence' | 'join' | 'knowledge' | 'programs' | 'purpose';
type SectionType = 'dark' | 'light' | 'royal';

export function UnifiedWebGL() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const anchorsRef = useRef<Map<string, SectionAnchor>>(new Map());
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [deviceTier] = useState(() => getDeviceTier());

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch {
      canvas.remove();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, WebGLConfig.performance.maxPixelRatio));
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.sortObjects = true;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      WebGLConfig.camera.hero.fov,
      window.innerWidth / window.innerHeight,
      WebGLConfig.camera.hero.near,
      WebGLConfig.camera.hero.far
    );
    camera.position.set(0, 0, WebGLConfig.camera.hero.startZ);

    const clock = new THREE.Clock();
    let animationFrame = 0;
    let lenis: Lenis | null = null;
    let scrollProgress = 0;
    let targetScrollProgress = 0;
    let scrollDirection: 'up' | 'down' = 'down';

    const cursor = { x: 0, y: 0 };
    const smoothedCursor = { x: 0, y: 0 };
    const cursorTarget = { x: 0, y: 0 };

    const sectionScenes: Map<string, any> = new Map();
    const sectionRefs: Map<string, HTMLElement> = new Map();

    const registerSection = (id: string, element: HTMLElement) => {
      sectionRefs.set(id, element);
      anchorsRef.current.set(id, {
        id,
        element,
        progress: 0,
        isVisible: false,
        bounds: null,
      });
    };

    const initSectionScenes = () => {
      const heroEl = sectionRefs.get('hero');
      const purposeEl = sectionRefs.get('purpose');
      const challengesEl = sectionRefs.get('challenges');
      const intelligenceEl = sectionRefs.get('intelligence');
      const ecosystemEl = sectionRefs.get('ecosystem');
      const programsEl = sectionRefs.get('programs');
      const knowledgeEl = sectionRefs.get('knowledge');
      const joinEl = sectionRefs.get('join');

      if (heroEl) {
        const heroScene = new HeroScene(scene, camera, renderer, {
          registerSection,
          reducedMotion,
          deviceTier,
          getParticleCount: (cat: string) => getParticleCount(cat as ParticleCategory),
          getSectionPalette: (type: string) => getSectionPalette(type as SectionType),
        });
        sectionScenes.set('hero', heroScene);
      }

      if (purposeEl) {
        const purposeScene = new PurposeScene(scene, camera, renderer, {
          registerSection,
          reducedMotion,
          deviceTier,
          getParticleCount: (cat: string) => getParticleCount(cat as ParticleCategory),
          getSectionPalette: (type: string) => getSectionPalette(type as SectionType),
        });
        sectionScenes.set('purpose', purposeScene);
      }

      if (challengesEl) {
        const challengesScene = new ChallengesScene(scene, camera, renderer, {
          registerSection,
          reducedMotion,
          deviceTier,
          getParticleCount: (cat: string) => getParticleCount(cat as ParticleCategory),
          getSectionPalette: (type: string) => getSectionPalette(type as SectionType),
        });
        sectionScenes.set('challenges', challengesScene);
      }

      if (intelligenceEl) {
        const intelligenceScene = new IntelligenceScene(scene, camera, renderer, {
          registerSection,
          reducedMotion,
          deviceTier,
          getParticleCount: (cat: string) => getParticleCount(cat as ParticleCategory),
          getSectionPalette: (type: string) => getSectionPalette(type as SectionType),
        });
        sectionScenes.set('intelligence', intelligenceScene);
      }

      if (ecosystemEl) {
        const ecosystemScene = new EcosystemScene(scene, camera, renderer, {
          registerSection,
          reducedMotion,
          deviceTier,
          getParticleCount: (cat: string) => getParticleCount(cat as ParticleCategory),
          getSectionPalette: (type: string) => getSectionPalette(type as SectionType),
        });
        sectionScenes.set('ecosystem', ecosystemScene);
      }

      if (programsEl) {
        const programsScene = new ProgramsScene(scene, camera, renderer, {
          registerSection,
          reducedMotion,
          deviceTier,
          getParticleCount: (cat: string) => getParticleCount(cat as ParticleCategory),
          getSectionPalette: (type: string) => getSectionPalette(type as SectionType),
        });
        sectionScenes.set('programs', programsScene);
      }

      if (knowledgeEl) {
        const knowledgeScene = new KnowledgeScene(scene, camera, renderer, {
          registerSection,
          reducedMotion,
          deviceTier,
          getParticleCount: (cat: string) => getParticleCount(cat as ParticleCategory),
          getSectionPalette: (type: string) => getSectionPalette(type as SectionType),
        });
        sectionScenes.set('knowledge', knowledgeScene);
      }

      if (joinEl) {
        const joinScene = new JoinScene(scene, camera, renderer, {
          registerSection,
          reducedMotion,
          deviceTier,
          getParticleCount: (cat: string) => getParticleCount(cat as ParticleCategory),
          getSectionPalette: (type: string) => getSectionPalette(type as SectionType),
        });
        sectionScenes.set('join', joinScene);
      }

      sectionScenes.forEach((s) => s.init?.());
    };

    const setupScrollTriggers = () => {
      anchorsRef.current.forEach((anchor) => {
        if (anchor.element) {
          ScrollTrigger.create({
            trigger: anchor.element,
            start: 'top bottom',
            end: 'bottom top',
            onUpdate: (self) => {
              anchor.progress = self.progress;
              anchor.isVisible = self.isActive;
            },
            onToggle: (self) => {
              anchor.isVisible = self.isActive;
            },
          });
        }
      });

      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => {
          targetScrollProgress = self.progress;
          scrollDirection = self.direction === 1 ? 'down' : 'up';
        },
      });
    };

    const animate = () => {
      animationFrame = requestAnimationFrame(animate);

      if (WebGLConfig.performance.hiddenPause && document.hidden) return;
      if (WebGLConfig.performance.offscreenPause) {
        const anyVisible = Array.from(anchorsRef.current.values()).some((a) => a.isVisible);
        if (!anyVisible) return;
      }

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      scrollProgress = gsap.utils.interpolate(scrollProgress, targetScrollProgress, 0.1);

      smoothedCursor.x = gsap.utils.interpolate(smoothedCursor.x, cursorTarget.x, WebGLConfig.cursor.lerp);
      smoothedCursor.y = gsap.utils.interpolate(smoothedCursor.y, cursorTarget.y, WebGLConfig.cursor.lerp);

      sectionScenes.forEach((sectionScene, id) => {
        const anchor = anchorsRef.current.get(id);
        if (sectionScene.update) {
          sectionScene.update({
            delta,
            elapsed,
            scrollProgress,
            scrollDirection,
            anchor: anchor || null,
            cursor: smoothedCursor,
            cursorRaw: cursor,
            camera,
            renderer,
            scene,
          });
        }
      });

      renderer.render(scene, camera);
    };

    const onResize = () => {
      if (!renderer) return;
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      sectionScenes.forEach((s) => s.onResize?.(window.innerWidth, window.innerHeight));
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      cursorTarget.x = (event.clientX / window.innerWidth - 0.5) * 2;
      cursorTarget.y = -(event.clientY / window.innerHeight - 0.5) * 2;
      cursor.x = cursorTarget.x;
      cursor.y = cursorTarget.y;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        cursorTarget.x = (touch.clientX / window.innerWidth - 0.5) * 2;
        cursorTarget.y = -(touch.clientY / window.innerHeight - 0.5) * 2;
      }
    };

    if (!reducedMotion) {
      lenis = new Lenis({
        lerp: WebGLConfig.scroll.lerp,
        smoothWheel: WebGLConfig.scroll.smoothWheel,
        wheelMultiplier: WebGLConfig.scroll.wheelMultiplier,
        touchMultiplier: WebGLConfig.scroll.touchMultiplier,
      });

      lenis.on('scroll', ScrollTrigger.update);

      const lenisLoop = (time: number) => {
        lenis?.raf(time);
        requestAnimationFrame(lenisLoop);
      };
      requestAnimationFrame(lenisLoop);
    }

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    initSectionScenes();
    setupScrollTriggers();
    animate();

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      lenis?.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
      sectionScenes.forEach((s) => s.dispose?.());
      renderer?.dispose();
    };
  }, [reducedMotion, deviceTier]);

  return (
    <canvas
      ref={canvasRef}
      className="unified-webgl-canvas"
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  );
}

export const registerSection = (_id: string, _element: HTMLElement) => {
  // This is a placeholder - actual registration happens in the useEffect
  console.warn('registerSection called outside UnifiedWebGL context');
};
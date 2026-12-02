import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Shared resilience motion: reuses the existing Lenis + GSAP ScrollTrigger
 * foundation from the public homepage. No new animation/scroll provider.
 * Respects prefers-reduced-motion and fully reverts on unmount.
 */
export function useResilienceMotion(deps: unknown[] = []) {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = reduce ? null : new Lenis({ lerp: 0.075, smoothWheel: true });
    let raf = 0;
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      const loop = (time: number) => { lenis.raf(time); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.from('.resilience-hero .section-eyebrow, .resilience-hero h1 .line, .resilience-hero-inner > p, .resilience-hero .hero-actions > *', {
        y: 30, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out',
      });
      gsap.utils.toArray<HTMLElement>('.resilience-reveal').forEach(el =>
        gsap.from(el, { y: 34, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 84%', once: true } }));
      gsap.utils.toArray<HTMLElement>('.gateway-grid .gateway-card').forEach((el, i) =>
        gsap.from(el, { y: 26, opacity: 0, duration: .7, delay: (i % 4) * .06, ease: 'power3.out', scrollTrigger: { trigger: '.gateway-grid', start: 'top 86%', once: true } }));
      gsap.utils.toArray<HTMLElement>('.sdg-grid .sdg-tile').forEach((el, i) =>
        gsap.from(el, { y: 16, opacity: 0, duration: .5, delay: i * .028, ease: 'power2.out', scrollTrigger: { trigger: '.sdg-grid', start: 'top 90%', once: true } }));
    });
    return () => { ctx.revert(); if (lenis) { lenis.destroy(); cancelAnimationFrame(raf); } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
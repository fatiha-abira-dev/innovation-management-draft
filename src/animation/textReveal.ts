import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isReducedMotion } from './engine';

gsap.registerPlugin(ScrollTrigger);

interface RevealOptions {
  stagger?: number;
  duration?: number;
  ease?: string;
  delay?: number;
  start?: string;
  once?: boolean;
  onComplete?: () => void;
}

const DEFAULT_OPTIONS: Required<RevealOptions> = {
  stagger: 0.09,
  duration: 0.9,
  ease: 'power3.out',
  delay: 0,
  start: 'top 82%',
  once: true,
  onComplete: () => {},
};

function splitLines(element: HTMLElement): HTMLSpanElement[] {
  const text = element.textContent || '';
  const lines = text.split('\n').filter((line) => line.trim().length > 0);

  element.innerHTML = '';
  element.style.overflow = 'hidden';

  return lines.map((line) => {
    const span = document.createElement('span');
    span.className = 'reveal-line';
    span.style.display = 'block';
    span.style.overflow = 'hidden';
    span.textContent = line;
    element.appendChild(span);
    return span;
  });
}

function animateLines(lines: HTMLSpanElement[], options: Required<RevealOptions>): gsap.core.Timeline {
  const tl = gsap.timeline({ onComplete: options.onComplete });

  tl.from(lines, {
    y: '100%',
    opacity: 0,
    duration: options.duration,
    stagger: options.stagger,
    ease: options.ease,
    delay: options.delay,
  });

  return tl;
}

export function revealText(element: HTMLElement, options: RevealOptions = {}): gsap.core.Timeline | null {
  if (isReducedMotion()) {
    element.style.opacity = '1';
    element.style.transform = 'none';
    return null;
  }

  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
  const lines = splitLines(element);

  return animateLines(lines, mergedOptions);
}

export function revealTextScrollTrigger(element: HTMLElement, options: RevealOptions = {}): ScrollTrigger | null {
  if (isReducedMotion()) {
    element.style.opacity = '1';
    element.style.transform = 'none';
    return null;
  }

  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };
  const lines = splitLines(element);

  const tl = animateLines(lines, { ...mergedOptions, delay: 0 });

  return ScrollTrigger.create({
    trigger: element,
    start: mergedOptions.start,
    once: mergedOptions.once,
    animation: tl,
  });
}

export function initTextReveal(selector: string = '[data-reveal="lines"]', options: RevealOptions = {}): ScrollTrigger[] {
  if (isReducedMotion()) {
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return [];
  }

  const elements = document.querySelectorAll<HTMLElement>(selector);
  const triggers: ScrollTrigger[] = [];

  elements.forEach((el) => {
    const trigger = revealTextScrollTrigger(el, options);
    if (trigger) triggers.push(trigger);
  });

  return triggers;
}

export function killTextReveal(triggers: ScrollTrigger[]): void {
  triggers.forEach((t) => t.kill());
}
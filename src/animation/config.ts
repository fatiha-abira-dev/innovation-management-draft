export const AnimationConfig = {
  colors: {
    deepNavy: 0x0B1730,
    warmOffWhite: 0xF3F3EE,
    royalBlue: 0x1A3FA0,
    mintAccent: 0xA7F3DC,
    wireframeSkyBlue: 0x4FB3F2,
    mintAccentDark: 0x8CEFC8,
    wireframeSkyBlueDark: 0x3A8FD0,
    glowMint: 0xA7F3DC,
    glowBlue: 0x4FB3F2,
  },
  palette: {
    darkSection: { line: 0xA7F3DC, glow: 0xA7F3DC, particle: 0x4FB3F2 },
    lightSection: { line: 0x1A3FA0, glow: 0x4FB3F2, particle: 0x1A3FA0 },
    royalBlueSection: { line: 0xA7F3DC, glow: 0xA7F3DC, particle: 0xF3F3EE },
  },
  easing: {
    standard: 'power3.inOut',
    expo: 'expo.out',
    elastic: 'elastic.out(1, 0.5)',
    elasticSoft: 'elastic.out(1, 0.7)',
  },
  durations: {
    fast: 0.4,
    normal: 0.8,
    slow: 1.2,
    verySlow: 1.8,
    intro: 1.5,
  },
  particles: {
    hero: { desktop: 8000, tablet: 4000, mobile: 2000 },
    purpose: { desktop: 120, tablet: 80, mobile: 50 },
    challenges: { desktop: 300, tablet: 150, mobile: 80 },
    intelligence: { desktop: 2000, tablet: 1000, mobile: 500 },
    ecosystem: { desktop: 150, tablet: 100, mobile: 60 },
    programs: { desktop: 500, tablet: 300, mobile: 150 },
    knowledge: { desktop: 300, tablet: 200, mobile: 100 },
    join: { desktop: 500, tablet: 300, mobile: 150 },
    ambient: { desktop: 200, tablet: 100, mobile: 50 },
  },
  performance: {
    maxPixelRatio: 2,
    targetFPS: 60,
    offscreenPause: true,
    hiddenPause: true,
  },
  breakpoints: {
    mobile: 760,
    tablet: 1024,
    desktop: 1440,
  },
  camera: {
    hero: { fov: 35, near: 0.1, far: 200, startZ: 12 },
    section: { fov: 40, near: 0.1, far: 100, defaultZ: 8 },
  },
  scroll: {
    lerp: 0.075,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 2,
  },
  cursor: {
    enabled: true,
    scale: 1.2,
    lerp: 0.15,
    mixBlendMode: 'difference',
  },
  reducedMotion: {
    disableScrollAnimations: true,
    disableParallax: true,
    disableParticles: true,
    showStaticFallback: true,
  },
} as const;

export type AnimationConfig = typeof AnimationConfig;

export function getDeviceTier(): 'mobile' | 'tablet' | 'desktop' {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  const isLowPerf = (navigator.hardwareConcurrency ?? 8) <= 4;
  if (width < AnimationConfig.breakpoints.mobile || isLowPerf) return 'mobile';
  if (width < AnimationConfig.breakpoints.tablet) return 'tablet';
  return 'desktop';
}

export function getParticleCount(category: keyof typeof AnimationConfig.particles): number {
  const tier = getDeviceTier();
  return AnimationConfig.particles[category][tier];
}

export function getSectionPalette(sectionType: 'dark' | 'light' | 'royal') {
  return AnimationConfig.palette[`${sectionType}Section` as keyof typeof AnimationConfig.palette];
}

export function getCSSColorVariables(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const styles = getComputedStyle(document.documentElement);
  return {
    backgroundDark: styles.getPropertyValue('--background-dark').trim() || '#080E19',
    surfaceDark: styles.getPropertyValue('--surface-dark').trim() || '#101D30',
    backgroundLight: styles.getPropertyValue('--background-light').trim() || '#F4F5F0',
    institutionalBlue: styles.getPropertyValue('--institutional-blue').trim() || '#163C8B',
    accentMint: styles.getPropertyValue('--accent-mint').trim() || '#A9EDE0',
    accentButton: styles.getPropertyValue('--accent-button').trim() || '#CCFAEF',
    primaryTextDark: styles.getPropertyValue('--primary-text-dark').trim() || '#101B2D',
    primaryTextLight: styles.getPropertyValue('--primary-text-light').trim() || '#F4F7FF',
    mutedLight: styles.getPropertyValue('--muted-light').trim() || '#A6B9D2',
    mutedDark: styles.getPropertyValue('--muted-dark').trim() || '#57636D',
    borderDark: styles.getPropertyValue('--border-dark').trim() || '#8090A6',
  };
}
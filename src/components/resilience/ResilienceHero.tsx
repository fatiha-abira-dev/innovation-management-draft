import { ArrowUpRight } from 'lucide-react';
import { HeroScene } from '@/webgl/HeroScene';
import { useI18n } from '@/i18n';
import { ResilienceGlobe } from '@/components/resilience/ResilienceGlobe';

export function ResilienceHero({ portalUrl, memberCount }: { portalUrl: string; memberCount: number }) {
  const { t } = useI18n();
  return <header className="resilience-hero">
    <HeroScene />
    <div className="resilience-hero-scrim" aria-hidden="true" />
    <div className="resilience-hero-art" aria-hidden="true">
      <div className="resilience-globe-orbit resilience-globe-orbit-one" />
      <div className="resilience-globe-orbit resilience-globe-orbit-two" />
      <ResilienceGlobe />
      <div className="resilience-member-count"><strong>{memberCount}</strong><span>{t('r.memberStates')}</span></div>
    </div>
    <div className="resilience-hero-inner">
      <p className="section-eyebrow">{t('r.eyebrow')}</p>
      <h1><span className="line">{t('r.titleA')}</span><span className="line"><em>{t('r.titleB')}</em></span></h1>
      <p>{t('r.intro')}</p>
      <div className="hero-actions"><a className="v3-pill primary" href={portalUrl} target="_blank" rel="noopener noreferrer">{t('r.openPortal')} <ArrowUpRight /></a></div>
    </div>
  </header>;
}

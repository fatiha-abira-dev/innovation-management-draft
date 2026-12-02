import { ArrowUpRight } from 'lucide-react';
import { HeroScene } from '@/webgl/HeroScene';
import { useI18n } from '@/i18n';

export function ResilienceHero({ portalUrl }: { portalUrl: string }) {
  const { t } = useI18n();
  return <header className="resilience-hero">
    <HeroScene />
    <div className="resilience-hero-scrim" aria-hidden="true" />
    <div className="resilience-hero-inner">
      <p className="section-eyebrow">{t('r.eyebrow')}</p>
      <h1><span className="line">{t('r.titleA')}</span><span className="line"><em>{t('r.titleB')}</em></span></h1>
      <p>{t('r.intro')}</p>
      <div className="hero-actions"><a className="v3-pill primary" href={portalUrl} target="_blank" rel="noopener noreferrer">{t('r.openPortal')} <ArrowUpRight /></a></div>
    </div>
    <div className="resilience-network" aria-hidden="true"><i/><i/><i/><i/><i/><span>53</span></div>
  </header>;
}
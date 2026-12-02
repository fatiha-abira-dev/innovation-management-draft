import { ArrowUpRight } from 'lucide-react';
import { RESILIENCE_GATEWAYS, resilienceUrl } from '@/data/resilience-links';
import { useI18n, type Key } from '@/i18n';

const GATEWAYS = [
  RESILIENCE_GATEWAYS.dashboards,
  RESILIENCE_GATEWAYS.countries,
  RESILIENCE_GATEWAYS.superIndex,
  RESILIENCE_GATEWAYS.indicators,
  RESILIENCE_GATEWAYS.portfolios,
  RESILIENCE_GATEWAYS.observatories,
  RESILIENCE_GATEWAYS.analysis,
  RESILIENCE_GATEWAYS.sdgs,
] as const;

export function IntelligenceGateways() {
  const { t } = useI18n();
  return <section className="resilience-intelligence">
    <p className="section-eyebrow resilience-reveal">{t('r.intelEyebrow')}</p>
    <div className="resilience-section-head resilience-reveal">
      <h2>{t('r.intelTitle')}</h2>
      <p>{t('r.intelMeta')} <a href={resilienceUrl('/')} target="_blank" rel="noopener noreferrer">{t('r.referencePlatform')} <ArrowUpRight /></a></p>
    </div>
    <div className="gateway-grid">{GATEWAYS.map((path, i) => <a className="gateway-card" href={resilienceUrl(path)} target="_blank" rel="noopener noreferrer" key={path}>
      <span>{String(i + 1).padStart(2, '0')}</span>
      <h3>{t(`r.gw.${i + 1}` as Key)}</h3>
      <p>{t(`r.gw.${i + 1}d` as Key)}</p>
      <ArrowUpRight />
    </a>)}</div>
  </section>;
}
import { ArrowUpRight } from 'lucide-react';
import { resilienceUrl } from '@/data/resilience-links';
import { useI18n } from '@/i18n';

export function EvidencePanel({ selected, challengeCount }: { selected: number; challengeCount: number }) {
  const { t } = useI18n();
  return <aside className="evidence-panel resilience-reveal">
    <p className="section-eyebrow">{t('r.evidenceEyebrow')}</p>
    <h3>{t('r.evidenceTitle')}</h3>
    <p>{t('r.evidenceCopy')}</p>
    <a className="v3-pill primary" href={resilienceUrl('/sdg')} target="_blank" rel="noopener noreferrer">{t('r.sdgPortalLink')} <ArrowUpRight /></a>
    <a className="v3-pill secondary dark" href={`https://sdgs.un.org/goals/goal${selected}`} target="_blank" rel="noopener noreferrer">{t('r.unSdgTargets', { n: selected })} <ArrowUpRight /></a>
    <p className="challenge-link-count">{t('r.challengeCount', { n: challengeCount })}</p>
  </aside>;
}
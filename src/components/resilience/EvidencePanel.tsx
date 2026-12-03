import { ArrowUpRight } from 'lucide-react';
import { resilienceUrl } from '@/data/resilience-links';
import { getIcescoGoal } from '@/data/icesco-2026';
import { useI18n, type Key } from '@/i18n';

export function EvidencePanel({ selected, openCallCount, sourceChallengeCount }: { selected: number; openCallCount: number; sourceChallengeCount: number }) {
  const { t } = useI18n();
  const goal = getIcescoGoal(selected);
  return <aside className="evidence-panel resilience-reveal">
    <p className="section-eyebrow">{t('r.evidenceEyebrow')}</p>
    <h3>{t('r.snapshotTitle')}</h3>
    <p>{t('r.snapshotNote', { year: goal?.referenceYear ?? 2026 })}</p>
    {goal && <>
      <dl className="icesco-snapshot-stats">
        <div><dt>{t('r.memberAverage')}</dt><dd>{goal.memberStateAverage.toFixed(1)}</dd></div>
        <div><dt>{t('r.worldAggregate')}</dt><dd>{goal.worldAggregate.toFixed(1)}</dd></div>
        <div><dt>{t('r.countriesAssessed')}</dt><dd>{goal.countriesAssessed}</dd></div>
        <div><dt>{t('r.decreasingTrend')}</dt><dd>{goal.decreasingTrendCount}</dd></div>
      </dl>
      <p className="icesco-rating-label">{t('r.goalRatingDistribution')}</p>
      <ul className="icesco-rating-list">
        {(['red', 'orange', 'yellow', 'green', 'grey'] as const).map((rating) => <li key={rating}>
          <span className={`rating-dot rating-${rating}`} />{t(`r.rating.${rating}` as Key)}<strong>{goal.ratings[rating]}</strong>
        </li>)}
      </ul>
      <p className="icesco-citation">{t('r.sourceDocumentShort')} · {t('r.tableOneSource')}</p>
    </>}
    <a className="v3-pill primary" href={resilienceUrl('/sdg')} target="_blank" rel="noopener noreferrer">{t('r.sdgPortalLink')} <ArrowUpRight /></a>
    <a className="v3-pill secondary dark" href={`https://sdgs.un.org/goals/goal${selected}`} target="_blank" rel="noopener noreferrer">{t('r.unSdgTargets', { n: selected })} <ArrowUpRight /></a>
    <p className="challenge-link-count">{t('r.sourceChallengeCount', { n: sourceChallengeCount })}</p>
    <p className="challenge-link-count">{t('r.openCallCount', { n: openCallCount })}</p>
  </aside>;
}

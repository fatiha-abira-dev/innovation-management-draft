import type { PublicStatus } from '@/domain/workflow';

import { useI18n } from '@/i18n';

const STEPS: PublicStatus[] = ['draft', 'received', 'under_review'];
/** Applicant-safe progress: never shows internal steps. */
export function ProgressTrack({ status, history = [] }: { status: PublicStatus; history?: string[] }) {
  const { t } = useI18n();
  const endedEarly = ['approved', 'not_selected', 'closed', 'withdrawn'].includes(status) && !history.some(s => ['assignment', 'review', 'panel', 'due_diligence', 'decision'].includes(s));
  if (endedEarly) return <ol className="track">
    {(['draft', 'received', 'under_review', status] as PublicStatus[]).map((s, i) => <li key={i} className={i < 2 ? 'done' : i === 2 ? 'not-reached' : 'now'} aria-current={i === 3 ? 'step' : undefined}>{i === 2 ? t('a.notReached') : t(`status.${s}`)}</li>)}
  </ol>;
  const ended = ['approved', 'not_selected', 'closed', 'withdrawn'].includes(status);
  const at = ended ? 3 : status === 'incomplete' ? 1 : status === 'revision_requested' ? 2 : STEPS.indexOf(status);
  const labels = [...STEPS.map((s, i) => (i === at ? status : s)), ended ? status : 'decision' as const];
  return <ol className="track">{labels.map((s, i) => <li key={i} className={i < at ? 'done' : i === at ? 'now' : ''} aria-current={i === at ? 'step' : undefined}>{t(`status.${s}`)}</li>)}</ol>;
}

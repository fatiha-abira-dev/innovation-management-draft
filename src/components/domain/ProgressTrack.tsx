import type { PublicStatus } from '@/domain/workflow';
import { useI18n } from '@/i18n';

const STEPS: PublicStatus[] = ['draft', 'received', 'under_review'];
/** Applicant-safe progress: never shows internal steps. */
export function ProgressTrack({ status }: { status: PublicStatus }) {
  const { t } = useI18n();
  const ended = ['approved', 'not_selected', 'closed', 'withdrawn'].includes(status);
  const at = ended ? 3 : status === 'incomplete' ? 1 : status === 'revision_requested' ? 2 : STEPS.indexOf(status);
  const labels = [...STEPS.map((s, i) => (i === at ? status : s)), ended ? status : 'decision' as const];
  return <ol className="track">{labels.map((s, i) => <li key={i} className={i < at ? 'done' : i === at ? 'now' : ''} aria-current={i === at ? 'step' : undefined}>{t(`status.${s}`)}</li>)}</ol>;
}

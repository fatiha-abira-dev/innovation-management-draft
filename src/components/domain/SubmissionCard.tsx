import { callOf, openRevision, titleOf } from '@/domain/selectors';
import type { Submission } from '@/domain/types';
import { publicStatus } from '@/domain/workflow';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StatusTag } from '@/components/ui/StatusTag';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';
import { ProgressTrack } from './ProgressTrack';
import { ThemeIcon } from './ThemeIcon';

export function SubmissionCard({ submission: s }: { submission: Submission }) {
  const { t, locale, dateTime } = useI18n();
  const db = useDb();
  const call = callOf(db, s);
  const status = publicStatus(s.status, s.close_reason);
  const due = ['draft', 'incomplete', 'revision_requested'].includes(s.status) ? openRevision(db, s.id)?.due_at ?? call.version.closes_at : undefined;
  return (
    <article className="submission-card">
      <div className="submission-head"><ThemeIcon theme={call.theme_id} /><div><h3 dir="auto">{titleOf(db, s)}</h3><p className="help"><bdi>{s.reference}</bdi> · {call.version.translations[locale].title}</p></div><StatusTag status={status} /></div>
      <ProgressTrack status={status} />
      <div className="section-head"><span className="help">{due && `${t('c.deadline')}: ${dateTime(due)}`}</span><ButtonLink variant="secondary" to={s.status === 'draft' ? `app/apply/${s.call_id}?draft=${s.id}` : `app/submissions/${s.id}`}>{t(s.status === 'draft' ? 'a.continue' : 'c.open')}</ButtonLink></div>
    </article>
  );
}

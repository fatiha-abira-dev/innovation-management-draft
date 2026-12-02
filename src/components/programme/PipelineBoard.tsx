import { Link } from 'react-router-dom';
import { callOf, daysBetween, organizationOf, stageSince, titleOf } from '@/domain/selectors';
import type { SubmissionStatus } from '@/domain/types';
import { ThemeIcon } from '@/components/domain/ThemeIcon';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

/** Read-only board: a stage changes only through a recorded action, never by dragging. */
export function PipelineBoard({ stages }: { stages: SubmissionStatus[] }) {
  const { t, number } = useI18n();
  const { to } = usePath();
  const db = useDb();
  return (
    <div className="board">{stages.map((stage) => {
      const rows = db.submissions.filter((s) => s.status === stage);
      return (
        <section key={stage} className={`board-column ${stage}`}><h3>{t(`status.${stage}`)} <span>{number(rows.length)}</span></h3>
          {rows.length ? rows.map((s) => <article key={s.id} className="board-card"><ThemeIcon theme={callOf(db, s).theme_id} /><div><Link to={to(`programme/submissions/${s.id}${stage === 'decision' ? '/decision' : ''}`)}><bdi>{titleOf(db, s)}</bdi></Link><p className="help"><bdi>{organizationOf(db, s.organization_id).name}</bdi></p><p className="help">{t('c.stageAge')}: {t('c.days', { n: daysBetween(stageSince(db, s.id)) })}</p></div></article>) : <p className="empty">{t('u.empty')}</p>}
        </section>);
    })}</div>
  );
}

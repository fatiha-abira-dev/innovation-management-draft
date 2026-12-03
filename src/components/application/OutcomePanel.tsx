import { Facts } from '@/components/ui/Facts';
import { Section } from '@/components/ui/Section';
import { appealDeadline, canAppeal, historyOf, openRevision } from '@/domain/selectors';
import type { Submission } from '@/domain/types';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

/** Everything an applicant may know about a request or outcome. */
export function OutcomePanel({ submission: s }: { submission: Submission }) {
  const { t, dateTime, reason } = useI18n();
  const db = useDb();
  const request = openRevision(db, s.id);
  const versionIds = db.submission_versions.filter((v) => v.submission_id === s.id).map((v) => v.id);
  const decision = db.decisions.findLast((d) => versionIds.includes(d.submission_version_id) && d.outcome !== 'revision');
  const last = historyOf(db, s.id).at(-1);
  if (s.status === 'incomplete' && last) return <Section title={t('a.requested')} tone="attention"><p dir="auto">{reason(last.reason)}</p></Section>;
  if (request) return <Section title={t('a.requested')} tone="attention"><p dir="auto">{request.changes}</p>{request.due_at && <Facts items={[[t('c.deadline'), dateTime(request.due_at)]]} />}</Section>;
  if (s.status !== 'approved' && s.status !== 'closed') return null;
  const text = decision?.reason ?? (last ? reason(last.reason) : '');
  const items: [string, string][] = [[t('c.reason'), text]];
  if (decision) items.push([t('a.authority'), decision.authority]);
  if (decision?.conditions) items.push([t('a.conditions'), decision.conditions]);
  const until = appealDeadline(db, s);
  return (
    <Section title={t('a.decision')}>
      <Facts items={items} />
      {s.status === 'closed' && <p>{db.appeals.some((a) => a.submission_id === s.id) ? t('a.appealFiled') : canAppeal(db, s) && until ? t('a.appealUntil', { date: dateTime(until) }) : t('a.noAppeal')}</p>}
    </Section>
  );
}

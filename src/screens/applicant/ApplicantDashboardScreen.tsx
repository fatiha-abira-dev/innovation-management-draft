import { BadgeCheck, FilePen, FileText } from 'lucide-react';
import { CallCard } from '@/components/domain/CallCard';
import { SubmissionCard } from '@/components/domain/SubmissionCard';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';
import { StatTile } from '@/components/ui/StatTile';
import { PERSONA } from '@/domain/permissions';
import { userName } from '@/domain/selectors';
import { PIPELINE } from '@/domain/workflow';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

const NEEDS = ['revision_requested', 'incomplete', 'draft'];
export function ApplicantDashboardScreen() {
  const { t, number } = useI18n();
  const db = useDb();
  const rows = db.submissions.filter((s) => s.lead_user_id === PERSONA.applicant).sort((a, b) => Number(NEEDS.includes(b.status)) - Number(NEEDS.includes(a.status)));
  const calls = db.calls.filter((c) => c.status === 'open').sort((a, b) => a.version.closes_at.localeCompare(b.version.closes_at)).slice(0, 2);
  const count = (test: (status: string) => boolean) => number(rows.filter((s) => test(s.status)).length);
  return (
    <Page title={t('u.hello', { name: userName(db, PERSONA.applicant!).split(' ')[0] })} actions={<ButtonLink to="calls">{t('p.browse')}</ButtonLink>}>
      <div className="stats">
        <StatTile icon={FilePen} tone="sand" label={t('u.todo')} value={count((s) => NEEDS.includes(s))} />
        <StatTile icon={FileText} tone="blue" label={t('u.active')} value={count((s) => s !== 'revision_requested' && (PIPELINE as string[]).includes(s))} />
        <StatTile icon={BadgeCheck} label={t('u.approved')} value={count((s) => s === 'approved')} />
      </div>
      <div className="split">
        <section className="stack"><h2>{t('nav.app')}</h2>{rows.length ? rows.map((s) => <SubmissionCard key={s.id} submission={s} />) : <p className="empty">{t('a.empty')}</p>}</section>
        <section className="stack"><h2>{t('u.openCalls')}</h2>{calls.map((c) => <CallCard key={c.id} call={c} />)}</section>
      </div>
    </Page>
  );
}

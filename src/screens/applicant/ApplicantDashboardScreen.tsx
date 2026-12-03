import { ArrowUpRight, FilePen, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { PERSONA } from '@/domain/permissions';
import { userName } from '@/domain/selectors';
import { PIPELINE } from '@/domain/workflow';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';
import { usePath } from '@/hooks/usePath';

const NEEDS = ['revision_requested', 'incomplete', 'draft'];
const CLOSED = ['closed', 'withdrawn', 'approved'];
export function ApplicantDashboardScreen() {
  const { t, number, locale } = useI18n(); const db = useDb(); const { to } = usePath();
  const rows = db.submissions.filter(s => s.lead_user_id === PERSONA.applicant).sort((a, b) => Number(NEEDS.includes(b.status)) - Number(NEEDS.includes(a.status)));
  const calls = db.calls.filter(c => c.status === 'open').slice(0, 3);
  const count = (test: (status: string) => boolean) => number(rows.filter(s => test(s.status)).length);
  const first = userName(db, PERSONA.applicant!).split(' ')[0];
  const actionRows = rows.filter(s => NEEDS.includes(s.status)).slice(0, 3);
  const activityTime = (s: typeof rows[number]) => Math.max(0, ...db.state_transitions.filter(x => x.object_type === 'submission' && x.object_id === s.id).map(x => Date.parse(x.occurred_at) || 0), Date.parse(db.submission_versions.find(v => v.id === s.current_version_id)?.submitted_at ?? '') || 0);
  const recentRows = [...rows].sort((a, b) => activityTime(b) - activityTime(a)).slice(0, 4);
  return <div className="applicant-space-v3">
    <header className="applicant-space-hero"><div><p className="section-eyebrow">MY INNOVATION SPACE · DEMO</p><h1>{t('u.hello', { name: first })}<br/><span>{t('a.yourJourney')}</span></h1><p>{t('a.spaceIntro')}</p><ButtonLink to="account/applications">{t('nav.app')} <ArrowUpRight/></ButtonLink></div><div className="applicant-orbit-art" aria-hidden="true"><i/><i/><i/><i/><b>ICESCO</b></div></header>
    <main className="applicant-space-body">
      <section className="applicant-metrics" aria-label={t('a.applicationMetrics')}>
        <div><span>{t('a.totalApplications')}</span><strong>{count(() => true)}</strong></div>
        <div><span>{t('u.active')}</span><strong>{count(s => (PIPELINE as string[]).includes(s) && !CLOSED.includes(s))}</strong></div>
        <div><span>{t('a.actionNeeded')}</span><strong>{count(s => ['revision_requested', 'incomplete'].includes(s))}</strong></div>
        <div><span>{t('a.drafts')}</span><strong>{count(s => s === 'draft')}</strong></div>
        <div><span>{t('a.closed')}</span><strong>{count(s => CLOSED.includes(s))}</strong></div>
      </section>
      <div className="applicant-space-grid">
        <section className="applicant-editorial-section"><div className="applicant-section-heading"><div><p className="section-eyebrow">{t('a.actionNeeded')}</p><h2>{t('a.continueJourney')}</h2></div><Link to={to('account/applications')}>{t('a.allApplications')} <ArrowUpRight/></Link></div>
          {actionRows.length ? actionRows.map(s => { const call = db.calls.find(c => c.id === s.call_id); const title = db.submission_versions.find(v => v.id === s.current_version_id)?.answers.title as string | undefined; const route = s.status === 'draft' ? `app/apply/${s.call_id}?draft=${s.id}` : s.status === 'revision_requested' ? `app/submissions/${s.id}/revise` : `app/submissions/${s.id}`; return <Link className="applicant-application-row" key={s.id} to={to(route)}><span className="applicant-row-icon">{s.status === 'draft' ? <FilePen/> : <ShieldAlert/>}</span><div><small>{call?.version.translations[locale].title}</small><h3>{title || call?.version.translations[locale].title}</h3><p>{t(`status.${s.status}` as never)} · {s.reference}</p></div><ArrowUpRight/></Link>; }) : <p className="applicant-empty">{t('a.empty')}</p>}
        </section>
        <section className="applicant-editorial-section applicant-recent-section"><div className="applicant-section-heading"><div><p className="section-eyebrow">{t('a.progress')}</p><h2>{t('a.recentActivity')}</h2></div></div>{recentRows.map(s => <Link className="applicant-activity-row" key={s.id} to={to(`app/submissions/${s.id}`)}><span className="activity-dot"/><div><strong>{s.reference}</strong><small>{t(`status.${s.status}` as never)}</small></div><ArrowUpRight/></Link>)}</section>
      </div>
      <section className="applicant-discover"><div><p className="section-eyebrow">{t('p.browse')}</p><h2>{t('a.discoverChallenges')}</h2><p>{t('a.demoAvailabilityNote')}</p></div><div className="applicant-challenge-links">{calls.map(c => <Link to={to(`challenges/${c.id}`)} key={c.id}><span>{c.demo_source_id ? t('a.demoLabel') : t('c.open')}</span><strong>{c.version.translations[locale].title}</strong><ArrowUpRight/></Link>)}<Link className="applicant-all-challenges" to={to('challenges')}>{t('a.allChallenges')} <ArrowUpRight/></Link></div></section>
    </main>
  </div>;
}

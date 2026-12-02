import { Link } from 'react-router-dom';
import { PipelineBoard } from '@/components/programme/PipelineBoard';
import { BarList } from '@/components/ui/BarList';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { StatusTag } from '@/components/ui/StatusTag';
import { Table } from '@/components/ui/Table';
import { byId, isOverdue } from '@/domain/selectors';
import type { SubmissionStatus } from '@/domain/types';
import { PIPELINE } from '@/domain/workflow';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

const MINE: SubmissionStatus[] = ['panel', 'due_diligence', 'decision'];
export function ProgrammeDashboardScreen() {
  const { t, locale, date } = useI18n();
  const { to } = usePath();
  const db = useDb();
  const overdue = db.milestones.filter((m) => isOverdue(m.due_at, m.completed_at));
  const load = db.app_users.filter((u) => u.view === 'reviewer').map((u) => ({ id: u.id, label: u.display_name, value: db.review_assignments.filter((a) => a.reviewer_id === u.id && ['invited', 'cleared'].includes(a.status)).length }));
  return (
    <Page title={t('nav.programme')}>
      <section className="stack"><h2>{t('d.needs')}</h2><PipelineBoard stages={MINE} /></section>
      <div className="split">
        <BarList title={t('d.pipeline')} bars={PIPELINE.map((p) => ({ id: p, label: t(`status.${p}`), value: db.submissions.filter((s) => s.status === p).length }))} />
        <div className="stack">
          <BarList title={t('d.load')} bars={load} />
          <Section title={t('d.overdueM')}>{overdue.length ? <ul>{overdue.map((m) => <li key={m.id}><Link to={to(`initiatives/${m.initiative_id}`)}><bdi>{m.title}</bdi></Link> · {date(m.due_at)}</li>)}</ul> : <p className="empty">{t('c.none')}</p>}</Section>
        </div>
      </div>
      <Section title={t('d.initiatives')}><Table caption={t('d.initiatives')} rows={db.initiatives} columns={[{ label: t('c.title'), cell: (i) => <bdi>{i.title}</bdi> }, { label: t('c.status'), cell: (i) => <StatusTag status={i.status} /> }, { label: t('c.action'), cell: (i) => <ButtonLink variant="secondary" to={`initiatives/${i.id}`}>{t('c.open')}</ButtonLink> }]} /></Section>
      <Section title={t('d.calls')}><Table caption={t('d.calls')} rows={db.calls} columns={[{ label: t('c.title'), cell: (c) => c.version.translations[locale].title }, { label: t('c.theme'), cell: (c) => byId(db.themes, c.theme_id)!.name[locale] }, { label: t('c.status'), cell: (c) => <StatusTag status={c.status} /> }, { label: t('c.action'), cell: (c) => (c.status === 'draft' ? <ButtonLink variant="secondary" to={`programme/calls/${c.id}/edit`}>{t('d.edit')}</ButtonLink> : '—') }]} /></Section>
    </Page>
  );
}

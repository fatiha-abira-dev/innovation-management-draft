import { Clock, FileText, Gavel, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { BarList } from '@/components/ui/BarList';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { StatTile } from '@/components/ui/StatTile';
import { StatusTag } from '@/components/ui/StatusTag';
import { Table } from '@/components/ui/Table';
import { callOf, daysBetween, isOverdue, organizationOf, stageSince } from '@/domain/selectors';
import { PIPELINE } from '@/domain/workflow';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

const MIN_GROUP = 3;
export function LeadershipDashboardScreen() {
  const { t, tr, number, dateTime, locale } = useI18n();
  const db = useDb();
  const [theme, setTheme] = useState('');
  const submitted = db.submissions.filter((s) => s.status !== 'draft' && (!theme || callOf(db, s).theme_id === theme));
  const active = submitted.filter((s) => PIPELINE.includes(s.status) || s.status === 'incomplete');
  const initiatives = db.initiatives.filter((i) => !theme || i.theme_id === theme);
  const measured = initiatives.filter((i) => db.indicators.some((x) => x.initiative_id === i.id && x.current !== undefined));
  const oldest = active.length ? Math.max(...active.map((s) => daysBetween(stageSince(db, s.id)))) : 0;
  const byCountry = db.countries.map((c) => ({ id: c.id, label: tr(c.name), value: submitted.filter((s) => organizationOf(db, s.organization_id).country_id === c.id).length })).filter((b) => b.value >= MIN_GROUP).sort((a, b) => a.label.localeCompare(b.label, locale));
  const flags = (id: string) => [
    db.milestones.some((m) => m.initiative_id === id && isOverdue(m.due_at, m.completed_at)) && t('d.overdueM'),
    db.risks.some((r) => r.initiative_id === id && r.likelihood === 'high' && r.impact === 'high') && t('l.risk'),
  ].filter(Boolean).join(' · ');
  return (
    <Page title={t('l.title')} intro={t('l.refreshed', { date: dateTime(new Date().toISOString()) })}>
      <div className="filter"><Select label={t('c.theme')} value={theme} onChange={setTheme} options={[{ value: '', label: t('c.all') }, ...db.themes.map((x) => ({ value: x.id, label: tr(x.name) }))]} /></div>
      <div className="stats">
        <StatTile label={t('l.inProgress')} value={number(active.length)} icon={FileText} definition={t('l.inProgressD')} />
        <StatTile label={t('l.pending')} value={number(active.filter((s) => s.status === 'decision').length)} icon={Gavel} tone="sand" definition={t('l.pendingD')} />
        <StatTile label={t('l.oldest')} value={t('c.days', { n: oldest })} icon={Clock} tone="blue" definition={t('l.oldestD')} />
        <StatTile label={t('l.evidence')} value={`${number(measured.length)}/${number(initiatives.length)}`} icon={ShieldCheck} tone="teal" definition={t('l.evidenceD')} />
      </div>
      <div className="split">
        <BarList title={t('l.byStage')} bars={[...PIPELINE, 'incomplete' as const].map((p) => ({ id: p, label: t(`status.${p}`), value: active.filter((s) => s.status === p).length }))} />
        <div className="stack">
          <BarList title={t('l.byTheme')} bars={db.themes.filter((x) => !theme || x.id === theme).map((x) => ({ id: x.id, label: tr(x.name), value: submitted.filter((s) => callOf(db, s).theme_id === x.id).length }))} />
          <BarList title={t('l.byCountry')} note={t('l.hidden')} bars={byCountry} />
        </div>
      </div>
      <Section title={t('d.initiatives')}><Table caption={t('d.initiatives')} rows={initiatives} columns={[{ label: t('c.title'), cell: (i) => <bdi>{i.title}</bdi> }, { label: t('c.status'), cell: (i) => <StatusTag status={i.status} /> }, { label: t('l.risk'), cell: (i) => flags(i.id) || t('l.onTrack') }, { label: t('c.action'), cell: (i) => <ButtonLink variant="secondary" to={`initiatives/${i.id}`}>{t('c.open')}</ButtonLink> }]} /></Section>
    </Page>
  );
}

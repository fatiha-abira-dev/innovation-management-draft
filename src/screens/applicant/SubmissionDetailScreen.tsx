import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { OutcomePanel } from '@/components/application/OutcomePanel';
import { AnswersView } from '@/components/domain/AnswersView';
import { ProgressTrack } from '@/components/domain/ProgressTrack';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { StatusTag } from '@/components/ui/StatusTag';
import { withdraw } from '@/data/api';
import { ownsSubmission } from '@/domain/permissions';
import { byId, callOf, canAppeal, initiativeOf, titleOf, versionsOf } from '@/domain/selectors';
import { canWithdraw, publicStatus } from '@/domain/workflow';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function SubmissionDetailScreen() {
  const { id } = useParams();
  const { t, dateTime } = useI18n();
  const db = useDb();
  const run = useAction();
  const s = byId(db.submissions, id);
  const [selected, setSelected] = useState('');
  if (!s || !ownsSubmission('applicant', s)) return <NotAvailable />;
  const shown = publicStatus(s.status, s.close_reason);
  const versions = versionsOf(db, s.id);
  const version = byId(versions, selected) ?? versions[0];
  const pilot = initiativeOf(db, s.id);
  const publicHistory=db.state_transitions.filter(x=>x.object_type==='submission'&&x.object_id===s.id).sort((a,b)=>a.occurred_at.localeCompare(b.occurred_at));
  return (
    <Page title={titleOf(db, s)} intro={<>{t('a.receipt', { ref: '' })}<bdi>{s.reference}</bdi></>} actions={<StatusTag status={shown} />}>
      <ProgressTrack status={shown} />
      <div className="split"><div className="stack side-first">
      <OutcomePanel submission={s} />
      <div className="row">
        {['revision_requested', 'incomplete'].includes(s.status) && <ButtonLink to={`app/submissions/${s.id}/revise`}>{t('a.revise')}</ButtonLink>}
        {s.status === 'draft' && <ButtonLink to={`app/apply/${s.call_id}?draft=${s.id}`}>{t('a.continue')}</ButtonLink>}
        {canAppeal(db, s) && <ButtonLink to={`app/submissions/${s.id}/appeal`} variant="secondary">{t('a.appeal')}</ButtonLink>}
        {pilot && <ButtonLink to={`initiatives/${pilot.id}`}>{t('a.seePilot')}</ButtonLink>}
        {canWithdraw(s.status) && <Button variant="danger" onClick={() => run(() => withdraw(s.id), { confirm: true })}>{t('a.withdraw')}</Button>}
      </div>
      </div>
      <Section title={t('a.versions')}>
        <Select label={t('a.versions')} value={version.id} onChange={setSelected} options={versions.map((v) => ({ value: v.id, label: t('c.version', { n: v.number }) }))} />
        {version.submitted_at && <p className="help">{t('a.submittedOn', { date: dateTime(version.submitted_at) })} · {t('c.locked')}</p>}
        <AnswersView version={version} fields={callOf(db, s).version.form_definition} />
      </Section>
      <Section title={t('c.history')}>
        <ol className="participant-history">{publicHistory.map(x=><li key={x.id}><strong>{t(`status.${x.to_status}` as never)}</strong><span>{dateTime(x.occurred_at)}</span></li>)}</ol>
      </Section>
      </div>
    </Page>
  );
}

import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { OutcomePanel } from '@/components/application/OutcomePanel';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { declineRevision, resubmit } from '@/data/api';
import { ownsSubmission } from '@/domain/permissions';
import type { Submission } from '@/domain/types';
import { byId, callOf, currentVersion, titleOf } from '@/domain/selectors';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function RevisionScreen() {
  const { id } = useParams();
  const s = byId(useDb().submissions, id);
  if (!s || !ownsSubmission('applicant', s) || !['revision_requested', 'incomplete'].includes(s.status)) return <NotAvailable />;
  return <RevisionForm key={s.id} submission={s} />;
}

function RevisionForm({ submission: s }: { submission: Submission }) {
  const { t, tr } = useI18n();
  const { go } = usePath();
  const db = useDb();
  const run = useAction();
  const previous = currentVersion(db, s).answers;
  const [answers, setAnswers] = useState(previous);
  const done = () => go(`app/submissions/${s.id}`);
  return (
    <Page title={titleOf(db, s)} intro={t('a.revise')}>
      <OutcomePanel submission={s} />
      <Section>
        {callOf(db, s).version.form_definition.map((f) => {
          const label = tr(f.label);
          return (
            <div className="compare" key={f.key}>
              <div><p className="help">{label}: {t('a.previous')}</p><p dir="auto">{previous[f.key]}</p></div>
              <Field id={`f-${f.key}`} multiline label={`${label}: ${t('a.new')}`} help={answers[f.key] !== previous[f.key] ? t('a.changed') : undefined} value={answers[f.key] ?? ''}
                error={(answers[f.key] ?? '').trim().length < f.min ? t('a.tooShort', { n: f.min }) : undefined} onChange={(v) => setAnswers({ ...answers, [f.key]: v })} />
            </div>
          );
        })}
        <div className="row">
          <Button onClick={() => run(() => resubmit(s.id, answers), { confirm: true, then: done })}>{t('a.resubmit')}</Button>
          {s.status === 'revision_requested' && <Button variant="danger" onClick={() => run(() => declineRevision(s.id), { confirm: true, then: done })}>{t('a.decline')}</Button>}
        </div>
      </Section>
    </Page>
  );
}

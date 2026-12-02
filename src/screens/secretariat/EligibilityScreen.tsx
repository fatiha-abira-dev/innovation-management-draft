import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnswersView } from '@/components/domain/AnswersView';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { StatusTag } from '@/components/ui/StatusTag';
import { checkSubmission } from '@/data/api';
import { byId, callOf, currentVersion, titleOf } from '@/domain/selectors';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function EligibilityScreen() {
  const { id } = useParams();
  const { t, tr } = useI18n();
  const db = useDb();
  const run = useAction();
  const [passed, setPassed] = useState<string[]>([]);
  const [reason, setReason] = useState('');
  const s = byId(db.submissions, id);
  if (!s || s.status === 'draft') return <NotAvailable />;
  const call = callOf(db, s);
  const version = currentVersion(db, s);
  const active = s.status === 'completeness_check' || s.status === 'eligibility';
  const act = (outcome: 'accepted' | 'returned' | 'closed') => run(() => checkSubmission(s.id, outcome, passed, reason), { confirm: outcome === 'closed', then: () => { setReason(''); setPassed([]); } });
  return (
    <Page title={titleOf(db, s)} intro={<bdi>{s.reference}</bdi>} actions={<StatusTag status={s.status} />}>
      <div className="split">
        <Section title={t('c.version', { n: version.number })}><p className="help">{t('c.language')}: {t(`locale.${s.original_locale}`)} · {t('c.locked')}</p><AnswersView version={version} fields={call.version.form_definition} /></Section>
        {active ? (
          <Section title={s.status === 'eligibility' ? t('s.checklist') : t('status.completeness_check')}>
            {s.status === 'eligibility' && call.version.eligibility_checklist.map((c) => <Checkbox key={c.id} label={tr(c.label)} checked={passed.includes(c.id)} onChange={(on) => setPassed(on ? [...passed, c.id] : passed.filter((x) => x !== c.id))} />)}
            <Field multiline label={t('c.reason')} value={reason} onChange={setReason} />
            <Button onClick={() => act('accepted')}>{t('s.accept')}</Button>
            <Button variant="secondary" onClick={() => act('returned')}>{t('s.return')}</Button>
            {s.status === 'eligibility' && <Button variant="danger" onClick={() => act('closed')}>{t('s.close')}</Button>}
          </Section>
        ) : <Section title={t('c.status')}><StatusTag status={s.status} />{s.status === 'assignment' && <ButtonLink to={`secretariat/submissions/${s.id}/reviewers`}>{t('s.toAssign')}</ButtonLink>}</Section>}
      </div>
    </Page>
  );
}

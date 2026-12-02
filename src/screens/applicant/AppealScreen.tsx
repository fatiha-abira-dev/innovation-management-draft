import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { OutcomePanel } from '@/components/application/OutcomePanel';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { fileAppeal } from '@/data/api';
import { ownsSubmission } from '@/domain/permissions';
import { byId, canAppeal, titleOf } from '@/domain/selectors';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function AppealScreen() {
  const { id } = useParams();
  const { t } = useI18n();
  const { go } = usePath();
  const db = useDb();
  const run = useAction();
  const [grounds, setGrounds] = useState('');
  const s = byId(db.submissions, id);
  if (!s || !ownsSubmission('applicant', s) || !canAppeal(db, s)) return <NotAvailable />;
  return (
    <Page title={t('a.appeal')} intro={titleOf(db, s)}>
      <OutcomePanel submission={s} />
      <Section><Field multiline label={t('a.grounds')} value={grounds} onChange={setGrounds} />
        <div><Button onClick={() => run(() => fileAppeal(s.id, grounds), { confirm: true, then: () => go(`app/submissions/${s.id}`) })}>{t('a.appeal')}</Button></div></Section>
    </Page>
  );
}

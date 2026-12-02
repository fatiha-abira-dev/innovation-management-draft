import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { Facts } from '@/components/ui/Facts';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { declareConflict } from '@/data/api';
import { PERSONA } from '@/domain/permissions';
import { byId, organizationOf, userName } from '@/domain/selectors';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function ConflictScreen() {
  const { id } = useParams();
  const { t, tr } = useI18n();
  const { go } = usePath();
  const db = useDb();
  const run = useAction();
  const [text, setText] = useState('');
  const a = byId(db.review_assignments, id);
  if (!a || a.reviewer_id !== PERSONA.reviewer || a.status !== 'invited') return <NotAvailable />;
  const v = byId(db.submission_versions, a.submission_version_id)!;
  const s = byId(db.submissions, v.submission_id)!;
  const org = organizationOf(db, s.organization_id);
  const team = [userName(db, s.lead_user_id), ...db.submission_members.filter((m) => m.submission_id === s.id).map((m) => m.name)].filter((n) => n !== '—');
  return (
    <Page title={t('r.declare')} intro={t('r.hidden')}>
      <Section><Facts items={[[t('c.title'), <bdi key="t">{v.answers.title}</bdi>], [t('c.organization'), <bdi key="o">{org.name}</bdi>], [t('c.country'), tr(byId(db.countries, org.country_id)!.name)], [t('c.team'), team.join(', ') || '—']]} />
        <h2>{t('r.ask')}</h2>
        <div><Button onClick={() => run(() => declareConflict(a.id, false, ''), { then: () => go(`reviews/${a.id}`) })}>{t('r.no')}</Button></div>
        <Field multiline label={t('r.explain')} value={text} onChange={setText} />
        <div><Button variant="danger" onClick={() => run(() => declareConflict(a.id, true, text), { confirm: true, then: () => go('reviews') })}>{t('r.yes')}</Button></div></Section>
    </Page>
  );
}

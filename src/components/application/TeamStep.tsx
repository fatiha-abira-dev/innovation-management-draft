import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Facts } from '@/components/ui/Facts';
import { Field } from '@/components/ui/Field';
import { PERSONA } from '@/domain/permissions';
import { byId, organizationOf, userName } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function TeamStep({ members, onChange }: { members: string[]; onChange: (m: string[]) => void }) {
  const { t, tr } = useI18n();
  const db = useDb();
  const [name, setName] = useState('');
  const org = organizationOf(db, 'o-atlas');
  const add = () => { const clean = name.trim(); if (clean && !members.includes(clean)) onChange([...members, clean]); setName(''); };
  return (
    <>
      <Facts items={[[t('c.organization'), org.name], [t('c.country'), tr(byId(db.countries, org.country_id)!.name)], [t('c.person'), userName(db, PERSONA.applicant!)]]} />
      <Field label={t('a.member')} value={name} onChange={setName} />
      <div><Button variant="secondary" onClick={add}>{t('c.add')}</Button></div>
      <ul className="chips">{members.map((m) => <li key={m}><bdi>{m}</bdi> <button type="button" aria-label={t('a.remove', { name: m })} onClick={() => onChange(members.filter((x) => x !== m))}>×</button></li>)}</ul>
    </>
  );
}

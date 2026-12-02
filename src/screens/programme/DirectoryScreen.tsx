import { useState } from 'react';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Select } from '@/components/ui/Select';
import { Section } from '@/components/ui/Section';
import { Table } from '@/components/ui/Table';
import { byId } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function DirectoryScreen() {
  const { t, tr } = useI18n();
  const db = useDb();
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('');
  const rows = db.directory_profiles.filter((p) => (!kind || p.kind === kind) && `${p.name} ${tr(p.expertise)}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Page title={t('nav.directory')} intro={t('g.consent')}>
      <div className="grid-2"><Field type="search" label={t('c.search')} value={query} onChange={setQuery} /><Select label={t('x.role')} value={kind} onChange={setKind} options={[{ value: '', label: t('c.all') }, { value: 'expert', label: t('g.expert') }, { value: 'partner', label: t('g.partner') }]} /></div>
      <Section><Table caption={t('nav.directory')} rows={rows} empty={t('c.noResults')} columns={[{ label: t('c.person'), cell: (p) => p.name }, { label: t('x.role'), cell: (p) => t(`g.${p.kind}`) }, { label: t('s.expertise'), cell: (p) => tr(p.expertise) }, { label: t('c.country'), cell: (p) => tr(byId(db.countries, p.country_id)!.name) }, { label: t('s.languages'), cell: (p) => p.languages.map((l) => t(`locale.${l}`)).join(', ') }]} /></Section>
    </Page>
  );
}

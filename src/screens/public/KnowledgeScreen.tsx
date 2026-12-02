import { useState } from 'react';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function KnowledgeScreen() {
  const { t, tr } = useI18n();
  const [query, setQuery] = useState('');
  const items = useDb().content_items.filter((i) => `${tr(i.title)} ${tr(i.body)}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Page title={t('nav.knowledge')} intro={t('p.knowledgeText')}>
      <Field type="search" label={t('c.search')} value={query} onChange={setQuery} />
      {items.length ? items.map((i) => <Section key={i.id}><p className="meta">{t(`p.${i.type}`)}</p><h2>{tr(i.title)}</h2><p>{tr(i.body)}</p></Section>) : <p className="empty">{t('c.noResults')}</p>}
    </Page>
  );
}

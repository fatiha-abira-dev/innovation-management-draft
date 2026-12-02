import { useState } from 'react';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { Table } from '@/components/ui/Table';
import { byId, userName } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function AuditScreen() {
  const { t, dateTime } = useI18n();
  const db = useDb();
  const [query, setQuery] = useState('');
  // System reasons and references only: free text may quote a private proposal or review.
  const rows = db.audit_events.toReversed().map((e) => ({ ...e, actor: e.actor_id === 'system' ? t('app.name') : userName(db, e.actor_id), ref: byId(db.submissions, e.object_id)?.reference ?? e.object_id }))
    .filter((e) => `${e.actor} ${e.action} ${e.ref}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <Page title={t('nav.audit')}>
      <Field type="search" label={t('c.search')} value={query} onChange={setQuery} />
      <Section><Table caption={t('nav.audit')} rows={rows} empty={t('c.noResults')} columns={[{ label: t('c.date'), cell: (e) => dateTime(e.occurred_at) }, { label: t('c.person'), cell: (e) => e.actor }, { label: t('c.action'), cell: (e) => <bdi dir="ltr">{e.action}</bdi> }, { label: t('x.record'), cell: (e) => <bdi dir="ltr">{e.ref}</bdi> }, { label: t('c.reason'), cell: (e) => <AuditReason text={e.reason} /> }]} /></Section>
    </Page>
  );
}

function AuditReason({ text }: { text: string }) {
  const { t, reason } = useI18n();
  return <>{text.startsWith('sys:') ? reason(text) : `[${t('c.locked')}]`}</>;
}

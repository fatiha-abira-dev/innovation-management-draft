import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { Table } from '@/components/ui/Table';
import { assignRole } from '@/data/api';
import { userName } from '@/domain/selectors';
import type { View } from '@/domain/types';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { useI18n, type Key } from '@/i18n';

const ROLES = ['applicant', 'secretariat', 'reviewer', 'programme', 'leadership'] as const;
export function UsersScreen() {
  const { t, date, locale } = useI18n();
  const db = useDb();
  const run = useAction();
  const [user, setUser] = useState('u-rev2');
  const [role, setRole] = useState<View>('reviewer');
  const [scope, setScope] = useState('c-ai');
  const [reason, setReason] = useState('');
  return (
    <Page title={t('nav.users')} intro={t('x.note')}>
      <Section><Table caption={t('nav.users')} rows={db.role_assignments} columns={[{ label: t('c.person'), cell: (r) => userName(db, r.user_id) }, { label: t('x.role'), cell: (r) => t(`view.${r.role}` as Key) }, { label: t('x.scope'), cell: (r) => <bdi>{r.scope}</bdi> }, { label: t('x.expires'), cell: (r) => date(r.ends_at) }, { label: t('c.reason'), cell: (r) => <bdi>{r.reason}</bdi> }]} /></Section>
      <Section title={t('x.assign')}><div className="grid-2">
        <Select label={t('c.person')} value={user} onChange={setUser} options={db.app_users.map((u) => ({ value: u.id, label: u.display_name }))} />
        <Select label={t('x.role')} value={role} onChange={setRole} options={ROLES.map((r) => ({ value: r as View, label: t(`view.${r}`) }))} />
        <Select label={t('x.scope')} value={scope} onChange={setScope} options={db.calls.map((c) => ({ value: c.id, label: c.version.translations[locale].title }))} />
        <Field label={t('c.reason')} value={reason} onChange={setReason} />
      </div><div><Button onClick={() => run(() => assignRole(user, role, db.calls.find((c) => c.id === scope)!.version.translations.en.title, reason), { then: () => setReason('') })}>{t('c.add')}</Button></div></Section>
    </Page>
  );
}

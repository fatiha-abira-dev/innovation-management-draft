import { useState } from 'react';
import { RevisionFields } from '@/components/domain/RevisionFields';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { decide, type DecisionInput } from '@/data/api';
import { initiativeOf } from '@/domain/selectors';
import { getState } from '@/data/store';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function DecisionForm({ submissionId }: { submissionId: string }) {
  const { t } = useI18n();
  const { go } = usePath();
  const db = useDb();
  const run = useAction();
  const [form, setForm] = useState<DecisionInput>({ outcome: 'approved', reason: '', authority: '', conditions: '', owner_id: 'u-programme', target: 'due_diligence', days: 10 });
  const patch = (p: Partial<DecisionInput>) => setForm((f) => ({ ...f, ...p }));
  const after = () => { const pilot = initiativeOf(getState(), submissionId); go(pilot ? `initiatives/${pilot.id}` : `programme/submissions/${submissionId}`); };
  const positive = form.outcome === 'approved' || form.outcome === 'conditional';
  return (
    <Section title={t('a.decision')}>
      <p className="help">{t('d.authorityNote')}</p>
      <Select label={t('d.outcome')} value={form.outcome} onChange={(outcome) => patch({ outcome })} options={[{ value: 'approved', label: t('d.approve') }, { value: 'conditional', label: t('d.conditional') }, { value: 'revision', label: t('d.revise') }, { value: 'rejected', label: t('d.reject') }]} />
      <Field label={t('a.authority')} value={form.authority} onChange={(authority) => patch({ authority })} />
      <Field multiline label={t('c.reason')} value={form.reason} onChange={(reason) => patch({ reason })} />
      {form.outcome === 'conditional' && <Field multiline label={t('a.conditions')} value={form.conditions} onChange={(conditions) => patch({ conditions })} />}
      {form.outcome === 'revision' && <RevisionFields value={{ target: form.target, days: String(form.days) }} onChange={(v) => patch({ target: v.target, days: Number(v.days) })} />}
      {positive && <Select label={t('d.owner')} value={form.owner_id} onChange={(owner_id) => patch({ owner_id })} options={db.app_users.filter((u) => u.id === 'u-programme' || u.id === 'u-secretariat').map((u) => ({ value: u.id, label: u.display_name }))} />}
      <Button onClick={() => run(() => decide(submissionId, form), { confirm: true, then: after })}>{t('d.record')}</Button>
    </Section>
  );
}

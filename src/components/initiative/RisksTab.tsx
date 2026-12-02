import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { Table } from '@/components/ui/Table';
import { addRisk } from '@/data/api';
import type { RiskLevel } from '@/domain/types';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

const LEVELS: RiskLevel[] = ['low', 'medium', 'high'];
export function RisksTab({ id, editable }: { id: string; editable: boolean }) {
  const { t } = useI18n();
  const run = useAction();
  const rows = useDb().risks.filter((r) => r.initiative_id === id);
  const empty = { description: '', treatment: '', likelihood: 'medium' as RiskLevel, impact: 'medium' as RiskLevel };
  const [form, setForm] = useState(empty);
  const options = LEVELS.map((l) => ({ value: l, label: t(`level.${l}`) }));
  return (
    <>
      <Table caption={t('i.risks')} rows={rows} columns={[{ label: t('i.description'), cell: (r) => <bdi>{r.description}</bdi> }, { label: t('i.likelihood'), cell: (r) => t(`level.${r.likelihood}`) }, { label: t('i.impact'), cell: (r) => t(`level.${r.impact}`) }, { label: t('i.treatment'), cell: (r) => <bdi>{r.treatment}</bdi> }]} />
      {editable && <Section title={t('c.add')}><Field label={t('i.description')} value={form.description} onChange={(description) => setForm({ ...form, description })} /><div className="grid-2"><Select label={t('i.likelihood')} value={form.likelihood} options={options} onChange={(likelihood) => setForm({ ...form, likelihood })} /><Select label={t('i.impact')} value={form.impact} options={options} onChange={(impact) => setForm({ ...form, impact })} /></div><Field label={t('i.treatment')} value={form.treatment} onChange={(treatment) => setForm({ ...form, treatment })} /><div><Button onClick={() => run(() => addRisk(id, form), { then: () => setForm(empty) })}>{t('c.add')}</Button></div></Section>}
    </>
  );
}

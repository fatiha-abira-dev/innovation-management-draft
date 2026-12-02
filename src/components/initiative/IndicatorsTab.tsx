import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { Table } from '@/components/ui/Table';
import { addIndicator } from '@/data/api';
import type { Indicator } from '@/domain/types';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

const TEXT = ['name', 'unit', 'source', 'method', 'limitation'] as const;
const NUMBERS = ['baseline', 'target', 'current'] as const;
type Form = Record<(typeof TEXT)[number] | (typeof NUMBERS)[number], string> & { level: Indicator['level'] };
const EMPTY: Form = { name: '', unit: '', source: '', method: '', limitation: '', baseline: '', target: '', current: '', level: 'output' };
const toNumber = (v: string) => (v.trim() === '' ? NaN : Number(v));

export function IndicatorsTab({ id, editable }: { id: string; editable: boolean }) {
  const { t, number } = useI18n();
  const run = useAction();
  const rows = useDb().indicators.filter((r) => r.initiative_id === id);
  const [form, setForm] = useState(EMPTY);
  const add = () => run(() => addIndicator(id, { ...form, baseline: toNumber(form.baseline), target: toNumber(form.target), current: form.current.trim() ? Number(form.current) : undefined }), { then: () => setForm(EMPTY) });
  return (
    <>
      <Table caption={t('i.indicators')} rows={rows} columns={[{ label: t('i.name'), cell: (x) => <><bdi>{x.name}</bdi><br /><span className="help">{t(`level.${x.level}`)} · <bdi>{x.unit}</bdi></span></> }, { label: t('i.baseline'), cell: (x) => number(x.baseline) }, { label: t('i.current'), cell: (x) => (x.current === undefined ? '—' : number(x.current)) }, { label: t('i.target'), cell: (x) => number(x.target) }, { label: t('i.source'), cell: (x) => <><bdi>{x.source}</bdi><br /><span className="help"><bdi>{x.method}</bdi></span></> }, { label: t('i.limitation'), cell: (x) => <bdi>{x.limitation}</bdi> }]} />
      {editable && <Section title={t('c.add')}><div className="grid-2">
        {TEXT.map((k) => <Field key={k} label={t(`i.${k}`)} value={form[k]} onChange={(v) => setForm({ ...form, [k]: v })} />)}
        {NUMBERS.map((k) => <Field key={k} type="number" label={t(`i.${k}`)} value={form[k]} onChange={(v) => setForm({ ...form, [k]: v })} />)}
        <Select label={t('i.level')} value={form.level} onChange={(level) => setForm({ ...form, level })} options={(['output', 'outcome', 'impact'] as const).map((l) => ({ value: l, label: t(`level.${l}`) }))} />
      </div><div><Button onClick={add}>{t('c.add')}</Button></div></Section>}
    </>
  );
}

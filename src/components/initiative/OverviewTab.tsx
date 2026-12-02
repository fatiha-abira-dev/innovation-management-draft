import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Facts } from '@/components/ui/Facts';
import { Field } from '@/components/ui/Field';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { moveInitiative } from '@/data/api';
import { byId, userName } from '@/domain/selectors';
import type { Initiative, InitiativeStatus } from '@/domain/types';
import { INITIATIVE_FLOW } from '@/domain/workflow';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

const ENDS = ['scaled', 'transferred', 'finished', 'stopped'] as const;
export function OverviewTab({ initiative: i, editable }: { initiative: Initiative; editable: boolean }) {
  const { t, tr, date } = useI18n();
  const db = useDb();
  const run = useAction();
  const options = INITIATIVE_FLOW[i.status];
  const [picked, setPicked] = useState<InitiativeStatus | ''>('');
  const target = picked && options.includes(picked) ? picked : options[0];
  const [note, setNote] = useState('');
  const [end, setEnd] = useState<(typeof ENDS)[number]>('finished');
  // An active or paused initiative can only be stopped; positive endings require the scale review.
  const ends = i.status === 'scale_review' ? ENDS.filter((e) => e !== 'stopped') : (['stopped'] as const);
  const disposition = (ends as readonly string[]).includes(end) ? end : ends[0];
  const items: [string, string][] = [[t('i.objectives'), i.objectives], [t('d.owner'), userName(db, i.owner_id)], [t('c.country'), tr(byId(db.countries, i.country_id)!.name)], [t('c.theme'), tr(byId(db.themes, i.theme_id)!.name)], [t('i.review'), date(i.next_review_at)]];
  if (i.conditions) items.push([t('a.conditions'), i.conditions]);
  if (i.disposition) items.push([t('i.disposition'), t(`i.${i.disposition as (typeof ENDS)[number]}`)], [t('i.note'), i.learning_note ?? '']);
  return (
    <div className="split">
      <Section><Facts items={items} /></Section>
      {editable && target && <Section title={t('i.change')}>
        <Select label={t('c.status')} value={target} onChange={setPicked} options={options.map((o) => ({ value: o, label: t(`status.${o}`) }))} />
        {target === 'closed' && <Select label={t('i.disposition')} value={disposition} onChange={setEnd} options={ends.map((e) => ({ value: e, label: t(`i.${e}`) }))} />}
        <Field multiline label={t('i.note')} value={note} onChange={setNote} />
        <Button onClick={() => run(() => moveInitiative(i.id, target, note, target === 'closed' ? disposition : ''), { confirm: target === 'closed', then: () => setNote('') })}>{t('i.change')}</Button>
      </Section>}
    </div>
  );
}

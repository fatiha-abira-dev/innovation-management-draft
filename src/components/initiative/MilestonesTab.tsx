import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Section } from '@/components/ui/Section';
import { Table } from '@/components/ui/Table';
import { addMilestone, completeMilestone } from '@/data/api';
import { isOverdue } from '@/domain/selectors';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function MilestonesTab({ id, editable }: { id: string; editable: boolean }) {
  const { t, date } = useI18n();
  const run = useAction();
  const rows = useDb().milestones.filter((m) => m.initiative_id === id);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');
  return (
    <>
      <Table caption={t('i.milestones')} rows={rows} columns={[{ label: t('c.title'), cell: (m) => <bdi>{m.title}</bdi> }, { label: t('c.deadline'), cell: (m) => date(m.due_at) }, { label: t('c.status'), cell: (m) => (m.completed_at ? `✓ ${t('i.completed')}` : <span className="row">{isOverdue(m.due_at) && <strong>{t('c.overdue')}</strong>}{editable && <Button variant="quiet" onClick={() => run(() => completeMilestone(m.id))}>{t('i.complete')}</Button>}</span>) }]} />
      {editable && <Section title={t('c.add')}><div className="grid-2"><Field label={t('c.title')} value={title} onChange={setTitle} /><Field type="date" label={t('c.deadline')} value={due} onChange={setDue} /></div><div><Button onClick={() => run(() => addMilestone(id, title, due), { then: () => { setTitle(''); setDue(''); } })}>{t('c.add')}</Button></div></Section>}
    </>
  );
}

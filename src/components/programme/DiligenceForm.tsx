import { useState } from 'react';
import { RevisionFields, type RevisionTarget } from '@/components/domain/RevisionFields';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Section } from '@/components/ui/Section';
import { recordDueDiligence, type DiligenceOutcome } from '@/data/api';
import { useAction } from '@/hooks/useAction';
import { useI18n } from '@/i18n';

export function DiligenceForm({ submissionId }: { submissionId: string }) {
  const { t } = useI18n();
  const run = useAction();
  const [feasibility, setFeasibility] = useState('');
  const [risks, setRisks] = useState('');
  const [resources, setResources] = useState('');
  const [revision, setRevision] = useState<RevisionTarget>({ target: 'due_diligence', days: '10' });
  const act = (o: DiligenceOutcome) => run(() => recordDueDiligence(submissionId, o, feasibility, risks, resources, revision.target, Number(revision.days)), { confirm: o !== 'feasible' });
  return (
    <Section title={t('status.due_diligence')}>
      <Field multiline label={t('d.feasibility')} value={feasibility} onChange={setFeasibility} /><Field multiline label={t('d.risks')} value={risks} onChange={setRisks} /><Field label={t('d.resources')} value={resources} onChange={setResources} />
      <Button onClick={() => act('feasible')}>{t('d.feasible')}</Button>
      <RevisionFields value={revision} onChange={setRevision} /><Button variant="secondary" onClick={() => act('revise')}>{t('d.revise')}</Button>
      <Button variant="danger" onClick={() => act('close')}>{t('d.notFeasible')}</Button>
    </Section>
  );
}

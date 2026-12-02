import { useState } from 'react';
import { RevisionFields, type RevisionTarget } from '@/components/domain/RevisionFields';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Section } from '@/components/ui/Section';
import { recordPanel, type PanelOutcome } from '@/data/api';
import { useAction } from '@/hooks/useAction';
import { useI18n } from '@/i18n';

export function PanelForm({ submissionId }: { submissionId: string }) {
  const { t } = useI18n();
  const run = useAction();
  const [minutes, setMinutes] = useState('');
  const [dissent, setDissent] = useState('');
  const [revision, setRevision] = useState<RevisionTarget>({ target: 'panel', days: '10' });
  const act = (o: PanelOutcome) => run(() => recordPanel(submissionId, o, minutes, dissent, revision.target, Number(revision.days)), { confirm: o !== 'shortlist' });
  return (
    <Section title={t('status.panel')}>
      <Field multiline label={t('d.minutes')} value={minutes} onChange={setMinutes} /><Field multiline label={t('d.dissent')} value={dissent} onChange={setDissent} />
      <Button onClick={() => act('shortlist')}>{t('d.shortlist')}</Button>
      <RevisionFields value={revision} onChange={setRevision} /><Button variant="secondary" onClick={() => act('revise')}>{t('d.revise')}</Button>
      <Button variant="danger" onClick={() => act('close')}>{t('d.notShort')}</Button>
    </Section>
  );
}

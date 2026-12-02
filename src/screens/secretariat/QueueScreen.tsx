import { FileCheck, ShieldCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { SubmissionTable } from '@/components/domain/SubmissionTable';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';
import { StatTile } from '@/components/ui/StatTile';
import { Select } from '@/components/ui/Select';
import { Section } from '@/components/ui/Section';
import { PIPELINE } from '@/domain/workflow';
import type { SubmissionStatus } from '@/domain/types';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

const MINE: SubmissionStatus[] = ['completeness_check', 'eligibility', 'assignment'];
export function QueueScreen() {
  const { t } = useI18n();
  const [stage, setStage] = useState<SubmissionStatus | ''>('');
  const db = useDb();
  const count = (s: SubmissionStatus) => String(db.submissions.filter((x) => x.status === s).length);
  const rows = db.submissions.filter((s) => (stage ? s.status === stage : PIPELINE.includes(s.status)))
    .sort((a, b) => Number(MINE.includes(b.status)) - Number(MINE.includes(a.status)));
  return (
    <Page title={t('nav.queue')} intro={t('s.queueText')}>
      <div className="stats"><StatTile icon={FileCheck} label={t('status.completeness_check')} value={count('completeness_check')} /><StatTile icon={ShieldCheck} tone="teal" label={t('status.eligibility')} value={count('eligibility')} /><StatTile icon={UserPlus} tone="blue" label={t('status.assignment')} value={count('assignment')} /></div>
      <div className="filter"><Select label={t('s.stage')} value={stage} onChange={setStage} options={[{ value: '', label: t('c.all') }, ...PIPELINE.map((s) => ({ value: s, label: t(`status.${s}`) }))]} /></div>
      <Section><SubmissionTable caption={t('nav.queue')} rows={rows} action={(s) => (MINE.includes(s.status) || s.status === 'review'
        ? <ButtonLink variant="secondary" to={['assignment', 'review'].includes(s.status) ? `secretariat/submissions/${s.id}/reviewers` : `secretariat/submissions/${s.id}`}>{t(s.status === 'review' ? 'c.open' : 's.process')}</ButtonLink> : '—')} /></Section>
    </Page>
  );
}

import type { ReentryStage } from '@/domain/types';
import { Field } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { useI18n } from '@/i18n';

export interface RevisionTarget { target: ReentryStage; days: string }
const STAGES: ReentryStage[] = ['completeness_check', 'review', 'panel', 'due_diligence'];
export function RevisionFields({ value, onChange }: { value: RevisionTarget; onChange: (v: RevisionTarget) => void }) {
  const { t } = useI18n();
  return (
    <div className="grid-2">
      <Select label={t('c.target')} value={value.target} onChange={(target) => onChange({ ...value, target })} options={STAGES.map((s) => ({ value: s, label: t(`status.${s}`) }))} />
      <Field label={t('c.days14')} type="number" min={1} value={value.days} onChange={(days) => onChange({ ...value, days })} />
    </div>
  );
}

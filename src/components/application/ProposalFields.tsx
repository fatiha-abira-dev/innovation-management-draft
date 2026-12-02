import { Field } from '@/components/ui/Field';
import type { Answers, FormField } from '@/domain/types';
import { useI18n } from '@/i18n';

interface Props { fields: FormField[]; answers: Answers; onChange: (a: Answers) => void; showErrors: boolean }
export function ProposalFields({ fields, answers, onChange, showErrors }: Props) {
  const { t, tr } = useI18n();
  return <>{fields.map((f) => {
    const value = answers[f.key] ?? '';
    return <Field key={f.key} id={`f-${f.key}`} label={tr(f.label)} help={tr(f.help)} multiline={f.key !== 'title'} value={value}
      error={showErrors && value.trim().length < f.min ? t('a.tooShort', { n: f.min }) : undefined} onChange={(v) => onChange({ ...answers, [f.key]: v })} />;
  })}</>;
}

import type { Answers, FormField } from '@/domain/types';
import { useI18n } from '@/i18n';

interface Props { fields: FormField[]; answers: Answers; consent: boolean; onFix: (step: number, fieldId: string) => void }
export function CheckStep({ fields, answers, consent, onFix }: Props) {
  const { t, tr } = useI18n();
  const missing = [
    ...fields.filter((f) => (answers[f.key] ?? '').trim().length < f.min).map((f) => ({ label: tr(f.label), step: ['title'].includes(f.key) ? 0 : ['problem','solution'].includes(f.key) ? 1 : f.key === 'budget' ? 2 : 3, id: `f-${f.key}` })),
    ...(consent ? [] : [{ label: t('a.step4'), step: 5, id: 'f-consent' }]),
  ];
  return (
    <>
      {missing.length > 0 && <div className="error-summary" role="alert"><h3>{t('a.errors')}</h3><ul>{missing.map((m) => <li key={m.id}><a href={`#${m.id}`} onClick={(e) => { e.preventDefault(); onFix(m.step, m.id); }}>{m.label}</a></li>)}</ul></div>}
      <div className="answers">{fields.map((f) => <div key={f.key}><h3>{tr(f.label)}</h3><p dir="auto">{answers[f.key] || '—'}</p></div>)}</div>
      <p className="help">{t('a.submitNote')}</p>
    </>
  );
}

import type { FormField, SubmissionVersion } from '@/domain/types';
import { useI18n } from '@/i18n';

export function AnswersView({ version, fields }: { version: SubmissionVersion; fields: FormField[] }) {
  const { t, tr } = useI18n();
  return (
    <div className="answers">
      {fields.map((f) => <div key={f.key}><h3>{tr(f.label)}</h3><p dir="auto">{version.answers[f.key] || '—'}</p></div>)}
      <div><h3>{t('c.documents')}</h3>{version.documents.length ? <ul>{version.documents.map((d) => <li key={d}><bdi>{d}</bdi></li>)}</ul> : <p>—</p>}</div>
    </div>
  );
}

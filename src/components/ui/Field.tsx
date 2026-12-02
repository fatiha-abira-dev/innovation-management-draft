import { useId } from 'react';

interface Props {
  label: string; value: string; onChange: (value: string) => void; help?: string; error?: string;
  multiline?: boolean; type?: 'text' | 'number' | 'date' | 'search'; id?: string; disabled?: boolean; min?: string | number; dir?: 'auto' | 'ltr' | 'rtl'; lang?: string;
}
export function Field({ label, value, onChange, help, error, multiline, type = 'text', id, dir = 'auto', ...rest }: Props) {
  const auto = useId();
  const fieldId = id ?? auto;
  const describedBy = [help && `${fieldId}-help`, error && `${fieldId}-error`].filter(Boolean).join(' ') || undefined;
  const shared = { id: fieldId, value, dir, 'aria-invalid': !!error, 'aria-describedby': describedBy, ...rest };
  return (
    <div className="field">
      <label htmlFor={fieldId}>{label}</label>
      {help && <span className="help" id={`${fieldId}-help`}>{help}</span>}
      {multiline
        ? <textarea rows={3} {...shared} onChange={(e) => onChange(e.target.value)} />
        : <input type={type} {...shared} onChange={(e) => onChange(e.target.value)} />}
      {error && <span className="field-error" id={`${fieldId}-error`}>{error}</span>}
    </div>
  );
}

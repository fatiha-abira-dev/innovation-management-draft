import { useId } from 'react';

interface Props<T extends string> { label: string; value: T; onChange: (value: T) => void; options: { value: T; label: string }[] }
export function Select<T extends string>({ label, value, onChange, options }: Props<T>) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

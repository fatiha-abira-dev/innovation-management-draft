import { useId, type KeyboardEvent, type ReactNode } from 'react';

interface Props<T extends string> { label: string; value: T; onChange: (v: T) => void; items: { value: T; label: string }[]; children: ReactNode }
export function Tabs<T extends string>({ label, value, onChange, items, children }: Props<T>) {
  const id = useId();
  const onKeyDown = (e: KeyboardEvent) => {
    const rtl = document.documentElement.dir === 'rtl';
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    const at = items.findIndex((i) => i.value === value);
    const next = items[(at + (rtl ? -step : step) + items.length) % items.length];
    onChange(next.value);
    document.getElementById(`${id}-${next.value}`)?.focus();
  };
  return (
    <div>
      <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {items.map((i) => <button key={i.value} id={`${id}-${i.value}`} role="tab" type="button" aria-selected={i.value === value} tabIndex={i.value === value ? 0 : -1} onClick={() => onChange(i.value)}>{i.label}</button>)}
      </div>
      <div role="tabpanel" aria-labelledby={`${id}-${value}`} className="tab-panel">{children}</div>
    </div>
  );
}

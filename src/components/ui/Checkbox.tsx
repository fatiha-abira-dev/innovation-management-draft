export function Checkbox({ label, checked, onChange, id, disabled }: { label: string; checked: boolean; onChange: (v: boolean) => void; id?: string; disabled?: boolean }) {
  return <label className="check"><input id={id} type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} /><span>{label}</span></label>;
}

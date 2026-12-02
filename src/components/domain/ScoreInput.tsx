import type { Criterion } from '@/domain/types';
import { useI18n } from '@/i18n';

export function ScoreInput({ criterion: c, value, onChange, disabled }: { criterion: Criterion; value?: number; onChange: (n: number) => void; disabled: boolean }) {
  const { t, tr } = useI18n();
  return (
    <fieldset className="score-options" disabled={disabled}>
      <legend>{tr(c.label)} <span className="help">{t('r.weight', { n: c.weight })}</span></legend>
      <div>{Array.from({ length: c.max_score + 1 }, (_, n) => <label key={n}><input type="radio" name={c.id} value={n} checked={value === n} onChange={() => onChange(n)} />{n}</label>)}</div>
    </fieldset>
  );
}

import { useI18n } from '@/i18n';
import { Table } from './Table';

export interface Bar { id: string; label: string; value: number }
export function BarList({ title, bars, note }: { title: string; bars: Bar[]; note?: string }) {
  const { t, number } = useI18n();
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <figure className="bars">
      <figcaption><h2>{title}</h2>{note && <p className="help">{note}</p>}</figcaption>
      <ul>{bars.map((b) => (
        <li key={b.id} title={`${b.label}: ${number(b.value)}`}>
          <span className="bar-label">{b.label}</span>
          <span className="bar-track" aria-hidden="true"><span style={{ inlineSize: `${(b.value / max) * 100}%` }} /></span>
          <span className="bar-value">{number(b.value)}</span>
        </li>))}
      </ul>
      <details><summary>{t('c.table')}</summary><Table caption={title} rows={bars} columns={[{ label: title, cell: (b) => b.label }, { label: t('c.count'), cell: (b) => number(b.value) }]} /></details>
    </figure>
  );
}

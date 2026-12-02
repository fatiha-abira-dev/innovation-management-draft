import type { ReactNode } from 'react';
import { useI18n } from '@/i18n';

export interface Column<T> { label: string; cell: (row: T) => ReactNode }
/** Becomes a list of cards on narrow screens. */
export function Table<T extends { id: string }>({ columns, rows, caption, empty }: { columns: Column<T>[]; rows: T[]; caption: string; empty?: string }) {
  const { t } = useI18n();
  if (!rows.length) return <p className="empty">{empty ?? t('c.none')}</p>;
  return (
    <table className="table" role="table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup"><tr role="row">{columns.map((c) => <th key={c.label} scope="col" role="columnheader">{c.label}</th>)}</tr></thead>
      <tbody role="rowgroup">{rows.map((row) => <tr key={row.id} role="row">{columns.map((c) => <td key={c.label} role="cell" data-label={c.label}>{c.cell(row)}</td>)}</tr>)}</tbody>
    </table>
  );
}

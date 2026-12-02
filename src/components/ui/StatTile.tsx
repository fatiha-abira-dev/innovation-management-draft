import type { LucideIcon } from 'lucide-react';

export function StatTile({ label, value, definition, icon: Icon, tone = 'green' }: { label: string; value: string; definition?: string; icon: LucideIcon; tone?: 'green' | 'teal' | 'blue' | 'sand' }) {
  return <div className="stat"><span className={`icon-box ${tone}`}><Icon size={21} aria-hidden="true" /></span><div><span className="stat-label">{label}</span><strong>{value}</strong>{definition && <span className="help">{definition}</span>}</div></div>;
}

import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

export function Section({ title, children, tone, icon: Icon }: { title?: string; children: ReactNode; tone?: 'attention' | 'plain' | 'aside'; icon?: LucideIcon }) {
  return <section className={`section ${tone ?? ''}`}>{title && <h2>{Icon && <Icon size={20} aria-hidden="true" />}{title}</h2>}{children}</section>;
}

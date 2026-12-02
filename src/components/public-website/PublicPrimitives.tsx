import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return <nav className="v3-breadcrumbs" aria-label="Breadcrumb"><ol>{items.map((item, i) => <li key={`${item.label}-${i}`} aria-current={i === items.length - 1 ? 'page' : undefined}>{item.to ? <Link to={item.to}>{item.label}</Link> : item.label}</li>)}</ol></nav>;
}

export function EditorialPageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children?: ReactNode }) {
  const segments = window.location.pathname.split('/').filter(Boolean);
  const home = segments.length ? `/${segments[0]}` : '/';
  return <header className="v3-discovery-hero"><p className="section-eyebrow">{eyebrow}</p><h1>{title}</h1>{intro && <p>{intro}</p>}<Breadcrumbs items={[{ label: 'Home', to: home }, { label: title }]} />{children}</header>;
}

export function EditorialFeatureCard({ eyebrow, title, to, description }: { eyebrow: string; title: string; to: string; description?: string }) {
  return <Link className="v3-editorial-row" to={to}><span>{eyebrow}</span><h2>{title}</h2>{description && <p>{description}</p>}<ArrowUpRight /></Link>;
}

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="v3-empty"><h2>{title}</h2>{action}</div>;
}

export function StatusIndicator({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'good' | 'attention' }) {
  return <span className={`v3-status ${tone}`}><i aria-hidden="true" />{label}</span>;
}

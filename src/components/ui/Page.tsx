import type { ReactNode } from 'react';

export function Page({ title, intro, actions, children }: { title: string; intro?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="page">
      <header className="page-head"><div><h1 dir="auto">{title}</h1>{intro && <div className="intro">{intro}</div>}</div>{actions && <div className="row">{actions}</div>}</header>
      {children}
    </div>
  );
}

import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { usePath } from '@/hooks/usePath';

export function ButtonLink({ to, children, variant = 'primary' }: { to: string; children: ReactNode; variant?: 'primary' | 'secondary' | 'quiet' }) {
  return <Link className={`button ${variant}`} to={usePath().to(to)}>{children}</Link>;
}

import { Outlet } from 'react-router-dom';
import { useSession } from '@/app/session';
import type { View } from '@/domain/types';
import { NotAvailable } from './NotAvailable';

export function RequireView({ allow }: { allow: View[] }) {
  return allow.includes(useSession().view) ? <Outlet /> : <NotAvailable />;
}

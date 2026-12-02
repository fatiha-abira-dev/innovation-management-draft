import { useNavigate } from 'react-router-dom';
import { useI18n } from '@/i18n';

/** Builds locale-prefixed paths, e.g. to('calls') -> /ar/calls */
export function usePath() {
  const { locale } = useI18n();
  const navigate = useNavigate();
  const to = (path = '') => `/${locale}${path ? `/${path}` : ''}`;
  return { to, go: (path = '') => navigate(to(path)) };
}

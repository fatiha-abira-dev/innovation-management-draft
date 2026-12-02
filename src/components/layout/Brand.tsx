import { Link } from 'react-router-dom';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

/** Neutral mark in the logo palette. The official logo is not reproduced. */
export function Brand() {
  const { to } = usePath();
  return (
    <Link to={to()} className="brand">
      <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#e5f0eb" /><path d="M7 23V13l6-4v10z" fill="#3f7c66" /><path d="M13 23V9l6 4v10z" fill="#6ca4a8" /><path d="M19 23V13l6 4v6z" fill="#cac3a1" /></svg>
      <span>{useI18n().t('app.name')}</span>
    </Link>
  );
}

import { Languages } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Locale } from '@/domain/types';
import { LOCALES, useI18n } from '@/i18n';

const NATIVE: Record<Locale, string> = { en: 'English', fr: 'Français', ar: 'العربية' };
export function LanguageSwitch() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  return (
    <label className="language"><Languages size={18} aria-hidden="true" /><span className="sr-only">{t('app.language')}</span>
      <select data-testid="locale" value={locale} onChange={(e) => navigate(pathname.replace(/^\/[^/]+/, `/${e.target.value}`) + search, { replace: true })}>{LOCALES.map((l) => <option key={l} value={l} lang={l}>{NATIVE[l]}</option>)}</select>
    </label>
  );
}

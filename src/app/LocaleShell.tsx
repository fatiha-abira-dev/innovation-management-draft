import { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { PrototypeBar } from '@/components/layout/PrototypeBar';
import { ActionProvider } from '@/hooks/useAction';
import { I18nProvider, isLocale, useI18n } from '@/i18n';

export function LocaleShell() {
  const { locale } = useParams();
  const { pathname } = useLocation();
  const page = pathname.replace(/^\/[^/]+/, '');
  const last = useRef(page);
  useEffect(() => {
    if (last.current === page) return;
    last.current = page;
    window.scrollTo(0, 0);
    document.getElementById('main')?.focus();
  }, [page]);
  if (!isLocale(locale)) return <Navigate to="/en" replace />;
  const publicPrefixes = ['', '/', '/calls', '/challenges', '/ideas', '/knowledge', '/help', '/about', '/news', '/intelligence', '/trends', '/technologies', '/ecosystem', '/resilience', '/programs', '/funding', '/impact', '/contact', '/join', '/login', '/register', '/verify-email', '/forgot-password', '/reset-password', '/password-recovery', '/privacy', '/terms', '/search', '/account'];
  const publicPage = publicPrefixes.some((prefix) => prefix === '' || prefix === '/' ? page === '' || page === '/' : page === prefix || page.startsWith(`${prefix}/`));
  return <I18nProvider locale={locale}><ActionProvider><SkipLink />{!publicPage && <PrototypeBar />}<Outlet /></ActionProvider></I18nProvider>;
}
function SkipLink() {
  return <a className="skip" href="#main">{useI18n().t('app.skip')}</a>;
}

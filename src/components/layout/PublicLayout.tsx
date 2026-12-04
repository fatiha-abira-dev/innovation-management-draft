import { Outlet } from 'react-router-dom';
import { Header } from '@/components/public-website/Header';
import { useI18n } from '@/i18n';

export function PublicLayout() {
  const { t, locale } = useI18n();
  const localePrefix = `/${locale}`;
  return (
    <div className="public v3-public">
      <Header />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="v3-footer">
        <div className="v3-footer-brand">
          <strong>ICESCO</strong>
          <span>INNOVATION HUB</span>
        </div>
        <p>{t('v3.footerTagline')}</p>
        <nav aria-label="Footer">
          <a href="#top">{t('v3.footerAbout')}</a>
          <a href="#programs">{t('v3.footerPrograms')}</a>
          <a href="#join">{t('v3.footerContact')}</a>
          <a href={`${localePrefix}/knowledge`}>{t('v3.menuKnowledge')}</a>
          <div className="footer-locale">{locale.toUpperCase()}</div>
        </nav>
        <small>
          © {new Date().getFullYear()} ICESCO · {t('app.banner')}
        </small>
      </footer>
    </div>
  );
}

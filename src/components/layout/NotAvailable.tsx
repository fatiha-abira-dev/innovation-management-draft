import { useI18n } from '@/i18n';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Page } from '@/components/ui/Page';

/** Same text for missing and forbidden records, so private records are not revealed. */
export function NotAvailable() {
  const { t } = useI18n();
  return <Page title={t('c.missing')} intro={t('c.missingText')}><ButtonLink to="" variant="secondary">{t('nav.home')}</ButtonLink></Page>;
}

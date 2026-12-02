import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { useI18n } from '@/i18n';

const SECTIONS = ['apply', 'access', 'privacy', 'contact'] as const;
export function HelpScreen() {
  const { t } = useI18n();
  return <Page title={t('nav.help')}>{SECTIONS.map((s) => <Section key={s} title={t(`p.h.${s}`)}><p>{t(`p.h.${s}T`)}</p></Section>)}</Page>;
}

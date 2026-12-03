import { NavLink } from 'react-router-dom';
import { useSession } from '@/app/session';
import { HOME } from '@/domain/permissions';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';
import { Brand } from './Brand';
import { LanguageSwitch } from './LanguageSwitch';

export function PublicNav() {
  const { t } = useI18n();
  const { to } = usePath();
  const { view } = useSession();
  return (
    <header className="public-nav"><div>
      <Brand />
      <nav aria-label={t('app.menu')}><NavLink to={to()} end>{t('nav.home')}</NavLink><NavLink to={to('challenges')}>{t('v3.headerChallenges')}</NavLink><NavLink to={to('resilience')}>{t('v3.menuResilience')}</NavLink><NavLink to={to('knowledge')}>{t('nav.knowledge')}</NavLink><NavLink to={to('help')}>{t('nav.help')}</NavLink></nav>
      <div className="row"><LanguageSwitch />{view !== 'visitor' && <NavLink className="button secondary" to={to(HOME[view])}>{t(`view.${view}`)}</NavLink>}</div>
    </div></header>
  );
}

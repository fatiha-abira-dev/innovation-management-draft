import { BookUser, ChartNoAxesColumn, CircleHelp, ClipboardCheck, FileText, Inbox, LayoutDashboard, Megaphone, Radar, ScrollText, Send, Users, type LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useSession } from '@/app/session';
import type { View } from '@/domain/types';
import { usePath } from '@/hooks/usePath';
import { useI18n, type Key } from '@/i18n';
import { Brand } from './Brand';

const LINKS: Record<View, [string, Key, LucideIcon, boolean?][]> = {
  visitor: [], applicant: [['app', 'nav.app', FileText]],
  secretariat: [['secretariat', 'nav.queue', Inbox, true], ['secretariat/publications', 'nav.publications', Send]],
  reviewer: [['reviews', 'nav.reviews', ClipboardCheck]],
  programme: [['programme', 'nav.programme', LayoutDashboard, true], ['programme/innovator-requests', 'nav.innovatorRequests', ClipboardCheck], ['programme/signals', 'nav.signals', Radar], ['programme/directory', 'nav.directory', BookUser]],
  leadership: [['leadership', 'nav.leadership', ChartNoAxesColumn]], admin: [['admin/users', 'nav.users', Users], ['admin/audit', 'nav.audit', ScrollText]],
};
export function WorkspaceNav() {
  const { t } = useI18n();
  const { to } = usePath();
  const { view } = useSession();
  return (
    <aside className="side">
      <Brand />
      <nav aria-label={t('app.menu')}>
        {LINKS[view].map(([path, key, Icon, end]) => <NavLink key={path} to={to(path)} end={end}><Icon size={19} aria-hidden="true" />{t(key)}</NavLink>)}
        <NavLink to={to('calls')}><Megaphone size={19} aria-hidden="true" />{t('nav.calls')}</NavLink>
        <NavLink to={to('help')}><CircleHelp size={19} aria-hidden="true" />{t('nav.help')}</NavLink>
      </nav>
    </aside>
  );
}

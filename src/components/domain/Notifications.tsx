import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { markNotificationsRead } from '@/data/api';
import { PERSONA } from '@/domain/permissions';
import { byId, titleOf } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function Notifications() {
  const { t, dateTime } = useI18n();
  const { to } = usePath();
  const db = useDb();
  const items = db.notifications.filter((n) => n.user_id === PERSONA.applicant);
  const unread = items.filter((n) => !n.read).length;
  return (
    <details className="notifications" onToggle={(e) => { if (!e.currentTarget.open && unread) markNotificationsRead(); }}>
      <summary><Bell size={20} aria-hidden="true" /><span className="sr-only">{t('notif.title')}</span>{unread > 0 && <span className="count">{unread}</span>}</summary>
      <ul>{items.slice(0, 6).map((n) => { const s = byId(db.submissions, n.submission_id)!; return <li key={n.id}><Link to={to(`app/submissions/${s.id}`)}><bdi>{titleOf(db, s)}</bdi></Link> {t(`notif.${n.template}`)} <span className="help">{dateTime(n.created_at)}</span></li>; })}</ul>
    </details>
  );
}

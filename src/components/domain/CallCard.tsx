import { CalendarClock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { byId, daysBetween } from '@/domain/selectors';
import type { Call } from '@/domain/types';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';
import { ThemeIcon } from './ThemeIcon';

export function CallCard({ call }: { call: Call }) {
  const { locale, t, tr, dateTime } = useI18n();
  const { to } = usePath();
  const db = useDb();
  const text = call.version.translations[locale];
  const country = byId(db.countries, call.geography);
  const left = Math.max(0, daysBetween(new Date().toISOString(), call.version.closes_at));
  return (
    <article className="call-card">
      <div className="call-top"><ThemeIcon theme={call.theme_id} /><span className="tag">{t('u.daysLeft', { n: left })}</span></div>
      <p className="meta">{tr(byId(db.themes, call.theme_id)!.name)} · {country ? tr(country.name) : t('p.allCountries')}</p>
      <h3><Link to={to(`calls/${call.id}`)}>{text.title}</Link></h3>
      <p>{text.summary}</p>
      <p className="deadline"><CalendarClock size={17} aria-hidden="true" />{t('p.closes')}: {dateTime(call.version.closes_at)}</p>
    </article>
  );
}

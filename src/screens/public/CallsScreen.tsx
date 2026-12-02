import { ArrowUpRight, CalendarClock } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { byId, daysBetween } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function CallsScreen() {
  const { tr, locale, date, t } = useI18n();
  const { to } = usePath();
  const db = useDb();
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '',
    theme = params.get('theme') || '',
    status = params.get('status') || 'all',
    country = params.get('country') || '',
    sort = params.get('sort') || 'closing';
  const now = Date.now();
  const statusOf = (c: typeof db.calls[number]) =>
    c.status === 'open' && new Date(c.version.opens_at).getTime() > now
      ? 'upcoming'
      : c.status === 'open' && new Date(c.version.closes_at).getTime() > now
      ? 'open'
      : c.status === 'closed' || c.status === 'archived'
      ? 'closed'
      : c.status;
  const visible = db.calls
    .filter((c) => {
      const text = c.version.translations[locale];
      return (
        text.status === 'approved' &&
        ['open', 'scheduled', 'paused', 'closed', 'archived'].includes(c.status) &&
        `${text.title} ${text.summary}`.toLowerCase().includes(query.toLowerCase()) &&
        (!theme || c.theme_id === theme) &&
        (status === 'all' || statusOf(c) === status) &&
        (!country || c.geography === 'all' || c.geography === country)
      );
    })
    .sort((a, b) =>
      sort === 'title'
        ? a.version.translations[locale].title.localeCompare(b.version.translations[locale].title)
        : sort === 'recent'
        ? b.version.opens_at.localeCompare(a.version.opens_at)
        : a.version.closes_at.localeCompare(b.version.closes_at)
    );
  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const featured = visible.find((c) => c.status === 'open') || null;
  const statusLabel = (c: typeof db.calls[number]) =>
    statusOf(c) === 'open'
      ? 'Open'
      : statusOf(c) === 'upcoming'
      ? 'Upcoming'
      : statusOf(c) === 'closed'
      ? 'Closed'
      : statusOf(c);
  return (
    <div className="calls-v3">
      <header className="calls-hero">
        <div>
          <p className="section-eyebrow">OPEN CALLS & OPPORTUNITIES</p>
          <h1>
            Ideas meet.
            <br />
            <em>Opportunities begin.</em>
          </h1>
          <p>Discover open calls, innovation challenges and opportunities to contribute to a sustainable future.</p>
        </div>
        <div className="calls-orbit" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </header>
      {featured && (
        <section className="featured-call">
          <div className="featured-art">
            <i />
            <i />
            <i />
          </div>
          <div className="featured-copy">
            <p className="challenge-sector">
              {tr(byId(db.themes, featured.theme_id)!.name)} · Featured opportunity
            </p>
            <h2>{featured.version.translations[locale].title}</h2>
            <p>{featured.version.translations[locale].summary}</p>
            <dl>
              <div>
                <dt>Status</dt>
                <dd>{statusLabel(featured)}</dd>
              </div>
              <div>
                <dt>Deadline</dt>
                <dd>{date(featured.version.closes_at)}</dd>
              </div>
            </dl>
            <Link className="v3-pill primary" to={to(`challenges/${featured.id}`)}>
              View opportunity <ArrowUpRight />
            </Link>
          </div>
        </section>
      )}
      <main className="calls-discovery">
        <div className="calls-tools">
          <label>
            <span>Search</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setFilter('q', e.target.value)}
              placeholder="Search opportunities"
            />
          </label>
          <label>
            <span>Sector</span>
            <select value={theme} onChange={(e) => setFilter('theme', e.target.value)}>
              <option value="">All sectors</option>
              {db.themes.map((x) => (
                <option key={x.id} value={x.id}>
                  {tr(x.name)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Status</span>
            <select value={status} onChange={(e) => setFilter('status', e.target.value)}>
              <option value="all">All</option>
              <option value="open">Open</option>
              <option value="upcoming">Upcoming</option>
              <option value="closed">Closed</option>
            </select>
          </label>
          <label>
            <span>Country</span>
            <select value={country} onChange={(e) => setFilter('country', e.target.value)}>
              <option value="">All countries</option>
              {db.countries.map((x) => (
                <option key={x.id} value={x.id}>
                  {tr(x.name)}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span>Sort</span>
            <select value={sort} onChange={(e) => setFilter('sort', e.target.value)}>
              <option value="closing">Closing soon</option>
              <option value="recent">Most recent</option>
              <option value="title">Title A–Z</option>
            </select>
          </label>
        </div>
        <div className="calls-count-row">
          <p aria-live="polite">{visible.length} {visible.length === 1 ? 'opportunity' : 'opportunities'}</p>
          {(query || theme || status !== 'all' || country) && (
            <button type="button" onClick={() => setParams({}, { replace: true })}>
              Clear filters
            </button>
          )}
        </div>
        {visible.length ? (
          <div className="calls-grid">
            {visible.map((c) => {
              const copy = c.version.translations[locale],
                left = Math.max(0, daysBetween(new Date().toISOString(), c.version.closes_at));
              return (
                <article className="calls-card" key={c.id}>
                  <div className="calls-card-art">
                    <i />
                    <i />
                    <i />
                  </div>
                  <p className="calls-meta">
                    {tr(byId(db.themes, c.theme_id)!.name)} ·{' '}
                    {c.geography === 'all' ? t('p.allCountries') : tr(byId(db.countries, c.geography)!.name)}
                  </p>
                  <div className="calls-card-status">{statusLabel(c)}</div>
                  <h2>
                    <Link to={to(`challenges/${c.id}`)}>{copy.title}</Link>
                  </h2>
                  <p>{copy.summary}</p>
                  <p className="calls-deadline">
                    <CalendarClock />
                    {t('p.closes')}: {date(c.version.closes_at)}
                    {statusOf(c) === 'open' && left > 0 ? ` · ${left} days left` : ''}
                  </p>
                  <Link className="calls-card-link" to={to(`challenges/${c.id}`)}>
                    View opportunity <ArrowUpRight />
                  </Link>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="empty">{t('c.noResults')}</p>
        )}
      </main>
    </div>
  );
}

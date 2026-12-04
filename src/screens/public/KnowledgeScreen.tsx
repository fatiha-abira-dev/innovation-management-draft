import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KnowledgeArtwork } from '@/components/public-website/KnowledgeArtwork';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

gsap.registerPlugin(ScrollTrigger);

const COVER_IMAGES = ['/images/homepage/foresight.webp', '/images/homepage/collaboration.webp', '/images/homepage/sustainability.webp', '/images/homepage/education.webp'];

export function KnowledgeScreen() {
  const { t, tr, locale } = useI18n();
  const { to } = usePath();
  const db = useDb();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('all');
  const [sort, setSort] = useState('title');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const root = useRef<HTMLElement>(null);

  const resources = db.content_items.filter(item => {
    const matchesQuery = `${tr(item.title)} ${tr(item.body)}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesQuery && (type === 'all' || item.type === type);
  }).sort((a, b) => sort === 'title' ? tr(a.title).localeCompare(tr(b.title), locale) : a.id.localeCompare(b.id));

  const types = Array.from(new Set(db.content_items.map(item => item.type)));
  const featured = resources[0];
  const rest = resources.slice(1);

  useEffect(() => {
    if (!root.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = gsap.context(() => {
      gsap.from('.knowledge-hub-hero-copy > *', { y: 24, opacity: 0.55, duration: 0.75, stagger: 0.08, ease: 'power3.out', clearProps: 'opacity,transform' });
      gsap.from('.knowledge-hub-artwork', { scale: 0.94, opacity: 0.7, duration: 1, ease: 'power3.out', clearProps: 'opacity,transform' });
      gsap.utils.toArray<HTMLElement>('.knowledge-hub-reveal').forEach(el => gsap.from(el, { y: 20, opacity: 0.75, duration: 0.65, clearProps: 'opacity,transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
    }, root);
    return () => ctx.revert();
  }, [resources.length, type, sort]);

  const clearFilters = () => { setQuery(''); setType('all'); setSort('title'); };

  return (
    <main className="knowledge-hub" ref={root}>
      <header className="knowledge-hub-hero">
        <div className="knowledge-hub-hero-inner">
          <div className="knowledge-hub-hero-copy">
            <p className="section-eyebrow">{t('v3.knowledgeHubEyebrow')}</p>
            <h1>{t('v3.knowledgeHubTitleA')} <br/><em>{t('v3.knowledgeHubTitleB')}</em></h1>
            <p className="knowledge-hub-intro">{t('v3.knowledgeHubIntro')}</p>
            <a className="v3-pill primary" href="#resource-catalog">{t('v3.knowledgeHubExplore')} <ArrowUpRight /></a>
          </div>
          <div className="knowledge-hub-artwork"><KnowledgeArtwork /></div>
        </div>
      </header>

      <section className="knowledge-hub-catalog" id="resource-catalog">
        <div className="knowledge-hub-inner">
          <div className="knowledge-hub-catalog-head knowledge-hub-reveal">
            <div><p className="section-eyebrow">{t('v3.knowledgeHubCatalog')}</p><h2>{t('v3.knowledgeHubCatalogTitle')}</h2></div>
            <p>{resources.length} {resources.length === 1 ? 'resource' : 'resources'}</p>
          </div>

          <details className="knowledge-hub-mobile-filter" open={filtersOpen} onToggle={e => setFiltersOpen(e.currentTarget.open)}>
            <summary><SlidersHorizontal /> Filters <span>{resources.length}</span></summary>
            <div className="knowledge-hub-filter-body">
              <FilterControls query={query} setQuery={setQuery} type={type} setType={setType} types={types} sort={sort} setSort={setSort} clearFilters={clearFilters} />
            </div>
          </details>

          <div className="knowledge-hub-desktop-filter knowledge-hub-reveal">
            <FilterControls query={query} setQuery={setQuery} type={type} setType={setType} types={types} sort={sort} setSort={setSort} clearFilters={clearFilters} />
          </div>

          {featured ? (
            <>
              <Link className="knowledge-hub-featured knowledge-hub-reveal" to={to(`knowledge/${featured.id}`)}>
                <div className="knowledge-hub-featured-art"><img src={COVER_IMAGES[0]} alt={tr(featured.title)} loading="eager" /></div>
                <div className="knowledge-hub-featured-copy">
                  <p className="knowledge-hub-meta">{t('v3.knowledgeHubFeatured')} · {featured.type}</p>
                  <h2>{tr(featured.title)}</h2>
                  <p>{tr(featured.body)}</p>
                  <span className="knowledge-hub-action">{t('v3.knowledgeHubExploreResource')} <ArrowUpRight /></span>
                </div>
              </Link>

              {rest.length > 0 && <div className="knowledge-hub-grid">
                {rest.map((item, index) => (
                  <article className="knowledge-hub-card knowledge-hub-reveal" key={item.id}>
                    <Link className="knowledge-hub-card-art" to={to(`knowledge/${item.id}`)} aria-label={`Read ${tr(item.title)}`}>
                      <img src={COVER_IMAGES[(index + 1) % COVER_IMAGES.length]} alt={tr(item.title)} loading="lazy" />
                    </Link>
                    <p className="knowledge-hub-meta">{item.type}</p>
                    <h3><Link to={to(`knowledge/${item.id}`)}>{tr(item.title)}</Link></h3>
                    <p className="knowledge-hub-card-copy">{tr(item.body)}</p>
                    <Link className="knowledge-hub-card-action" to={to(`knowledge/${item.id}`)}>{t('v3.knowledgeHubExploreResource')} <ArrowUpRight /></Link>
                  </article>
                ))}
              </div>}
            </>
          ) : <div className="knowledge-hub-empty"><h2>{t('v3.knowledgeHubNoResults')}</h2><button type="button" onClick={clearFilters}>{t('v3.knowledgeHubClear')} filters</button></div>}
        </div>
      </section>
    </main>
  );
}

function FilterControls({ query, setQuery, type, setType, types, sort, setSort, clearFilters }: {
  query: string; setQuery: (value: string) => void; type: string; setType: (value: string) => void;
  types: string[]; sort: string; setSort: (value: string) => void; clearFilters: () => void;
}) {
  const { t } = useI18n();
  return <>
    <label className="knowledge-hub-search"><Search /><span className="sr-only">{t('v3.knowledgeHubSearch')}</span><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t('v3.knowledgeHubSearch')} /></label>
    <label><span>{t('v3.knowledgeHubType')}</span><select value={type} onChange={e => setType(e.target.value)}><option value="all">{t('v3.knowledgeHubAllTypes')}</option>{types.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    <label><span>{t('v3.knowledgeHubSort')}</span><select value={sort} onChange={e => setSort(e.target.value)}><option value="title">{t('v3.knowledgeHubTitleSort')}</option><option value="source">{t('v3.knowledgeHubSourceSort')}</option></select></label>
    <button className="knowledge-hub-clear" type="button" onClick={clearFilters}>{t('v3.knowledgeHubClear')} <X /></button>
  </>;
}

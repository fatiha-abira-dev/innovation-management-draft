import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCcw, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMemo } from 'react';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n, type Key } from '@/i18n';
import { ICESCO_2026_CHALLENGES, ICESCO_DEMO_OPEN_CHALLENGES, ICESCO_SOURCE, isIcescoDemoChallengeOpen, icescoChallengeId } from '@/data/icesco-2026';
import { MEMBER_STATES, SDGS } from '@/data/resilience';
import { byId } from '@/domain/selectors';

const PAGE_SIZE = 12;
const FEATURED_COUNTRIES = [...new Set(ICESCO_2026_CHALLENGES.flatMap(c => c.countriesMentioned))].sort();
const REGION_LABELS: Record<string, Record<'en' | 'fr' | 'ar', string>> = {
  African: { en: 'African', fr: 'Afrique', ar: 'أفريقيا' },
  Arab: { en: 'Arab', fr: 'Arabe', ar: 'عربي' },
  Asian: { en: 'Asian', fr: 'Asie', ar: 'آسيا' },
  Americas: { en: 'Americas', fr: 'Amériques', ar: 'الأمريكتان' },
};
const COPY = {
  en: { eyebrow: 'DEVELOPMENT CHALLENGES', title1: 'Real challenges.', title2: 'Meaningful innovation.', intro: 'Explore development challenges across ICESCO Member States and contribute innovative solutions towards the Sustainable Development Goals.', source: '2026 report snapshot · Source descriptions are preserved in English.', challenges: 'Development challenges', states: 'Member State directory coverage', open: 'Challenges open for applications in demo mode', allSdgs: 'All SDGs', search: 'Search challenges', country: 'Country mentioned', allCountries: 'All countries', region: 'Region', allRegions: 'All regions', sdg: 'SDG', availability: 'Application availability', any: 'Any availability', accepting: 'Open for applications · demo', unavailable: 'Not accepting applications', status: 'Status', allStatuses: 'All statuses', sourceOnly: 'Source report only', sort: 'Sort', relevance: 'SDG and source order', titleSort: 'Title A–Z', countriesSort: 'Most country references', count: 'challenges', clear: 'Reset filters', previous: 'Previous', next: 'Next', page: 'Page', of: 'of', view: 'View challenge', sourceRef: 'Source challenge', noResults: 'No source challenges match these filters.', noLinks: 'Country context is restricted to countries explicitly named in this challenge; it is not an exhaustive affected-country list.', applicationsNote: 'Application availability is a frontend demonstration setting. Submissions remain local to this browser and are not sent to ICESCO.', operational: 'Operational opportunities', operationalNote: 'Existing call records and submission availability, kept separate from the 2026 report snapshot.', openNow: 'Accepting applications', detailUnavailable: 'No application workflow is linked to this source challenge.', memberStates: 'Member States', year: 'Reference year', sourcePage: 'Source page', accepted: 'Currently open', closed: 'Not accepting applications', searchPlaceholder: 'Keyword or source text', showing: 'Showing', noEvidence: 'No explicit country mentions in this source challenge.' },
  fr: { eyebrow: 'DÉFIS DE DÉVELOPPEMENT', title1: 'Des défis réels.', title2: 'Une innovation utile.', intro: 'Explorez les défis de développement dans les États membres de l’ICESCO et contribuez à des solutions innovantes en faveur des objectifs de développement durable.', source: 'Instantané du rapport 2026 · Descriptions de la source conservées en anglais.', challenges: 'Défis de développement', states: 'Couverture de l’annuaire des États membres', open: 'Défis ouverts aux candidatures en mode démo', allSdgs: 'Tous les ODD', search: 'Rechercher des défis', country: 'Pays mentionné', allCountries: 'Tous les pays', region: 'Région', allRegions: 'Toutes les régions', sdg: 'ODD', availability: 'Disponibilité des candidatures', any: 'Toutes les disponibilités', accepting: 'Ouvert aux candidatures · démo', unavailable: 'Candidatures non ouvertes', status: 'Statut', allStatuses: 'Tous les statuts', sourceOnly: 'Rapport source uniquement', sort: 'Trier', relevance: 'ODD et ordre source', titleSort: 'Titre A–Z', countriesSort: 'Plus de pays mentionnés', count: 'défis', clear: 'Réinitialiser les filtres', previous: 'Précédent', next: 'Suivant', page: 'Page', of: 'sur', view: 'Voir le défi', sourceRef: 'Défi source', noResults: 'Aucun défi source ne correspond à ces filtres.', noLinks: 'Le contexte pays se limite aux pays explicitement cités dans ce défi ; il ne s’agit pas d’une liste exhaustive des pays concernés.', applicationsNote: 'La disponibilité des candidatures est un réglage de démonstration frontend. Les candidatures restent dans ce navigateur et ne sont pas transmises à l’ICESCO.', operational: 'Opportunités opérationnelles', operationalNote: 'Les appels existants et leur disponibilité, distincts de l’instantané du rapport 2026.', openNow: 'Candidatures ouvertes', detailUnavailable: 'Aucun processus de candidature n’est relié à ce défi source.', memberStates: 'États membres', year: 'Année de référence', sourcePage: 'Page source', accepted: 'Ouvert actuellement', closed: 'Candidatures non ouvertes', searchPlaceholder: 'Mot-clé ou texte source', showing: 'Affichage', noEvidence: 'Aucune mention explicite de pays dans ce défi source.' },
  ar: { eyebrow: 'تحديات التنمية', title1: 'تحديات حقيقية.', title2: 'ابتكار هادف.', intro: 'استكشف تحديات التنمية في الدول الأعضاء بالإيسيسكو وساهم بحلول مبتكرة لتحقيق أهداف التنمية المستدامة.', source: 'لقطة من تقرير 2026 · أوصاف المصدر محفوظة باللغة الإنجليزية.', challenges: 'تحديات التنمية', states: 'تغطية دليل الدول الأعضاء', open: 'التحديات المتاحة للتقديم في الوضع التجريبي', allSdgs: 'جميع أهداف التنمية المستدامة', search: 'ابحث في التحديات', country: 'الدولة المذكورة', allCountries: 'جميع الدول', region: 'المنطقة', allRegions: 'جميع المناطق', sdg: 'الهدف', availability: 'إتاحة التقديم', any: 'كل حالات الإتاحة', accepting: 'متاح للتقديم · تجريبي', unavailable: 'التقديم غير متاح', status: 'الحالة', allStatuses: 'جميع الحالات', sourceOnly: 'تقرير المصدر فقط', sort: 'ترتيب', relevance: 'الهدف وترتيب المصدر', titleSort: 'العنوان أ–ي', countriesSort: 'الأكثر ذكرًا للدول', count: 'تحديات', clear: 'إعادة ضبط المرشحات', previous: 'السابق', next: 'التالي', page: 'الصفحة', of: 'من', view: 'عرض التحدي', sourceRef: 'تحدي المصدر', noResults: 'لا توجد تحديات مصدر تطابق هذه المرشحات.', noLinks: 'يقتصر السياق القطري على الدول المذكورة صراحة في هذا التحدي؛ ولا يمثل قائمة شاملة بالدول المتأثرة.', applicationsNote: 'إتاحة التقديم إعداد تجريبي في الواجهة فقط. تبقى الطلبات محلية في هذا المتصفح ولا تُرسل إلى الإيسيسكو.', operational: 'الفرص التشغيلية', operationalNote: 'سجلات الدعوات الحالية وإتاحة التقديم، منفصلة عن لقطة تقرير 2026.', openNow: 'التقديم متاح', detailUnavailable: 'لا يوجد مسار تقديم مرتبط بهذا التحدي المصدر.', memberStates: 'الدول الأعضاء', year: 'سنة المرجع', sourcePage: 'صفحة المصدر', accepted: 'مفتوح حاليًا', closed: 'التقديم غير متاح', searchPlaceholder: 'كلمة مفتاحية أو نص المصدر', showing: 'عرض', noEvidence: 'لا توجد إشارات صريحة إلى دول في هذا التحدي المصدر.' },
} as const;

type Locale = keyof typeof COPY;
const SDG_COUNT_LABEL: Record<Locale, string> = { en: 'SDGs', fr: 'ODD', ar: 'أهداف التنمية المستدامة' };
const idFor = icescoChallengeId;
const countryFor = (iso3: string) => MEMBER_STATES.find(c => c.iso3 === iso3);
const goalTitle = (sdg: number, t: (key: Key) => string) => t(`r.sdg.${sdg}` as Key);
const countryName = (iso3: string, t: (key: Key) => string) => t(`r.country.${iso3}` as Key);

export function CallsScreen() {
  const { locale, t } = useI18n();
  const copy = COPY[locale as Locale] ?? COPY.en;
  const { to } = usePath();
  const db = useDb();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const sdg = params.get('sdg') ?? '';
  const country = params.get('country') ?? '';
  const region = params.get('region') ?? '';
  const availability = params.get('availability') ?? 'all';
  const status = params.get('status') ?? 'all';
  const sort = params.get('sort') ?? 'source';
  const page = Math.max(1, Number(params.get('page') ?? 1) || 1);
  const now = Date.now();
  const operational = db.calls.filter(c => {
    const text = c.version.translations[locale];
    return !c.demo_source_id && text.status === 'approved' && ['open', 'scheduled', 'paused', 'closed', 'archived'].includes(c.status);
  });
  const currentlyOpen = operational.filter(c => c.status === 'open' && new Date(c.version.opens_at).getTime() <= now && new Date(c.version.closes_at).getTime() > now);
  const filtered = useMemo(() => {
    const lower = q.trim().toLowerCase();
    let rows = ICESCO_2026_CHALLENGES.filter(c => {
      const countryCodes = c.countriesMentioned;
      const text = `${c.title} ${c.description} ${countryCodes.join(' ')}`.toLowerCase();
      const countryMeta = countryFor(country);
      return (!lower || text.includes(lower)) && (!sdg || c.sdg === Number(sdg)) && (!country || countryCodes.includes(country)) && (!region || countryCodes.some(code => countryFor(code)?.region === region && (!countryMeta || countryMeta.region === region))) && (availability === 'all' || (availability === 'open' && isIcescoDemoChallengeOpen(idFor(c))) || (availability === 'unavailable' && !isIcescoDemoChallengeOpen(idFor(c)))) && (status === 'all' || status === 'source');
    });
    if (sort === 'title') rows = rows.sort((a, b) => a.title.localeCompare(b.title));
    else if (sort === 'countries') rows = rows.sort((a, b) => b.countriesMentioned.length - a.countriesMentioned.length || a.sdg - b.sdg || a.number - b.number);
    else rows = rows.sort((a, b) => a.sdg - b.sdg || a.number - b.number);
    return rows;
  }, [q, sdg, country, region, availability, status, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((Math.min(page, totalPages) - 1) * PAGE_SIZE, Math.min(page, totalPages) * PAGE_SIZE);
  const visibleStart = filtered.length ? (Math.min(page, totalPages) - 1) * PAGE_SIZE + 1 : 0;
  const visibleEnd = Math.min(Math.min(page, totalPages) * PAGE_SIZE, filtered.length);
  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };
  const reset = () => setParams({}, { replace: true });
  const stats = SDGS.map(g => ({ ...g, count: ICESCO_2026_CHALLENGES.filter(c => c.sdg === g.n).length }));
  return <div className="calls-v3 challenges-v3">
    <header className="calls-hero challenges-hero">
      <div><p className="section-eyebrow">{copy.eyebrow}</p><h1>{copy.title1}<br/><em>{copy.title2}</em></h1><p>{copy.intro}</p><p className="challenges-source-note">{copy.source}</p></div>
      <div className="calls-orbit" aria-hidden="true"><i/><i/><i/><i/><i/></div>
      <div className="challenge-summary-strip"><div><strong>{ICESCO_2026_CHALLENGES.length}</strong><span>{copy.challenges}</span></div><div><strong>{SDGS.length}</strong><span>{SDG_COUNT_LABEL[locale as Locale]}</span></div><div><strong>{MEMBER_STATES.length}</strong><span>{copy.states}</span></div><div><strong>{ICESCO_DEMO_OPEN_CHALLENGES.size}</strong><span>{copy.open}</span></div></div>
    </header>
    <section className="sdg-filter-row" aria-label={copy.sdg}>
      <button className={!sdg ? 'active' : ''} type="button" onClick={() => setFilter('sdg', '')}>{copy.allSdgs}</button>
      {stats.map(g => <button key={g.n} className={sdg === String(g.n) ? 'active' : ''} type="button" style={{ '--sdg-color': g.color } as React.CSSProperties} aria-pressed={sdg === String(g.n)} onClick={() => setFilter('sdg', String(g.n))}><i>{g.n}</i><span>{goalTitle(g.n, t)}</span><small>{g.count}</small></button>)}
    </section>
    <main className="calls-discovery challenges-discovery">
      <div className="calls-tools challenges-tools">
        <label className="challenge-search"><span><Search size={14}/>{copy.search}</span><input type="search" value={q} onChange={e => setFilter('q', e.target.value)} placeholder={copy.searchPlaceholder}/></label>
        <label><span>{copy.country}</span><select value={country} onChange={e => setFilter('country', e.target.value)}><option value="">{copy.allCountries}</option>{FEATURED_COUNTRIES.map(code => <option key={code} value={code}>{countryName(code, t)}</option>)}</select></label>
        <label><span>{copy.region}</span><select value={region} onChange={e => setFilter('region', e.target.value)}><option value="">{copy.allRegions}</option>{Object.keys(REGION_LABELS).map(r => <option key={r} value={r}>{REGION_LABELS[r][locale as Locale] ?? r}</option>)}</select></label>
        <label><span>{copy.sdg}</span><select value={sdg} onChange={e => setFilter('sdg', e.target.value)}><option value="">{copy.allSdgs}</option>{stats.map(g => <option key={g.n} value={g.n}>{g.n}. {goalTitle(g.n, t)}</option>)}</select></label>
        <label><span>{copy.availability}</span><select value={availability} onChange={e => setFilter('availability', e.target.value)}><option value="all">{copy.any}</option><option value="open">{copy.accepting}</option><option value="unavailable">{copy.unavailable}</option></select></label>
        <label><span>{copy.status}</span><select value={status} onChange={e => setFilter('status', e.target.value)}><option value="all">{copy.allStatuses}</option><option value="source">{copy.sourceOnly}</option></select></label>
        <label><span>{copy.sort}</span><select value={sort} onChange={e => setFilter('sort', e.target.value)}><option value="source">{copy.relevance}</option><option value="title">{copy.titleSort}</option><option value="countries">{copy.countriesSort}</option></select></label>
      </div>
      <div className="calls-count-row"><p aria-live="polite">{copy.showing} {visibleStart}–{visibleEnd} {copy.of} {filtered.length} {copy.count}</p>{(q || sdg || country || region || availability !== 'all' || status !== 'all' || sort !== 'source' || page !== 1) && <button type="button" onClick={reset}><RotateCcw size={14}/> {copy.clear}</button>}</div>
      {filtered.length ? <div className="calls-grid challenges-grid">{pageRows.map(c => {
        const goal = stats.find(g => g.n === c.sdg)!;
        const contexts = c.countriesMentioned.map(countryFor).filter(Boolean);
        return <article className="calls-card source-challenge-card" key={idFor(c)} style={{ '--sdg-color': goal.color } as React.CSSProperties}>
          <div className="source-challenge-art"><span>SDG {c.sdg}</span><i/><i/><i/></div>
          <p className="calls-meta">{copy.sourceRef} {String(c.number).padStart(2, '0')} · {goalTitle(c.sdg, t)}</p>
          <div className="calls-card-status source-open-status"><i aria-hidden="true"/> {isIcescoDemoChallengeOpen(idFor(c)) ? copy.accepting : copy.unavailable}</div>
          <h2><Link to={to(`challenges/${idFor(c)}`)}>{c.title}</Link></h2>
          <p className="source-challenge-preview">{c.description}</p>
          <p className="source-country-context">{contexts.length ? contexts.map(c => countryName(c!.iso3, t)).join(' · ') : copy.noEvidence}</p>
          <p className="source-reference">{copy.year}: {ICESCO_SOURCE.referenceYear} · {copy.sourcePage}: {c.sourcePage}</p>
          <Link className="calls-card-link" to={to(`challenges/${idFor(c)}`)}>{isIcescoDemoChallengeOpen(idFor(c)) ? (locale === 'fr' ? 'Candidater' : locale === 'ar' ? 'قدّم الآن' : 'Apply now') : copy.view} <ArrowUpRight/></Link>
        </article>;
      })}</div> : <p className="empty">{copy.noResults}</p>}
      {totalPages > 1 && <nav className="challenge-pagination" aria-label="Pagination"><button type="button" disabled={page <= 1} onClick={() => setFilter('page', String(page - 1))}><ArrowLeft/> {copy.previous}</button><span>{copy.page} {Math.min(page, totalPages)} {copy.of} {totalPages}</span><button type="button" disabled={page >= totalPages} onClick={() => setFilter('page', String(page + 1))}>{copy.next} <ArrowRight/></button></nav>}
      <p className="icesco-source-note">{copy.applicationsNote}</p>
    </main>
    <section className="operational-opportunities">
      <div className="section-heading"><div><p className="section-eyebrow">OPERATIONAL CALLS</p><h2>{copy.operational}</h2></div><p>{copy.operationalNote}</p></div>
      {operational.length ? <div className="operational-opportunity-list">{operational.map(c => {
        const text = c.version.translations[locale];
        const open = currentlyOpen.some(x => x.id === c.id);
        const theme = byId(db.themes, c.theme_id);
        return <article key={c.id}><div><small>{theme ? theme.name[locale] : ''} · {open ? copy.openNow : text.status === 'approved' ? 'Published operational opportunity' : 'Not currently open'}</small><h3>{text.title}</h3><p>{text.summary}</p></div><Link to={to(`challenges/${c.id}`)}>{copy.view} <ArrowUpRight/></Link></article>;
      })}</div> : <p className="empty">No published operational opportunities are currently listed.</p>}
    </section>
  </div>;
}

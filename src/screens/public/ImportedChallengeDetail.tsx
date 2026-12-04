import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ICESCO_2026_CHALLENGES, ICESCO_2026_INDICATORS, ICESCO_SOURCE, isIcescoDemoChallengeOpen, icescoChallengeId, type IcescoChallenge } from '@/data/icesco-2026';
import { MEMBER_STATES, SDGS } from '@/data/resilience';
import { countryProfileUrl } from '@/data/resilience-links';
import { usePath } from '@/hooks/usePath';
import { useDb } from '@/hooks/useDb';
import { useSession } from '@/app/session';
import { PERSONA } from '@/domain/permissions';
import { useI18n } from '@/i18n';
import { canSubmitIdea, getInnovatorRequest } from '@/data/innovator';

export const importedChallengeId = icescoChallengeId;
export const findImportedChallenge = (id?: string) => ICESCO_2026_CHALLENGES.find(c => importedChallengeId(c).toLowerCase() === id?.toLowerCase());

export function ImportedChallengeDetail({ challenge }: { challenge: IcescoChallenge }) {
  const { locale } = useI18n();
  const { to } = usePath();
  const { view, setView } = useSession();
  const db = useDb();
  const navigate = useNavigate();
  const { sdg, number, title, description, sourcePage, countriesMentioned } = challenge;
  const callId = importedChallengeId(challenge);
  const isOpen = isIcescoDemoChallengeOpen(callId);
  const existing = db.submissions.find(s => s.lead_user_id === PERSONA.applicant && s.call_id === callId);
  const qualification = getInnovatorRequest();
  const actionLabel = canSubmitIdea(qualification)
    ? existing?.status === 'draft' ? 'Continue idea' : existing ? 'View my submission' : 'Submit an idea'
    : qualification?.status === 'pending' ? 'Track my request' : qualification?.status === 'revision_requested' ? 'Update my request' : qualification?.status === 'rejected' ? 'View decision' : 'Become an Innovator';
  const submit = () => {
    if (!canSubmitIdea(qualification)) {
      const destination = `/${locale}/become-an-innovator?challenge=${encodeURIComponent(callId)}`;
      if (view === 'visitor') navigate(`/${locale}/login?returnTo=${encodeURIComponent(destination)}`);
      else { setView('applicant'); navigate(destination); }
      return;
    }
    let destination = `/${locale}/app/apply/${callId}`;
    if (existing?.status === 'draft') destination += `?draft=${encodeURIComponent(existing.id)}`;
    else if (existing && ['revision_requested', 'incomplete'].includes(existing.status)) destination = `/${locale}/app/submissions/${existing.id}/revise`;
    else if (existing) destination = `/${locale}/app/submissions/${existing.id}`;
    setView('applicant'); navigate(destination);
  };
  const goal = SDGS.find(g => g.n === sdg)!;
  const countryRows = countriesMentioned.map(code => MEMBER_STATES.find(c => c.iso3 === code)).filter(Boolean);
  const indicators = ICESCO_2026_INDICATORS.filter(item => item.sdg === sdg);
  const related = ICESCO_2026_CHALLENGES.filter(c => c.sdg === sdg && c.number !== number).slice(0, 3);
  const prefix = locale === 'fr' ? 'FR' : locale === 'ar' ? 'AR' : 'EN';
  return <div className="challenge-microsite imported-challenge-detail">
    <section className="challenge-hero" style={{ '--sdg-color': goal.color } as React.CSSProperties}>
      <div className="challenge-hero-inner">
        <nav className="imported-breadcrumbs" aria-label="Breadcrumb"><Link to={to('challenges')}>Challenges</Link><ChevronRight size={14}/><span>SDG {sdg}</span><ChevronRight size={14}/><span>{prefix}-{String(number).padStart(2, '0')}</span></nav>
        <p className="challenge-sector"><span className="sdg-pill" style={{ background: goal.color }}>SDG {sdg}</span> {goal.title} · ICESCO source challenge {String(number).padStart(2, '0')}</p>
        <div className={`challenge-status source-status ${isOpen ? 'source-status-open' : ''}`}><i/> {isOpen ? (locale === 'fr' ? 'Candidatures ouvertes · démonstration' : locale === 'ar' ? 'التقديم متاح · عرض تجريبي' : 'Open for applications · demo') : (locale === 'fr' ? 'Candidatures fermées' : locale === 'ar' ? 'التقديم مغلق' : 'Applications closed')}</div>
        <h1>{title}</h1>
        <p className="challenge-summary">{description}</p>
        <div className="imported-primary-actions">{isOpen ? <button className="v3-pill primary" type="button" onClick={submit}>{actionLabel} <ArrowUpRight/></button> : <button className="v3-pill secondary" type="button" disabled>Applications closed</button>}<Link className="v3-pill secondary" to={to('resilience')}>Explore resilience context <ArrowUpRight/></Link></div>
      </div>
      <div className="challenge-orbit" aria-hidden="true"><i/><i/><i/><i/><i/></div>
    </section>
    <div className="challenge-layout">
      <main className="challenge-content">
        <section id="overview"><p className="section-eyebrow">SOURCE DESCRIPTION</p><h2>{title}</h2><p className="source-description-full">{description}</p></section>
        <section id="evidence"><p className="section-eyebrow">STATISTICAL EVIDENCE</p><h2>Evidence reported in the source</h2><p>{description}</p><p className="icesco-source-note">This is a static 2026 report snapshot, not a live portal value. Missing source data is not interpreted as zero or absence of need.</p></section>
        <section id="countries"><p className="section-eyebrow">EXPLICIT COUNTRY REFERENCES</p><h2>Country context</h2><p className="icesco-source-note">Only countries explicitly named in this source challenge are listed; this is not an exhaustive list of affected countries.</p>
          {countryRows.length ? <div className="imported-country-links">{countryRows.map(c => <a key={c!.iso3} href={countryProfileUrl(c!.iso3)} target="_blank" rel="noopener noreferrer"><span>{c!.name}</span><small>{c!.iso3}</small><ArrowUpRight/></a>)}</div> : <p>No country names are explicitly attached to this challenge in the source text.</p>}
        </section>
        <section id="indicators"><p className="section-eyebrow">RELATED INDICATORS · SDG {sdg}</p><h2>Source indicator table</h2><p>These are the source report’s complete SDG-level indicator rows, shown as context for this challenge; the report does not define a one-to-one mapping from each challenge to an individual row. Values are a static 2026 snapshot.</p><div className="source-indicator-table-wrap" role="region" aria-label={`SDG ${sdg} source indicators`} tabIndex={0}><table className="source-indicator-table"><thead><tr><th scope="col">Indicator</th><th scope="col">Data (n)</th><th scope="col">Red</th><th scope="col">Orange</th><th scope="col">Yellow</th><th scope="col">Green</th>{indicators.some(item => item.worsening !== undefined) && <th scope="col">Worsening</th>}<th scope="col">Median</th></tr></thead><tbody>{indicators.map((item, index) => <tr key={`${item.sdg}-${index}`}><th scope="row">{item.name}</th><td>{item.dataCount}</td><td>{item.red}</td><td>{item.orange}</td><td>{item.yellow}</td><td>{item.green}</td>{indicators.some(row => row.worsening !== undefined) && <td>{item.worsening ?? '—'}</td>}<td>{item.median}</td></tr>)}</tbody></table></div><p className="icesco-source-note">Source: {ICESCO_SOURCE.document}, Table {indicators[0]?.sourceTable} · page {sourcePage}. Counts and medians are reproduced from the source table; no additional thresholds are inferred.</p></section>
        {related.length > 0 && <section id="related"><p className="section-eyebrow">RELATED CHALLENGES · SDG {sdg}</p><div className="challenge-related">{related.map(item => <Link key={item.number} to={to(`challenges/${importedChallengeId(item)}`)}><span>Source challenge {String(item.number).padStart(2, '0')}</span><strong>{item.title}</strong><ArrowUpRight/></Link>)}</div></section>}
      </main>
      <aside className="challenge-sidebar"><p className="section-eyebrow">SOURCE AND AVAILABILITY</p><dl><div><dt>SDG</dt><dd><span className="sdg-pill" style={{ background: goal.color }}>{sdg}</span> {goal.title}</dd></div><div><dt>Source document</dt><dd>{ICESCO_SOURCE.document}</dd></div><div><dt>{'Reference year'}</dt><dd>{ICESCO_SOURCE.referenceYear}</dd></div><div><dt>Source page</dt><dd>{sourcePage}</dd></div><div><dt>Application availability</dt><dd><span className="imported-availability"><i aria-hidden="true"/>{isOpen ? (locale === 'fr' ? 'Ouvert aux candidatures (démo)' : locale === 'ar' ? 'متاح للتقديم (تجريبي)' : 'Open for applications (demo)') : 'Applications closed'}</span></dd></div></dl><div className="challenge-sidebar-actions">{isOpen ? <button className="v3-pill primary" type="button" onClick={submit}>{actionLabel} <ArrowUpRight/></button> : <button className="v3-pill secondary" type="button" disabled>Applications closed</button>}<p>Frontend demonstration only. Applications remain in this browser and are not sent to ICESCO.</p></div></aside>
    </div>
  </div>;
}

export function ImportedChallengeRoute() {
  const { slug, id } = useParams();
  const challenge = findImportedChallenge(slug ?? id);
  return challenge ? <ImportedChallengeDetail challenge={challenge}/> : null;
}

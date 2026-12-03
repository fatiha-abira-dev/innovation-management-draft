import { ArrowUpRight, Bookmark, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSession } from '@/app/session';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Breadcrumbs } from '@/components/public-website/PublicPrimitives';
import { byId } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';
import { findImportedChallenge, ImportedChallengeDetail } from './ImportedChallengeDetail';

export function CallDetailScreen() {
  const { id, slug } = useParams();
  const challengeId = slug ?? id;
  const { t, tr, locale, date, dateTime } = useI18n();
  const { view, setView } = useSession();
  const { to } = usePath();
  const navigate = useNavigate();
  const db = useDb();
  const imported = findImportedChallenge(challengeId);
  const call = byId(db.calls, challengeId);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    try { setSaved(!!call && (JSON.parse(localStorage.getItem('icesco-saved-opportunities') || '[]') as string[]).includes(call.id)); }
    catch { setSaved(false); }
  }, [call?.id]);
  if (imported) return <ImportedChallengeDetail challenge={imported} />;
  if (!call || !['open','scheduled','paused','closed','archived'].includes(call.status)) return <NotAvailable />;
  const text = call.version.translations[locale];
  const theme = byId(db.themes, call.theme_id)!;
  const country = call.geography === 'all' ? null : byId(db.countries, call.geography);
  const now = Date.now(), opens = new Date(call.version.opens_at).getTime(), closes = new Date(call.version.closes_at).getTime();
  const state = call.status === 'closed' || call.status === 'archived' || closes <= now ? 'closed' : call.status === 'scheduled' || opens > now ? 'scheduled' : call.status === 'paused' ? 'paused' : 'open';
  const related = db.calls.filter(c => c.id !== call.id && c.theme_id === call.theme_id && ['open','scheduled','closed','archived'].includes(c.status)).slice(0,3);
  const submit = () => {
    const returnUrl = `/${locale}/challenges/${call.id}/submit`;
    if (view === 'visitor') { navigate(`/${locale}/login?returnTo=${encodeURIComponent(returnUrl)}`); return; }
    setView('applicant'); navigate(`/${locale}/app/apply/${call.id}`);
  };
  const toggleSaved = () => { const key='icesco-saved-opportunities'; let rows:string[]=[]; try { rows=JSON.parse(localStorage.getItem(key)||'[]') as string[] } catch {} const next=rows.includes(call.id)?rows.filter(x=>x!==call.id):[...rows,call.id]; localStorage.setItem(key,JSON.stringify(next)); setSaved(next.includes(call.id)); };
  const share = async () => { const url=window.location.href; if(navigator.share) await navigator.share({title:text.title,text:text.summary,url}).catch(()=>undefined); else if(navigator.clipboard) await navigator.clipboard.writeText(url).catch(()=>undefined); };
  return <div className="challenge-microsite">
    <section className={`challenge-hero art-challenge-${call.theme_id}`}>
      <div className="challenge-hero-inner"><Breadcrumbs items={[{label:'Challenges',to:to('challenges')},{label:text.title}]}/><p className="challenge-sector">{tr(theme.name)} · {country?tr(country.name):t('p.allCountries')}</p><div className="challenge-status"><i/> {state === 'open' ? t('c.open') : state === 'scheduled' ? 'Upcoming' : state === 'paused' ? 'Paused' : 'Closed'}</div><h1>{text.title}</h1><p className="challenge-summary">{text.summary}</p>{state === 'open' && <button className="v3-pill primary" type="button" onClick={submit}>Submit your idea <ArrowUpRight/></button>}</div>
      <div className="challenge-orbit" aria-hidden="true"><i/><i/><i/><i/><i/></div>
    </section>
    <div className="challenge-layout">
      <main className="challenge-content">
        <section id="overview"><p className="section-eyebrow">CHALLENGE OVERVIEW</p><h2>{text.title}</h2><p>{text.summary}</p></section>
        {text.criteria && <section id="criteria"><p className="section-eyebrow">EVALUATION CRITERIA</p><h2>How ideas will be assessed</h2><p>{text.criteria}</p><div className="challenge-criteria">{call.version.rubric.map(item=><div key={item.id}><span>{tr(item.label)}</span><strong>{item.weight}%</strong></div>)}</div></section>}
        <section id="eligibility"><p className="section-eyebrow">ELIGIBILITY</p><h2>Who can participate</h2><ul className="challenge-checks">{call.version.eligibility_checklist.map(item=><li key={item.id}>{tr(item.label)}</li>)}</ul></section>
        {text.terms && <section id="requirements"><p className="section-eyebrow">SUBMISSION REQUIREMENTS</p><h2>Terms and participation</h2><p>{text.terms}</p></section>}
        <section id="timeline"><p className="section-eyebrow">CHALLENGE TIMELINE</p><h2>Key dates</h2><div className="challenge-timeline"><div><span>Opens</span><strong>{date(call.version.opens_at)}</strong></div><div><span>Deadline</span><strong>{date(call.version.closes_at)}</strong></div></div></section>
        {(call.status==='closed'||call.status==='archived')&&<section id="outcomes"><p className="section-eyebrow">OUTCOMES</p><h2>Published outcomes</h2><p>No published outcomes are available for this challenge.</p></section>}
        {related.length>0&&<section id="related"><p className="section-eyebrow">RELATED CHALLENGES</p><div className="challenge-related">{related.map(item=>{const copy=item.version.translations[locale];return <a key={item.id} href={to(`challenges/${item.id}`)}><span>{tr(byId(db.themes,item.theme_id)?.name ?? {en:'',fr:'',ar:''})}</span><strong>{copy.title}</strong><ArrowUpRight/></a>})}</div></section>}
      </main>
      <aside className="challenge-sidebar"><p className="section-eyebrow">CHALLENGE DETAILS</p><dl><div><dt>Status</dt><dd>{state}</dd></div><div><dt>Opens</dt><dd>{dateTime(call.version.opens_at)}</dd></div><div><dt>Deadline</dt><dd>{dateTime(call.version.closes_at)}</dd></div><div><dt>Eligibility</dt><dd>{country?tr(country.name):t('p.allCountries')}</dd></div></dl><div className="challenge-sidebar-actions"><button type="button" className="v3-pill secondary dark" onClick={toggleSaved}><Bookmark/>{saved?'Saved':'Save opportunity'}</button><button type="button" className="v3-pill secondary dark" onClick={share}><Share2/>Share</button>{state==='open'?<button type="button" className="v3-pill primary" onClick={submit}>Submit your idea <ArrowUpRight/></button>:<button type="button" className="v3-pill primary" disabled>{state==='scheduled'?'Submission opens soon':'Submission closed'}</button>}</div></aside>
    </div>
  </div>;
}

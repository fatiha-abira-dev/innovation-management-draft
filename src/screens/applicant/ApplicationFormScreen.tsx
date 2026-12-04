import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { CheckStep } from '@/components/application/CheckStep';
import { DocumentsStep } from '@/components/application/DocumentsStep';
import { ProposalFields } from '@/components/application/ProposalFields';
import { TeamStep } from '@/components/application/TeamStep';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { saveDraft, submitDraft, type DraftInput } from '@/data/api';
import { SAMPLE } from '@/data/samples';
import { ownsSubmission } from '@/domain/permissions';
import { byId, currentVersion } from '@/domain/selectors';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';
import { ICESCO_2026_CHALLENGES, icescoChallengeId } from '@/data/icesco-2026';
import { SDGS } from '@/data/resilience';
import { canSubmitIdea, getInnovatorRequest } from '@/data/innovator';

export function ApplicationFormScreen() {
  const { callId, slug } = useParams();
  const challengeId = slug ?? callId;
  const [search, setSearch] = useSearchParams();
  const { t, locale } = useI18n();
  const { go, to } = usePath();
  const db = useDb();
  const run = useAction();
  const call = byId(db.calls, challengeId);
  const draftId = search.get('draft') ?? undefined;
  const draft = byId(db.submissions, draftId);
  const [step, setStep] = useState(0);
  const [visited, setVisited] = useState(0);
  const [input, setInput] = useState<DraftInput>(() => {
    const own = draft && ownsSubmission('applicant', draft) ? draft : undefined;
    const v = own && currentVersion(db, own);
    return { answers: v?.answers ?? {}, documents: v?.documents ?? [], consent: v?.consent ?? false, members: own ? db.submission_members.filter((m) => m.submission_id === own.id).map((m) => m.name) : [] };
  });
  const [dirty, setDirty] = useState(false);
  useEffect(() => { const before=(event:BeforeUnloadEvent)=>{ if(dirty){event.preventDefault(); event.returnValue='';} }; window.addEventListener('beforeunload',before); return ()=>window.removeEventListener('beforeunload',before); },[dirty]);
  if (!canSubmitIdea(getInnovatorRequest())) return <NotAvailable />;
  if (!call || (draftId && (!draft || !ownsSubmission('applicant', draft) || draft.status !== 'draft' || draft.call_id !== challengeId))) return <NotAvailable />;
  if (call.status !== 'open') return <div className="idea-submit-v3"><p className="idea-submit-closed">Applications are closed for this opportunity.</p></div>;
  const fields = call.version.form_definition;
  const sourceChallenge = ICESCO_2026_CHALLENGES.find(item => icescoChallengeId(item) === call.id);
  const sdg = sourceChallenge && SDGS.find(item => item.n === sourceChallenge.sdg);
  const fieldGroup = (keys: string[]) => fields.filter(field => keys.includes(field.key));
  const patch = (p: Partial<DraftInput>) => { setDirty(true); setInput((i) => ({ ...i, ...p })); };
  const goTo = (n: number) => { setStep(n); setVisited((v) => Math.max(v, n)); };
  const persist = () => {
    const id = saveDraft(call.id, draftId, input, locale);
    if (!draftId) setSearch({ draft: id }, { replace: true });
    return id;
  };
  const save = () => run(() => { const id=persist(); setDirty(false); return id; }, { message:'c.saved' });
  const submit = () => {
    let id=draftId;
    run(() => { id=persist(); submitDraft(id); setDirty(false); }, { confirm:true, then:()=>go(`app/submissions/${id}/confirmation`) });
  };
  const complete = input.consent && fields.every((f) => (input.answers[f.key] ?? '').trim().length >= f.min);
  const steps = [t('a.formStep1'), t('a.formStep2'), t('a.formStep3'), t('a.formStep4'), t('a.formStep5'), t('a.formStep6')];
  const fix = (n: number, id: string) => { const stepForField = id === 'f-consent' ? 5 : ['f-title'].includes(id) ? 0 : ['f-problem','f-solution'].includes(id) ? 1 : id === 'f-budget' ? 2 : 3; goTo(stepForField); window.setTimeout(() => document.getElementById(id)?.focus()); void n; };
  return <div className="idea-submit idea-submit-v3">
    <header className="idea-submit-hero"><p className="section-eyebrow">OPEN INNOVATION / SUBMIT YOUR IDEA · DEMO</p><h1>Your idea.<br/>Real impact.</h1><p className="idea-submit-context">{call.version.translations[locale].title}</p>{sdg&&<span className="idea-submit-sdg" style={{'--sdg-color':sdg.color} as React.CSSProperties}>SDG {sdg.n} · {t(`r.sdg.${sdg.n}` as never)}</span>}{sourceChallenge&&<p className="idea-submit-reference">{sourceChallenge.sourceRef} · source page {sourceChallenge.sourcePage}</p>}<Link to={to(`challenges/${call.id}`)} className="idea-submit-back">← Back to challenge</Link></header>
    <div className="idea-submit-body">
      <nav className="idea-submit-progress" aria-label={t('a.form')} style={{'--progress': `${((step+1)/steps.length)*100}%`} as React.CSSProperties}>{steps.map((label,i)=><button key={label} type="button" aria-current={i===step?'step':undefined} className={i===step?'current':i<visited?'seen':''} onClick={()=>goTo(i)}><span>{i+1}</span><b>{label}</b></button>)}</nav>
      <section className="idea-submit-form" aria-labelledby="idea-step-title">
        <div className="idea-submit-head"><p className="section-eyebrow">STEP {step+1} OF {steps.length}</p><h2 id="idea-step-title">{steps[step]}</h2><button className="v3-pill secondary dark" type="button" onClick={save}>{t('a.saveDraft')}</button></div>
        {step===0&&<><TeamStep members={input.members} onChange={(members)=>patch({members})}/><div><Button variant="quiet" onClick={()=>patch({answers:SAMPLE[locale]})}>{t('a.sample')}</Button></div><ProposalFields fields={fieldGroup(['title'])} answers={input.answers} onChange={(answers)=>patch({answers})} showErrors={visited>0}/></>}
        {step===1&&<ProposalFields fields={fieldGroup(['problem','solution'])} answers={input.answers} onChange={(answers)=>patch({answers})} showErrors={visited>1}/>}
        {step===2&&<ProposalFields fields={fieldGroup(['budget'])} answers={input.answers} onChange={(answers)=>patch({answers})} showErrors={visited>2}/>}
        {step===3&&<ProposalFields fields={fieldGroup(['beneficiaries','evidence'])} answers={input.answers} onChange={(answers)=>patch({answers})} showErrors={visited>3}/>}
        {step===4&&<DocumentsStep documents={input.documents} onChange={(documents)=>patch({documents})}/>}
        {step===5&&<><p>{call.version.translations[locale].terms || 'This is a frontend demonstration. Your proposal stays in this browser and is not sent to ICESCO.'}</p><Checkbox id="f-consent" label={t('a.consent')} checked={input.consent} onChange={(consent)=>patch({consent})}/><CheckStep fields={fields} answers={input.answers} consent={input.consent} onFix={fix}/></>}
        <div className="idea-submit-nav">{step>0&&<button className="v3-pill secondary dark" type="button" onClick={()=>goTo(step-1)}>{t('c.back')}</button>}<span/>{step<5?<button className="v3-pill primary" type="button" onClick={()=>goTo(step+1)}>{t('c.next')} <ArrowUpRight/></button>:<button className="v3-pill primary" type="button" disabled={!complete} onClick={submit}>{t('a.submit')} <ArrowUpRight/></button>}</div>
      </section>
      <aside className="idea-submit-sidebar"><p className="section-eyebrow">CHALLENGE CONTEXT · DEMO</p><h2>{call.version.translations[locale].title}</h2>{sdg&&<p className="idea-submit-sdg" style={{'--sdg-color':sdg.color} as React.CSSProperties}>SDG {sdg.n} · {t(`r.sdg.${sdg.n}` as never)}</p>}<p>{sourceChallenge?.description ?? call.version.translations[locale].summary}</p><div className="idea-submit-sidebar-note"><strong>Application steps</strong><span>{step+1} of {steps.length} · draft is stored in this browser</span></div><Link to={to(`challenges/${call.id}`)} className="idea-submit-back">Review challenge ↗</Link></aside>
    </div>
  </div>;
}

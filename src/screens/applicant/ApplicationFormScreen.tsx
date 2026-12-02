import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { CheckStep } from '@/components/application/CheckStep';
import { DocumentsStep } from '@/components/application/DocumentsStep';
import { ProposalFields } from '@/components/application/ProposalFields';
import { TeamStep } from '@/components/application/TeamStep';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Page } from '@/components/ui/Page';
import { saveDraft, submitDraft, type DraftInput } from '@/data/api';
import { SAMPLE } from '@/data/samples';
import { ownsSubmission } from '@/domain/permissions';
import { byId, currentVersion } from '@/domain/selectors';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function ApplicationFormScreen() {
  const { callId, slug } = useParams();
  const challengeId = slug ?? callId;
  const [search, setSearch] = useSearchParams();
  const { t, locale, dateTime, tr } = useI18n();
  const { go } = usePath();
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
  const [dirty,setDirty] = useState(false);
  useEffect(() => { const before=(event:BeforeUnloadEvent)=>{ if(dirty){event.preventDefault(); event.returnValue='';} }; window.addEventListener('beforeunload',before); return ()=>window.removeEventListener('beforeunload',before); },[dirty]);
  if (!call || (draftId && (!draft || !ownsSubmission('applicant', draft) || draft.status !== 'draft' || draft.call_id !== challengeId))) return <NotAvailable />;
  if (call.status !== 'open') return <Page title={t('a.form')} intro={t('p.notOpen')}>{null}</Page>;
  const fields = call.version.form_definition;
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
    run(() => { id=persist(); submitDraft(id); setDirty(false); }, { confirm:true, then:()=>go(`app/submissions/${id}`) });
  };
  const complete = input.consent && fields.every((f) => (input.answers[f.key] ?? '').trim().length >= f.min);
  const steps = [t('a.step1'), t('a.step2'), t('a.step3'), t('a.step4'), t('a.step5')];
  const fix = (n: number, id: string) => { goTo(n); window.setTimeout(() => document.getElementById(id)?.focus()); };
  return (
    <div className="idea-submit">
      <header className="idea-submit-hero"><p className="section-eyebrow">{tr(byId(db.themes, call.theme_id)!.name)} · {call.id}</p><h1>{call.version.translations[locale].title}</h1><p>{t('c.deadline')}: {dateTime(call.version.closes_at)}</p></header>
      <div className="idea-submit-body">
        <nav className="idea-submit-progress" aria-label={t('a.form')}>{steps.map((s,i)=><button key={s} type="button" aria-current={i===step?'step':undefined} className={i===step?'current':i<visited?'seen':''} onClick={()=>goTo(i)}><span>{i+1}</span><b>{s}</b></button>)}</nav>
        <section className="idea-submit-form" aria-labelledby="idea-step-title">
          <div className="idea-submit-head"><p className="section-eyebrow">STEP {step+1} OF 5</p><h2 id="idea-step-title">{steps[step]}</h2><button className="v3-pill secondary dark" type="button" onClick={save}>{t('a.saveDraft')}</button></div>
          {step===0&&<TeamStep members={input.members} onChange={(members)=>patch({members})}/>} 
          {step===1&&<><div><Button variant="quiet" onClick={()=>patch({answers:SAMPLE[locale]})}>{t('a.sample')}</Button></div><ProposalFields fields={fields} answers={input.answers} onChange={(answers)=>patch({answers})} showErrors={visited>1}/></>}
          {step===2&&<DocumentsStep documents={input.documents} onChange={(documents)=>patch({documents})}/>} 
          {step===3&&<><p>{call.version.translations[locale].terms}</p><Checkbox id="f-consent" label={t('a.consent')} checked={input.consent} onChange={(consent)=>patch({consent})}/></>}
          {step===4&&<CheckStep fields={fields} answers={input.answers} consent={input.consent} onFix={fix}/>} 
          <div className="idea-submit-nav">{step>0&&<button className="v3-pill secondary dark" type="button" onClick={()=>goTo(step-1)}>{t('c.back')}</button>}<span/>{step<4?<button className="v3-pill primary" type="button" onClick={()=>goTo(step+1)}>{t('c.next')}</button>:<button className="v3-pill primary" type="button" disabled={!complete} onClick={submit}>{t('a.submit')}</button>}</div>
        </section>
      </div>
    </div>
  );
}

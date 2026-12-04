import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MEMBER_STATES, SDGS } from '@/data/resilience';
import { createDraft, getInnovatorRequest, saveInnovatorRequest, type InnovatorRequest } from '@/data/innovator';
import { useI18n } from '@/i18n';

export function InnovatorQualificationPage() {
  const { locale } = useI18n();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const challengeId = params.get('challenge') ?? undefined;
  const existing = getInnovatorRequest();
  const [step, setStep] = useState(existing?.status === 'revision_requested' ? 1 : 0);
  const [form, setForm] = useState<InnovatorRequest>(() => existing && existing.status !== 'approved' ? { ...existing, challengeId: challengeId ?? existing.challengeId } : createDraft('', challengeId));
  const [error, setError] = useState('');
  const patch = (key: keyof InnovatorRequest, value: unknown) => setForm(v => ({ ...v, [key]: value }));

  useEffect(() => { if (form.status === 'approved') navigate(`/${locale}/innovator-status`, { replace: true }); }, [form.status, locale, navigate]);

  const next = () => {
    setError('');
    if (step === 0 && (!form.fullName.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(form.email) || !form.country)) { setError('Complete full name, professional email and country.'); return; }
    if (step === 1 && (!form.organizationType || !form.organizationName.trim() || !form.position.trim())) { setError('Complete organization type, organization name and professional function.'); return; }
    setStep(v => v + 1);
  };
  const save = () => { saveInnovatorRequest({ ...form, status: form.status === 'revision_requested' ? 'revision_requested' : 'draft' }); setError('Draft saved in this browser.'); };
  const submit = () => {
    if (!form.fullName || !form.organizationName || !form.email || !form.position) { setError('Complete the required profile fields before submitting.'); return; }
    saveInnovatorRequest({ ...form, status: 'pending', submittedAt: new Date().toISOString(), reviewNote: '' });
    navigate(`/${locale}/innovator-status`);
  };

  return <main className="innovator-qualification">
    <header className="innovator-qualification-hero"><p className="section-eyebrow">INNOVATOR QUALIFICATION · DEMONSTRATION</p><h1>Become an Innovator.</h1><p>Connect your expertise with real development challenges and contribute to a shared future.</p></header>
    <div className="innovator-qualification-body">
      <aside><p className="section-eyebrow">QUALIFICATION JOURNEY</p>{['Professional identity','Organization profile','Review & submit'].map((label, i) => <button type="button" key={label} className={step === i ? 'active' : i < step ? 'complete' : ''} onClick={() => i <= step && setStep(i)}><span>{i + 1}</span><strong>{label}</strong></button>)}</aside>
      <section className="innovator-qualification-form">
        {step === 0 && <><p className="section-eyebrow">STEP 1 OF 3</p><h2>Professional identity</h2><div className="innovator-fields"><label>Full name<input value={form.fullName} onChange={e => patch('fullName', e.target.value)} /></label><label>Professional email<input type="email" value={form.email} onChange={e => patch('email', e.target.value)} /></label><label>Country<select value={form.country} onChange={e => patch('country', e.target.value)}><option value="">Select country</option>{MEMBER_STATES.map(c => <option key={c.iso3} value={c.iso3}>{c.name}</option>)}</select></label></div></>}
        {step === 1 && <><p className="section-eyebrow">STEP 2 OF 3</p><h2>Organization profile</h2><div className="innovator-fields"><label>Organization type<select value={form.organizationType} onChange={e => patch('organizationType', e.target.value)}><option value="">Select type</option>{['Organization','Institution','Government / Public authority','Company','University / Research Center','Startup'].map(v => <option key={v}>{v}</option>)}</select></label><label>Organization name<input value={form.organizationName} onChange={e => patch('organizationName', e.target.value)} /></label><label>Position / Professional function<input value={form.position} onChange={e => patch('position', e.target.value)} /></label><label>Department (optional)<input value={form.department} onChange={e => patch('department', e.target.value)} /></label><label>Website (optional)<input value={form.website} onChange={e => patch('website', e.target.value)} /></label><label>Areas of expertise (optional)<input value={form.expertise} onChange={e => patch('expertise', e.target.value)} /></label><fieldset><legend>Relevant SDG interests (optional)</legend><div className="innovator-sdg-list">{SDGS.map(s => <label key={s.n}><input type="checkbox" checked={form.sdgs.includes(String(s.n))} onChange={e => patch('sdgs', e.target.checked ? [...form.sdgs, String(s.n)] : form.sdgs.filter(n => n !== String(s.n)))} />SDG {s.n}</label>)}</div></fieldset></div></>}
        {step === 2 && <><p className="section-eyebrow">STEP 3 OF 3</p><h2>Review & submit</h2><dl className="innovator-summary"><div><dt>Name</dt><dd>{form.fullName}</dd></div><div><dt>Email</dt><dd>{form.email}</dd></div><div><dt>Country</dt><dd>{MEMBER_STATES.find(c => c.iso3 === form.country)?.name ?? form.country}</dd></div><div><dt>Organization</dt><dd>{form.organizationName} · {form.organizationType}</dd></div><div><dt>Position</dt><dd>{form.position}</dd></div></dl><label className="innovator-motivation">Short motivation (optional)<textarea value={form.motivation} onChange={e => patch('motivation', e.target.value)} rows={5} /></label><label className="innovator-consent"><input type="checkbox" required />I confirm that this professional profile is accurate.</label><label className="innovator-consent"><input type="checkbox" required />I accept the existing privacy declarations for this demonstration.</label></>}
        {error && <p className="innovator-error" role="alert">{error}</p>}
        <div className="innovator-actions">{step > 0 && <button className="v3-pill secondary dark" type="button" onClick={() => setStep(v => v - 1)}><ArrowLeft /> Previous</button>}<button className="v3-pill secondary dark" type="button" onClick={save}>Save draft</button>{step < 2 ? <button className="v3-pill primary" type="button" onClick={next}>Next <ArrowRight /></button> : <button className="v3-pill primary" type="button" onClick={submit}>Submit my request <ArrowUpRight /></button>}</div>
      </section>
    </div>
  </main>;
}

export function InnovatorStatusPage() {
  const { locale } = useI18n();
  const navigate = useNavigate();
  const request = getInnovatorRequest();
  if (!request) return <main className="innovator-status"><h1>Your Innovator journey</h1><a className="v3-pill primary" href={`/${locale}/become-an-innovator`}>Begin qualification <ArrowUpRight /></a></main>;
  const statusLabel = request.status === 'pending' ? 'Awaiting review' : request.status === 'revision_requested' ? 'Revision requested' : request.status === 'approved' ? 'Approved Innovator' : request.status === 'rejected' ? 'Request rejected' : 'Draft';
  const stages = ['Account created','Professional profile submitted','Application under review','Qualification decision','Innovator access activated'];
  const done = request.status === 'draft' ? 1 : request.status === 'pending' ? 3 : request.status === 'revision_requested' ? 2 : 5;
  return <main className="innovator-status"><header><p className="section-eyebrow">INNOVATOR QUALIFICATION · DEMONSTRATION</p><h1>{request.status === 'approved' ? 'Welcome to the innovation ecosystem.' : 'Your journey starts here.'}</h1><p>{request.status === 'approved' ? 'You are now an approved Innovator.' : request.status === 'rejected' ? 'Your request was not approved.' : request.status === 'revision_requested' ? 'The Innovation Manager requested changes.' : 'Your request to become an Innovator is awaiting review.'}</p></header><div className="innovator-status-grid"><aside><p className="section-eyebrow">REQUEST</p><dl><div><dt>Reference</dt><dd>{request.id}</dd></div><div><dt>Status</dt><dd>{statusLabel}</dd></div><div><dt>Submitted</dt><dd>{request.submittedAt ? new Date(request.submittedAt).toLocaleDateString() : 'Not submitted'}</dd></div></dl>{request.reviewNote && <p className="innovator-review-note">{request.reviewNote}</p>}<button className="v3-pill primary" type="button" onClick={() => navigate(request.status === 'approved' ? `/${locale}/challenges` : `/${locale}/become-an-innovator${request.challengeId ? `?challenge=${request.challengeId}` : ''}`)}>{request.status === 'approved' ? 'Explore challenges' : request.status === 'revision_requested' ? 'Update my request' : 'Continue qualification'} <ArrowUpRight /></button></aside><section><p className="section-eyebrow">QUALIFICATION PROGRESS</p><ol>{stages.map((label, i) => <li key={label} className={i + 1 < done ? 'complete' : i + 1 === done ? 'current' : ''}><span>{i + 1}</span><strong>{label}</strong></li>)}</ol></section></div></main>;
}

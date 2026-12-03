import type { Answers, AppUser, Call, CallTranslation, CloseReason, Database, L10n, Locale, Organization, SubmissionStatus } from '@/domain/types';
import { ICESCO_2026_CHALLENGES, icescoChallengeId } from '@/data/icesco-2026';

export const SCHEMA = 1;
/** Adds local-only application records for every imported challenge, idempotently and without deadlines. */
export function ensureIcescoDemoCalls(db: Database): Database {
  const template = db.calls.find((item) => item.id === 'c-ai') ?? db.calls[0];
  if (!template) return db;
  for (const challenge of ICESCO_2026_CHALLENGES) {
    const id = icescoChallengeId(challenge);
    const existing = db.calls.find((item) => item.id === id);
    if (existing) {
      if (existing.demo_source_id === id) existing.version.appeal_days = 0;
      continue;
    }
    const demo = structuredClone(template);
    demo.id = id; demo.demo_source_id = id; demo.status = 'open'; demo.geography = 'all';
    demo.version.opens_at = ''; demo.version.closes_at = ''; demo.version.appeal_days = 0;
    demo.version.translations = Object.fromEntries((['en', 'fr', 'ar'] as Locale[]).map((locale) => [locale, {
      title: challenge.title, summary: challenge.description, criteria: '', terms: '', status: 'approved',
    }])) as Record<Locale, CallTranslation>;
    db.calls.push(demo);
  }
  return db;
}
const L = (en: string, fr: string, ar: string): L10n => ({ en, fr, ar });

/** Representative, explicitly fictional applicant examples for the browser-only experience. */
export function ensureIcescoDemoApplications(db: Database): Database {
  const seededRevision = db.revision_requests.find((request) => request.submission_id === 'demo-icesco-revision' && request.changes === 'Fictional revision instructions for UI preview.');
  if (seededRevision) delete seededRevision.due_at;
  const examples: { id: string; title: string; status: SubmissionStatus; challengeIndex: number; closeReason?: CloseReason }[] = [
    { id: 'demo-icesco-review', title: 'DEMO — Poverty-line vulnerability and local assistance pathways', status: 'review', challengeIndex: 0 },
    { id: 'demo-icesco-revision', title: 'DEMO — At-risk household support across the higher poverty line', status: 'revision_requested', challengeIndex: 1 },
    { id: 'demo-icesco-selected', title: 'DEMO — Crisis-sensitive poverty data and response planning', status: 'approved', challengeIndex: 2 },
    { id: 'demo-icesco-closed', title: 'DEMO — Closing household survey coverage gaps', status: 'closed', challengeIndex: 3, closeReason: 'not_shortlisted' },
    { id: 'demo-icesco-draft', title: 'DEMO — Climate-smart smallholder agriculture', status: 'draft', challengeIndex: 4 },
  ];
  const now = new Date().toISOString();
  for (const [index, item] of examples.entries()) {
    if (db.submissions.some(row => row.id === item.id)) continue;
    const callId = icescoChallengeId(ICESCO_2026_CHALLENGES[item.challengeIndex]);
    const versionId = `${item.id}-v1`;
    db.submissions.push({ id: item.id, reference: `DEMO-ICESCO-${String(index + 1).padStart(2, '0')}`, call_id: callId, lead_user_id: 'u-applicant', organization_id: 'o-atlas', original_locale: 'en', status: item.status, close_reason: item.closeReason, current_version_id: versionId });
    db.submission_versions.push({ id: versionId, submission_id: item.id, number: 1, answers: { title: item.title, problem: 'Fictional demonstration proposal for interface testing.', solution: 'Fictional prototype concept co-designed with the affected community.', beneficiaries: 'Fictional example beneficiaries.', evidence: 'Example evaluation approach for UI testing only.', budget: 'Planning assumptions omitted in this fictional preview.' }, documents: [], consent: true, submitted_at: item.status === 'draft' ? undefined : now });
    const paths: SubmissionStatus[] = item.status === 'review' ? ['draft','completeness_check','eligibility','assignment','review'] : item.status === 'revision_requested' ? ['draft','completeness_check','eligibility','assignment','review','revision_requested'] : item.status === 'approved' ? ['draft','completeness_check','eligibility','assignment','review','panel','due_diligence','decision','approved'] : item.status === 'closed' ? ['draft','completeness_check','closed'] : ['draft'];
    paths.slice(1).forEach((to, i) => db.state_transitions.push({ id: `${item.id}-tr-${i}`, object_type: 'submission', object_id: item.id, from_status: paths[i], to_status: to, actor_id: 'u-programme', reason: 'Fictional seeded UI demonstration event.', occurred_at: now }));
    if (item.status === 'revision_requested') db.revision_requests.push({ id: `${item.id}-request`, submission_id: item.id, source_version_id: versionId, changes: 'Fictional revision instructions for UI preview.', target_stage: 'review', status: 'open' });
    if (item.status === 'approved') db.decisions.push({ id: `${item.id}-decision`, submission_version_id: versionId, outcome: 'approved', reason: 'Fictional outcome for interface testing.', authority: 'Demo workflow only', conditions: '', decided_by: 'u-programme', decided_at: now });
  }
  return db;
}
const DAY = 86400000;

const countries: [string, L10n][] = [
  ['ma', L('Morocco', 'Maroc', 'المغرب')], ['sn', L('Senegal', 'Sénégal', 'السنغال')], ['jo', L('Jordan', 'Jordanie', 'الأردن')],
  ['my', L('Malaysia', 'Malaisie', 'ماليزيا')], ['tn', L('Tunisia', 'Tunisie', 'تونس')], ['uz', L('Uzbekistan', 'Ouzbékistan', 'أوزبكستان')],
];
const orgs: Organization[] = [
  { id: 'o-atlas', name: 'Atlas Learning Lab', type: 'ngo', country_id: 'ma' },
  { id: 'o-teranga', name: 'Université Teranga', type: 'university', country_id: 'sn' },
  { id: 'o-petra', name: 'مختبر البتراء للابتكار', type: 'ngo', country_id: 'jo' },
  { id: 'o-melati', name: 'Melati Institute', type: 'university', country_id: 'my' },
  { id: 'o-jasmin', name: 'Centre Jasmin', type: 'public', country_id: 'tn' },
  { id: 'o-silk', name: 'Silk Road Education Centre', type: 'public', country_id: 'uz' },
  { id: 'o-host', name: 'Platform secretariat', type: 'public', country_id: 'ma' },
];
const users: AppUser[] = [
  { id: 'u-applicant', display_name: 'Salma Idrissi', organization_id: 'o-atlas', view: 'applicant' },
  { id: 'u-secretariat', display_name: 'Omar Diallo', organization_id: 'o-host', view: 'secretariat' },
  { id: 'u-reviewer', display_name: 'Leila Haddad', organization_id: 'o-petra', view: 'reviewer', expertise: 'Inclusive education', languages: ['ar', 'en', 'fr'] },
  { id: 'u-rev2', display_name: 'Amadou Sarr', organization_id: 'o-teranga', view: 'reviewer', expertise: 'Education technology', languages: ['fr', 'en'] },
  { id: 'u-rev3', display_name: 'Nur Aisyah', organization_id: 'o-melati', view: 'reviewer', expertise: 'Evaluation methods', languages: ['en'] },
  { id: 'u-programme', display_name: 'Yasmine Benali', organization_id: 'o-host', view: 'programme' },
  { id: 'u-leadership', display_name: 'Karim Mansour', organization_id: 'o-host', view: 'leadership' },
  { id: 'u-admin', display_name: 'Rania Saleh', organization_id: 'o-host', view: 'admin' },
];
const form_definition = [
  { key: 'title', label: L('Proposal title', 'Titre de la proposition', 'عنوان المقترح'), help: L('A short name reviewers will recognize.', 'Un nom court, facile à reconnaître.', 'اسم قصير يسهل على المحكّمين تمييزه.'), min: 5 },
  { key: 'problem', label: L('Problem', 'Problème', 'المشكلة'), help: L('Used to judge relevance to the call.', "Sert à juger la pertinence par rapport à l'appel.", 'يُستخدم لتقييم الصلة بالدعوة.'), min: 20 },
  { key: 'solution', label: L('Proposed solution', 'Solution proposée', 'الحل المقترح'), help: L('What will you do, and what is new about it?', 'Que ferez-vous et en quoi est-ce nouveau ?', 'ماذا ستفعلون وما الجديد فيه؟'), min: 20 },
  { key: 'beneficiaries', label: L('Who benefits', 'Bénéficiaires', 'المستفيدون'), help: L('Do not include personal data.', "N'indiquez aucune donnée personnelle.", 'لا تُدرجوا بيانات شخصية.'), min: 10 },
  { key: 'evidence', label: L('How you will know it works', 'Comment vous saurez que cela fonctionne', 'كيف ستعرفون أنه ناجح'), help: L('Used to judge the evidence plan.', 'Sert à juger le plan de preuves.', 'يُستخدم لتقييم خطة الأدلة.'), min: 20 },
  { key: 'budget', label: L('Time and resources', 'Durée et ressources', 'المدة والموارد'), help: L('A range is enough at this stage.', 'Une fourchette suffit à ce stade.', 'يكفي نطاق تقديري في هذه المرحلة.'), min: 10 },
];
const checklist = [
  { id: 'country', label: L('Organization is based in an eligible country', "L'organisation est dans un pays éligible", 'المؤسسة في بلد مؤهل') },
  { id: 'theme', label: L('Proposal addresses the theme of the call', "La proposition répond au thème de l'appel", 'المقترح يعالج موضوع الدعوة') },
  { id: 'consent', label: L('Terms and consent are recorded', 'Conditions et consentement enregistrés', 'الشروط والموافقة مسجلة') },
];
const rubric = [
  { id: 'relevance', label: L('Relevance and public value', 'Pertinence et valeur publique', 'الصلة والقيمة العامة'), weight: 30, max_score: 5 },
  { id: 'inclusion', label: L('Inclusion and equity', 'Inclusion et équité', 'الشمول والإنصاف'), weight: 25, max_score: 5 },
  { id: 'feasibility', label: L('Feasibility', 'Faisabilité', 'قابلية التنفيذ'), weight: 25, max_score: 5 },
  { id: 'evidence', label: L('Evidence plan', 'Plan de preuves', 'خطة الأدلة'), weight: 20, max_score: 5 },
];
const CRITERIA = L('Relevance 30%, inclusion 25%, feasibility 25%, evidence plan 20%.', 'Pertinence 30 %, inclusion 25 %, faisabilité 25 %, plan de preuves 20 %.', 'الصلة 30٪، الشمول 25٪، قابلية التنفيذ 25٪، خطة الأدلة 20٪.');
const TERMS = L('Applicants keep ownership of their work. Proposals stay private to the review process.', 'Les candidats restent propriétaires de leurs travaux. Les propositions restent confidentielles.', 'يحتفظ المتقدمون بملكية أعمالهم، وتبقى المقترحات سرية ضمن عملية التقييم.');

export function createSeed(): Database {
  const t0 = Date.now();
  const at = (days: number) => new Date(t0 + days * DAY).toISOString();
  const text = (title: L10n, summary: L10n, approved: boolean) => Object.fromEntries((['en', 'fr', 'ar'] as Locale[]).map((l) => [l, {
    title: title[l], summary: summary[l], criteria: CRITERIA[l], terms: TERMS[l], status: approved || l === 'en' ? 'approved' : 'draft',
  }])) as Record<Locale, CallTranslation>;
  const call = (id: string, theme_id: string, status: Call['status'], geography: string, opens: number, closes: number, title: L10n, summary: L10n): Call => ({
    id, theme_id, status, geography,
    version: { number: 1, opens_at: at(opens), closes_at: at(closes), min_reviews: 2, appeal_days: 14, form_definition, eligibility_checklist: checklist, rubric, translations: text(title, summary, status !== 'draft' && status !== 'governance_review') },
  });
  const db: Database = {
    schema: SCHEMA, sequence: 100, seeded_at: at(0),
    countries: countries.map(([id, name]) => ({ id, name })), organizations: structuredClone(orgs), app_users: structuredClone(users),
    role_assignments: [
      { id: 'role-1', user_id: 'u-secretariat', role: 'secretariat', scope: 'AI for Inclusive Education', ends_at: at(200), reason: 'Call administration' },
      { id: 'role-2', user_id: 'u-reviewer', role: 'reviewer', scope: 'AI for Inclusive Education', ends_at: at(60), reason: 'Expert panel' },
      { id: 'role-3', user_id: 'u-programme', role: 'programme', scope: 'Education programme', ends_at: at(300), reason: 'Programme owner' },
      { id: 'role-4', user_id: 'u-leadership', role: 'leadership', scope: 'Global', ends_at: at(300), reason: 'Portfolio oversight' },
    ],
    themes: [
      { id: 'education', name: L('Education', 'Éducation', 'التربية') }, { id: 'science', name: L('Science', 'Sciences', 'العلوم') },
      { id: 'culture', name: L('Culture', 'Culture', 'الثقافة') }, { id: 'communication', name: L('Communication', 'Communication', 'الاتصال') },
    ],
    signals: [
      { id: 'sg-1', title: L('Offline AI tools reach schools', "Des outils d'IA hors ligne arrivent à l'école", 'أدوات ذكاء اصطناعي دون اتصال تصل إلى المدارس'), observation: L('Small language tools now run on low-cost devices.', 'De petits outils linguistiques fonctionnent sur des appareils peu coûteux.', 'أدوات لغوية صغيرة تعمل الآن على أجهزة منخفضة التكلفة.'), interpretation: L('Connectivity may become less of a barrier to inclusion.', "La connectivité pourrait devenir un moindre obstacle à l'inclusion.", 'قد يصبح ضعف الاتصال عائقًا أقل أمام الشمول.'), confidence: 'medium', source: 'Fictional workshop note', status: 'accepted' },
      { id: 'sg-2', title: L('Oral archives at risk', 'Archives orales menacées', 'أرشيفات شفوية مهددة'), observation: L('Community recordings are kept on ageing media.', 'Des enregistrements sont conservés sur des supports vieillissants.', 'تُحفظ تسجيلات المجتمعات على وسائط متقادمة.'), interpretation: L('Community-led digitization could be a priority.', 'La numérisation communautaire pourrait être une priorité.', 'قد تكون الرقمنة بقيادة المجتمع أولوية.'), confidence: 'low', source: 'Fictional consultation', status: 'captured' },
    ],
    challenges: [{ id: 'ch-1', title: L('Include every learner', 'Inclure chaque apprenant', 'إشراك كل متعلم'), statement: L('How might affordable AI tools support learners with disabilities in their own language?', "Comment des outils d'IA abordables peuvent-ils aider les apprenants handicapés dans leur langue ?", 'كيف يمكن لأدوات ذكاء اصطناعي ميسورة دعم المتعلمين ذوي الإعاقة بلغتهم؟'), signal_ids: ['sg-1'], call_id: 'c-ai', status: 'approved' }],
    calls: [
      call('c-ai', 'education', 'open', 'all', -40, 35, L('AI for Inclusive Education', "L'IA pour une éducation inclusive", 'الذكاء الاصطناعي من أجل تعليم شامل'), L('Practical AI tools that help learners with disabilities take part fully in school.', "Des outils d'IA concrets pour la pleine participation des élèves handicapés.", 'أدوات عملية تساعد المتعلمين ذوي الإعاقة على المشاركة الكاملة في المدرسة.')),
      call('c-heritage', 'culture', 'open', 'all', -20, 60, L('Living Heritage, Open Memory', 'Patrimoine vivant, mémoire ouverte', 'تراث حي وذاكرة مفتوحة'), L('Community-led ways to record and share oral traditions.', 'Des démarches communautaires pour transmettre les traditions orales.', 'مبادرات مجتمعية لتوثيق التقاليد الشفوية ومشاركتها.')),
      call('c-water', 'science', 'open', 'ma', -10, 18, L('Water Science in Schools', "Les sciences de l'eau à l'école", 'علوم المياه في المدارس'), L('Hands-on experiments that connect pupils with local water questions.', "Des expériences pour relier les élèves aux enjeux locaux de l'eau.", 'تجارب عملية تربط التلاميذ بقضايا المياه المحلية.')),
      call('c-media', 'communication', 'draft', 'all', -1, 75, L('Media Literacy for Young Adults', 'Éducation aux médias pour jeunes adultes', 'التربية الإعلامية للشباب البالغين'), L('New ways for adults aged 18 to 25 to check what they read online.', "Aider les 18-25 ans à vérifier ce qu'ils lisent en ligne.", 'طرق جديدة تساعد من هم بين 18 و25 عامًا على التحقق مما يقرؤونه.')),
      call('c-climate', 'science', 'governance_review', 'all', -2, 80, L('Climate Classrooms', 'Classes pour le climat', 'فصول المناخ'), L('Field activities and open data for teaching climate science.', 'Activités de terrain et données ouvertes pour enseigner le climat.', 'أنشطة ميدانية وبيانات مفتوحة لتدريس علوم المناخ.')),
    ],
    submissions: [], submission_members: [], submission_versions: [], eligibility_checks: [], review_assignments: [], conflict_declarations: [], reviews: [], panel_records: [], due_diligence: [], decisions: [], revision_requests: [], appeals: [],
    initiatives: [
      { id: 'i-signs', title: 'Sign language video dictionary', theme_id: 'education', country_id: 'tn', objectives: 'Create a shared school vocabulary in sign language with deaf teachers.', owner_id: 'u-programme', status: 'active', next_review_at: at(20) },
      { id: 'i-oral', title: 'Village story archive', theme_id: 'culture', country_id: 'sn', objectives: 'Record oral histories with community consent and shared stewardship.', owner_id: 'u-programme', status: 'scale_review', next_review_at: at(5) },
    ],
    milestones: [
      { id: 'ms-1', initiative_id: 'i-signs', title: 'Vocabulary agreed with deaf teachers', due_at: at(-30), completed_at: at(-33) },
      { id: 'ms-2', initiative_id: 'i-signs', title: 'First 300 videos recorded', due_at: at(-4) },
      { id: 'ms-3', initiative_id: 'i-oral', title: 'Consent protocol approved', due_at: at(-50), completed_at: at(-52) },
    ],
    risks: [{ id: 'rk-1', initiative_id: 'i-signs', description: 'Too few trained camera operators', likelihood: 'high', impact: 'high', treatment: 'Train two teachers per school' }],
    indicators: [{ id: 'in-1', initiative_id: 'i-signs', name: 'Words available in video', level: 'output', unit: 'words', baseline: 0, target: 1000, current: 240, source: 'Project register', method: 'Count of approved videos', limitation: 'Does not show classroom use' }],
    content_items: [
      { id: 'ct-1', type: 'method', title: L('Framing a useful challenge', 'Formuler un défi utile', 'صياغة تحدٍّ مفيد'), body: L('Name who is affected, what is known, and what would count as progress. Keep the solution open.', "Précisez qui est concerné, ce que l'on sait et ce qui serait un progrès. Laissez la solution ouverte.", 'حددوا المتأثرين وما هو معروف وما يُعد تقدمًا، واتركوا الحل مفتوحًا.') },
      { id: 'ct-2', type: 'method', title: L('Horizon scanning basics', 'Bases de la veille prospective', 'أساسيات استشراف الأفق'), body: L('Record what you observed separately from what you think it means. Note the source and your confidence.', 'Séparez ce que vous observez de ce que vous en déduisez. Notez la source et votre degré de confiance.', 'افصلوا بين ما لاحظتموه وتفسيركم له، وسجلوا المصدر ودرجة الثقة.') },
      { id: 'ct-3', type: 'case', title: L('Recording with consent', 'Enregistrer avec consentement', 'التسجيل بموافقة'), body: L('A fictional example of communities deciding what can be shared publicly.', 'Un exemple fictif de communautés qui décident de ce qui peut être partagé.', 'مثال خيالي لمجتمعات تقرر ما يمكن مشاركته علنًا.') },
      { id: 'ct-4', type: 'outcome', title: L('What a stopped pilot taught us', "Ce qu'un pilote arrêté nous a appris", 'ما تعلمناه من تجربة متوقفة'), body: L('A fictional pilot ended early because training time was underestimated. The method was reused elsewhere.', "Un pilote fictif s'est arrêté tôt, la formation ayant été sous-estimée. La méthode a été réutilisée.", 'توقفت تجربة خيالية مبكرًا لسوء تقدير وقت التدريب، ثم أُعيد استخدام المنهج.') },
    ],
    directory_profiles: [
      { id: 'dp-1', name: 'Nur Aisyah', kind: 'expert', expertise: L('Evaluation methods', "Méthodes d'évaluation", 'مناهج التقييم'), country_id: 'my', languages: ['en'] },
      { id: 'dp-2', name: 'Université Teranga', kind: 'partner', expertise: L('Education technology', 'Technologies éducatives', 'تكنولوجيا التعليم'), country_id: 'sn', languages: ['fr', 'en'] },
      { id: 'dp-3', name: 'Centre Jasmin', kind: 'partner', expertise: L('Sign language', 'Langue des signes', 'لغة الإشارة'), country_id: 'tn', languages: ['ar', 'fr'] },
    ],
    state_transitions: [], audit_events: [], notifications: [],
  };

  const PATH: SubmissionStatus[] = ['draft', 'completeness_check', 'eligibility', 'assignment', 'review', 'panel', 'due_diligence', 'decision', 'approved'];
  const addSubmission = (n: number, org: string, lead: string, title: string, status: SubmissionStatus, callId: string, locale: Locale, age: number, close?: { reason: CloseReason; from: SubmissionStatus; text: string }) => {
    const id = `s-${n}`; const vid = `${id}-v1`;
    const generic: Answers = { problem: 'Some learners and communities are not reached by existing services.', solution: 'A small pilot designed and tested with the people concerned.', beneficiaries: 'Around 300 people in the first year.', evidence: 'Baseline, follow-up and interviews over two school terms.', budget: 'Twelve months, 40,000 to 60,000 USD.' };
    db.submissions.push({ id, reference: `INN-0${n}`, call_id: callId, lead_user_id: lead, organization_id: org, original_locale: locale, status, close_reason: close?.reason, current_version_id: vid });
    db.submission_versions.push({ id: vid, submission_id: id, number: 1, answers: { title, ...generic }, documents: ['project-plan.pdf'], consent: true, submitted_at: at(-age - 8) });
    const last = close?.from ?? status;
    const steps = PATH.slice(0, PATH.indexOf(last) + 1);
    if (close) steps.push('closed');
    steps.slice(1).forEach((to, i) => {
      const occurred_at = at(-age - (steps.length - 2 - i));
      const actor_id = to === 'completeness_check' ? lead : ['eligibility', 'assignment', 'review'].includes(to) ? 'u-secretariat' : 'u-programme';
      const reason = to === 'closed' ? close!.text : 'sys:seed';
      db.state_transitions.push({ id: `tr-${n}-${i}`, object_type: 'submission', object_id: id, from_status: steps[i], to_status: to, actor_id, reason, occurred_at });
      db.audit_events.push({ id: `au-${n}-${i}`, actor_id, action: `submission.${to}`, object_id: id, reason, occurred_at });
    });
    const reached = (x: SubmissionStatus) => steps.includes(x);
    if (reached('review')) ['u-rev2', 'u-rev3'].forEach((rid, i) => {
      if (status === 'review' && i === 1) rid = 'u-reviewer';
      const done = rid !== 'u-reviewer'; const aid = `ra-${n}-${i}`;
      db.review_assignments.push({ id: aid, submission_version_id: vid, reviewer_id: rid, status: done ? 'submitted' : 'invited', due_at: at(5) });
      if (!done) return;
      db.conflict_declarations.push({ id: `cd-${n}-${i}`, review_assignment_id: aid, has_conflict: false, explanation: '', declared_at: at(-age - 2) });
      const base = n === 2 ? 2 : 4;
      db.reviews.push({ id: `rv-${n}-${i}`, review_assignment_id: aid, scores: { relevance: base, inclusion: base - i, feasibility: base - 1, evidence: base - 1 + i }, comment: n === 2 ? 'The need is real, but the evidence plan is thin and the local partner is not confirmed.' : 'Clear need and realistic scope.', recommendation: n === 2 ? 'decline' : 'shortlist', submitted_at: at(-age) });
    });
    if (reached('decision')) db.due_diligence.push({ id: `dd-${n}`, submission_version_id: vid, feasibility: 'Feasible with the named partner.', risks: 'Staff turnover in schools.', resource_estimate: '50,000 USD', completed_at: at(-age) });
  };
  addSubmission(2, 'o-atlas', 'u-applicant', 'Classroom captions in local languages', 'panel', 'c-ai', 'en', 3);
  const rows: [string, string, string, SubmissionStatus, string, Locale, number][] = [
    ['o-teranga', 'x1', 'Dictée vocale pour élèves dyslexiques', 'review', 'c-ai', 'fr', 2],
    ['o-petra', 'x2', 'لوحة تواصل للمتعلمين غير الناطقين', 'completeness_check', 'c-ai', 'ar', 1],
    ['o-melati', 'x3', 'Adaptive maths practice without internet', 'eligibility', 'c-ai', 'en', 4],
    ['o-jasmin', 'x4', 'Lecteur de partitions en braille', 'due_diligence', 'c-heritage', 'fr', 6],
    ['o-silk', 'x5', 'Story maps by rural students', 'assignment', 'c-heritage', 'en', 3],
    ['o-teranga', 'x6', 'Griots numériques', 'panel', 'c-heritage', 'fr', 9],
    ['o-petra', 'x7', 'أرشيف الحرف التقليدية', 'decision', 'c-heritage', 'ar', 11],
    ['o-atlas', 'x8', 'Well-water test kits for schools', 'completeness_check', 'c-water', 'en', 2],
    ['o-atlas', 'x9', 'Rain diaries', 'eligibility', 'c-water', 'fr', 5],
    ['o-teranga', 'x10', 'Pictogrammes pour la classe', 'approved', 'c-ai', 'fr', 12],
  ];
  rows.forEach((r, i) => addSubmission(i + 3, ...r));
  const approved = db.submissions.find((s) => s.status === 'approved')!;
  db.decisions.push({ id: 'de-seed', submission_version_id: approved.current_version_id, outcome: 'approved', reason: 'Strong inclusion case and a confirmed partner.', authority: 'Delegated programme authority', conditions: '', decided_by: 'u-programme', decided_at: at(-12) });
  db.initiatives.push({ id: 'i-picto', decision_id: 'de-seed', submission_id: approved.id, title: 'Pictogrammes pour la classe', theme_id: 'education', country_id: 'sn', objectives: 'Tester des pictogrammes avec dix classes.', owner_id: 'u-programme', status: 'planned', next_review_at: at(10) });
  addSubmission(14, 'o-atlas', 'u-applicant', 'Robotics competition travel fund', 'closed', 'c-water', 'en', 4, { reason: 'ineligible', from: 'eligibility', text: 'The proposal funds travel and does not address the theme of the call.' });
  db.notifications.push({ id: 'n-seed', user_id: 'u-applicant', template: 'closed', submission_id: 's-14', created_at: at(-4), read: false });
  db.audit_events.sort((a, b) => a.occurred_at.localeCompare(b.occurred_at));
  ensureIcescoDemoCalls(db);
  ensureIcescoDemoApplications(db);
  return db;
}

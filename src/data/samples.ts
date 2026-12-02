import type { Answers, Locale } from '@/domain/types';

/** Fictional text for the "Fill with sample" button. */
export const SAMPLE: Record<Locale, Answers> = {
  en: {
    title: 'Reading companion for learners with low vision', problem: 'Learners with low vision in rural schools rarely receive accessible reading material in their language of instruction.',
    solution: 'An offline reading tool that turns textbooks into clear speech and large print, co-designed with teachers and learners.', beneficiaries: '600 learners and 45 teachers in twelve rural schools.',
    evidence: 'Compare reading time and comprehension before and after two school terms, with teacher interviews.', budget: 'Twelve months, estimated at 85,000 USD, including training and maintenance.',
  },
  fr: {
    title: 'Compagnon de lecture pour élèves malvoyants', problem: "Les élèves malvoyants des écoles rurales reçoivent rarement des supports de lecture accessibles dans leur langue d'enseignement.",
    solution: 'Un outil hors ligne qui transforme les manuels en parole claire et en gros caractères, conçu avec les enseignants et les élèves.', beneficiaries: '600 élèves et 45 enseignants dans douze écoles rurales.',
    evidence: 'Comparer le temps de lecture et la compréhension avant et après deux trimestres, avec des entretiens.', budget: 'Douze mois, estimés à 85 000 USD, formation et maintenance comprises.',
  },
  ar: {
    title: 'رفيق القراءة للمتعلمين ضعاف البصر', problem: 'نادرًا ما يحصل المتعلمون ضعاف البصر في المدارس الريفية على مواد قراءة ميسّرة بلغة تعليمهم.',
    solution: 'أداة تعمل دون اتصال تحوّل الكتب المدرسية إلى كلام واضح وخط كبير، بتصميم مشترك مع المعلمين والمتعلمين.', beneficiaries: '600 متعلم و45 معلمًا في اثنتي عشرة مدرسة ريفية.',
    evidence: 'مقارنة زمن القراءة والفهم قبل فصلين دراسيين وبعدهما، مع مقابلات مع المعلمين.', budget: 'اثنا عشر شهرًا بتكلفة تقديرية 85,000 دولار، تشمل التدريب والصيانة.',
  },
};

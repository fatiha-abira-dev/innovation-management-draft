import { callOf, latestReviews, userName, weightedScore } from '@/domain/selectors';
import type { Submission } from '@/domain/types';
import { Section } from '@/components/ui/Section';
import { useDb } from '@/hooks/useDb';
import { useI18n } from '@/i18n';

export function ReviewSummary({ submission }: { submission: Submission }) {
  const { t, tr, number } = useI18n();
  const db = useDb();
  const found = latestReviews(db, submission.id);
  const rubric = callOf(db, submission).version.rubric;
  if (!found) return null;
  const scores = found.items.map((i) => weightedScore(i.review, rubric));
  return (
    <Section title={t('d.reviews')}>
      <p className="help">{t('c.version', { n: found.version.number })} · {t('d.spread')}: {number(Math.max(...scores) - Math.min(...scores), { maximumFractionDigits: 0 })}</p>
      {found.items.map(({ assignment, review }, i) => (
        <article key={review.id} className="review-item">
          <h3>{userName(db, assignment.reviewer_id)}</h3>
          <p>{t('r.advisory')}: <strong>{number(scores[i], { maximumFractionDigits: 0 })}/100</strong> · {t(review.recommendation === 'decline' ? 'r.declineRec' : `r.${review.recommendation}`)}</p>
          <ul className="score-list">{rubric.map((c) => <li key={c.id}>{tr(c.label)} <strong><bdi>{review.scores[c.id]}/{c.max_score}</bdi></strong></li>)}</ul>
          <p dir="auto">{review.comment}</p>
        </article>))}
    </Section>
  );
}

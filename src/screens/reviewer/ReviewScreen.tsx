import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { AnswersView } from '@/components/domain/AnswersView';
import { ScoreInput } from '@/components/domain/ScoreInput';
import { NotAvailable } from '@/components/layout/NotAvailable';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Page } from '@/components/ui/Page';
import { Section } from '@/components/ui/Section';
import { Select } from '@/components/ui/Select';
import { StatusTag } from '@/components/ui/StatusTag';
import { saveReview } from '@/data/api';
import { PERSONA } from '@/domain/permissions';
import { byId, callOf, weightedScore } from '@/domain/selectors';
import type { Review, ReviewAssignment } from '@/domain/types';
import { useAction } from '@/hooks/useAction';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';

export function ReviewScreen() {
  const { id } = useParams();
  const a = byId(useDb().review_assignments, id);
  // Content opens only after a declaration of no conflict.
  if (!a || a.reviewer_id !== PERSONA.reviewer || !['cleared', 'submitted'].includes(a.status)) return <NotAvailable />;
  return <ReviewForm key={a.id} assignment={a} />;
}

function ReviewForm({ assignment: a }: { assignment: ReviewAssignment }) {
  const { t, number } = useI18n();
  const { go } = usePath();
  const db = useDb();
  const run = useAction();
  const saved = db.reviews.find((r) => r.review_assignment_id === a.id);
  const [input, setInput] = useState<Pick<Review, 'scores' | 'comment' | 'recommendation'>>({ scores: saved?.scores ?? {}, comment: saved?.comment ?? '', recommendation: saved?.recommendation ?? 'shortlist' });
  const version = byId(db.submission_versions, a.submission_version_id)!;
  const call = callOf(db, byId(db.submissions, version.submission_id)!);
  const locked = a.status === 'submitted';
  return (
    <Page title={version.answers.title} intro={t('c.version', { n: version.number })} actions={<StatusTag status={a.status} />}>
      <div className="split">
        <Section title={t('r.proposal')}><AnswersView version={version} fields={call.version.form_definition} /></Section>
        <Section title={t('r.rubric')}>
          {call.version.rubric.map((c) => <ScoreInput key={c.id} criterion={c} value={input.scores[c.id]} disabled={locked} onChange={(n) => setInput({ ...input, scores: { ...input.scores, [c.id]: n } })} />)}
          <p>{t('r.advisory')}: <strong>{number(weightedScore(input, call.version.rubric), { maximumFractionDigits: 0 })}/100</strong></p>
          <Field multiline disabled={locked} label={t('r.comment')} value={input.comment} onChange={(comment) => setInput({ ...input, comment })} />
          {!locked && <><Select label={t('r.recommend')} value={input.recommendation} onChange={(recommendation) => setInput({ ...input, recommendation })} options={[{ value: 'shortlist', label: t('r.shortlist') }, { value: 'revise', label: t('r.revise') }, { value: 'decline', label: t('r.declineRec') }]} />
            <div className="row"><Button variant="secondary" onClick={() => run(() => saveReview(a.id, input, false), { message: 'c.saved' })}>{t('c.save')}</Button><Button onClick={() => run(() => saveReview(a.id, input, true), { confirm: true, then: () => go('reviews') })}>{t('r.submit')}</Button></div></>}
        </Section>
      </div>
    </Page>
  );
}

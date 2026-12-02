import { assignmentsFor } from '@/domain/selectors';
import type { Database, Review, Submission } from '@/domain/types';
import { mutate } from '../store';
import { audit, find, inDays, moveSubmission, newId, notify, now, require_ } from './core';

const SECRETARIAT = 'u-secretariat';
const REVIEWER = 'u-reviewer';

export const checkSubmission = (id: string, outcome: 'accepted' | 'returned' | 'closed', passed: string[], reason: string) => mutate((db) => {
  const s = find(db.submissions, id);
  require_(s.status === 'completeness_check' || s.status === 'eligibility', 'transition');
  const kind = s.status === 'eligibility' ? 'eligibility' : 'completeness';
  const checklist = find(db.calls, s.call_id).version.eligibility_checklist;
  if (outcome === 'accepted' && kind === 'eligibility') require_(checklist.every((c) => passed.includes(c.id)), 'checklist');
  if (outcome !== 'accepted') require_(reason.trim(), 'reason_required');
  if (outcome === 'closed') require_(kind === 'eligibility', 'transition');
  db.eligibility_checks.push({ id: newId(db, 'ec'), submission_version_id: s.current_version_id, kind, passed, outcome, reason, checked_by: SECRETARIAT, created_at: now() });
  if (outcome === 'closed') s.close_reason = 'ineligible';
  const next = outcome === 'returned' ? 'incomplete' : outcome === 'closed' ? 'closed' : kind === 'completeness' ? 'eligibility' : 'assignment';
  moveSubmission(db, s, next, SECRETARIAT, reason || (kind === 'completeness' ? 'sys:complete' : 'sys:eligible'));
  if (outcome === 'returned') notify(db, s, 'incomplete');
  if (outcome === 'closed') notify(db, s, 'closed');
});

/** Seeded reviewers other than the demo persona answer immediately, so a demo needs one live review. */
export function createAssignment(db: Database, s: Submission, reviewer_id: string, due_at: string) {
  const id = newId(db, 'ra');
  const simulated = reviewer_id !== REVIEWER;
  db.review_assignments.push({ id, submission_version_id: s.current_version_id, reviewer_id, status: simulated ? 'submitted' : 'invited', due_at });
  if (!simulated) return;
  db.conflict_declarations.push({ id: newId(db, 'cd'), review_assignment_id: id, has_conflict: false, explanation: '', declared_at: now() });
  const rubric = find(db.calls, s.call_id).version.rubric;
  db.reviews.push({
    id: newId(db, 'rv'), review_assignment_id: id, scores: Object.fromEntries(rubric.map((c, i) => [c.id, i % 2 ? 3 : 4])),
    comment: 'Relevant and well targeted. The cost of teacher training and the measurement plan need more detail.', recommendation: 'shortlist', submitted_at: now(),
  });
}
export const assignReviewers = (id: string, reviewerIds: string[]) => mutate((db) => {
  const s = find(db.submissions, id);
  require_(s.status === 'assignment', 'transition');
  const existing = assignmentsFor(db, s.current_version_id);
  const members = db.submission_members.filter((m) => m.submission_id === id).map((m) => m.name);
  reviewerIds.forEach((rid) => {
    require_(!existing.some((a) => a.reviewer_id === rid), 'transition');
    require_(!members.includes(find(db.app_users, rid).display_name), 'conflict');
  });
  const active = existing.filter((a) => ['cleared', 'invited', 'submitted'].includes(a.status)).length;
  require_(active + reviewerIds.length >= find(db.calls, s.call_id).version.min_reviews, 'min_reviewers');
  reviewerIds.forEach((rid) => createAssignment(db, s, rid, inDays(10)));
  moveSubmission(db, s, 'review', SECRETARIAT, 'sys:assigned');
  advanceWhenReviewed(db, s);
});
export const replaceReviewer = (assignmentId: string, reason: string) => mutate((db) => {
  const a = find(db.review_assignments, assignmentId);
  require_(reason.trim(), 'reason_required');
  require_(a.status === 'invited' || a.status === 'cleared', 'locked');
  a.status = 'replaced';
  const s = find(db.submissions, find(db.submission_versions, a.submission_version_id).submission_id);
  moveSubmission(db, s, 'assignment', SECRETARIAT, reason);
});
function advanceWhenReviewed(db: Database, s: Submission) {
  const list = assignmentsFor(db, s.current_version_id);
  const done = list.filter((a) => a.status === 'submitted').length;
  const waiting = list.some((a) => a.status === 'invited' || a.status === 'cleared');
  if (!waiting && done >= find(db.calls, s.call_id).version.min_reviews) moveSubmission(db, s, 'panel', 'system', 'sys:reviewed');
}
function ownAssignment(db: Database, id: string) {
  const a = find(db.review_assignments, id);
  require_(a.reviewer_id === REVIEWER, 'not_found');
  return { a, s: find(db.submissions, find(db.submission_versions, a.submission_version_id).submission_id) };
}
export const declareConflict = (assignmentId: string, has_conflict: boolean, explanation: string) => mutate((db) => {
  const { a, s } = ownAssignment(db, assignmentId);
  require_(a.status === 'invited', 'locked');
  if (has_conflict) require_(explanation.trim(), 'reason_required');
  db.conflict_declarations.push({ id: newId(db, 'cd'), review_assignment_id: a.id, has_conflict, explanation, declared_at: now() });
  a.status = has_conflict ? 'recused' : 'cleared';
  audit(db, REVIEWER, has_conflict ? 'review.recused' : 'review.cleared', s.id, explanation || 'sys:no_conflict');
  if (has_conflict) moveSubmission(db, s, 'assignment', REVIEWER, 'sys:recused');
});
export const saveReview = (assignmentId: string, input: Pick<Review, 'scores' | 'comment' | 'recommendation'>, submit: boolean) => mutate((db) => {
  const { a, s } = ownAssignment(db, assignmentId);
  require_(a.status === 'cleared' && s.status === 'review', 'locked');
  let review = db.reviews.find((r) => r.review_assignment_id === a.id);
  if (!review) { review = { id: newId(db, 'rv'), review_assignment_id: a.id, ...input }; db.reviews.push(review); }
  Object.assign(review, input);
  if (!submit) return;
  const rubric = find(db.calls, s.call_id).version.rubric;
  require_(rubric.every((c) => Number.isInteger(input.scores[c.id]) && input.scores[c.id] >= 0 && input.scores[c.id] <= c.max_score), 'scores_required');
  require_(input.comment.trim(), 'reason_required');
  review.submitted_at = now();
  a.status = 'submitted';
  audit(db, REVIEWER, 'review.submitted', s.id, 'sys:review_locked');
  advanceWhenReviewed(db, s);
});

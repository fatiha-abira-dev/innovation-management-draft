import type { Criterion, Database, Review, Submission } from './types';

export const byId = <T extends { id: string }>(rows: T[], id?: string) => rows.find((r) => r.id === id);
export const currentVersion = (db: Database, s: Submission) => byId(db.submission_versions, s.current_version_id)!;
export const versionsOf = (db: Database, id: string) => db.submission_versions.filter((v) => v.submission_id === id).sort((a, b) => b.number - a.number);
export const titleOf = (db: Database, s: Submission) => currentVersion(db, s).answers.title || s.reference;
export const organizationOf = (db: Database, id: string) => byId(db.organizations, id)!;
export const userName = (db: Database, id: string) => byId(db.app_users, id)?.display_name ?? '—';
export const callOf = (db: Database, s: Submission) => byId(db.calls, s.call_id)!;
export const historyOf = (db: Database, id: string) => db.state_transitions.filter((t) => t.object_id === id);
export const openRevision = (db: Database, id: string) => db.revision_requests.find((r) => r.submission_id === id && r.status === 'open');
export const initiativeOf = (db: Database, id: string) => db.initiatives.find((i) => i.submission_id === id);

export function closedAt(db: Database, id: string) {
  return historyOf(db, id).findLast((t) => t.to_status === 'closed')?.occurred_at;
}
export function stageSince(db: Database, id: string) {
  return historyOf(db, id).at(-1)?.occurred_at ?? db.seeded_at;
}
export function daysBetween(from: string, to = new Date().toISOString()) {
  return Math.floor((Date.parse(to) - Date.parse(from)) / 86400000);
}
export function appealDeadline(db: Database, s: Submission) {
  const at = closedAt(db, s.id);
  return at ? new Date(Date.parse(at) + callOf(db, s).version.appeal_days * 86400000).toISOString() : undefined;
}
export function canAppeal(db: Database, s: Submission) {
  const deadline = appealDeadline(db, s);
  return s.status === 'closed' && !!s.close_reason && !['declined', 'timed_out'].includes(s.close_reason)
    && !!deadline && deadline > new Date().toISOString() && !db.appeals.some((a) => a.submission_id === s.id);
}
export function assignmentsFor(db: Database, versionId: string) {
  return db.review_assignments.filter((a) => a.submission_version_id === versionId);
}
/** Reviews of the newest version that has any: a revision may re-enter after the review stage. */
export function latestReviews(db: Database, submissionId: string) {
  for (const version of versionsOf(db, submissionId)) {
    const items = assignmentsFor(db, version.id).flatMap((assignment) => {
      const review = db.reviews.find((r) => r.review_assignment_id === assignment.id && r.submitted_at);
      return review ? [{ assignment, review }] : [];
    });
    if (items.length) return { version, items };
  }
  return undefined;
}
export function weightedScore(review: Pick<Review, 'scores'>, rubric: Criterion[]) {
  return rubric.reduce((sum, c) => sum + ((review.scores[c.id] ?? 0) / c.max_score) * c.weight, 0);
}
export function isOverdue(due: string, done?: string) {
  return !done && due < new Date().toISOString();
}

import { canAppeal, openRevision } from '@/domain/selectors';
import type { Answers, Database, Locale, Submission } from '@/domain/types';
import { mutate } from '../store';
import { audit, find, inDays, moveSubmission, newId, notify, now, require_ } from './core';
import { createAssignment } from './evaluation';

const ACTOR = 'u-applicant';
export interface DraftInput { answers: Answers; members: string[]; documents: string[]; consent: boolean }

function own(db: Database, id: string) {
  const s = find(db.submissions, id);
  require_(s.lead_user_id === ACTOR, 'not_found');
  return s;
}
function checkComplete(db: Database, s: Submission, answers: Answers, consent: boolean) {
  const { form_definition } = find(db.calls, s.call_id).version;
  require_(form_definition.every((f) => (answers[f.key] ?? '').trim().length >= f.min), 'incomplete_form');
  require_(consent, 'consent_required');
}
export const saveDraft = (callId: string, id: string | undefined, input: DraftInput, locale: Locale) => mutate((db) => {
  const call = find(db.calls, callId);
  require_(call.status === 'open' && (!call.version.closes_at || call.version.closes_at > now()), 'call_closed');
  let s = id ? own(db, id) : undefined;
  if (!s) {
    const existing = db.submissions.find((row) => row.lead_user_id === ACTOR && row.call_id === callId);
    if (existing?.status === 'draft') return existing.id;
    if (existing) require_(false, 'duplicate_submission');
    const sid = newId(db, 's');
    s = { id: sid, reference: `INN-${100 + db.sequence}`, call_id: callId, lead_user_id: ACTOR, organization_id: 'o-atlas', original_locale: locale, status: 'draft', current_version_id: `${sid}-v1` };
    db.submissions.push(s);
    db.submission_versions.push({ id: `${sid}-v1`, submission_id: sid, number: 1, answers: {}, documents: [], consent: false });
  }
  const submission = s;
  require_(submission.status === 'draft', 'locked');
  Object.assign(find(db.submission_versions, submission.current_version_id), { answers: input.answers, documents: input.documents, consent: input.consent });
  db.submission_members = db.submission_members.filter((m) => m.submission_id !== submission.id);
  input.members.forEach((name) => db.submission_members.push({ id: newId(db, 'm'), submission_id: submission.id, name }));
  return submission.id;
});
export const submitDraft = (id: string) => mutate((db) => {
  const s = own(db, id);
  const version = find(db.submission_versions, s.current_version_id);
  require_(!version.submitted_at, 'locked');
  const call = find(db.calls, s.call_id);
  require_(call.status === 'open' && (!call.version.closes_at || call.version.closes_at > now()), 'call_closed');
  checkComplete(db, s, version.answers, version.consent);
  version.submitted_at = now();
  moveSubmission(db, s, 'completeness_check', ACTOR, 'sys:submitted');
  notify(db, s, 'received');
});
/** Answers a revision request or a completeness notice with a new linked version. */
export const resubmit = (id: string, answers: Answers) => mutate((db) => {
  const s = own(db, id);
  require_(s.status === 'revision_requested' || s.status === 'incomplete', 'locked');
  const previous = find(db.submission_versions, s.current_version_id);
  const request = openRevision(db, id);
  require_(Object.keys(answers).some((k) => answers[k] !== previous.answers[k]), 'no_change');
  checkComplete(db, s, answers, previous.consent);
  if (s.status === 'revision_requested') require_(request && (!request.due_at || request.due_at > now()), 'deadline');
  else { const closesAt = find(db.calls, s.call_id).version.closes_at; require_(!closesAt || closesAt > now(), 'deadline'); }
  const version = { ...previous, id: `${s.id}-v${previous.number + 1}`, number: previous.number + 1, answers, previous_version_id: previous.id, submitted_at: now() };
  db.submission_versions.push(version);
  s.current_version_id = version.id;
  const target = s.status === 'incomplete' ? 'completeness_check' : request!.target_stage;
  moveSubmission(db, s, target, ACTOR, 'sys:resubmitted');
  if (request) request.status = 'answered';
  if (target === 'review') {
    const last = db.review_assignments.filter((a) => a.submission_version_id === previous.id && a.status === 'submitted');
    last.forEach((a) => createAssignment(db, s, a.reviewer_id, inDays(7)));
  }
  notify(db, s, 'received');
});
export const declineRevision = (id: string) => mutate((db) => {
  const s = own(db, id);
  const request = openRevision(db, id);
  require_(request, 'transition');
  request.status = 'declined';
  s.close_reason = 'declined';
  moveSubmission(db, s, 'closed', ACTOR, 'sys:declined');
});
export const withdraw = (id: string) => mutate((db) => moveSubmission(db, own(db, id), 'withdrawn', ACTOR, 'sys:withdrawn'));

export const fileAppeal = (id: string, grounds: string) => mutate((db) => {
  const s = own(db, id);
  require_(canAppeal(db, s), 'appeal_unavailable');
  require_(grounds.trim(), 'reason_required');
  const appealId = newId(db, 'ap');
  db.appeals.push({ id: appealId, submission_id: id, grounds, status: 'filed', filed_at: now() });
  db.state_transitions.push({ id: newId(db, 'tr'), object_type: 'appeal', object_id: appealId, from_status: '—', to_status: 'filed', actor_id: ACTOR, reason: grounds, occurred_at: now() });
  audit(db, ACTOR, 'appeal.filed', id, grounds);
});
export const markNotificationsRead = () => mutate((db) => { db.notifications.forEach((n) => { if (n.user_id === ACTOR) n.read = true; }); });

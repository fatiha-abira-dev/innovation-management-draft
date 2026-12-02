import type { CallStatus, Database, InitiativeStatus, Notification, Submission, SubmissionStatus } from '@/domain/types';
import { CALL_FLOW, INITIATIVE_FLOW, SUBMISSION_FLOW } from '@/domain/workflow';

/** `code` is a key of the `errors` translations. */
export class WorkflowError extends Error {
  constructor(public code: string) { super(code); }
}
export function require_(condition: unknown, code: string): asserts condition {
  if (!condition) throw new WorkflowError(code);
}
export const now = () => new Date().toISOString();
export const inDays = (n: number) => new Date(Date.now() + n * 86400000).toISOString();
export const newId = (db: Database, prefix: string) => `${prefix}-${++db.sequence}`;

export function find<T extends { id: string }>(rows: T[], id: string): T {
  const row = rows.find((r) => r.id === id);
  require_(row, 'not_found');
  return row;
}
export function audit(db: Database, actor_id: string, action: string, object_id: string, reason: string) {
  db.audit_events.push({ id: newId(db, 'au'), actor_id, action, object_id, reason, occurred_at: now() });
}
function record(db: Database, type: 'submission' | 'call' | 'initiative', id: string, from: string, to: string, actor: string, reason: string) {
  require_(reason.trim(), 'reason_required');
  db.state_transitions.push({ id: newId(db, 'tr'), object_type: type, object_id: id, from_status: from, to_status: to, actor_id: actor, reason, occurred_at: now() });
  audit(db, actor, `${type}.${to}`, id, reason);
}
export function moveSubmission(db: Database, s: Submission, to: SubmissionStatus, actor: string, reason: string) {
  require_(SUBMISSION_FLOW[s.status].includes(to), 'transition');
  record(db, 'submission', s.id, s.status, to, actor, reason);
  s.status = to;
}
export function moveCall(db: Database, id: string, to: CallStatus, actor: string, reason: string) {
  const call = find(db.calls, id);
  require_(CALL_FLOW[call.status].includes(to), 'transition');
  record(db, 'call', id, call.status, to, actor, reason);
  call.status = to;
}
export function moveInitiativeRow(db: Database, id: string, to: InitiativeStatus, actor: string, reason: string) {
  const row = find(db.initiatives, id);
  require_(INITIATIVE_FLOW[row.status].includes(to), 'transition');
  record(db, 'initiative', id, row.status, to, actor, reason);
  row.status = to;
  return row;
}
export function notify(db: Database, s: Submission, template: Notification['template']) {
  db.notifications.unshift({ id: newId(db, 'n'), user_id: s.lead_user_id, template, submission_id: s.id, created_at: now(), read: false });
}

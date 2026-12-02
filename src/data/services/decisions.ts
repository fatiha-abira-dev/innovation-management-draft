import type { Database, ReentryStage, Submission } from '@/domain/types';
import { mutate } from '../store';
import { find, inDays, moveSubmission, newId, notify, now, require_ } from './core';

const ACTOR = 'u-programme';

function requestRevision(db: Database, s: Submission, changes: string, target_stage: ReentryStage, days: number, decision_id?: string) {
  require_(changes.trim(), 'reason_required');
  require_(days >= 1, 'deadline_required');
  db.revision_requests.push({ id: newId(db, 'rr'), submission_id: s.id, source_version_id: s.current_version_id, decision_id, changes, due_at: inDays(days), target_stage, status: 'open' });
  moveSubmission(db, s, 'revision_requested', ACTOR, changes);
  notify(db, s, 'revision');
}
export type PanelOutcome = 'shortlist' | 'revise' | 'close';
export const recordPanel = (id: string, outcome: PanelOutcome, minutes: string, dissent: string, target: ReentryStage, days: number) => mutate((db) => {
  const s = find(db.submissions, id);
  require_(s.status === 'panel', 'transition');
  require_(minutes.trim(), 'reason_required');
  db.panel_records.push({ id: newId(db, 'pr'), submission_version_id: s.current_version_id, minutes, dissent, recommendation: outcome, created_at: now() });
  if (outcome === 'shortlist') moveSubmission(db, s, 'due_diligence', ACTOR, minutes);
  if (outcome === 'revise') requestRevision(db, s, minutes, target, days);
  if (outcome === 'close') { s.close_reason = 'not_shortlisted'; moveSubmission(db, s, 'closed', ACTOR, minutes); notify(db, s, 'closed'); }
});
export type DiligenceOutcome = 'feasible' | 'revise' | 'close';
export const recordDueDiligence = (id: string, outcome: DiligenceOutcome, feasibility: string, risks: string, resource_estimate: string, target: ReentryStage, days: number) => mutate((db) => {
  const s = find(db.submissions, id);
  require_(s.status === 'due_diligence', 'transition');
  require_(feasibility.trim(), 'reason_required');
  if (outcome === 'feasible') {
    require_(risks.trim() && resource_estimate.trim(), 'diligence_fields');
    db.due_diligence.push({ id: newId(db, 'dd'), submission_version_id: s.current_version_id, feasibility, risks, resource_estimate, completed_at: now() });
    moveSubmission(db, s, 'decision', ACTOR, feasibility);
  } else if (outcome === 'revise') requestRevision(db, s, feasibility, target, days);
  else { s.close_reason = 'not_feasible'; moveSubmission(db, s, 'closed', ACTOR, feasibility); notify(db, s, 'closed'); }
});
export interface DecisionInput { outcome: 'approved' | 'conditional' | 'rejected' | 'revision'; reason: string; authority: string; conditions: string; owner_id: string; target: ReentryStage; days: number }
export const decide = (id: string, input: DecisionInput) => mutate((db) => {
  const s = find(db.submissions, id);
  require_(s.status === 'decision', 'transition');
  require_(input.reason.trim() && input.authority.trim(), 'decision_fields');
  require_(db.due_diligence.some((d) => d.submission_version_id === s.current_version_id), 'diligence_missing');
  if (input.outcome === 'conditional') require_(input.conditions.trim(), 'conditions_required');
  const decisionId = newId(db, 'de');
  db.decisions.push({ id: decisionId, submission_version_id: s.current_version_id, outcome: input.outcome, reason: input.reason, authority: input.authority, conditions: input.conditions, decided_by: ACTOR, decided_at: now() });
  if (input.outcome === 'revision') return requestRevision(db, s, input.reason, input.target, input.days, decisionId);
  if (input.outcome === 'rejected') {
    s.close_reason = 'rejected';
    moveSubmission(db, s, 'closed', ACTOR, input.reason);
    return notify(db, s, 'closed');
  }
  require_(input.owner_id, 'owner_required');
  moveSubmission(db, s, 'approved', ACTOR, input.reason);
  const answers = find(db.submission_versions, s.current_version_id).answers;
  db.initiatives.push({
    id: newId(db, 'i'), decision_id: decisionId, submission_id: s.id, title: answers.title, theme_id: find(db.calls, s.call_id).theme_id,
    country_id: find(db.organizations, s.organization_id).country_id, objectives: answers.solution, owner_id: input.owner_id, status: 'planned',
    next_review_at: inDays(30), conditions: input.outcome === 'conditional' ? input.conditions : undefined,
  });
  notify(db, s, 'approved');
});

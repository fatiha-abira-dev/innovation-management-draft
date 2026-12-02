import type { CallStatus, InitiativeStatus, SubmissionStatus } from './types';

export const SUBMISSION_FLOW: Record<SubmissionStatus, SubmissionStatus[]> = {
  draft: ['completeness_check', 'withdrawn'],
  completeness_check: ['incomplete', 'eligibility', 'withdrawn'],
  incomplete: ['completeness_check', 'withdrawn'],
  eligibility: ['incomplete', 'assignment', 'closed', 'withdrawn'],
  assignment: ['review', 'withdrawn'],
  review: ['assignment', 'panel', 'withdrawn'],
  panel: ['due_diligence', 'revision_requested', 'closed', 'withdrawn'],
  due_diligence: ['decision', 'revision_requested', 'closed', 'withdrawn'],
  decision: ['revision_requested', 'approved', 'closed', 'withdrawn'],
  revision_requested: ['completeness_check', 'review', 'panel', 'due_diligence', 'closed', 'withdrawn'],
  approved: [], closed: [], withdrawn: [],
};
export const CALL_FLOW: Record<CallStatus, CallStatus[]> = {
  draft: ['governance_review'],
  governance_review: ['draft', 'rejected', 'scheduled'],
  scheduled: ['open'], open: ['paused', 'closed'], paused: ['open'], closed: ['archived'],
  archived: [], rejected: [],
};
export const INITIATIVE_FLOW: Record<InitiativeStatus, InitiativeStatus[]> = {
  planned: ['active'],
  active: ['paused', 'scale_review', 'closed'],
  paused: ['active', 'closed'],
  scale_review: ['active', 'closed'],
  closed: [],
};
export const PIPELINE: SubmissionStatus[] = ['completeness_check', 'eligibility', 'assignment', 'review', 'panel', 'due_diligence', 'decision', 'revision_requested'];

export type PublicStatus = 'draft' | 'received' | 'incomplete' | 'under_review' | 'revision_requested' | 'approved' | 'not_selected' | 'closed' | 'withdrawn';

/** The only status an applicant may see. */
export function publicStatus(status: SubmissionStatus, closeReason?: string): PublicStatus {
  if (status === 'completeness_check') return 'received';
  if (status === 'closed') return closeReason === 'declined' || closeReason === 'timed_out' ? 'closed' : 'not_selected';
  if (['eligibility', 'assignment', 'review', 'panel', 'due_diligence', 'decision'].includes(status)) return 'under_review';
  return status as PublicStatus;
}
export function canWithdraw(status: SubmissionStatus) {
  return SUBMISSION_FLOW[status].includes('withdrawn');
}

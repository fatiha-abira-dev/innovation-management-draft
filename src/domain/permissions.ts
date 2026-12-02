// Demonstration only. The real platform must enforce every rule on the server.
import type { Database, Initiative, Submission, View } from './types';

export const PERSONA: Record<View, string | null> = {
  visitor: null, applicant: 'u-applicant', secretariat: 'u-secretariat', reviewer: 'u-reviewer',
  programme: 'u-programme', leadership: 'u-leadership', admin: 'u-admin',
};
export const HOME: Record<View, string> = {
  visitor: '', applicant: 'app', secretariat: 'secretariat', reviewer: 'reviews',
  programme: 'programme', leadership: 'leadership', admin: 'admin/users',
};
export function ownsSubmission(view: View, submission: Submission) {
  return view === 'applicant' && submission.lead_user_id === PERSONA.applicant;
}
export function canReadInitiative(view: View, initiative: Initiative, db: Database) {
  if (view === 'programme' || view === 'leadership') return true;
  const submission = db.submissions.find((s) => s.id === initiative.submission_id);
  return !!submission && ownsSubmission(view, submission);
}

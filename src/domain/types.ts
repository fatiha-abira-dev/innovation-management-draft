// Names follow docs/database.md so the data can move to FastAPI + PostgreSQL later.
export type Locale = 'en' | 'fr' | 'ar';
export type L10n = Record<Locale, string>;
export type View = 'visitor' | 'applicant' | 'secretariat' | 'reviewer' | 'programme' | 'leadership' | 'admin';

export type SubmissionStatus =
  | 'draft' | 'completeness_check' | 'incomplete' | 'eligibility' | 'assignment' | 'review' | 'panel'
  | 'due_diligence' | 'decision' | 'revision_requested' | 'approved' | 'closed' | 'withdrawn';
export type CallStatus = 'draft' | 'governance_review' | 'scheduled' | 'open' | 'paused' | 'closed' | 'archived' | 'rejected';
export type InitiativeStatus = 'planned' | 'active' | 'paused' | 'scale_review' | 'closed';
export type CloseReason = 'ineligible' | 'not_shortlisted' | 'not_feasible' | 'rejected' | 'declined' | 'timed_out';
export type ReentryStage = 'completeness_check' | 'review' | 'panel' | 'due_diligence';
export type TranslationStatus = 'draft' | 'approved';
export type Answers = Record<string, string>;

export interface Country { id: string; name: L10n }
export interface Organization { id: string; name: string; type: 'university' | 'public' | 'ngo'; country_id: string }
export interface AppUser { id: string; display_name: string; organization_id: string; view: View; expertise?: string; languages?: Locale[] }
export interface RoleAssignment { id: string; user_id: string; role: string; scope: string; ends_at: string; reason: string }
export interface Theme { id: string; name: L10n }
export interface Signal { id: string; title: L10n; observation: L10n; interpretation: L10n; confidence: 'low' | 'medium' | 'high'; source: string; status: 'captured' | 'accepted' }
export interface Challenge { id: string; title: L10n; statement: L10n; signal_ids: string[]; call_id?: string; status: 'draft' | 'approved' }

export interface FormField { key: string; label: L10n; help: L10n; min: number }
export interface Criterion { id: string; label: L10n; weight: number; max_score: number }
export interface CallTranslation { title: string; summary: string; criteria: string; terms: string; status: TranslationStatus }
export interface Call { id: string; theme_id: string; status: CallStatus; geography: 'all' | string; version: CallVersion; demo_source_id?: string }
export interface CallVersion {
  number: number; opens_at: string; closes_at: string; min_reviews: number; appeal_days: number;
  form_definition: FormField[]; eligibility_checklist: { id: string; label: L10n }[];
  rubric: Criterion[]; translations: Record<Locale, CallTranslation>;
}

export interface Submission {
  id: string; reference: string; call_id: string; lead_user_id: string; organization_id: string;
  original_locale: Locale; status: SubmissionStatus; close_reason?: CloseReason; current_version_id: string;
}
export interface SubmissionMember { id: string; submission_id: string; name: string }
export interface SubmissionVersion {
  id: string; submission_id: string; number: number; answers: Answers; documents: string[];
  consent: boolean; previous_version_id?: string; submitted_at?: string;
}
export interface EligibilityCheck { id: string; submission_version_id: string; kind: 'completeness' | 'eligibility'; passed: string[]; outcome: 'accepted' | 'returned' | 'closed'; reason: string; checked_by: string; created_at: string }
export interface ReviewAssignment { id: string; submission_version_id: string; reviewer_id: string; status: 'invited' | 'cleared' | 'recused' | 'submitted' | 'replaced'; due_at: string }
export interface ConflictDeclaration { id: string; review_assignment_id: string; has_conflict: boolean; explanation: string; declared_at: string }
export interface Review { id: string; review_assignment_id: string; scores: Record<string, number>; comment: string; recommendation: 'shortlist' | 'revise' | 'decline'; submitted_at?: string }
export interface PanelRecord { id: string; submission_version_id: string; minutes: string; dissent: string; recommendation: string; created_at: string }
export interface DueDiligence { id: string; submission_version_id: string; feasibility: string; risks: string; resource_estimate: string; completed_at: string }
export interface Decision { id: string; submission_version_id: string; outcome: 'approved' | 'conditional' | 'rejected' | 'revision'; reason: string; authority: string; conditions: string; decided_by: string; decided_at: string }
export interface RevisionRequest { id: string; submission_id: string; source_version_id: string; decision_id?: string; changes: string; due_at?: string; target_stage: ReentryStage; status: 'open' | 'answered' | 'declined' }
export interface Appeal { id: string; submission_id: string; grounds: string; status: 'filed' | 'under_review'; filed_at: string }

export interface Initiative { id: string; decision_id?: string; submission_id?: string; title: string; theme_id: string; country_id: string; objectives: string; owner_id: string; status: InitiativeStatus; next_review_at: string; conditions?: string; learning_note?: string; disposition?: string }
export interface Milestone { id: string; initiative_id: string; title: string; due_at: string; completed_at?: string }
export type RiskLevel = 'low' | 'medium' | 'high';
export interface Risk { id: string; initiative_id: string; description: string; likelihood: RiskLevel; impact: RiskLevel; treatment: string }
export interface Indicator { id: string; initiative_id: string; name: string; level: 'output' | 'outcome' | 'impact'; unit: string; baseline: number; target: number; current?: number; source: string; method: string; limitation: string }

export interface ContentItem { id: string; type: 'method' | 'case' | 'outcome'; title: L10n; body: L10n }
export interface DirectoryProfile { id: string; name: string; kind: 'expert' | 'partner'; expertise: L10n; country_id: string; languages: Locale[] }
export interface StateTransition { id: string; object_type: 'submission' | 'call' | 'initiative' | 'appeal'; object_id: string; from_status: string; to_status: string; actor_id: string; reason: string; occurred_at: string }
export interface AuditEvent { id: string; actor_id: string; action: string; object_id: string; reason: string; occurred_at: string }
export interface Notification { id: string; user_id: string; template: 'received' | 'incomplete' | 'revision' | 'approved' | 'closed'; submission_id: string; created_at: string; read: boolean }

export interface Database {
  schema: number; sequence: number; seeded_at: string;
  countries: Country[]; organizations: Organization[]; app_users: AppUser[]; role_assignments: RoleAssignment[];
  themes: Theme[]; signals: Signal[]; challenges: Challenge[]; calls: Call[];
  submissions: Submission[]; submission_members: SubmissionMember[]; submission_versions: SubmissionVersion[];
  eligibility_checks: EligibilityCheck[]; review_assignments: ReviewAssignment[]; conflict_declarations: ConflictDeclaration[];
  reviews: Review[]; panel_records: PanelRecord[]; due_diligence: DueDiligence[]; decisions: Decision[];
  revision_requests: RevisionRequest[]; appeals: Appeal[]; initiatives: Initiative[]; milestones: Milestone[];
  risks: Risk[]; indicators: Indicator[]; content_items: ContentItem[]; directory_profiles: DirectoryProfile[];
  state_transitions: StateTransition[]; audit_events: AuditEvent[]; notifications: Notification[];
}

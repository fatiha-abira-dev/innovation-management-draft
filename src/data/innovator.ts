export type InnovatorStatus = 'draft' | 'pending' | 'revision_requested' | 'approved' | 'rejected';
export type InnovatorRequest = {
  id: string;
  fullName: string;
  email: string;
  country: string;
  organizationType: string;
  organizationName: string;
  position: string;
  department: string;
  website: string;
  expertise: string;
  sdgs: string[];
  motivation: string;
  status: InnovatorStatus;
  submittedAt?: string;
  updatedAt: string;
  reviewNote: string;
  challengeId?: string;
};

const KEY = 'icesco-innovator-qualification';
const listeners = new Set<() => void>();

export function getInnovatorRequest(): InnovatorRequest | null {
  try { return JSON.parse(localStorage.getItem(KEY) || 'null') as InnovatorRequest | null; } catch { return null; }
}
export function saveInnovatorRequest(request: InnovatorRequest) {
  request.updatedAt = new Date().toISOString();
  localStorage.setItem(KEY, JSON.stringify(request));
  listeners.forEach(listener => listener());
}
export function subscribeInnovator(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export function createDraft(email = '', challengeId?: string): InnovatorRequest {
  return { id: `INN-${Date.now().toString(36).toUpperCase()}`, fullName: '', email, country: '', organizationType: '', organizationName: '', position: '', department: '', website: '', expertise: '', sdgs: [], motivation: '', status: 'draft', updatedAt: new Date().toISOString(), reviewNote: '', challengeId };
}
export function canSubmitIdea(request: InnovatorRequest | null) { return request?.status === 'approved'; }

import type { CallTranslation, Locale } from '@/domain/types';
import { mutate } from '../store';
import { audit, find, moveCall, now, require_ } from './core';

const OWNER = 'u-programme';
const APPROVER = 'u-secretariat';
export type CallText = Omit<CallTranslation, 'status'>;

export const saveCall = (id: string, text: Record<Locale, CallText>, opens_at: string, closes_at: string) => mutate((db) => {
  const call = find(db.calls, id);
  require_(call.status === 'draft', 'locked');
  require_(opens_at && closes_at && opens_at < closes_at, 'dates');
  (Object.keys(text) as Locale[]).forEach((l) => {
    const old = call.version.translations[l];
    const changed = (Object.keys(text[l]) as (keyof CallText)[]).some((k) => text[l][k] !== old[k]);
    call.version.translations[l] = { ...text[l], status: changed ? 'draft' : old.status };
  });
  Object.assign(call.version, { opens_at, closes_at });
  audit(db, OWNER, 'call.saved', id, 'sys:saved');
});
export const requestPublication = (id: string) => mutate((db) => {
  const t = find(db.calls, id).version.translations;
  require_(Object.values(t).every((x) => x.title.trim() && x.summary.trim() && x.criteria.trim() && x.terms.trim()), 'translations_missing');
  moveCall(db, id, 'governance_review', OWNER, 'sys:publication_requested');
});
export const approveTranslation = (id: string, locale: Locale) => mutate((db) => {
  const call = find(db.calls, id);
  require_(call.status === 'governance_review', 'transition');
  call.version.translations[locale].status = 'approved';
  audit(db, APPROVER, `translation.${locale}.approved`, id, 'sys:human_review');
});
export const approveCall = (id: string) => mutate((db) => {
  const call = find(db.calls, id);
  require_(Object.values(call.version.translations).every((t) => t.status === 'approved'), 'translations_unapproved');
  require_(call.version.closes_at > now(), 'dates');
  moveCall(db, id, 'scheduled', APPROVER, 'sys:published');
  if (call.version.opens_at <= now()) moveCall(db, id, 'open', 'system', 'sys:opened');
});
export const returnCall = (id: string, reason: string) => mutate((db) => moveCall(db, id, 'draft', APPROVER, reason));

/** Applies opening and closing dates when the app loads. */
export const applyCallDates = () => mutate((db) => {
  db.calls.forEach((c) => {
    if (c.status === 'scheduled' && c.version.opens_at <= now()) moveCall(db, c.id, 'open', 'system', 'sys:opened');
    if (c.status === 'open' && c.version.closes_at && c.version.closes_at <= now()) moveCall(db, c.id, 'closed', 'system', 'sys:deadline');
  });
});

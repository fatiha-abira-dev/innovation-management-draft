import type { Database } from '@/domain/types';
import { createSeed, ensureIcescoDemoApplications, ensureIcescoDemoCalls, SCHEMA } from './seed';

const KEY = 'innovation-prototype';
const listeners = new Set<() => void>();

function load(): Database {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Database | null;
    if (saved?.schema === SCHEMA) return ensureIcescoDemoApplications(ensureIcescoDemoCalls(saved));
  } catch { /* unreadable or blocked storage: use fresh seed data */ }
  return createSeed();
}
let state = load();

export const getState = () => state;
export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function commit(next: Database) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* demo continues in memory */ }
  listeners.forEach((l) => l());
}
/** Works on a copy: if the action throws, nothing is saved. */
export function mutate<T>(action: (db: Database) => T): T {
  const next = structuredClone(state);
  const result = action(next);
  commit(next);
  return result;
}
export const resetDemo = () => commit(createSeed());
// Keep several open tabs consistent.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) { state = load(); listeners.forEach((l) => l()); }
});

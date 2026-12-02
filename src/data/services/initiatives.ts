import type { Indicator, InitiativeStatus, Risk } from '@/domain/types';
import { mutate } from '../store';
import { audit, find, moveInitiativeRow, newId, now, require_ } from './core';

const ACTOR = 'u-programme';
type New<T> = Omit<T, 'id' | 'initiative_id'>;

export const addMilestone = (id: string, title: string, due: string) => mutate((db) => {
  require_(find(db.initiatives, id).status !== 'closed', 'locked');
  require_(title.trim() && due, 'fields_required');
  db.milestones.push({ id: newId(db, 'ms'), initiative_id: id, title, due_at: new Date(due).toISOString() });
  audit(db, ACTOR, 'milestone.added', id, title);
});
export const completeMilestone = (milestoneId: string) => mutate((db) => {
  const m = find(db.milestones, milestoneId);
  require_(find(db.initiatives, m.initiative_id).status !== 'closed', 'locked');
  m.completed_at = now();
  audit(db, ACTOR, 'milestone.completed', m.initiative_id, m.title);
});
export const addRisk = (id: string, risk: New<Risk>) => mutate((db) => {
  require_(find(db.initiatives, id).status !== 'closed', 'locked');
  require_(risk.description.trim() && risk.treatment.trim(), 'fields_required');
  db.risks.push({ id: newId(db, 'rk'), initiative_id: id, ...risk });
  audit(db, ACTOR, 'risk.added', id, risk.description);
});
export const addIndicator = (id: string, input: New<Indicator>) => mutate((db) => {
  require_(find(db.initiatives, id).status !== 'closed', 'locked');
  require_(input.name.trim() && input.unit.trim() && input.source.trim() && input.method.trim() && input.limitation.trim()
    && Number.isFinite(input.baseline) && Number.isFinite(input.target), 'fields_required');
  db.indicators.push({ id: newId(db, 'in'), initiative_id: id, ...input });
  audit(db, ACTOR, 'indicator.added', id, input.name);
});
export const moveInitiative = (id: string, to: InitiativeStatus, reason: string, disposition = '') => mutate((db) => {
  if (to === 'active' && find(db.initiatives, id).status === 'planned') {
    require_(db.milestones.some((m) => m.initiative_id === id) && db.indicators.some((x) => x.initiative_id === id), 'plan_required');
  }
  if (to === 'closed') require_(disposition, 'disposition_required');
  const row = moveInitiativeRow(db, id, to, ACTOR, reason);
  if (to === 'closed') Object.assign(row, { disposition, learning_note: reason });
});

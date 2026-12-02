import { mutate } from '../store';
import { audit, inDays, newId, require_ } from './core';

export const assignRole = (user_id: string, role: string, scope: string, reason: string) => mutate((db) => {
  require_(reason.trim(), 'reason_required');
  db.role_assignments.push({ id: newId(db, 'role'), user_id, role, scope, reason, ends_at: inDays(180) });
  audit(db, 'u-admin', 'role.assigned', user_id, reason);
});

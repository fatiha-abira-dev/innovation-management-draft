import { userName } from '@/domain/selectors';
import type { StateTransition } from '@/domain/types';
import { useDb } from '@/hooks/useDb';
import { useI18n, type Key } from '@/i18n';

export function Timeline({ items }: { items: StateTransition[] }) {
  const { t, dateTime, reason } = useI18n();
  const db = useDb();
  if (!items.length) return <p className="empty">{t('c.none')}</p>;
  return <ol className="timeline">{items.toReversed().map((i) => <li key={i.id}><strong>{t(`status.${i.to_status}` as Key)}</strong><span className="help">{userName(db, i.actor_id)} · {dateTime(i.occurred_at)}</span><span dir="auto">{reason(i.reason)}</span></li>)}</ol>;
}

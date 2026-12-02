import { useI18n, type Key } from '@/i18n';

const GOOD = ['approved', 'open', 'active', 'submitted', 'cleared', 'accepted'];
const ATTENTION = ['revision_requested', 'incomplete', 'invited', 'governance_review', 'paused', 'scale_review'];
const ENDED = ['closed', 'withdrawn', 'not_selected', 'rejected', 'recused', 'replaced', 'archived'];
export function StatusTag({ status }: { status: string }) {
  const { t } = useI18n();
  const tone = GOOD.includes(status) ? 'good' : ATTENTION.includes(status) ? 'attention' : ENDED.includes(status) ? 'ended' : 'neutral';
  return <span className={`tag ${tone}`}><span className="tag-mark" aria-hidden="true">{{ good: '●', attention: '▲', ended: '■', neutral: '○' }[tone]}</span>{t(`status.${status}` as Key)}</span>;
}

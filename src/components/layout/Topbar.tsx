import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useSession } from '@/app/session';
import { Notifications } from '@/components/domain/Notifications';
import { PERSONA } from '@/domain/permissions';
import { userName } from '@/domain/selectors';
import { useDb } from '@/hooks/useDb';
import { usePath } from '@/hooks/usePath';
import { useI18n } from '@/i18n';
import { LanguageSwitch } from './LanguageSwitch';

export function Topbar() {
  const { t } = useI18n();
  const { go } = usePath();
  const { view } = useSession();
  const [query, setQuery] = useState('');
  const name = userName(useDb(), PERSONA[view] ?? '');
  const search = (e: FormEvent) => { e.preventDefault(); go(`calls?q=${encodeURIComponent(query.trim())}`); };
  return (
    <header className="topbar">
      <form role="search" onSubmit={search}><Search size={18} aria-hidden="true" /><input type="search" aria-label={t('u.searchCalls')} placeholder={t('u.searchCalls')} value={query} onChange={(e) => setQuery(e.target.value)} /></form>
      <LanguageSwitch />
      {view === 'applicant' && <Notifications />}
      {view !== 'visitor' && <div className="persona"><span className="avatar" aria-hidden="true">{name.split(' ').map((p) => p[0]).join('')}</span><div><strong>{name}</strong><span>{t(`view.${view}`)}</span></div></div>}
    </header>
  );
}

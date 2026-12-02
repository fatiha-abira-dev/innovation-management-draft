import { RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSession } from '@/app/session';
import { resetDemo } from '@/data/api';
import { HOME, PERSONA } from '@/domain/permissions';
import type { View } from '@/domain/types';
import { useI18n } from '@/i18n';

/** Demo controls, kept apart from the product interface. */
export function PrototypeBar() {
  const { t, locale } = useI18n();
  const { view, setView } = useSession();
  const navigate = useNavigate();
  const changeView = (v: View) => { setView(v); navigate(`/${locale}/${HOME[v]}`); };
  const reset = () => {
    if (!window.confirm(t('app.resetConfirm'))) return;
    resetDemo(); changeView('visitor');
  };
  return (
    <aside className="proto-bar" aria-label={t('u.demo')}>
      <strong>{t('app.banner')}</strong>
      <label><span>{t('app.viewAs')}</span><select data-testid="view" aria-label={t('app.viewAs')} value={view} onChange={(e) => changeView(e.target.value as View)}>{(Object.keys(PERSONA) as View[]).map((v) => <option key={v} value={v}>{t(`view.${v}`)}</option>)}</select></label>
      <button type="button" onClick={reset} title={t('app.reset')} aria-label={t('app.reset')}><RotateCcw size={17} aria-hidden="true" /></button>
    </aside>
  );
}

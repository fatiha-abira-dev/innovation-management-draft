import { Check, ClipboardCheck, FileText, Gavel, Rocket } from 'lucide-react';
import { useI18n } from '@/i18n';

/** Illustration of the process on the home page. */
export function JourneyPreview() {
  const { t } = useI18n();
  const steps = [[FileText, t('p.how1'), 'done'], [ClipboardCheck, t('p.how2'), 'done'], [Gavel, t('p.how3'), 'now'], [Rocket, t('p.how4'), '']] as const;
  return (
    <div className="journey"><p className="meta">{t('u.example')}</p>
      <ol>{steps.map(([Icon, label, state]) => <li key={label} className={state}><span className="icon-box"><Icon size={20} aria-hidden="true" /></span><strong>{label}</strong>{state === 'done' && <Check size={18} aria-hidden="true" />}</li>)}</ol>
    </div>
  );
}

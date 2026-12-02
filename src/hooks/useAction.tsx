import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import { WorkflowError } from '@/data/api';
import { useI18n, type Key } from '@/i18n';
import { Button } from '@/components/ui/Button';

type Run = (action: () => void, options?: { confirm?: boolean; message?: Key; then?: () => void }) => void;
const Context = createContext<Run>(() => {});
/** Runs a data action with confirmation, translated errors and a status message. */
export const useAction = () => useContext(Context);

export function ActionProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const [toast, setToast] = useState<{ text: string; error: boolean } | null>(null);
  const timer = useRef<number>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<() => void>(undefined);

  const run = useCallback<Run>((action, options = {}) => {
    const execute = () => {
      const show = (text: string, error: boolean) => {
        window.clearTimeout(timer.current);
        setToast({ text, error });
        timer.current = window.setTimeout(() => setToast(null), error ? 8000 : 4000);
      };
      try {
        action();
        show(t(options.message ?? 'c.done'), false);
      } catch (e) {
        if (!(e instanceof WorkflowError)) console.error(e);
        show(t((e instanceof WorkflowError ? `errors.${e.code}` : 'errors.unknown') as Key), true);
        return;
      }
      options.then?.();
    };
    if (!options.confirm) return execute();
    pending.current = execute;
    dialog.current?.showModal();
  }, [t]);

  return (
    <Context value={run}>
      {children}
      <dialog ref={dialog} className="dialog" aria-labelledby="dialog-title">
        <h2 id="dialog-title">{t('c.confirmTitle')}</h2>
        <p>{t('c.final')}</p>
        <div className="row end">
          <Button variant="quiet" onClick={() => dialog.current?.close()}>{t('c.cancel')}</Button>
          <Button onClick={() => { dialog.current?.close(); pending.current?.(); }}>{t('c.confirm')}</Button>
        </div>
      </dialog>
      <div className="toast-region" role="status" aria-live="polite">
        {toast && <div className={`toast ${toast.error ? 'error' : ''}`}><span aria-hidden="true">{toast.error ? '!' : '✓'}</span>{toast.text}</div>}
      </div>
    </Context>
  );
}

import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';

export function DocumentsStep({ documents, onChange }: { documents: string[]; onChange: (d: string[]) => void }) {
  const { t } = useI18n();
  const add = () => {
    let n = documents.length + 1;
    while (documents.includes(`document-${n}.pdf`)) n += 1;
    onChange([...documents, `document-${n}.pdf`]);
  };
  return (
    <>
      <p className="help">{t('a.docNote')}</p>
      <div><Button variant="secondary" onClick={add}>{t('a.addDoc')}</Button></div>
      <ul className="chips">{documents.map((d) => <li key={d}><bdi>{d}</bdi> <button type="button" aria-label={t('a.remove', { name: d })} onClick={() => onChange(documents.filter((x) => x !== d))}>×</button></li>)}</ul>
    </>
  );
}

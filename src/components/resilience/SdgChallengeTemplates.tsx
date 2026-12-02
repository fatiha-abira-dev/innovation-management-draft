import { useI18n, type Key } from '@/i18n';

export function SdgChallengeTemplates({ selected }: { selected: number }) {
  const { t } = useI18n();
  const isEducation = selected === 4;
  const templates = isEducation ? [
    { title: t('r.template1Title'), question: t('r.template1Q') },
    { title: t('r.template2Title'), question: t('r.template2Q') },
  ] : [];
  return <div className="sdg-templates">
    <p className="section-eyebrow">{t('r.sdgOf', { n: selected })}</p>
    <div key={selected} className="sdg-template-swap">
      <h3>{isEducation ? t('r.qualityEduTitle') : t(`r.sdg.${selected}d` as Key)}</h3>
      {isEducation
        ? templates.map((tpl, i) => <article className="challenge-template" key={tpl.title}>
            <p>{t('r.templateLabel', { n: i + 1 })}</p>
            <h4>{tpl.title}</h4>
            <blockquote>{tpl.question}</blockquote>
          </article>)
        : <p className="sdg-empty">{t('r.sdgEmpty')}</p>}
    </div>
  </div>;
}
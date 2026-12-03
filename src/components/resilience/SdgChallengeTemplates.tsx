import { useI18n, type Key } from '@/i18n';
import { getIcescoChallenges, ICESCO_SOURCE } from '@/data/icesco-2026';
import { MEMBER_STATES } from '@/data/resilience';
import { Link } from 'react-router-dom';
import { usePath } from '@/hooks/usePath';

export function SdgChallengeTemplates({ selected }: { selected: number }) {
  const { t } = useI18n();
  const { to } = usePath();
  const challenges = getIcescoChallenges(selected);
  const sdgName = t(`r.sdg.${selected}` as Key);
  const countryNames = new Map(MEMBER_STATES.map((country) => [country.iso3, t(`r.country.${country.iso3}` as Key)]));

  return <div className="sdg-templates">
    <p className="section-eyebrow">{t('r.sdgOf', { n: selected })} · {t('r.sourceChallengeCount', { n: challenges.length })}</p>
    <div key={selected} className="sdg-template-swap">
      <h3>{sdgName}</h3>
      <p className="icesco-source-note">{t('r.sourceSnapshotNote', { year: ICESCO_SOURCE.referenceYear })}</p>
      {challenges.map((challenge) => <article className="challenge-template" key={challenge.sourceRef}>
        <p>{t('r.sourceChallengeLabel', { number: challenge.number })} · {challenge.sourceRef}</p>
        <h4>{challenge.title}</h4>
        <blockquote>{challenge.description}</blockquote>
        {challenge.countriesMentioned.length > 0 && <p className="icesco-country-context">
          <strong>{t('r.explicitCountries')}:</strong>{' '}
          {challenge.countriesMentioned.map((iso3) => countryNames.get(iso3) ?? iso3).join(', ')}
        </p>}
        <p className="icesco-source-ref">{t('r.sourceDocumentShort')} · {t('r.sourcePage', { page: challenge.sourcePage })}</p>
        <div className="resilience-challenge-actions"><Link className="resilience-challenge-link" to={to(`challenges/${challenge.sourceRef}`)}>View challenge <span aria-hidden="true">↗</span></Link><Link className="resilience-challenge-link" to={to(`challenges/${challenge.sourceRef}`)}>Apply now <span aria-hidden="true">↗</span></Link></div>
      </article>)}
      {challenges.length === 0 && <p className="sdg-empty">{t('r.sourceNoChallenges')}</p>}
    </div>
  </div>;
}

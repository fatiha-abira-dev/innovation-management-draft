import { ArrowUpRight, MapPin, Search } from 'lucide-react';
import type { ResilienceCountry } from '@/data/resilience';
import { countryProfileUrl } from '@/data/resilience-links';
import { useI18n, type Key } from '@/i18n';

type Props = {
  countries: ResilienceCountry[];
  total: number;
  query: string;
  onQuery: (v: string) => void;
  region: string;
  onRegion: (v: string) => void;
  onClear: () => void;
  hasFilters: boolean;
  challengeCount: (iso3: string) => number;
  focusedIso3: string;
  onLocate: (iso3: string) => void;
};

export function MemberStatesDirectory({ countries, total, query, onQuery, region, onRegion, onClear, hasFilters, challengeCount, focusedIso3, onLocate }: Props) {
  const { t } = useI18n();
  return <section className="member-directory">
    <p className="section-eyebrow resilience-reveal">{t('r.memberEyebrow')}</p>
    <div className="resilience-section-head resilience-reveal">
      <h2>{t('r.directoryTitle')}</h2>
      <strong>{t('r.memberCount', { a: countries.length, b: total })}</strong>
    </div>
    <div className="member-controls resilience-reveal">
      <label><span><Search />{t('r.findCountry')}</span><input type="search" value={query} onChange={e => onQuery(e.target.value)} placeholder={t('r.countryPlaceholder')} /></label>
      <label>{t('r.regionLabel')}<select value={region} onChange={e => onRegion(e.target.value)}>
        <option value="all">{t('r.region.All')}</option>
        <option value="African">{t('r.region.African')}</option>
        <option value="Arab">{t('r.region.Arab')}</option>
        <option value="Asian">{t('r.region.Asian')}</option>
        <option value="Americas">{t('r.region.Americas')}</option>
      </select></label>
      {hasFilters && <button type="button" onClick={onClear}>{t('r.clearFilters')}</button>}
    </div>
    <p className="icesco-source-note">{t('r.countryChallengeContext')}</p>
    <div className="member-table-wrap">
      <table className="member-table">
        <thead><tr><th>{t('r.thCountry')}</th><th>{t('r.thIso3')}</th><th>{t('r.thRegion')}</th><th>{t('r.thChallenges')}</th><th>{t('r.locateOnMap')}</th><th>{t('r.thProfile')}</th></tr></thead>
        <tbody key={`${query}|${region}`}>{countries.map(c => {
          const count = challengeCount(c.iso3);
          return <tr key={c.iso3} className={focusedIso3 === c.iso3 ? 'is-map-focused' : undefined}>
            <td data-label={t('r.thCountry')}><strong>{t(`r.country.${c.iso3}` as Key)}</strong></td>
            <td data-label={t('r.thIso3')}><span className="member-iso-code">{c.iso3}</span></td>
            <td data-label={t('r.thRegion')}>{t(`r.region.${c.region}` as Key)}</td>
            <td data-label={t('r.thChallenges')}>{count > 0 ? count : '—'}</td>
            <td data-label={t('r.locateOnMap')}><button className="member-locate" type="button" onClick={() => onLocate(c.iso3)}><MapPin />{t('r.locateOnMap')}</button></td>
            <td data-label={t('r.thProfile')}><a href={countryProfileUrl(c.iso3)} target="_blank" rel="noopener noreferrer">{t('r.openOnPortal')} <ArrowUpRight /></a></td>
          </tr>;
        })}</tbody>
      </table>
      {countries.length === 0 && <p className="empty">{t('r.emptyMembers')}</p>}
    </div>
  </section>;
}

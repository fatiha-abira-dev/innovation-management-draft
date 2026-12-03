import { useMemo, useState } from 'react';
import { ICESCO_2026_CHALLENGES, getIcescoChallenges } from '@/data/icesco-2026';
import { MEMBER_STATES } from '@/data/resilience';
import { resilienceUrl } from '@/data/resilience-links';
import { useDb } from '@/hooks/useDb';
import { useI18n, type Key } from '@/i18n';
import { useResilienceMotion } from '@/hooks/useResilienceMotion';
import { ResilienceHero } from '@/components/resilience/ResilienceHero';
import { IntelligenceGateways } from '@/components/resilience/IntelligenceGateways';
import { SdgSelector } from '@/components/resilience/SdgSelector';
import { SdgChallengeTemplates } from '@/components/resilience/SdgChallengeTemplates';
import { EvidencePanel } from '@/components/resilience/EvidencePanel';
import { MemberStatesDirectory } from '@/components/resilience/MemberStatesDirectory';

export function ResiliencePage() {
  const db = useDb();
  const { t } = useI18n();
  const [selectedSdg, setSelectedSdg] = useState(4);
  const [context, setContext] = useState('all');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');

  useResilienceMotion([]);

  const countries = useMemo(() => MEMBER_STATES.filter(c => {
    const matchesRegion = region === 'all' || c.region === region;
    const needle = query.trim().toLowerCase();
    return matchesRegion && (!needle || c.name.toLowerCase().includes(needle) || c.iso3.toLowerCase().includes(needle)
      || t(`r.country.${c.iso3}` as Key).toLowerCase().includes(needle));
  }), [query, region, t]);

  const openCallCount = db.calls.filter(call => call.status === 'open').length;
  const sourceChallengeCount = getIcescoChallenges(selectedSdg).length;
  // Directory counts represent explicit country mentions in source challenge descriptions, not goal-level red ratings.
  const challengeCount = (iso3: string) => ICESCO_2026_CHALLENGES.filter(challenge => challenge.countriesMentioned.includes(iso3)).length;
  const hasFilters = query.trim() !== '' || region !== 'all';

  return <div className="resilience-v3">
    <ResilienceHero portalUrl={resilienceUrl('/')} />
    <main className="resilience-body">
      <IntelligenceGateways />
      <section className="sdg-section">
        <p className="section-eyebrow resilience-reveal">{t('r.sdgEyebrow')}</p>
        <SdgSelector selected={selectedSdg} onSelect={setSelectedSdg} context={context} onContext={setContext} />
        <div className="sdg-composition">
          <SdgChallengeTemplates selected={selectedSdg} />
          <EvidencePanel selected={selectedSdg} sourceChallengeCount={sourceChallengeCount} openCallCount={openCallCount} />
        </div>
      </section>
      <MemberStatesDirectory
        countries={countries} total={MEMBER_STATES.length}
        query={query} onQuery={setQuery} region={region} onRegion={setRegion}
        onClear={() => { setQuery(''); setRegion('all'); }} hasFilters={hasFilters}
        challengeCount={challengeCount} />
    </main>
  </div>;
}

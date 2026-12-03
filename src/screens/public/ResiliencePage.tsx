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
import { MemberStatesMap } from '@/components/resilience/MemberStatesMap';

export function ResiliencePage() {
  const db = useDb();
  const { t, locale } = useI18n();
  const [selectedSdg, setSelectedSdg] = useState(4);
  const [context, setContext] = useState('all');
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [focusedIso3, setFocusedIso3] = useState('MAR');
  const [focusRequest, setFocusRequest] = useState<{ iso3: string; revision: number } | null>(null);

  useResilienceMotion([]);

  const countries = useMemo(() => MEMBER_STATES.filter(c => {
    const matchesRegion = region === 'all' || c.region === region;
    const needle = query.trim().toLowerCase();
    return matchesRegion && (!needle || c.name.toLowerCase().includes(needle) || c.iso3.toLowerCase().includes(needle)
      || t(`r.country.${c.iso3}` as Key).toLowerCase().includes(needle));
  }).sort((a, b) => new Intl.Collator(locale, { sensitivity: 'base' }).compare(t(`r.country.${a.iso3}` as Key), t(`r.country.${b.iso3}` as Key))), [query, region, t, locale]);

  const openCallCount = db.calls.filter(call => call.status === 'open').length;
  const sourceChallengeCount = getIcescoChallenges(selectedSdg).length;
  // Directory counts represent explicit country mentions in source challenge descriptions, not goal-level red ratings.
  const challengeCount = (iso3: string) => ICESCO_2026_CHALLENGES.filter(challenge => challenge.countriesMentioned.includes(iso3)).length;
  const hasFilters = query.trim() !== '' || region !== 'all';
  const locateCountry = (iso3: string) => {
    setFocusedIso3(iso3);
    setFocusRequest(current => ({ iso3, revision: (current?.revision ?? 0) + 1 }));
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('member-map')?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return <div className="resilience-v3">
    <ResilienceHero portalUrl={resilienceUrl('/')} memberCount={MEMBER_STATES.length} />
    <main className="resilience-body">
      <IntelligenceGateways />
      <MemberStatesMap
        countries={countries} query={query} onQuery={setQuery} region={region} onRegion={setRegion}
        focusedIso3={focusedIso3} onFocusCountry={setFocusedIso3} focusRequest={focusRequest}
        challengeCount={challengeCount} />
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
        challengeCount={challengeCount} focusedIso3={focusedIso3} onLocate={locateCountry} />
    </main>
  </div>;
}

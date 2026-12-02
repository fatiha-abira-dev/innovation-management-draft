import { useMemo, useState } from 'react';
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

  const publishedChallenges = db.calls.filter(c => c.status !== 'draft' && c.status !== 'governance_review' && c.status !== 'rejected').length;
  const challengeCount = (iso3: string) => db.calls.filter(x => x.status === 'open' && (x.geography === 'all' || x.geography === iso3.toLowerCase())).length;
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
          <EvidencePanel selected={selectedSdg} challengeCount={publishedChallenges} />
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
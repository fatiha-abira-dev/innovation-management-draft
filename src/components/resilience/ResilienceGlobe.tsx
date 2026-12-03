import { useEffect, useMemo, useState } from 'react';
import { MEMBER_STATES } from '@/data/resilience';
import { loadCountryGeometry, orthographicOutline, type GeoFeature } from './geography';

const CX = 260;
const CY = 260;
const R = 216;
const MEMBER_CODES = new Set(MEMBER_STATES.map(country => country.iso3));

export function ResilienceGlobe() {
  const [features, setFeatures] = useState<GeoFeature[]>([]);
  const outlines = useMemo(() => features.map(feature => ({
    key: feature.properties.iso3,
    member: MEMBER_CODES.has(feature.properties.iso3),
    path: orthographicOutline(feature, CX, CY, R),
  })).filter(item => item.path), [features]);

  useEffect(() => {
    let alive = true;
    loadCountryGeometry().then(data => { if (alive) setFeatures(data); }).catch(() => undefined);
    return () => { alive = false; };
  }, []);

  return <svg className="resilience-earth-svg" viewBox="0 0 520 520" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="resilience-earth-ocean" cx="36%" cy="30%" r="75%"><stop offset="0" stopColor="#15344a"/><stop offset=".64" stopColor="#0b1e2d"/><stop offset="1" stopColor="#07121d"/></radialGradient>
      <radialGradient id="resilience-earth-atmosphere"><stop offset="72%" stopColor="#a9ede0" stopOpacity="0"/><stop offset="92%" stopColor="#70d8cc" stopOpacity=".1"/><stop offset="100%" stopColor="#76c1f0" stopOpacity=".28"/></radialGradient>
      <clipPath id="resilience-earth-clip"><circle cx={CX} cy={CY} r={R} /></clipPath>
      <filter id="resilience-earth-glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <circle cx={CX} cy={CY} r={R + 21} fill="url(#resilience-earth-atmosphere)" />
    <circle cx={CX} cy={CY} r={R} fill="url(#resilience-earth-ocean)" stroke="#75e8d1" strokeOpacity=".28" strokeWidth="1" />
    <g clipPath="url(#resilience-earth-clip)" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {outlines.map(item => <path key={item.key} d={item.path} className={item.member ? 'globe-border-member' : 'globe-border-other'} filter={item.member ? 'url(#resilience-earth-glow)' : undefined} />)}
    </g>
    <circle cx={CX} cy={CY} r={R + 4} fill="none" stroke="#a9ede0" strokeOpacity=".16" strokeWidth=".7" />
    <path d={`M${CX - R - 12} ${CY + 8} A${R + 34} ${R + 34} 0 0 1 ${CX + R + 8} ${CY - 24}`} fill="none" stroke="#4eb9d5" strokeOpacity=".22" strokeWidth="1" />
  </svg>;
}

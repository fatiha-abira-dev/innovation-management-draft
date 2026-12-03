import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Minus, Plus, RotateCcw, Search } from 'lucide-react';
import { countryProfileUrl } from '@/data/resilience-links';
import { MEMBER_STATES, type ResilienceCountry } from '@/data/resilience';
import { useI18n, type Key } from '@/i18n';
import { loadCountryGeometry, projectedGeometry, type GeoFeature } from './geography';

type FocusRequest = { iso3: string; revision: number } | null;
type Props = {
  countries: ResilienceCountry[];
  query: string;
  onQuery: (value: string) => void;
  region: string;
  onRegion: (value: string) => void;
  focusedIso3: string;
  onFocusCountry: (iso3: string) => void;
  focusRequest: FocusRequest;
  challengeCount: (iso3: string) => number;
};

type ProjectedFeature = { feature: GeoFeature; path: string; bounds: [number, number, number, number]; center: [number, number] };
const MAP_W = 1000;
const MAP_H = 520;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const focusPan = ([x, y]: [number, number], zoom: number) => ({ x: (MAP_W / 2 - x) * zoom, y: (MAP_H / 2 - y) * zoom });

export function MemberStatesMap({ countries, query, onQuery, region, onRegion, focusedIso3, onFocusCountry, focusRequest, challengeCount }: Props) {
  const { t } = useI18n();
  const [features, setFeatures] = useState<GeoFeature[] | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const viewportRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragRef = useRef<{ id: number; x: number; y: number; panX: number; panY: number; moved: boolean } | null>(null);
  const pinchRef = useRef<{ distance: number; zoom: number } | null>(null);
  const ignoreClickRef = useRef(false);
  const memberCodes = useMemo(() => new Set(MEMBER_STATES.map(country => country.iso3)), []);
  const visibleCodes = useMemo(() => new Set(countries.map(country => country.iso3)), [countries]);
  const projection = useMemo<ProjectedFeature[]>(() => (features ?? []).map(feature => ({ feature, ...projectedGeometry(feature) })), [features]);
  const active = MEMBER_STATES.find(country => country.iso3 === focusedIso3) ?? MEMBER_STATES.find(country => country.iso3 === 'MAR')!;
  const explicitMentions = challengeCount(active.iso3);

  useEffect(() => {
    let alive = true;
    loadCountryGeometry().then(data => { if (alive) setFeatures(data); }).catch(() => { if (alive) setLoadFailed(true); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (countries.length !== 1) return;
    const match = projection.find(item => item.feature.properties.iso3 === countries[0].iso3);
    if (!match) return;
    onFocusCountry(countries[0].iso3);
    setZoom(2.25);
    setPan(focusPan(match.center, 2.25));
  // A single filtered match deliberately focuses the map; hover does not alter the filter.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countries.length === 1 ? countries[0]?.iso3 : '', projection]);

  useEffect(() => {
    if (!focusRequest) return;
    const match = projection.find(item => item.feature.properties.iso3 === focusRequest.iso3);
    if (!match) return;
    setZoom(2.35);
    setPan(focusPan(match.center, 2.35));
  }, [focusRequest, projection]);

  const updateCountry = (iso3: string) => {
    if (memberCodes.has(iso3)) onFocusCountry(iso3);
  };

  const distanceBetween = (points: { x: number; y: number }[]) => Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
  const pointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    const target = event.target;
    if (target instanceof Element && target.closest('a,button,input,select')) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
    if (pointersRef.current.size === 2) {
      const points = [...pointersRef.current.values()];
      pinchRef.current = { distance: Math.max(1, distanceBetween(points)), zoom };
      dragRef.current = null;
    } else {
      dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y, moved: false };
    }
  };
  const pointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointersRef.current.size >= 2 && pinchRef.current) {
      const points = [...pointersRef.current.values()].slice(0, 2);
      setZoom(clamp(pinchRef.current.zoom * distanceBetween(points) / pinchRef.current.distance, 1, 3.2));
      ignoreClickRef.current = true;
      return;
    }
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
    if (drag.moved) {
      setPan({ x: drag.panX + dx * (MAP_W / (viewportRef.current?.clientWidth || MAP_W)) / zoom, y: drag.panY + dy * (MAP_H / (viewportRef.current?.clientHeight || MAP_H)) / zoom });
      ignoreClickRef.current = true;
    }
  };
  const pointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const wasDragging = dragRef.current?.id === event.pointerId && dragRef.current.moved;
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (dragRef.current?.id === event.pointerId) dragRef.current = null;
    if (wasDragging || ignoreClickRef.current) window.setTimeout(() => { ignoreClickRef.current = false; }, 0);
  };
  const resetMap = () => { setZoom(1); setPan({ x: 0, y: 0 }); };
  const names = (iso3: string) => t(`r.country.${iso3}` as Key);

  return <section id="member-map" className="member-map-section" aria-labelledby="member-map-heading">
    <div className="member-map-inner">
      <p className="section-eyebrow map-eyebrow resilience-reveal">{t('r.mapEyebrow')}</p>
      <div className="map-heading resilience-reveal">
        <div><h2 id="member-map-heading">{t('r.mapTitle')}</h2><p>{t('r.mapText')}</p></div>
        <p className="map-instruction">{t('r.mapInstruction')}</p>
      </div>
      <div className="map-controls" aria-label={t('r.mapSearch')}>
        <label className="map-search"><span><Search aria-hidden="true" />{t('r.mapSearch')}</span><input type="search" value={query} onChange={event => onQuery(event.target.value)} placeholder={t('r.countryPlaceholder')} /></label>
        <label className="map-region"><span>{t('r.mapFilterRegion')}</span><select value={region} onChange={event => onRegion(event.target.value)}>
          <option value="all">{t('r.region.All')} · {MEMBER_STATES.length}</option>
          {(['African', 'Arab', 'Asian', 'Americas'] as const).map(value => <option key={value} value={value}>{t(`r.region.${value}` as Key)} · {MEMBER_STATES.filter(country => country.region === value).length}</option>)}
        </select></label>
        <span className="map-result-count" aria-live="polite">{t('r.memberCount', { a: countries.length, b: MEMBER_STATES.length })}</span>
      </div>
      <div className="map-layout">
        <div className="map-stage">
          <div className="map-viewport" ref={viewportRef} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} onClickCapture={event => { if (ignoreClickRef.current) { event.preventDefault(); event.stopPropagation(); ignoreClickRef.current = false; } }}>
            <svg className="member-world-map" viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="group" aria-label={t('r.mapInstruction')} preserveAspectRatio="xMidYMid meet">
              <defs>
                <pattern id="map-focus-dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#081522" opacity=".55" /></pattern>
                <filter id="map-member-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.1" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>
              <rect width={MAP_W} height={MAP_H} fill="#081522" />
              <g className="map-graticules" aria-hidden="true">
                {[145, 210, 275, 340, 405].map(y => <path key={`h${y}`} d={`M20 ${y} Q500 ${y - 18} 980 ${y}`} />)}
                {[210, 370, 500, 630, 790].map(x => <path key={`v${x}`} d={`M${x} 18 Q${x - 38} 260 ${x} 502`} />)}
              </g>
              <g className="map-geography" transform={`translate(${MAP_W / 2 + pan.x} ${MAP_H / 2 + pan.y}) scale(${zoom}) translate(${-MAP_W / 2} ${-MAP_H / 2})`}>
                {projection.map(item => {
                  const iso3 = item.feature.properties.iso3;
                  const member = memberCodes.has(iso3);
                  const visible = visibleCodes.has(iso3);
                  const focused = focusedIso3 === iso3;
                  const linkProps = member ? {
                    href: countryProfileUrl(iso3), target: '_blank', rel: 'noopener noreferrer',
                    'aria-label': `${names(iso3)} (${iso3}) — ${t('r.mapOpenProfile')}`,
                    onMouseEnter: () => updateCountry(iso3), onFocus: () => updateCountry(iso3), onClick: () => updateCountry(iso3),
                  } : {};
                  if (!item.path) {
                    if (!member || item.feature.geometry.type !== 'Point') return null;
                    return <g key={`${iso3}-${item.feature.properties.name}`} className={`map-country is-member is-small-point ${visible ? '' : 'is-filtered'} ${focused ? 'is-focused' : ''}`}>
                      <a {...linkProps} className="map-small-target"><circle cx={item.center[0]} cy={item.center[1]} r="12" /><circle className="map-marker-core" cx={item.center[0]} cy={item.center[1]} r="3.7" /><title>{names(iso3)} ({iso3})</title></a>
                    </g>;
                  }
                  return <g key={`${iso3}-${item.feature.properties.name}`} className={`map-country ${member ? 'is-member' : 'is-other'} ${visible ? '' : 'is-filtered'} ${focused ? 'is-focused' : ''}`}>
                    {member ? <a {...linkProps}><path d={item.path} fillRule="evenodd"><title>{names(iso3)}</title></path></a> : <path d={item.path} fillRule="evenodd"><title>{item.feature.properties.name}</title></path>}
                    {member && focused && <path className="map-focus-texture" d={item.path} fillRule="evenodd" pointerEvents="none" />}
                    {member && (item.bounds[2] - item.bounds[0] < 12 || item.bounds[3] - item.bounds[1] < 10) && <a {...linkProps} className="map-small-target"><circle cx={item.center[0]} cy={item.center[1]} r="12" /><circle className="map-marker-core" cx={item.center[0]} cy={item.center[1]} r="3.7" /><title>{names(iso3)} ({iso3})</title></a>}
                  </g>;
                })}
              </g>
            </svg>
            {features === null && !loadFailed && <div className="map-loading" role="status">{t('r.mapLoading')}</div>}
            <div className="map-zoom-controls" aria-label={t('r.mapReset')}>
              <button type="button" aria-label={t('r.mapZoomIn')} onClick={() => setZoom(value => clamp(value * 1.35, 1, 3.2))}><Plus /></button>
              <button type="button" aria-label={t('r.mapZoomOut')} onClick={() => setZoom(value => clamp(value / 1.35, 1, 3.2))}><Minus /></button>
              <button type="button" aria-label={t('r.mapReset')} onClick={resetMap}><RotateCcw /></button>
            </div>
            {loadFailed && <div className="map-error" role="status">{t('r.mapLoadError')}<div>{countries.slice(0, 8).map(country => <a key={country.iso3} href={countryProfileUrl(country.iso3)} target="_blank" rel="noopener noreferrer">{names(country.iso3)}</a>)}</div></div>}
            <div className="map-legend" aria-label={t('r.mapInstruction')}>
              <span><i className="legend-member" />{t('r.mapLegendMember')}</span>
              <span><i className="legend-other" />{t('r.mapLegendOther')}</span>
              <span><i className="legend-focused" />{t('r.mapLegendFocused')}</span>
            </div>
          </div>
          <p className="map-boundary-note">{t('r.mapBoundaryNote')} <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">{t('r.mapSource')}</a></p>
        </div>
        <aside className="country-preview" aria-live="polite" aria-label={t('r.mapPreview')}>
          <p className="preview-kicker">{t('r.mapPreview')}</p>
          <div className="preview-country-head"><span className="preview-iso">{active.iso3}</span><span>{t(`r.region.${active.region}` as Key)}</span></div>
          <h3>{names(active.iso3)}</h3>
          <dl>
            <div><dt>{t('r.mapRegionLabel')}</dt><dd>{t(`r.region.${active.region}` as Key)}</dd></div>
            <div><dt>{t('r.mapChallengeMentions')}</dt><dd>{explicitMentions > 0 ? explicitMentions : t('r.mapNoMentions')}</dd></div>
          </dl>
          <p className="preview-source-note">{t('r.mapNoCountryEvidence')}</p>
          <a className="preview-portal-link" href={countryProfileUrl(active.iso3)} target="_blank" rel="noopener noreferrer">{t('r.mapOpenProfile')} <ArrowUpRight aria-hidden="true" /></a>
        </aside>
      </div>
    </div>
  </section>;
}

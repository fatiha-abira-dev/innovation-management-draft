import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Search, Maximize2, Minimize2 } from 'lucide-react';
import { useI18n, type Key } from '@/i18n';
import { MEMBER_STATES } from '@/data/resilience';
import { ICESCO_2026_CHALLENGES } from '@/data/icesco-2026';
import {
  drawnWorldFeatures,
  getMemberFeature,
  isMember,
  memberIso3s,
  project,
  countryProfileLink,
  featurePathString,
  featureCentroid,
  REGIONS,
  regionLabel,
} from '@/data/geo';
import { flagEmoji } from '@/data/flags';

gsap.registerPlugin(ScrollTrigger);

const REDUCED = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type ResilienceMapProps = {
  query: string;
  onQuery: (v: string) => void;
  region: string;
  onRegion: (v: string) => void;
  defaultPreviewIso3?: string;
};

export function ResilienceMap({
  query: propsQuery,
  onQuery: propsOnQuery,
  region: propsRegion,
  onRegion: propsOnRegion,
  defaultPreviewIso3 = 'MAR',
}: ResilienceMapProps) {
  const { t } = useI18n();
  const mapRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [previewIso3, setPreviewIso3] = useState<string>(defaultPreviewIso3);
  const [zoom, setZoom] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const query = propsQuery;
  const region = propsRegion;

  const allIso3 = memberIso3s();
  void allIso3;
  const features = drawnWorldFeatures();
  const filteredMembers = useMemo(() => MEMBER_STATES.filter(c => {
    const matchesRegion = region === 'all' || c.region === region;
    const needle = query.trim().toLowerCase();
    const matchesQuery = !needle || c.name.toLowerCase().includes(needle) || c.iso3.toLowerCase().includes(needle);
    return matchesRegion && matchesQuery;
  }), [query, region]);
  const highlightedIso3 = focused || previewIso3;
  const challengeCount = (iso3: string) => ICESCO_2026_CHALLENGES.filter(challenge => challenge.countriesMentioned.includes(iso3)).length;

  const transform = `translate(${tx.toFixed(2)},${ty.toFixed(2)}) scale(${zoom.toFixed(2)})`;

  const openCountry = (iso3: string) => {
    window.open(countryProfileLink(iso3), '_blank', 'noopener,noreferrer');
  };

  const selectCountry = (iso3: string) => {
    setFocused(iso3);
    setPreviewIso3(iso3);
    const feat = getMemberFeature(iso3);
    const centroid = feat ? featureCentroid(feat) : null;
    if (centroid && containerRef.current) {
      const [cx, cy] = centroid;
      const s = Math.min(Math.max(zoom, 1), 2.2);
      setZoom(s);
      setTx(-cx * s);
      setTy(-cy * s);
    }
  };

  const resetMap = () => {
    setZoom(1); setTx(0); setTy(0); setFocused(null);
  };

  const toggleFullscreen = () => setFullscreen(f => !f);

  const handleZoom = (delta: number) => {
    setZoom(z => Math.min(Math.max(z * delta, 0.4), 4));
  };

  useEffect(() => {
    if (REDUCED) return;
    const ctx = gsap.context(() => {
      const root = mapRef.current;
      if (!root) return;
      gsap.fromTo(root.querySelectorAll<SVGPathElement>('.map-land'),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.002, ease: 'power2.out' },
      );
      gsap.fromTo(root.querySelectorAll<SVGPathElement>('.map-member'),
        { opacity: 0 },
        { opacity: 1, duration: 0.5, stagger: 0.004, ease: 'power2.out', delay: 0.4 },
      );
      gsap.fromTo(panelRef.current, { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.5, delay: 0.9 },
      );
    });
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (REDUCED) return;
    const el = mapRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll<HTMLElement>('.map-section-reveal'), {
        y: 30, opacity: 0, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%', once: true },
      });
    });
    return () => ctx.revert();
  }, []);

  const mapStyle: CSSProperties = { transform, transformOrigin: 'center' };

  const pathClass = (iso3: string, isMemberCountry: boolean) => {
    const cls = ['map-country', isMemberCountry ? 'map-member' : 'map-land'];
    if (iso3 === highlightedIso3 && isMemberCountry) cls.push('map-focused');
    else if (iso3 === hovered && isMemberCountry) cls.push('map-hovered');
    const shouldDim = (query.trim() !== '' || region !== 'all')
      && !filteredMembers.some(c => c.iso3 === iso3);
    if (shouldDim) cls.push('map-dim');
    return cls.join(' ');
  };

  return (
    <section ref={mapRef} className={`resilience-map ${fullscreen ? 'map-fullscreen' : ''}`}>
      <div className="resilience-map-wrapper">
        <div className="resilience-map-header">
          <p className="section-eyebrow">{t('r.mapEyebrow')}</p>
          <h2>{t('r.mapTitle')}</h2>
          <p>{t('r.mapText')}</p>
          <p className="resilience-map-instruction">{t('r.mapInstruction')}</p>
        </div>

        <div className="resilience-map-controls">
          <label htmlFor="map-search"><span><Search /></span>{t('r.mapSearch')}</label>
            <input
              id="map-search"
              type="search"
              value={query}
              onChange={e => propsOnQuery(e.target.value)}
              placeholder={t('r.mapSearch')}
              aria-label={t('r.mapSearch')}
            />
          <label htmlFor="map-region">{t('r.mapRegionLabel')}</label>
          <select id="map-region" value={region} onChange={e => propsOnRegion(e.target.value)} aria-label={t('r.mapRegionLabel')}>
            <option value="all">{t('r.region.All')}</option>
            {REGIONS.map(r => <option key={r} value={r}>{regionLabel(r, t)}</option>)}
          </select>
          <span className="resilience-map-count">
            {filteredMembers.length} {t('r.mapPreview')}
          </span>
        </div>

        <div className="resilience-map-body">
          <div className="resilience-map-surface" ref={containerRef} style={mapStyle} onWheel={e => {
            e.preventDefault();
            handleZoom(e.deltaY > 0 ? 0.92 : 1.08);
          }}>
            <svg
              className="resilience-map-svg"
              viewBox="-180 -90 360 180"
              preserveAspectRatio="xMidYMid meet"
              aria-label={t('r.mapTitle')}
              role="region"
              aria-roledescription="world map"
            >
              <defs>
                <filter id="map-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="2" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              <rect className="map-ocean" x="-180" y="-90" width="360" height="180" />
              {features.map(f => {
                const iso3 = f.iso3;
                const memberCountry = isMember(iso3);
                const pathD = featurePathString(getMemberFeature(iso3) ?? { type: 'Polygon', coordinates: [] });
                if (!pathD) return null;
                const centroid = featureCentroid(getMemberFeature(iso3) ?? { type: 'Polygon', coordinates: [] });
                const cls = pathClass(iso3, memberCountry);
                return (
                  <g key={iso3}>
                    <path
                      className={cls}
                      d={pathD}
                      data-iso3={iso3}
                      onMouseEnter={() => { if (memberCountry) setHovered(iso3); }}
                      onMouseLeave={() => { if (memberCountry && hovered === iso3) setHovered(null); }}
                      onClick={() => { if (memberCountry) { selectCountry(iso3); openCountry(iso3); } }}
                      role="button"
                      tabIndex={memberCountry ? 0 : -1}
                      aria-label={memberCountry ? `${t(`r.country.${iso3}` as Key)} (${iso3})` : undefined}
                      aria-roledescription={memberCountry ? 'country' : undefined}
                      onKeyDown={e => { if (memberCountry && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectCountry(iso3); openCountry(iso3); } }}
                    />
                    {memberCountry && centroid && (
                      <circle
                        className="map-marker"
                        cx={project(centroid[0], centroid[1])[0]}
                        cy={project(centroid[0], centroid[1])[1]}
                        r={2.5}
                        data-iso3={iso3}
                        onMouseEnter={() => setHovered(iso3)}
                        onMouseLeave={() => { if (hovered === iso3) setHovered(null); }}
                        onClick={() => { selectCountry(iso3); openCountry(iso3); }}
                        role="button"
                        tabIndex={0}
                        aria-label={t(`r.country.${iso3}` as Key)}
                        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectCountry(iso3); openCountry(iso3); } }}
                      />
                    )}
                  </g>
                );
              })}
              <g className="map-connections" aria-hidden="true">
                {[
                  ['MAR', 'SEN'], ['MAR', 'EGY'], ['SAU', 'JOR'], ['SAU', 'ARE'],
                  ['IDN', 'MYS'], ['IDN', 'PAK'], ['NGA', 'SEN'],
                ].map(([a, b], i) => {
                  const pa = featureCentroid(getMemberFeature(a) ?? { type: 'Polygon', coordinates: [] });
                  const pb = featureCentroid(getMemberFeature(b) ?? { type: 'Polygon', coordinates: [] });
                  if (!pa || !pb) return null;
                  const [x1, y1] = project(pa[0], pa[1]);
                  const [x2, y2] = project(pb[0], pb[1]);
                  const mx = (x1 + x2) / 2;
                  const my = (y1 + y2) / 2;
                  return <path key={i} className="map-connection" d={`M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${(my - 10).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`} />;
                })}
              </g>
            </svg>
            <div className="resilience-map-legend">
              <ul className="legend-list" aria-label={t('r.mapLegendFocused')}>
                <li><span className="legend-swatch member" aria-hidden="true" /><span>{t('r.mapLegendMember')}</span></li>
                <li><span className="legend-swatch other" aria-hidden="true" /><span>{t('r.mapLegendOther')}</span></li>
                <li><span className="legend-swatch highlighted" aria-hidden="true" /><span>{t('r.mapLegendFocused')}</span></li>
              </ul>
            </div>
            <div className="resilience-map-zoom">
              <button className="map-zoom-btn" title={t('r.mapZoomIn')} aria-label={t('r.mapZoomIn')} onClick={() => handleZoom(1.25)}>
                <svg className="zoom-icon" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none"/><path d="M11 17h10v-2H11zM11 7h10V5H11z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button className="map-zoom-btn" title={t('r.mapZoomOut')} aria-label={t('r.mapZoomOut')} onClick={() => handleZoom(0.8)}>
                <svg className="zoom-icon" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none"/><path d="M11 17h10v-2H11zM7 7h10V5H7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button className="map-zoom-btn" title={t('r.mapReset')} aria-label={t('r.mapReset')} onClick={resetMap}>
                <svg className="zoom-icon" viewBox="0 0 24 24"><path d="M0 0h24v24H0z" fill="none"/><path d="M1 4l2.5 2.5L5 4m16 16l-2.5-2.5L19 20M17.5 9c1.11 0 2-.89 2-2s-.89-2-2-2H3v2h12.5zM5 20c1.11 0 2-.89 2-2s-.89-2-2-2H3v2h12.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button className="map-zoom-btn" title={fullscreen ? t('r.mapReset') : t('r.mapZoomIn')} aria-label={fullscreen ? t('r.mapReset') : t('r.mapZoomIn')} onClick={toggleFullscreen}>
                {fullscreen ? <Minimize2 /> : <Maximize2 />}
              </button>
            </div>
          </div>

          <aside ref={panelRef} className={`resilience-preview-panel ${previewIso3 ? 'has-country' : ''}`}>
            <div className="resilience-preview-inner">
              <div className="resilience-preview-head">
                <div className="resilience-preview-flag">{flagEmoji(previewIso3)}</div>
                <div>
                  <div className="resilience-preview-name">{t(`r.country.${previewIso3}` as Key)}</div>
                  <div className="resilience-preview-iso">{previewIso3}</div>
                </div>
              </div>
              <div className="resilience-preview-divider" aria-hidden="true" />
              <dl className="resilience-preview-facts">
                <div><dt>{t('r.mapRegionLabel')}</dt><dd>{regionLabel(MEMBER_STATES.find(c => c.iso3 === previewIso3)?.region ?? 'African', t)}</dd></div>
                <div><dt>{t('r.mapChallengeMentions')}</dt><dd>{challengeCount(previewIso3) || '—'}</dd></div>
                <div><dt>{t('r.mapPreview')}</dt><dd>SDG-level report snapshot — see SDG Intelligence</dd></div>
              </dl>
              <a
                href={countryProfileLink(previewIso3)}
                target="_blank"
                rel="noopener noreferrer"
                className="v3-pill primary resilience-preview-cta"
              >
                {t('r.mapOpenProfile')} <ArrowUpRight />
              </a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

import { ArrowUpRight, ArrowRight, ArrowDown, BookOpen, Globe2, Lightbulb } from 'lucide-react';
import * as THREE from 'three';
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useI18n } from '@/i18n';
import { usePath } from '@/hooks/usePath';
import { ICESCO_2026_CHALLENGES } from '@/data/icesco-2026';
import { SDGS } from '@/data/resilience';
import { MEMBER_STATES } from '@/data/resilience';
import { drawnWorldFeatures, featureCentroid, featurePathString } from '@/data/geo';
import { canSubmitIdea, getInnovatorRequest } from '@/data/innovator';
import { useDb } from '@/hooks/useDb';

gsap.registerPlugin(ScrollTrigger);

const FEATURED_CHALLENGES = [
  { title: 'Limited access to early childhood education', artwork: 'education', image: '/images/homepage/education.webp' },
  { title: 'Very low investment in research and development', artwork: 'research', image: '/images/homepage/research.webp' },
  { title: 'Extreme water stress in the Middle East and North Africa', artwork: 'water', image: '/images/homepage/water.webp' },
].map(item => ({ ...item, challenge: ICESCO_2026_CHALLENGES.find(c => c.title === item.title)! }));

const PROGRAMS = [
  ['01', 'v3.programExperiment', 'v3.programLabs', 'Research-driven labs where Member States and institutions prototype emerging solutions for education, science and culture.', '#challenges'],
  ['02', 'v3.programScale', 'v3.programAccelerator', 'Acceleration support for startups and researchers turning validated ideas into scalable, market-ready innovations.', '#challenges'],
  ['03', 'v3.programEnable', 'v3.programFunding', 'Funding opportunities that de-risk early-stage innovation and help promising pilots reach implementation.', '#challenges'],
  ['04', 'v3.programLearn', 'v3.programAcademy', 'Academy programmes building innovation capacity across ministries, universities and research communities.', '#challenges'],
  ['05', 'v3.programDiscover', 'v3.programSolutions', 'Curated technologies and proven solutions ready for deployment across Member States.', '#challenges'],
] as const;

const KNOWLEDGE_ITEMS = [
  ['v3.knowledge1', 'v3.knowledge1Cat', 'v3.knowledge1Copy'],
  ['v3.knowledge2', 'v3.knowledge2Cat', 'v3.knowledge2Copy'],
  ['v3.knowledge3', 'v3.knowledge3Cat', 'v3.knowledge3Copy'],
] as const;

function SectionHead({ eyebrow, title, link, copy }: { eyebrow: string; title: string; link?: { label: string; to: string }; copy?: string }) {
  const { to } = usePath();
  return (
    <div className="section-head">
      <p className="section-eyebrow">{eyebrow}</p>
      <h2>{formatSectionTitle(title)}</h2>
      {copy && <p className="section-copy">{copy}</p>}
      {link && <div><Link className="text-link" to={to(link.to)}>{link.label} <ArrowUpRight /></Link></div>}
    </div>
  );
}

function revealLines() {
  // Headings stay in their semantic DOM and remain visible by default.
  // Decorative motion is applied only to already-visible elements.
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  document.querySelectorAll<HTMLElement>('[data-reveal="lines"], .reveal-line').forEach(el => {
    el.style.opacity = '1';
  });
}

export function HomeScreen() {
  const { t, number } = useI18n();
  const { to } = usePath();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [profile, setProfile] = useState('Innovator');
  const [email, setEmail] = useState('');
  const [activeProgram, setActiveProgram] = useState(0);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let raf = 0;
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.075, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      const loop = (time: number) => { lenis!.raf(time); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.from('.hero-eyebrow', { y: 12, opacity: 0.55, duration: 0.7, ease: 'power2.out', clearProps: 'opacity,transform' });
      gsap.from('.hero-description', { y: 12, opacity: 0.55, duration: 0.7, ease: 'power2.out', delay: 0.25, clearProps: 'opacity,transform' });
      gsap.from('.hero-actions', { y: 12, opacity: 0.55, duration: 0.7, ease: 'power2.out', delay: 0.35, clearProps: 'opacity,transform' });
      gsap.utils.toArray<HTMLElement>('.reveal-section').forEach(el => {
        gsap.from(el, { y: 18, opacity: 0.75, duration: 0.65, ease: 'power2.out', clearProps: 'opacity,transform', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    }, heroRef);
    revealLines();
    return () => { ctx.revert(); ScrollTrigger.getAll().forEach(t => t.kill()); if (lenis) { lenis.destroy(); cancelAnimationFrame(raf); } };
  }, []);

  useEffect(() => {
    const magneticButtons = Array.from(document.querySelectorAll<HTMLElement>('.hero-community'));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const move = (event: MouseEvent) => {
      const el = event.currentTarget as HTMLElement;
      const rect = el.getBoundingClientRect();
      gsap.to(el, { x: (event.clientX - rect.left - rect.width / 2) * 0.12, y: (event.clientY - rect.top - rect.height / 2) * 0.12, duration: .35, ease: 'power3.out' });
    };
    const reset = (event: MouseEvent) => gsap.to(event.currentTarget as HTMLElement, { x: 0, y: 0, duration: .55, ease: 'elastic.out(1,.55)' });
    magneticButtons.forEach(el => { el.addEventListener('mousemove', move); el.addEventListener('mouseleave', reset) });

    return () => { magneticButtons.forEach(el => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', reset) }); }
  }, []);

  return (
    <section className="home" id="top" ref={heroRef}>
      <section className="hero">
        <div className="hero-skin" />
        <div className="hero-grid">
          <div className="hero-content">
            <p className="hero-eyebrow" data-reveal="lines">{t('p.heroEyebrow')}</p>
            <h1 className="hero-title" aria-label={t('p.heroTitle').replace(/\n/g, ' ')}>
              {t('p.heroTitle').split('\n').map((line, i) => <span className="reveal-line" key={i}>{line}</span>)}
            </h1>
            <p className="hero-description">{t('p.heroText')}</p>
            <div className="hero-actions">
              <a className="cta hero-community" href={to(getInnovatorRequest()?.status === 'approved' ? 'app' : getInnovatorRequest()?.status === 'pending' ? 'innovator-status' : 'join')}>Join our community <ArrowUpRight /></a>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <HeroRibbon />
          </div>
        </div>
        <a className="hero-scroll" href="#purpose">{t('p.scroll')} <ArrowDown className="hero-scroll-icon" /></a>
      </section>

      <HeroCardCarousel to={to} />

      <div className="hero-trust" aria-label={t('carousel.trustMetrics')}><span><strong>{number(MEMBER_STATES.length)}</strong> {t('carousel.memberStates')}</span><span><strong>{number(ICESCO_2026_CHALLENGES.length)}</strong> {t('carousel.challengeCount')}</span><span><strong>{number(SDGS.length)}</strong> {t('carousel.goalCount')}</span></div>

      <section className="purpose-section" id="purpose">
        <div className="inner">
          <SectionHead eyebrow={t('v3.purposeEyebrow')} title={t('v3.purposeTitle')} copy={t('v3.purposeCopy')} />
          <div className="pillars">
            {[
              ['01', t('v3.pillar1'), t('v3.pillar1t'), 'intelligence'],
              ['02', t('v3.pillar2'), t('v3.pillar2t'), 'ecosystem'],
              ['03', t('v3.pillar3'), t('v3.pillar3t'), 'challenges'],
              ['04', t('v3.pillar4'), t('v3.pillar4t'), 'programs'],
            ].map(([num, title, copy, id]) => (
              <a key={num} className="pillar" href={`#${id}`}>
                <span className="pillar-num">{num}</span>
                <strong className="pillar-title">{title}</strong>
                <p className="pillar-copy">{copy}</p>
                <ArrowRight className="pillar-arrow" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="challenges-section" id="challenges">
        <div className="inner">
          <SectionHead eyebrow={t('v3.challengesEyebrow')} title={t('v3.challengesTitle')} link={{ label: t('v3.allChallenges'), to: 'challenges' }} />
          <div className="challenge-grid reveal-section">
            {FEATURED_CHALLENGES.map(({ challenge, image, artwork }) => {
              const goal = SDGS.find(g => g.n === challenge.sdg)!;
              return (
                <article key={challenge.sourceRef} className="challenge-card">
                  <Link className="challenge-art-link" to={to(`challenges/${challenge.sourceRef}`)} aria-label={`Open ${challenge.title}`}>
                    <div className={`challenge-art art-${artwork}`}><img src={image} alt={challenge.title} loading="lazy" /></div>
                  </Link>
                  <p className="challenge-meta"><span className="meta-dot" style={{ backgroundColor: goal.color }} /> SDG {challenge.sdg} &middot; {goal.title}</p>
                  <h3><Link to={to(`challenges/${challenge.sourceRef}`)}>{challenge.title}</Link></h3>
                  <p>{challenge.description}</p>
                  <Link className="challenge-cta" to={to(`challenges/${challenge.sourceRef}`)}>{canSubmitIdea(getInnovatorRequest()) ? 'Submit an idea' : getInnovatorRequest()?.status === 'pending' ? 'Track my request' : getInnovatorRequest()?.status === 'revision_requested' ? 'Update my request' : 'Apply now'} <ArrowUpRight /></Link>
                </article>
              );
            })}
          </div>
          <div className="challenges-more" style={{ textAlign: 'center' }}>
            <Link className="cta secondary" to={to('challenges')}>{t('v3.allChallenges')} <ArrowUpRight /></Link>
          </div>
        </div>
      </section>

      <section className="intelligence-section" id="intelligence">
        <div className="inner split">
          <div className="intel-copy">
            <SectionHead eyebrow={t('v3.intelligenceEyebrow')} title={t('v3.intelligenceTitle')} copy={t('v3.intelligenceCopy')} link={{ label: t('v3.discoverIntelligence'), to: 'knowledge' }} />
          </div>
          <div className="intel-visual">
            <ForesightRadar />
          </div>
        </div>
      </section>

      <section className="ecosystem-section" id="ecosystem">
        <div className="inner split">
          <div className="eco-copy">
            <SectionHead eyebrow={t('v3.ecosystemEyebrow')} title={t('v3.ecosystemTitle')} copy={t('v3.ecosystemCopy')} link={{ label: t('v3.exploreNetwork'), to: 'programs' }} />
          </div>
          <div className="eco-visual">
            <EcoMap />
          </div>
        </div>
      </section>

      <section className="programs-section" id="programs">
        <div className="inner">
          <SectionHead eyebrow={t('v3.programsEyebrow')} title={t('v3.programsTitle')} />
          <div className="programs-split">
            <nav className="programs-nav reveal-section">
              {PROGRAMS.map(([num,labelKey,titleKey],i)=><button key={num} type="button" className={`program-item ${i===activeProgram?'active':''}`} aria-pressed={i===activeProgram} onClick={()=>setActiveProgram(i)}><span className="program-num">{num}</span><strong className="program-title">{t(titleKey as never)}</strong><p className="program-desc">{t(labelKey as never)}</p></button>)}
            </nav>
            <div className="program-visual">
              <ProgramVisual type={PROGRAMS[activeProgram][1]} />
            </div>
          </div>
        </div>
      </section>

      <section className="knowledge-section" id="knowledge">
        <div className="inner">
          <SectionHead eyebrow={t('v3.knowledgeEyebrow')} title={t('v3.knowledgeTitle')} link={{ label: t('v3.exploreResources'), to: 'knowledge' }} />
          <div className="purpose-banner">
            <h2>{t('v3.impactTitle')}</h2>
            <p>{t('v3.impactCopy')}</p>
            <Link className="text-link" to={to('knowledge')}>{t('v3.discoverImpact')} <ArrowUpRight /></Link>
          </div>
          <div className="knowledge-grid reveal-section">
            <article className="knowledge-card featured">
              <div className="knowledge-art"><img src="/images/homepage/foresight.webp" alt="Researchers reviewing future intelligence and strategic trends" loading="lazy" /></div>
              <p className="knowledge-meta">{t('v3.knowledge1Cat')}</p>
              <h3>{t('v3.knowledge1')}</h3>
              <p>{t('v3.knowledge1Copy')}</p>
              <Link className="text-link" to={to('knowledge')}>Explore resource <ArrowUpRight /></Link>
            </article>
            {KNOWLEDGE_ITEMS.slice(1).map(([title, category, copy], i) => (
              <article key={title} className="knowledge-card">
                <div className="knowledge-art"><img src={i === 0 ? '/images/homepage/collaboration.webp' : '/images/homepage/sustainability.webp'} alt={i === 0 ? 'Collaborative open innovation workshop' : 'Sustainable innovation and clean energy'} loading="lazy" /></div>
                <p className="knowledge-meta">{t(category as never)}</p>
                <h3>{t(title as never)}</h3>
                <p>{t(copy as never)}</p>
                <Link className="text-link" to={to('knowledge')}>Explore resource <ArrowUpRight /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="impact-section" id="impact">
        <div className="inner">
          <SectionHead eyebrow="07 / INSTITUTIONAL IMPACT" title="Global reach. Collective impact." />
          <div className="impact-grid reveal-section">
            <ImpactStat value={53} label="Member States" suffix="" />
            <ImpactStat value={ICESCO_2026_CHALLENGES.length} label="Development challenges" suffix="" />
            <ImpactStat value={17} label="Sustainable Development Goals" suffix="" />
            {/* Partnership count omitted until verified source data is available. */}
          </div>
        </div>
      </section>

      <section className="join-section" id="join">
        <div className="join-sphere" aria-hidden="true" />
        <div className="inner join-content reveal-section">
          <p className="section-eyebrow">{t('v3.joinEyebrow')}</p>
          <h2 className="join-title">{t('v3.joinTitle').replace(/\n/g, ' ')}</h2>
          <p>{t('v3.joinCopy')}</p>
          <div className="join-actions">
            <button className="cta primary" onClick={() => dialogRef.current?.showModal()}>{t('v3.joinCta')} <ArrowRight /></button>
            <a className="cta secondary" href="#challenges">Explore challenges <ArrowRight /></a>
          </div>
        </div>
      </section>

      <dialog ref={dialogRef} className="join-dialog"><button className="dialog-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Close">×</button>
        <p className="section-eyebrow">{t('v3.joinDialogEyebrow')}</p>
        <h2>{t('v3.joinDialogTitle')}</h2>
        <p>{t('v3.joinDialogCopy')}</p>
        <form onSubmit={e => { e.preventDefault(); dialogRef.current?.close(); alert(t('v3.joinPreview')); }}>
          <label>{t('v3.joinProfile')}<select value={profile} onChange={e => setProfile(e.target.value)}>{[t('v3.profileInnovator'), t('v3.profileResearcher'), t('v3.profileInstitution'), t('v3.profileStartup'), t('v3.profileExpert'), t('v3.profileMemberState')].map(x => <option key={x}>{x}</option>)}</select></label>
          <label>{t('v3.joinEmail')}<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
          <button className="cta primary" type="submit">{t('v3.joinCta')} <ArrowRight /></button>
        </form>
      </dialog>
    </section>
  );
}

/* ---------- Shared components ---------- */

let raf = 0;

function ForesightRadar() {
  const host = useRef<SVGSVGElement>(null);
  const [active, setActive] = useState(-1);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Illustrative demonstration signals, clearly identified.
  const signals = [
    { id: 'a', label: 'AI-augmented research', ring: 3, angle: 10, color: '#a8e6cf' },
    { id: 'b', label: 'Climate adaptation tech', ring: 2, angle: 50, color: '#42c6c8' },
    { id: 'c', label: 'Digital heritage archives', ring: 4, angle: 130, color: '#d7c8a6' },
    { id: 'd', label: 'Open innovation funding', ring: 3, angle: 200, color: '#a8e6cf' },
    { id: 'e', label: 'Cross-border collaboration', ring: 1, angle: 290, color: '#42c6c8' },
  ];

  useEffect(() => {
    if (!host.current || reduce) return;
    const svg = host.current;
    const cx = svg.clientWidth / 2;
    const cy = svg.clientHeight / 2;
    const sweep = document.getElementById('radar-sweep')!;
    let angle = 0;
    const animate = () => {
      angle = (angle + 1.2) % 360;
      sweep.setAttribute('d', `M${cx} ${cy} L${cx + Math.cos(angle * Math.PI / 180) * 150} ${cy - Math.sin(angle * Math.PI / 180) * 150}`);
      raf = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(raf);
  }, [reduce]);

  const pos = (angle: number, r: number) => {
    const cx = 160, cy = 160;
    const a = (angle - 90) * Math.PI / 180;
    return [cx + Math.cos(a) * r, cy - Math.sin(a) * r];
  };

  return (
    <div className="radar-wrap">
      <svg ref={host} className="radar" viewBox="0 0 320 320" aria-label="Innovation foresight radar (illustrative demonstration signals)">
        <defs>
          <filter id="radarglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="blur" /><feComposite in="SourceGraphic" in2="blur" operator="over" /></filter>
        </defs>
        {[1, 2, 3, 4, 5].map(r => <circle key={r} cx="160" cy="160" r={r * 24} fill="none" stroke="#3e5170" strokeWidth="0.5" opacity={0.35} />)}
        {[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
          const [x1, y1] = pos(a, 5); const [x2, y2] = pos(a, 128);
          return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3e5170" strokeWidth="0.4" opacity={0.25} />;
        })}
        <line id="radar-sweep" x1="160" y1="160" x2="160" y2="10" stroke="#a8e6cf" strokeWidth="1.5" opacity="0.6" filter="url(#radarglow)" />
        {signals.map((s, i) => {
          const [x, y] = pos(s.angle, s.ring * 24 + 6);
          const activeState = active === i;
          return (
            <circle key={s.id} className={`radar-signal ${activeState ? 'active' : ''}`} cx={x} cy={y} r={activeState ? 5.5 : 3.5} fill={s.color} stroke="#0b111d" strokeWidth={1}
              tabIndex={0} role="button" aria-label={`${s.label} — illustrative demonstration signal`}
              onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(-1)}
              onFocus={() => setActive(i)} onBlur={() => setActive(-1)}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setActive(i); }} />
          );
        })}
      </svg>
      <div className="radar-hint">Select a signal to discover more — illustrative demonstration data</div>
    </div>
  );
}

function EcoMap() {
  const host = useRef<SVGSVGElement>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (!host.current || reduce) return;
    const drawConnections = () => {
      const layer = document.getElementById('map-connections');
      if (!layer) return;
      layer.innerHTML = '';
      const members = MEMBER_STATES.filter(c => c.region === 'African').slice(0, 6);
      for (let i = 0; i < members.length - 1; i++) {
        const aGeometry = getGeometry(members[i].iso3);
        const bGeometry = getGeometry(members[i + 1].iso3);
        if (!aGeometry || !bGeometry) continue;
        const a = featureCentroid(aGeometry);
        const b = featureCentroid(bGeometry);
        if (!a || !b) continue;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', String(a[0])); line.setAttribute('y1', String(-a[1]));
        line.setAttribute('x2', String(b[0])); line.setAttribute('y2', String(-b[1]));
        line.setAttribute('stroke', '#42c6c8'); line.setAttribute('strokeWidth', '0.8'); line.setAttribute('opacity', '0.35');
        line.setAttribute('class', 'map-connection');
        layer.appendChild(line);
      }
    };
    drawConnections();
  }, [reduce]);

  const getGeometry = (iso3: string) => {
    const found = drawnWorldFeatures().find(f => f.iso3 === iso3);
    return found ? found.feature.geometry : undefined;
  };

  return (
    <div className="map-wrap">
      <svg ref={host} className="eco-map" viewBox="-180 -90 360 180" aria-label="ICESCO Member States geographic visualization">
        <g id="map-connections" />
        {drawnWorldFeatures().map(({ iso3, feature }) => {
          const member = MEMBER_STATES.some(c => c.iso3 === iso3);
          const focusedState = focused === iso3;
          return (
            <g key={iso3} className={`map-country ${member ? 'is-member' : 'is-other'} ${focusedState ? 'is-focused' : ''}`}>
              <a href={member ? `https://resilience.icesco.org/countries/${iso3}` : undefined} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-label={member ? iso3 : undefined}>
                <path d={/*@ts-ignore*/featurePathString(feature.geometry)} fill={member ? (focusedState ? '#ccfaef' : '#a8e6cf') : '#183345'} stroke={member ? '#75e8d1' : '#315064'} strokeWidth={member ? 0.9 : 0.5} fillOpacity={member ? 0.18 : 0} />
              </a>
              {member && !focusedState && <circle className="map-marker" cx={/*@ts-ignore*/featureCentroid(feature.geometry)?.[0] ?? 0} cy={/*@ts-ignore*/-(featureCentroid(feature.geometry)?.[1] ?? 0)} r="1.6" fill="#ccfaef" stroke="#0b111d" strokeWidth="0.6" onMouseEnter={() => setFocused(iso3)} onMouseLeave={() => setFocused(null)} /> }
            </g>
          );
        })}
      </svg>
      <div className="map-hint">ICESCO Member States — verified geographic data (Natural Earth)</div>
    </div>
  );
}

function ProgramVisual({ type }: { type: string }) {
  const photos: Record<string, { src: string; alt: string }> = {
    'v3.programLabs': { src: '/images/homepage/lab.webp', alt: 'Innovation laboratory research' },
    'v3.programAccelerator': { src: '/images/homepage/accelerator.webp', alt: 'Startup accelerator team collaboration' },
    'v3.programFunding': { src: '/images/homepage/funding.webp', alt: 'Innovation funding review' },
    'v3.programAcademy': { src: '/images/homepage/academy.webp', alt: 'Innovation academy learning' },
    'v3.programSolutions': { src: '/images/homepage/technology.webp', alt: 'Technology solutions research' },
  };
  const photo = photos[type] ?? photos['v3.programLabs'];
  return <img className="program-photo" src={photo.src} alt={photo.alt} loading="lazy" />;
}

function ImpactStat({ value, label, suffix }: { value: number | null; label: string; suffix: string }) {
  return (
    <div className="impact-stat">
      {value !== null ? <span className="impact-count" data-target={value} data-suffix={suffix}>{value}</span> : <span className="impact-count">—</span>}
      <p className="impact-label">{label}</p>
    </div>
  );
}

function formatSectionTitle(title: string): ReactNode {
  const emphasis: Record<string, string> = {
    'The future is\na collective\nendeavour.': 'endeavour.',
    'Big challenges.\nBold solutions.': 'Bold solutions.',
    'See beyond\nthe horizon.': 'the horizon.',
    'Connected minds.\nShared ambitions.': 'Shared ambitions.',
    'Make innovation\nhappen.': 'happen.',
    'Knowledge that\nmoves us forward.': 'us forward.',
  };
  const value = emphasis[title];
  if (!value) return title.split('\n').map((line, i) => <span className="v4-heading-line" key={i}>{line}</span>);
  return title.split('\n').map((line, i) => {
    const index = line.indexOf(value);
    if (index >= 0) return <span className="v4-heading-line" key={i}>{line.slice(0, index)}<em>{value}</em>{line.slice(index + value.length)}</span>;
    return <span className="v4-heading-line" key={i}>{line}</span>;
  });
}

function HeroRibbon() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!host.current) return;
    const canvas=document.createElement('canvas');host.current.appendChild(canvas);
    let renderer:THREE.WebGLRenderer|null=null;
    try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});}catch{canvas.remove();return;}
    const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(32,1,.1,100);camera.position.z=7;
    const mobile=window.matchMedia('(max-width:767px)').matches;const reduce=window.matchMedia('(prefers-reduced-motion:reduce)').matches;renderer.setPixelRatio(Math.min(window.devicePixelRatio,mobile?1:1.5));renderer.setClearColor(0x0b1226,0);
    const group=new THREE.Group();scene.add(group);
    const material=(j:number)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uPointer:{value:new THREE.Vector2()},uOffset:{value:j*.04}},vertexShader:`uniform float uTime;uniform vec2 uPointer;uniform float uOffset;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.y+=sin(p.x*1.2+uTime*.55+uOffset)*.34;p.z+=cos(p.x*1.7-uTime*.42)*.16;p.x+=uPointer.x*.07*(1.-uv.x);p.y+=uPointer.y*.05;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.)}`,fragmentShader:`varying vec2 vUv;void main(){vec3 c1=vec3(.086,.236,.531);vec3 c2=vec3(.16,.718,.737);vec3 c3=vec3(.663,.929,.878);float e=smoothstep(.0,.18,vUv.y)*smoothstep(1.,.82,vUv.y);vec3 c=mix(c1,c2,smoothstep(.0,1.,vUv.x));c=mix(c,c3,smoothstep(.72,1.,vUv.x)*.55);gl_FragColor=vec4(c,e*.82)}`});
    for(let i=0;i<10;i++){const g=new THREE.PlaneGeometry(7.8,.52,180,8);g.translate(0,(i-4.5)*.28,0);const m=new THREE.Mesh(g,material(i));m.rotation.z=-.48;m.position.set(.55,-.15,i*.018);group.add(m);}
    let px=0,py=0,visible=true,raf=0,lastFrame=0;
    const pointer=(e:PointerEvent)=>{const r=host.current!.getBoundingClientRect();px=(e.clientX-r.left)/r.width-.5;py=-((e.clientY-r.top)/r.height-.5)};
    host.current.addEventListener('pointermove',pointer);const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting},{threshold:.05});observer.observe(host.current);
    const resize=()=>{const r=host.current!.getBoundingClientRect();renderer!.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix()};addEventListener('resize',resize);resize();const clock=new THREE.Clock();
    const render=()=>{const t=clock.getElapsedTime();group.children.forEach(m=>{const s=m as THREE.Mesh;const sm=s.material as THREE.ShaderMaterial;sm.uniforms.uTime.value=t;sm.uniforms.uPointer.value.lerp(new THREE.Vector2(px,py),.045)});group.rotation.z=-.08+Math.sin(t*.12)*.025;renderer!.render(scene,camera)};
    const frame=(now:number)=>{if(!visible||document.hidden){raf=requestAnimationFrame(frame);return}if(mobile&&now-lastFrame<33){raf=requestAnimationFrame(frame);return}lastFrame=now;render();raf=requestAnimationFrame(frame)};
    if(reduce)render();else frame(0);
    return()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);observer.disconnect();host.current?.removeEventListener('pointermove',pointer);group.children.forEach(c=>{const m=c as THREE.Mesh;m.geometry.dispose();(m.material as THREE.Material).dispose()});renderer?.dispose();canvas.remove()};
  },[]);return <div ref={host} className="hero-ribbon" aria-hidden="true"/>;
}

function HeroCardCarousel({ to }: { to: (path: string) => string }) {
  const { t, tr, number, locale } = useI18n();
  const db = useDb();
  const rootRef = useRef<HTMLElement>(null);
  const slotsRef = useRef<Array<HTMLDivElement | null>>([]);
  const cardsRef = useRef<Array<HTMLElement | null>>([]);
  const pauseRef = useRef({ user: false, hover: false, focus: false, visible: false, scroll: false });
  const layoutStateRef = useRef<'CAROUSEL' | 'MORPHING' | 'EXPANDED'>('CAROUSEL');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const signals = db.signals.slice(0, 5);
  const [selectedSignal, setSelectedSignal] = useState(0);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const goals = [4, 9, 6].map(id => SDGS.find(item => item.n === id)!);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(motion.matches);
    motion.addEventListener('change', update);
    return () => motion.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const slots = slotsRef.current.filter(Boolean) as HTMLDivElement[];
    if (!root || slots.length !== 4) return;

    const media = gsap.matchMedia();
    media.add({ desktopMotion: '(min-width: 768px) and (prefers-reduced-motion: no-preference)', mobile: '(max-width: 767px)', reduced: '(prefers-reduced-motion: reduce)' }, context => {
      const { desktopMotion } = context.conditions as { desktopMotion: boolean; mobile: boolean; reduced: boolean };
      if (!desktopMotion) {
        const mobile = window.matchMedia('(max-width: 767px)').matches;
        root.classList.add('is-motion-static');
        root.classList.toggle('is-mobile-static', mobile);
        const observer = mobile ? new IntersectionObserver(([entry]) => root.classList.toggle('is-visible', entry.isIntersecting && entry.intersectionRatio > 0.05), { threshold: [0, 0.05, 0.2] }) : null;
        observer?.observe(root);
        return () => { observer?.disconnect(); root.classList.remove('is-motion-static', 'is-mobile-static', 'is-visible'); };
      }

    const rtl = document.documentElement.dir === 'rtl';
    const hero = root.parentElement?.querySelector<HTMLElement>('.hero');
    const grid = root.querySelector<HTMLElement>('.premium-card-grid');
    // Measure each slot's natural document position, not its current animated
    // viewport position. Hero typography can change the natural slot position.
    const measureOffsets = () => {
      const compactTablet = window.innerWidth <= 860;
      const targetX = window.innerWidth * (compactTablet ? (rtl ? 0.23 : 0.77) : (rtl ? 0.32 : 0.68));
      const targetY = window.innerHeight * (window.innerWidth <= 600 ? 0.22 : compactTablet ? 0.72 : window.innerWidth <= 1023 ? 0.46 : 0.53);
      return slots.map(slot => {
        const rect = slot.getBoundingClientRect();
        const x = Number(gsap.getProperty(slot, 'x')) || 0;
        const y = Number(gsap.getProperty(slot, 'y')) || 0;
        return {
          x: targetX - (rect.left + window.scrollX + rect.width / 2 - x),
          y: targetY - (rect.top + window.scrollY + rect.height / 2 - y),
        };
      });
    };
    let offsets = measureOffsets();
    const refreshOffsets = () => { offsets = measureOffsets(); };
    ScrollTrigger.addEventListener('refreshInit', refreshOffsets);

    const observer = new IntersectionObserver(entries => {
      const visible = entries.some(entry => entry.isIntersecting && entry.intersectionRatio > 0.08);
      pauseRef.current.visible = visible;
      root.classList.toggle('is-visible', visible);
    }, { threshold: [0, 0.08, 0.2] });
    slots.forEach(slot => observer.observe(slot));
    root.style.setProperty('--morph-progress', '0');
    const syncScrollState = (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const state = clamped <= 0.001 ? 'CAROUSEL' : clamped >= 0.999 ? 'EXPANDED' : 'MORPHING';
      layoutStateRef.current = state;
      pauseRef.current.scroll = state !== 'CAROUSEL';
      root.classList.toggle('is-morphing', state === 'MORPHING');
      root.classList.toggle('is-expanded', state === 'EXPANDED');
      root.classList.toggle('is-transforming', state !== 'CAROUSEL');
    };
    const timeline = gsap.timeline({ scrollTrigger: {
      trigger: root,
      // Never begin the morph before the user has scrolled.
      start: () => Math.max(0, root.getBoundingClientRect().top + window.scrollY - window.innerHeight),
      end: 'top 8%',
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: self => syncScrollState(self.progress),
      onRefresh: self => syncScrollState(self.progress),
      onLeaveBack: () => syncScrollState(0),
      onLeave: () => syncScrollState(1),
    }});
    timeline.fromTo(slots,
      { x: (i: number) => offsets[i].x, y: (i: number) => offsets[i].y },
      { x: 0, y: 0, duration: 1, ease: 'none', stagger: 0, immediateRender: true }, 0)
      .fromTo(root, { '--morph-progress': 0 }, { '--morph-progress': 1, duration: 1, ease: 'none' }, 0);
    let resizeFrame = 0;
    const resize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => { ScrollTrigger.refresh(); });
    };
    // Recalculate on content reflow as well as viewport resize. Observe the
    // layout containers only; animated transforms must not trigger refreshes.
    const sizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (hero) sizeObserver?.observe(hero);
    if (grid) sizeObserver?.observe(grid);
    window.addEventListener('resize', resize);
    let cancelled = false;
    void document.fonts?.ready.then(() => { if (!cancelled) resize(); });
    return () => {
      cancelled = true;
      observer.disconnect();
      sizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      ScrollTrigger.removeEventListener('refreshInit', refreshOffsets);
      cancelAnimationFrame(resizeFrame);
      timeline.scrollTrigger?.kill();
      timeline.kill();
      root.style.removeProperty('--morph-progress');
      root.classList.remove('is-transforming', 'is-morphing', 'is-expanded', 'is-visible');
    };
    });
    return () => media.revert();
  }, [locale]);

  useEffect(() => {
    if (reduce) return;
    const timer = window.setInterval(() => {
      const state = pauseRef.current;
      if (!state.user && !state.hover && !state.focus && state.visible && !state.scroll) setActive(i => (i + 1) % 4);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reduce]);

  const handlePause = () => {
    pauseRef.current.user = !pauseRef.current.user;
    setPaused(pauseRef.current.user);
  };
  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') pointerStart.current = { x: event.clientX, y: event.clientY };
  };
  const handlePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || Math.abs(event.clientX - start.x) < 48 || Math.abs(event.clientY - start.y) > Math.abs(event.clientX - start.x)) return;
    setActive(index => (index + (event.clientX < start.x ? 1 : 3)) % 4);
  };
  const cardClass = (index: number, style = '') => `premium-card ${style} ${index === active && !reduce ? 'is-active' : ''}`.trim();
  const setCard = (index: number) => (node: HTMLElement | null) => { cardsRef.current[index] = node; };
  const setSlot = (index: number) => (node: HTMLDivElement | null) => { slotsRef.current[index] = node; };
  const stackStyle = (index: number) => ({ '--stack-depth': (index - active + 4) % 4 } as React.CSSProperties);
  const slotStyle = (index: number) => ({ zIndex: 4 - ((index - active + 4) % 4) } as React.CSSProperties);

  return <section ref={rootRef} className={`carousel-expanded premium-card-stage ${paused ? 'is-paused' : ''}`} aria-label={t('carousel.stageLabel')} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} onPointerCancel={() => { pointerStart.current = null; }} onMouseEnter={() => { pauseRef.current.hover = true; }} onMouseLeave={() => { pauseRef.current.hover = false; }} onFocusCapture={() => { pauseRef.current.focus = true; }} onBlurCapture={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) pauseRef.current.focus = false; }}>
    <p className="carousel-stage-label">{t('carousel.stageEyebrow')}</p>
    <div className="carousel-expanded-grid premium-card-grid">
      <div ref={setSlot(0)} className="premium-card-slot" style={slotStyle(0)}>
      <article ref={setCard(0)} style={stackStyle(0)} className={cardClass(0, 'discover-card')}>
        <div className="premium-card-head"><span className="premium-kicker">01 / {t('carousel.discover')}</span><ArrowUpRight aria-hidden="true" /></div>
        <h2>{t('carousel.discoverTitle')}</h2><p className="premium-card-copy">{t('carousel.discoverCopy')}</p>
        <div className="discover-browser" aria-label={t('carousel.challengePreview')}>
          {FEATURED_CHALLENGES.map((item, i) => {
            const goal = goals.find(candidate => candidate.n === item.challenge.sdg)!;
            return <Link to={to(`challenges/${item.challenge.sourceRef}`)} className={`discover-row ${active === 0 ? 'row-active' : ''}`} key={item.challenge.sourceRef} style={{ '--sdg-color': goal.color, '--row-index': i } as React.CSSProperties}>
              <span className="sdg-number" style={{ backgroundColor: goal.color }}>SDG {goal.n}</span><span>{item.challenge.title}</span><ArrowUpRight aria-hidden="true" />
            </Link>;
          })}
        </div>
        <div className="discover-metrics"><span><strong>{number(ICESCO_2026_CHALLENGES.length)}</strong>{t('carousel.challengeCount')}</span><span><strong>{number(SDGS.length)}</strong>{t('carousel.goalCount')}</span></div>
        <Link className="premium-card-link" to={to('challenges')}>{t('carousel.exploreChallenges')} <ArrowUpRight /></Link>
      </article>
      </div>

      <div ref={setSlot(1)} className="premium-card-slot" style={slotStyle(1)}>
      <article ref={setCard(1)} style={stackStyle(1)} className={cardClass(1, 'innovate-card')}>
        <div className="premium-card-head"><span className="premium-kicker">02 / {t('carousel.innovate')}</span><ArrowUpRight aria-hidden="true" /></div>
        <h2>{t('carousel.innovateTitle')}</h2><p className="premium-card-copy">{t('carousel.innovateCopy')}</p>
        <p className="workflow-preview-label">{t('carousel.workflowIllustration')}</p>
        <ol className="workflow-lifecycle" aria-label={t('carousel.workflowIllustration')}>
          {['idea', 'screening', 'cocreation', 'evaluation', 'pilot', 'adoption'].map((stage, i) => <li key={stage} style={{ '--stage-index': i } as React.CSSProperties}><span>{String(i + 1).padStart(2, '0')}</span><strong>{t(`carousel.stage.${stage}` as never)}</strong></li>)}
        </ol>
        <p className="workflow-disclaimer">{t('carousel.workflowDisclaimer')}</p>
        <Link className="premium-card-link" to={to('join')}>{t('carousel.discoverJourney')} <ArrowUpRight /></Link>
      </article>
      </div>

      <div ref={setSlot(2)} className="premium-card-slot" style={slotStyle(2)}>
      <article ref={setCard(2)} style={stackStyle(2)} className={cardClass(2, 'anticipate-card')}>
        <div className="premium-card-head"><span className="premium-kicker">03 / {t('carousel.anticipate')}</span><ArrowUpRight aria-hidden="true" /></div>
        <h2>{t('carousel.anticipateTitle')}</h2><p className="premium-card-copy">{t('carousel.anticipateCopy')}</p>
        <div className="intelligence-instrument">
          <div className="radar-sector sector-top">{t('carousel.signals')}</div><div className="radar-sector sector-right">{t('carousel.research')}</div><div className="radar-sector sector-bottom">{t('carousel.cooperation')}</div><div className="radar-sector sector-left">{t('carousel.sustainability')}</div>
          <div className="radar-rings" aria-hidden="true"><i/><i/><i/><i/></div>
          <div className="radar-scan" aria-hidden="true" />
          {signals.map((signal, i) => <button key={signal.id} type="button" className={`radar-marker ${selectedSignal === i ? 'signal-selected' : ''}`} style={{ '--angle': `${i * 61 + 18}deg`, '--distance': `${30 + (i % 3) * 14}%` } as React.CSSProperties} title={`${tr(signal.title)} — ${signal.source}`} aria-label={`${tr(signal.title)}. ${tr(signal.observation)} Source: ${signal.source}`} onMouseEnter={() => setSelectedSignal(i)} onFocus={() => setSelectedSignal(i)} onClick={() => setSelectedSignal(i)}><span>{tr(signal.title)}</span></button>)}
        </div>
        <p className="signal-caption" aria-live="polite">{signals[selectedSignal] ? <>{tr(signals[selectedSignal].title)} <small>— {signals[selectedSignal].source}</small></> : t('carousel.noSignals')}</p>
        <p className="signal-disclaimer">{t('carousel.signalDisclaimer')}</p>
        <Link className="premium-card-link" to={to('intelligence')}>{t('carousel.exploreIntelligence')} <ArrowUpRight /></Link>
      </article>
      </div>

      <div ref={setSlot(3)} className="premium-card-slot" style={slotStyle(3)}>
      <article ref={setCard(3)} style={stackStyle(3)} className={cardClass(3, 'connect-card')}>
        <div className="premium-card-head"><span className="premium-kicker">04 / {t('carousel.connect')}</span><ArrowUpRight aria-hidden="true" /></div>
        <h2>{t('carousel.connectTitle')}</h2>
        <div className="ecosystem-panels">
          <Link to={to('resilience')} className="ecosystem-panel"><Globe2 aria-hidden="true"/><span><strong>{t('carousel.resilience')}</strong><small>{t('carousel.resilienceCopy')}</small></span><ArrowUpRight aria-hidden="true"/></Link>
          <Link to={to('challenges')} className="ecosystem-panel"><Lightbulb aria-hidden="true"/><span><strong>{t('carousel.innovation')}</strong><small>{t('carousel.innovationCopy')}</small></span><ArrowUpRight aria-hidden="true"/></Link>
          <Link to={to('knowledge')} className="ecosystem-panel"><BookOpen aria-hidden="true"/><span><strong>{t('carousel.knowledge')}</strong><small>{t('carousel.knowledgeCopy')}</small></span><ArrowUpRight aria-hidden="true"/></Link>
        </div>
      </article>
      </div>
    </div>
    <div className="carousel-controls" aria-label={t('carousel.controls')}>
      <button type="button" aria-label={t('carousel.previous')} onClick={() => setActive(i => (i + 3) % 4)}>{document.documentElement.dir === 'rtl' ? '›' : '‹'}</button>
      {[0, 1, 2, 3].map(i => <button key={i} type="button" aria-label={t('carousel.goToCard', { count: i + 1 })} className={i === active ? 'active' : ''} aria-current={i === active ? 'true' : undefined} onClick={() => setActive(i)} />)}
      <button type="button" aria-label={paused ? t('carousel.resume') : t('carousel.pause')} onClick={handlePause}>{paused ? '▶' : 'Ⅱ'}</button>
      <button type="button" aria-label={t('carousel.next')} onClick={() => setActive(i => (i + 1) % 4)}>{document.documentElement.dir === 'rtl' ? '‹' : '›'}</button>
    </div>
  </section>;
}

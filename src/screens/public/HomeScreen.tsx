import { ArrowUpRight, ArrowRight, ArrowDown } from 'lucide-react';
import * as THREE from 'three';
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useI18n } from '@/i18n';
import { usePath } from '@/hooks/usePath';
import { ICESCO_2026_CHALLENGES } from '@/data/icesco-2026';
import { SDGS } from '@/data/resilience';
import { MEMBER_STATES } from '@/data/resilience';
import { memberCount, drawnWorldFeatures, featureCentroid, featurePathString } from '@/data/geo';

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
      <h2>{title}</h2>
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
  const { t } = useI18n();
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
              <a className="cta primary" href="#challenges">{t('p.browse')} <ArrowRight /></a>
              <a className="cta secondary" href="#intelligence">{t('p.discoverFuture')}</a>
            </div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-canvas-wrap"><HeroGlobe /></div>
          </div>
        </div>
        <a className="hero-scroll" href="#purpose">{t('p.scroll')} <ArrowDown className="hero-scroll-icon" /></a>
      </section>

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
            {FEATURED_CHALLENGES.map(({ challenge, image }) => {
              const goal = SDGS.find(g => g.n === challenge.sdg)!;
              return (
                <article key={challenge.sourceRef} className="challenge-card">
                  <Link className="challenge-art-link" to={to(`challenges/${challenge.sourceRef}`)} aria-label={`Open ${challenge.title}`}>
                    <div className="challenge-art art-${artwork}"><img src={image} alt={challenge.title} loading="lazy" /></div>
                  </Link>
                  <p className="challenge-meta"><span className="meta-dot" style={{ backgroundColor: goal.color }} /> SDG {challenge.sdg} &middot; {goal.title}</p>
                  <h3><Link to={to(`challenges/${challenge.sourceRef}`)}>{challenge.title}</Link></h3>
                  <p>{challenge.description}</p>
                  <Link className="challenge-cta" to={to(`challenges/${challenge.sourceRef}`)}>Apply now <ArrowUpRight /></Link>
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
              {PROGRAMS.map(([num, labelKey, titleKey], i) => {
                const active = i === activeProgram;
                return (
                  <button key={num} className={`program-item ${active ? 'active' : ''}`} onClick={() => setActiveProgram(i)} aria-pressed={active}>
                    <span className="program-num">{num}</span>
                    <strong className="program-title">{t(titleKey as never)}</strong>
                    <p className="program-desc">{t(labelKey as never)}</p>
                  </button>
                );
              })}
            </nav>
            <div className="programs-panel reveal-section">
              <div className="program-visual"><ProgramVisual type={PROGRAMS[activeProgram][2] as never} /></div>
              <div className="program-copy">
                <strong className="program-active-title">{t(PROGRAMS[activeProgram][2] as never)}</strong>
                <p>{PROGRAMS[activeProgram][3]}</p>
                <a className="cta primary" href={PROGRAMS[activeProgram][4]}>Explore programme <ArrowRight /></a>
              </div>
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
            <ImpactStat value={memberCount()} label="Member States" suffix="" />
            <ImpactStat value={ICESCO_2026_CHALLENGES.length} label="Open innovation challenges" suffix="" />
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

function HeroGlobe() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!host.current || failed) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = document.createElement('canvas');
    host.current.appendChild(canvas);
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      canvas.remove();
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
    camera.position.z = 4.6;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0b111d, 0);

    const WORLD = drawnWorldFeatures();
    const MEMBER_SET = new Set(MEMBER_STATES.map(c => c.iso3.toUpperCase()));
    const positions: number[] = [];
    const colors: number[] = [];
    const mint = new THREE.Color(0xa8e6cf);
    const dim = new THREE.Color(0x173d82);

    const toSphere = (lon: number, lat: number, r: number) => {
      const la = lat * Math.PI / 180;
      const lo = lon * Math.PI / 180;
      return [r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), r * Math.cos(la) * Math.sin(lo)];
    };

    for (const { iso3, feature } of WORLD) {
      const member = MEMBER_SET.has(iso3.toUpperCase());
      const color = member ? mint : dim;
      const rings = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : (feature.geometry.coordinates as any[]);
      for (const ring of rings) {
        const pts = ring as [number, number][];
        const n = pts.length;
        for (let i = 0; i < n; i++) {
          const a = pts[i]; const b = pts[(i + 1) % n];
          const pa = toSphere(a[0], a[1], 1); const pb = toSphere(b[0], b[1], 1);
          positions.push(...pa, ...pb);
          colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
        }
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false });
    const lines = new THREE.LineSegments(geo, mat);
    scene.add(lines);

    const geoRing = new THREE.RingGeometry(1.02, 1.06, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x173d82, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(geoRing, ringMat);
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);

    const particlesGeo = new THREE.BufferGeometry();
    const pPos: number[] = [];
    for (let i = 0; i < (reduced ? 48 : 96); i++) {
      const theta = (i / (reduced ? 48 : 96)) * Math.PI * 2;
      const phi = Math.acos(2 * ((i * 0.61803398875) % 1) - 1);
      const r = 1.12;
      pPos.push(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
    }
    particlesGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0xa8e6cf, transparent: true, opacity: 0.72, size: 0.018, sizeAttenuation: true });
    const particles = new THREE.Points(particlesGeo, pMat);
    scene.add(particles);

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(1.015, 48, 32),
      new THREE.MeshBasicMaterial({ color: 0x173d82, transparent: true, opacity: 0.12, wireframe: true, depthWrite: false })
    );
    scene.add(sphere);

    let angleY = 0;
    let angleX = 0;
    let targetY = 0;
    let targetX = 0;
    const pointerMove = (e: PointerEvent) => {
      const rect = host.current!.getBoundingClientRect();
      targetX = -((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
      targetY = ((e.clientX - rect.left) / rect.width - 0.5) * 0.8;
    };
    host.current.addEventListener('pointermove', pointerMove);

    const resize = () => {
      const { width, height } = host.current!.getBoundingClientRect();
      renderer!.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resize);
    resize();

    const frame = () => {
      raf = requestAnimationFrame(frame);
      angleY += (targetY - angleY) * 0.02;
      angleX += (targetX - angleX) * 0.02;
      if (!reduced) lines.rotation.y += 0.0018;
      lines.rotation.y = angleY;
      lines.rotation.x = angleX;
      sphere.rotation.y = lines.rotation.y;
      sphere.rotation.x = lines.rotation.x;
      ring.rotation.z += 0.0014;
      particles.rotation.y -= 0.001;
      renderer!.render(scene, camera);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      host.current?.removeEventListener('pointermove', pointerMove);
      geo.dispose(); mat.dispose(); particlesGeo.dispose(); pMat.dispose(); geoRing.dispose(); ringMat.dispose();
      sphere.geometry.dispose(); (sphere.material as THREE.Material).dispose();
      renderer?.dispose(); canvas.remove();
    };
  }, [failed]);

  if (failed) {
    return (
      <div className="hero-globe-fallback" aria-hidden="true">
        <svg viewBox="-180 -90 360 180" fill="none" stroke="#173d82" strokeWidth="0.6" strokeLinejoin="round">
          {drawnWorldFeatures().map(({ iso3, feature }) => {
            const member = new Set(MEMBER_STATES.map(c => c.iso3.toUpperCase())).has(iso3.toUpperCase());
            return <path key={iso3} d={/*@ts-ignore*/featurePathString(feature.geometry)} fill={member ? '#a8e6cf' : 'none'} stroke={member ? '#a8e6cf' : '#3e5170'} strokeOpacity={member ? 0.9 : 0.35} fillOpacity={member ? 0.15 : 0} />;
          })}
        </svg>
      </div>
    );
  }
  return <div ref={host} className="hero-canvas" style={{ width: '100%', height: '100%', display: 'block' }} />;
}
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
      {value !== null ? <span className="impact-count" data-target={value} data-suffix={suffix}>0</span> : <span className="impact-count">—</span>}
      <p className="impact-label">{label}</p>
    </div>
  );
}

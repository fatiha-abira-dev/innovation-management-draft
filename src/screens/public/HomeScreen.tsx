import { ArrowUpRight, ArrowDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useI18n } from '@/i18n';
import { usePath } from '@/hooks/usePath';
import { AnimationProvider, registerScene } from '@/animation';
import Lenis from 'lenis';
import { MotionArtwork } from '@/components/public-website/MotionArtwork';
import { ICESCO_2026_CHALLENGES } from '@/data/icesco-2026';
import { SDGS } from '@/data/resilience';

gsap.registerPlugin(ScrollTrigger);

const FEATURED_CHALLENGES = [
  { title: 'Limited access to early childhood education', artwork: 'learning' as const },
  { title: 'Very low investment in research and development', artwork: 'heritage' as const },
  { title: 'Extreme water stress in the Middle East and North Africa', artwork: 'climate' as const },
].map(item => ({ ...item, challenge: ICESCO_2026_CHALLENGES.find(c => c.title === item.title)! }));

export function HomeScreen() {
  const { t } = useI18n();
  const { to } = usePath();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [profile, setProfile] = useState('Innovator');
  const [email, setEmail] = useState('');
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lenis = reduce ? null : new Lenis({ lerp: 0.075, smoothWheel: true });
    let raf = 0;
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update);
      const loop = (time: number) => { lenis.raf(time); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    }
    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.from('.hero-eyebrow', { y: 28, opacity: 0, duration: .9, ease: 'power3.out' });
        gsap.from('.hero h1 .line', { y: 28, opacity: 0, duration: .9, stagger: .09, ease: 'power3.out', delay: .2 });
        gsap.from('.hero-description', { y: 24, opacity: 0, duration: .9, ease: 'power3.out', delay: .55 });
        gsap.from('.hero-actions', { y: 24, opacity: 0, duration: .9, ease: 'power3.out', delay: .65 });
        gsap.from('.hero-scroll', { y: 16, opacity: 0, duration: .8, ease: 'power3.out', delay: .9 });
        gsap.utils.toArray<HTMLElement>('.reveal-section').forEach(el => gsap.from(el, { y: 36, opacity: 0, duration: .95, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 82%', once: true } }));
      }
    }, heroRef);
    return () => { ctx.revert(); if (lenis) { lenis.destroy(); cancelAnimationFrame(raf); } };
  }, []);

  useEffect(() => {
    const heroEl = document.getElementById('top');
    const purposeEl = document.getElementById('purpose');
    const challengesEl = document.getElementById('challenges');
    const intelligenceEl = document.getElementById('intelligence');
    const ecosystemEl = document.getElementById('ecosystem');
    const programsEl = document.getElementById('programs');
    const knowledgeEl = document.getElementById('knowledge');
    const joinEl = document.getElementById('join');

    if (heroEl) registerScene(heroEl, () => ({ update: () => {}, dispose: () => {} }));
    if (purposeEl) registerScene(purposeEl, () => ({ update: () => {}, dispose: () => {} }));
    if (challengesEl) registerScene(challengesEl, () => ({ update: () => {}, dispose: () => {} }));
    if (intelligenceEl) registerScene(intelligenceEl, () => ({ update: () => {}, dispose: () => {} }));
    if (ecosystemEl) registerScene(ecosystemEl, () => ({ update: () => {}, dispose: () => {} }));
    if (programsEl) registerScene(programsEl, () => ({ update: () => {}, dispose: () => {} }));
    if (knowledgeEl) registerScene(knowledgeEl, () => ({ update: () => {}, dispose: () => {} }));
    if (joinEl) registerScene(joinEl, () => ({ update: () => {}, dispose: () => {} }));
  }, []);

  return (
    <AnimationProvider>
      <section className="hero" id="top" ref={heroRef}>
        <div className="hero-scrim" />
        <div className="hero-grid">
          <div className="hero-content">
            <p className="hero-eyebrow" data-reveal="lines">{t('p.heroEyebrow')}</p>
            <h1 data-reveal="lines">{t('p.heroTitle')}</h1>
            <p className="hero-description" data-reveal="lines">{t('p.heroText')}</p>
            <div className="hero-actions"><a className="v3-pill primary" href="#challenges">{t('p.browse')} <ArrowUpRight /></a><a className="v3-pill secondary" href="#intelligence">{t('p.discoverFuture')}</a></div>
          </div>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-canvas-wrap" />
          </div>
        </div>
        <a className="hero-scroll" href="#purpose"><ArrowDown /><span>{t('p.scroll')}</span></a>
      </section>

      <section className="purpose-section v3-section" id="purpose">
        <div className="purpose-grid reveal-section"><div><p className="section-eyebrow">{t('v3.purposeEyebrow')}</p><h2 data-reveal="lines">{t('v3.purposeTitle')}</h2></div><p className="purpose-copy">{t('v3.purposeCopy')}</p></div>
        <div className="purpose-pillars reveal-section">{[
          ['01','v3.pillar1','v3.pillar1t','intelligence'],['02','v3.pillar2','v3.pillar2t','ecosystem'],['03','v3.pillar3','v3.pillar3t','challenges'],['04','v3.pillar4','v3.pillar4t','knowledge']
        ].map(([n,title,copy,id]) => <a href={`#${id}`} key={n} className="purpose-pillar"><span>{n}</span><strong>{t(title as 'v3.pillar1')}</strong><p>{t(copy as 'v3.pillar1t')}</p><ArrowUpRight /></a>)}</div>
        <div className="purpose-art-wrap"><div className="webgl-placeholder" data-section="purpose" data-animation-id="purpose" /></div>
      </section>

      <section className="challenges-section v3-section dark-navy" id="challenges">
        <div className="section-heading reveal-section"><div><p className="section-eyebrow">{t('v3.challengesEyebrow')}</p><h2 data-reveal="lines">{t('v3.challengesTitle')}</h2></div><Link className="text-link" to={to('challenges')}>{t('v3.allChallenges')} <ArrowUpRight /></Link></div>
        <div className="challenge-grid reveal-section">{FEATURED_CHALLENGES.map(({ challenge, artwork }) => {
          const goal = SDGS.find(g => g.n === challenge.sdg)!;
          return <article className="challenge-card homepage-source-challenge" key={challenge.sourceRef} style={{ '--sdg-color': goal.color } as React.CSSProperties}>
            <Link className={`challenge-art art-${artwork}`} to={to(`challenges/${challenge.sourceRef}`)} aria-label={`Open ${challenge.title}`}><MotionArtwork type={artwork}/></Link>
            <p className="challenge-meta"><i/> SDG {challenge.sdg} · {goal.title} · Open for applications (demo)</p>
            <h3><Link to={to(`challenges/${challenge.sourceRef}`)}>{challenge.title}</Link><ArrowUpRight /></h3>
            <p>{challenge.description}</p>
            <Link className="homepage-challenge-cta" to={to(`challenges/${challenge.sourceRef}`)}>Apply now <ArrowUpRight/></Link>
          </article>;
        })}</div>
      </section>

      <section className="intelligence-section v3-section" id="intelligence">
        <div className="intelligence-grid reveal-section"><div><p className="section-eyebrow">{t('v3.intelligenceEyebrow')}</p><h2 data-reveal="lines">{t('v3.intelligenceTitle')}</h2><p className="purpose-copy">{t('v3.intelligenceCopy')}</p><a className="text-link" href="#knowledge">{t('v3.discoverIntelligence')} <ArrowUpRight /></a></div>
          <div className="intelligence-art-wrap"><div className="webgl-placeholder" data-section="intelligence" data-animation-id="intelligence" /></div>
        </div>
      </section>

      <section className="ecosystem-section v3-section institutional-blue" id="ecosystem"><div className="ecosystem-grid reveal-section"><div><p className="section-eyebrow">{t('v3.ecosystemEyebrow')}</p><h2 data-reveal="lines">{t('v3.ecosystemTitle')}</h2><p>{t('v3.ecosystemCopy')}</p><a className="text-link light" href="#programs">{t('v3.exploreNetwork')} <ArrowUpRight /></a></div><div className="ecosystem-art-wrap"><div className="webgl-placeholder" data-section="ecosystem" data-animation-id="ecosystem" /></div></div></section>

      <section className="programs-section v3-section" id="programs"><div className="reveal-section"><p className="section-eyebrow">{t('v3.programsEyebrow')}</p><h2 data-reveal="lines">{t('v3.programsTitle')}</h2></div><div className="programs-art-wrap"><div className="webgl-placeholder" data-section="programs" data-animation-id="programs" /></div><div className="program-rows reveal-section">{[['01','v3.programExperiment','v3.programLabs'],['02','v3.programScale','v3.programAccelerator'],['03','v3.programEnable','v3.programFunding'],['04','v3.programLearn','v3.programAcademy'],['05','v3.programDiscover','v3.programSolutions']].map(([n,label,title])=> <Link className="program-row" to={to('challenges')} key={n}><span>{n} / {t(label as 'v3.programExperiment')}</span><strong>{t(title as 'v3.programLabs')}</strong><ArrowUpRight /></Link>)}</div></section>

      <section className="knowledge-section v3-section dark-navy" id="knowledge"><div className="section-heading reveal-section"><div><p className="section-eyebrow">{t('v3.knowledgeEyebrow')}</p><h2 data-reveal="lines">{t('v3.knowledgeTitle')}</h2></div><Link className="text-link" to={to('knowledge')}>{t('v3.exploreResources')} <ArrowUpRight /></Link></div><div className="knowledge-art-wrap"><div className="webgl-placeholder" data-section="knowledge" data-animation-id="knowledge" /></div><div className="knowledge-grid reveal-section">{[['v3.knowledge1','v3.knowledge1Cat','v3.knowledge1Copy','learning'],['v3.knowledge2','v3.knowledge2Cat','v3.knowledge2Copy','climate'],['v3.knowledge3','v3.knowledge3Cat','v3.knowledge3Copy','heritage']].map(([title,category,copy,_type])=> { return <article className="challenge-card" key={title}><div className="challenge-art knowledge-art"><div className="webgl-placeholder" data-section="knowledge" data-animation-id="knowledge" /></div><p className="challenge-meta">{t(category as 'v3.knowledge1Cat')}</p><h3>{t(title as 'v3.knowledge1')}<ArrowUpRight /></h3><p>{t(copy as 'v3.knowledge1Copy')}</p></article>; })}</div><div className="impact-row reveal-section"><h2 data-reveal="lines">{t('v3.impactTitle')}</h2><div><p>{t('v3.impactCopy')}</p><Link className="text-link" to={to('knowledge')}>{t('v3.discoverImpact')} <ArrowUpRight /></Link></div></div></section>

      <section className="join-section" id="join"><div className="join-glow"/><div className="join-art-wrap"><div className="webgl-placeholder" data-section="join" data-animation-id="join" /></div><div className="join-content reveal-section"><p className="section-eyebrow">{t('v3.joinEyebrow')}</p><h2 data-reveal="lines">{t('v3.joinTitle')}</h2><p>{t('v3.joinCopy')}</p><button className="v3-pill primary" type="button" onClick={() => dialogRef.current?.showModal()}>{t('v3.joinCta')} <ArrowUpRight /></button></div></section>

      <dialog ref={dialogRef} className="join-dialog"><button className="dialog-close" type="button" onClick={() => dialogRef.current?.close()} aria-label="Close">×</button><p className="section-eyebrow">{t('v3.joinDialogEyebrow')}</p><h2>{t('v3.joinDialogTitle')}</h2><p>{t('v3.joinDialogCopy')}</p><form onSubmit={e => {e.preventDefault(); dialogRef.current?.close(); alert(t('v3.joinPreview'));}}><label>{t('v3.joinProfile')}<select value={profile} onChange={e => setProfile(e.target.value)}>{[t('v3.profileInnovator'),t('v3.profileResearcher'),t('v3.profileInstitution'),t('v3.profileStartup'),t('v3.profileExpert'),t('v3.profileMemberState')].map(x => <option key={x}>{x}</option>)}</select></label><label>{t('v3.joinEmail')}<input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></label><button className="v3-pill primary" type="submit">{t('v3.joinCta')} <ArrowUpRight /></button></form></dialog>
    </AnimationProvider>
  );
}

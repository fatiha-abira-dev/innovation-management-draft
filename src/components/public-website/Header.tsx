import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, Search, X } from 'lucide-react';
import gsap from 'gsap';
import { useI18n, LOCALES } from '@/i18n';
import { usePath } from '@/hooks/usePath';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSession } from '@/app/session';

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const { t, locale } = useI18n();
  const { to } = usePath();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const { view } = useSession();
  const isActive = (path: string) => pathname === to(path) || pathname.startsWith(`${to(path)}/`);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const close = () => {
    if (!panel.current) { setOpen(false); return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setOpen(false); trigger.current?.focus(); return;
    }
    gsap.to(panel.current, {
      clipPath: 'inset(0 0 100% 0)', opacity: 0, duration: 0.42, ease: 'power3.inOut',
      onComplete: () => { setOpen(false); trigger.current?.focus(); },
    });
  };
  useEffect(() => {
    if (!panel.current) return;
    document.body.classList.toggle('menu-open', open);
    if (open) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduce) {
        panel.current.style.clipPath = 'inset(0 0 0% 0)'; panel.current.style.opacity = '1';
      } else {
        const headerItems = panel.current.querySelectorAll('.mega-header > *');
        const primary = panel.current.querySelectorAll('.mega-primary-list a');
        const secondary = panel.current.querySelectorAll('.mega-secondary-group');
        gsap.timeline({ defaults: { ease: 'cubic-bezier(0.22,1,0.36,1)' } })
          .fromTo(panel.current, { clipPath: 'inset(0 0 100% 0)', opacity: 0 }, { clipPath: 'inset(0 0 0% 0)', opacity: 1, duration: 0.52 })
          .fromTo(headerItems, { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.04 }, '-=0.28')
          .fromTo(primary, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.48, stagger: 0.065 }, '-=0.18')
          .fromTo(secondary, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, stagger: 0.07 }, '-=0.28');
      }
      window.setTimeout(() => panel.current?.querySelector<HTMLButtonElement>('.mega-close')?.focus(), 30);
    } else document.body.classList.remove('menu-open');
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(); return; }
      if (event.key !== 'Tab' || !panel.current) return;
      const items = Array.from(panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'))
        .filter(item => item.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  }, [open]);

  return <>
    <header className={`v3-header ${scrolled ? 'is-scrolled' : ''}`}><a className="v3-brand" href={to()} aria-label="ICESCO Innovation Hub"><strong>ICESCO</strong><span>INNOVATION HUB</span></a>
      <nav className="v3-desktop-nav" aria-label={t('app.menu')}><a className={isActive('intelligence') ? 'is-active' : ''} aria-current={isActive('intelligence') ? 'page' : undefined} href={to('intelligence')}>{t('v3.headerIntelligence')}</a><a className={isActive('challenges') ? 'is-active' : ''} aria-current={isActive('challenges') ? 'page' : undefined} href={to('challenges')}>{t('v3.headerChallenges')}</a><a className={isActive('resilience') ? 'is-active' : ''} aria-current={isActive('resilience') ? 'page' : undefined} href={to('resilience')}>{t('v3.menuResilience')}</a><a className={isActive('ecosystem') ? 'is-active' : ''} aria-current={isActive('ecosystem') ? 'page' : undefined} href={to('ecosystem')}>{t('v3.headerEcosystem')}</a></nav>
      <div className="v3-header-actions"><a className="v3-header-icon" href={to('search')} aria-label="Search"><Search /></a><a className="v3-news-link" href={to('news')}>News</a><button ref={trigger} className="v3-menu-button" type="button" onClick={() => setOpen(v => !v)} aria-label={t('v3.menu')} aria-expanded={open} aria-controls="mega-menu">{open ? <X /> : <Menu />}<span>{t('v3.menu')}</span></button>{view === 'visitor' ? <button className="v3-pill join" type="button" onClick={() => navigate(to('join'))}>{t('v3.join')} <ArrowUpRight /></button> : <button className="v3-pill join" type="button" onClick={() => navigate(to('account'))}>Account <ArrowUpRight /></button>}</div>
    </header>
    {open && <div id="mega-menu" ref={panel} className="v3-mega" role="dialog" aria-modal="true" aria-label={t('app.menu')}>
      <header className="mega-header">
        <a className="v3-brand mega-brand" href={to()} onClick={close} aria-label="ICESCO Innovation Hub"><strong>ICESCO</strong><span>INNOVATION HUB</span></a>
        <div className="mega-header-actions">
          <a href={to('search')} onClick={close}>Search</a>
          <a href={to('news')} onClick={close}>News</a>
          <button className="mega-close" type="button" onClick={close} aria-label="Close menu">Close <X /></button>
          <a className="mega-account-cta" href={to(view === 'visitor' ? 'join' : 'account')} onClick={close}>{view === 'visitor' ? t('v3.join') : 'My Account'} <ArrowUpRight /></a>
        </div>
      </header>
      <div className="mega-grid">
        <nav className="mega-primary" aria-label="Explore the Hub">
          <p className="mega-section-heading">EXPLORE THE HUB</p>
          <div className="mega-primary-list">
            <a href={to('intelligence')} onClick={close}>Intelligence <ArrowUpRight /></a>
            <a href={to('challenges')} onClick={close}>Challenges <ArrowUpRight /></a>
            <a href={to('resilience')} onClick={close}>Resilience <ArrowUpRight /></a>
            <a href={to('ecosystem')} onClick={close}>Ecosystem <ArrowUpRight /></a>
            <a className="mega-knowledge" href={to('knowledge')} onClick={close}>Knowledge Hub</a>
          </div>
        </nav>
        <nav className="mega-middle" aria-label="Innovation activities">
          <div className="mega-secondary-group">
            <p className="mega-section-heading">MAKE INNOVATION HAPPEN</p>
            <a href={to('programs')} onClick={close}>Programs</a>
            <a href={to('programs')} onClick={close}>Innovation Labs</a>
            <a href={to('programs')} onClick={close}>Accelerator Programs</a>
            <a href={to('programs')} onClick={close}>Funding Opportunities</a>
            <a href={to('programs')} onClick={close}>Innovation Academy</a>
            <a href={to('technologies')} onClick={close}>Technology &amp; Solutions</a>
          </div>
          <div className="mega-secondary-group mega-about">
            <p className="mega-section-heading">ABOUT ICESCO</p>
            <a href={to('about')} onClick={close}>About</a>
            <a href={to('contact')} onClick={close}>Contact</a>
          </div>
        </nav>
        <nav className="mega-right" aria-label="Knowledge and participation">
          <div className="mega-secondary-group">
            <p className="mega-section-heading">KNOWLEDGE &amp; IMPACT</p>
            <a href={to('intelligence')} onClick={close}>Foresight &amp; emerging trends</a>
            <a href={to('knowledge')} onClick={close}>Open innovation playbook</a>
            <a href={to('knowledge')} onClick={close}>Sustainable innovation</a>
            <a href={to('impact')} onClick={close}>Institutional impact</a>
          </div>
          <div className="mega-secondary-group mega-participation">
            <p className="mega-section-heading">BE PART OF THE FUTURE</p>
            <a href={to(view === 'visitor' ? 'join' : 'account')} onClick={close}>{'Join the Innovation Hub' } <ArrowUpRight /></a>
            {view !== 'visitor' && <a href={to('account')} onClick={close}>My Account <ArrowUpRight /></a>}
          </div>
        </nav>
      </div>
      <div className="mega-locales" aria-label="Language">
        {LOCALES.map(l => <button key={l} className={l === locale ? 'active' : ''} type="button" onClick={() => navigate(pathname.replace(/^\/[^/]+/, `/${l}`) + search)}>{l.toUpperCase()}</button>)}
      </div>
    </div>}
  </>;
}

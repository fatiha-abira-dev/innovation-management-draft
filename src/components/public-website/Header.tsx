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

  const close = () => setOpen(false);
  useEffect(() => {
    if (!panel.current) return;
    document.body.classList.toggle('menu-open', open);
    if (open) {
      const rows = panel.current.querySelectorAll('.mega-row');
      gsap.timeline().fromTo(panel.current, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.65, ease: 'expo.out' })
        .fromTo(rows, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.055, ease: 'power3.out' }, '-=0.35');
      panel.current.querySelector<HTMLAnchorElement>('a')?.focus();
    } else document.body.classList.remove('menu-open');
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { close(); trigger.current?.focus(); } };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [open]);

  const nav = [
    ['01', t('v3.menuDiscover'), ''], ['02', t('v3.intelligenceEyebrow').replace(/^03 \/ /, ''), 'intelligence'], ['03', t('v3.headerChallenges'), 'challenges'],
    ['04', t('v3.ecosystemEyebrow').replace(/^04 \/ /, ''), 'ecosystem'], ['05', t('v3.menuPrograms'), 'programs'], ['06', t('v3.knowledgeEyebrow').replace(/^06 \/ /, ''), 'knowledge'],
    ['07', t('v3.menuResilience'), 'resilience']
  ] as const;
  return <>
    <header className={`v3-header ${scrolled ? 'is-scrolled' : ''}`}><a className="v3-brand" href={to()} aria-label="ICESCO Innovation Hub"><strong>ICESCO</strong><span>INNOVATION HUB</span></a>
      <nav className="v3-desktop-nav" aria-label={t('app.menu')}><a className={isActive('intelligence') ? 'is-active' : ''} aria-current={isActive('intelligence') ? 'page' : undefined} href={to('intelligence')}>{t('v3.headerIntelligence')}</a><a className={isActive('challenges') ? 'is-active' : ''} aria-current={isActive('challenges') ? 'page' : undefined} href={to('challenges')}>{t('v3.headerChallenges')}</a><a className={isActive('resilience') ? 'is-active' : ''} aria-current={isActive('resilience') ? 'page' : undefined} href={to('resilience')}>{t('v3.menuResilience')}</a><a className={isActive('ecosystem') ? 'is-active' : ''} aria-current={isActive('ecosystem') ? 'page' : undefined} href={to('ecosystem')}>{t('v3.headerEcosystem')}</a></nav>
      <div className="v3-header-actions"><a className="v3-header-icon" href={to('search')} aria-label="Search"><Search /></a><a className="v3-news-link" href={to('news')}>News</a><button ref={trigger} className="v3-menu-button" type="button" onClick={() => setOpen(v => !v)} aria-expanded={open} aria-controls="mega-menu">{open ? <X /> : <Menu />}<span>{t('v3.menu')}</span></button>{view === 'visitor' ? <button className="v3-pill join" type="button" onClick={() => navigate(to('join'))}>{t('v3.join')} <ArrowUpRight /></button> : <button className="v3-pill join" type="button" onClick={() => navigate(to('account'))}>Account <ArrowUpRight /></button>}</div>
    </header>
    {open && <div id="mega-menu" ref={panel} className="v3-mega" role="dialog" aria-modal="true" aria-label="Menu">
      <button className="mega-close" type="button" onClick={close} aria-label="Close menu"><X /></button>
      <nav>{nav.map(([num, label, path]) => <a className="mega-row" key={path} href={to(path)} onClick={close}><span>{num}</span><strong>{label}</strong><ArrowUpRight /></a>)}</nav>
      <div className="mega-footer"><div className="mega-account"><a href={to(view === 'visitor' ? 'login' : 'account')}>{view === 'visitor' ? t('v3.signIn') : 'Account'}</a><a href={to('help')}>Help</a></div><div>{LOCALES.map(l => <button key={l} className={l === locale ? 'active' : ''} type="button" onClick={() => navigate(pathname.replace(/^\/[^/]+/, `/${l}`) + search)}>{l.toUpperCase()}</button>)}</div></div>
    </div>}
  </>;
}

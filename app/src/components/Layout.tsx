import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { referenceMixes } from '../data/referenceMixes';
import { consoleLabel } from '../data/consoles/models';
import { useUser } from '../lib/storage/userStore';

export const navGroups: { label: string; items: { to: string; icon: string; label: string }[] }[] = [
  { label: 'WORKSPACE', items: [
    { to: '/', icon: '⌂', label: 'Mix Reference' },
    { to: '/console', icon: '▣', label: 'Console Assistant' },
    { to: '/troubleshoot', icon: '⌕', label: 'Troubleshooting' },
    { to: '/festival', icon: '◴', label: 'Festival Mode' }
  ] },
  { label: 'REFERENCE', items: [
    { to: '/library', icon: '▤', label: 'Cheat Sheets' },
    { to: '/reference', icon: '≡', label: 'Reference Mixes' },
    { to: '/tools', icon: '≋', label: 'Audio Tools' },
    { to: '/saved', icon: '☆', label: 'Saved Cards' }
  ] },
  { label: 'PREPARATION', items: [
    { to: '/artists', icon: '♙', label: 'Artist Profiles' },
    { to: '/glossary', icon: '⇄', label: 'Console Terminology' },
    { to: '/packs', icon: '⤓', label: 'Offline Console Packs' },
    { to: '/settings', icon: '⚙', label: 'Settings & Data' }
  ] }
];
const mobileItems = [
  { to: '/', icon: '⌂', label: 'Mix' },
  { to: '/library', icon: '▤', label: 'Library' },
  { to: '/console', icon: '▣', label: 'Console' },
  { to: '/saved', icon: '☆', label: 'Saved' },
  { to: '/more', icon: '⋯', label: 'More' }
];
const moreRoutes = ['/more', '/install', '/reference', '/troubleshoot', '/festival', '/tools', '/artists', '/glossary', '/packs', '/settings', '/coverage'];

/** Search box + grouped links, shared by the desktop sidebar and the phone menu. */
function MenuContent({ isActive, onGo }: { isActive: (to: string) => boolean; onGo?: () => void }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [q, setQ] = useState('');
  return (
    <>
      <form className="search menu-search" role="search" onSubmit={(e) => { e.preventDefault(); navigate(`/library?q=${encodeURIComponent(q)}`); setQ(''); onGo?.(); }}>
        <span className="icon" aria-hidden="true">⌕</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the sound library" placeholder="Search e.g. muddy vocal, kick" enterKeyHint="search" />
      </form>
      <nav aria-label="Sections">
        {navGroups.map((g) => (
          <div key={g.label}>
            <div className="nav-label">{g.label}</div>
            <div className="nav">
              {g.items.map((i) => (
                <div key={i.to}>
                  <NavLink to={i.to} onClick={onGo} className={() => (isActive(i.to) && !(i.to === '/reference' && location.pathname.startsWith('/reference/')) ? 'active' : '')} aria-current={isActive(i.to) ? 'page' : undefined}>
                    <span className="nicon" aria-hidden="true">{i.icon}</span>{i.label}
                  </NavLink>
                  {i.to === '/reference' && referenceMixes.map((m) => (
                    <NavLink key={m.id} to={`/reference/${m.id}`} onClick={onGo} className={({ isActive: a }) => `nav-sub${a ? ' active' : ''}`}>{m.shortTitle}</NavLink>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </>
  );
}

function useOnline() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);
  return online;
}

/** Restores window scroll on back/forward; scrolls to top on new navigation. Overlays (card sheet) don't move the page. */
function useScrollRestoration(pageKey: string) {
  const navType = useNavigationType();
  const positions = useRef<Map<string, number>>(new Map());
  const keyRef = useRef(pageKey);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('sc-scroll') ?? '{}') as Record<string, number>;
      Object.entries(saved).forEach(([k, v]) => positions.current.set(k, v));
    } catch { /* ignore */ }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    let t: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      if (document.body.style.overflow === 'hidden') return; // modal open
      positions.current.set(keyRef.current, window.scrollY);
      clearTimeout(t);
      t = setTimeout(() => sessionStorage.setItem('sc-scroll', JSON.stringify(Object.fromEntries([...positions.current].slice(-40)))), 200);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useLayoutEffect(() => {
    if (keyRef.current === pageKey) return;
    keyRef.current = pageKey;
    if (navType === 'POP') {
      const y = positions.current.get(pageKey) ?? 0;
      window.scrollTo(0, y);
      requestAnimationFrame(() => window.scrollTo(0, y)); // after late layout (charts)
    } else window.scrollTo(0, 0);
  }, [pageKey, navType]);
}

export function Layout({ children, pageKey }: { children: ReactNode; pageKey: string }) {
  const location = useLocation();
  const bgPath = ((location.state as { background?: { pathname: string } } | null)?.background?.pathname) ?? (location.pathname.startsWith('/card/') ? '/' : location.pathname);
  const consoleId = useUser((s) => s.preferences.selectedConsoleId);
  const persistent = useUser((s) => s.persistent);
  const online = useOnline();
  useScrollRestoration(pageKey);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [menuOpen]);
  const crumb = navGroups.flatMap((g) => g.items).find((i) => (i.to === '/' ? bgPath === '/' || bgPath.startsWith('/source') : bgPath.startsWith(i.to)))?.label ?? 'More';
  const isActive = (to: string) => (to === '/' ? bgPath === '/' || bgPath.startsWith('/source') : to === '/more' ? moreRoutes.some((r) => bgPath.startsWith(r)) : bgPath.startsWith(to));

  return (
    <div className="app">
      <a className="skip-link" href="#content">Skip to content</a>
      <aside className="sidebar" aria-label="Main navigation">
        <Link to="/" className="brand" aria-label="SoundCheck home">
          <div className="logo" aria-hidden="true"><b /><b /><b /><b /><b /></div>
          <div className="wordmark">sound<span>check.</span><div className="tiny">LIVE ENGINEER TOOLKIT</div></div>
        </Link>
        <MenuContent isActive={isActive} />
        <div className="sidebottom">
          <div className="avatar" aria-hidden="true">SC</div>
          <div><div className="row-title">My workspace</div><div className="tiny">{persistent ? 'Saved on this device' : 'Not saving — storage unavailable'}</div></div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button type="button" className="menu-btn" aria-label="Menu" aria-expanded={menuOpen} aria-controls="phone-menu" onClick={() => setMenuOpen(true)}><span aria-hidden="true">☰</span> Menu</button>
          <div className="crumb">Workspace / {crumb}</div>
          <div className="top-actions">
            {!online && <span className="pill" role="status"><span className="dot off" />Offline · local reference</span>}
            {online && <span className="pill net-pill desktop-only"><span className="dot" />Works offline</span>}
            <Link className="pill console-pill" to="/console" aria-label={`Selected console: ${consoleLabel(consoleId)}. Change console`}>
              <span aria-hidden="true">◉</span><span className="label">{consoleLabel(consoleId)}</span>
            </Link>
          </div>
        </header>
        <div className="container" id="content" tabIndex={-1}>
          {!persistent && <div className="warning" style={{ marginTop: 0, marginBottom: 14 }}>Browser storage is unavailable (private mode?). Favorites and profiles will not be kept after closing.</div>}
          {children}
          <footer className="app-footer">Reference only. SoundCheck never controls your desk; always check by ear.</footer>
        </div>
      </main>
      {menuOpen && (
        <div className="menu-overlay" onClick={() => setMenuOpen(false)}>
          <div id="phone-menu" className="menu-drawer" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            <div className="menu-head">
              <span className="wordmark">sound<span>check.</span></span>
              <button type="button" className="menu-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
            </div>
            <MenuContent isActive={isActive} onGo={() => setMenuOpen(false)} />
          </div>
        </div>
      )}
      <nav className="mobile-nav" aria-label="Main navigation">
        {mobileItems.map((i) => (
          <NavLink key={i.to} to={i.to} className={() => (isActive(i.to) ? 'active' : '')} aria-current={isActive(i.to) ? 'page' : undefined}>
            <span className="nicon" aria-hidden="true">{i.icon}</span>{i.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

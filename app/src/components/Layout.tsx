import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom';
import { consoleLabel } from '../data/consoles/models';
import { useUser } from '../lib/storage/userStore';

export const navGroups: { label: string; items: { to: string; icon: string; label: string }[] }[] = [
  { label: 'WORKSPACE', items: [
    { to: '/', icon: '⌂', label: 'Mix reference' },
    { to: '/console', icon: '▣', label: 'Console assistant' },
    { to: '/troubleshoot', icon: '⌕', label: 'Troubleshooting' },
    { to: '/festival', icon: '◴', label: 'Festival mode' }
  ] },
  { label: 'REFERENCE', items: [
    { to: '/library', icon: '▤', label: 'Cheat sheets' },
    { to: '/reference', icon: '≡', label: 'Reference mixes' },
    { to: '/tools', icon: '≋', label: 'Audio tools' },
    { to: '/saved', icon: '☆', label: 'Saved cards' }
  ] },
  { label: 'PREPARATION', items: [
    { to: '/artists', icon: '♙', label: 'Artist profiles' },
    { to: '/glossary', icon: '⇄', label: 'Console terminology' },
    { to: '/packs', icon: '⤓', label: 'Offline console packs' },
    { to: '/settings', icon: '⚙', label: 'Settings & data' }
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
        <nav>
          {navGroups.map((g) => (
            <div key={g.label}>
              <div className="nav-label">{g.label}</div>
              <div className="nav">
                {g.items.map((i) => (
                  <NavLink key={i.to} to={i.to} className={() => (isActive(i.to) ? 'active' : '')} aria-current={isActive(i.to) ? 'page' : undefined}>
                    <span className="nicon" aria-hidden="true">{i.icon}</span>{i.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="sidebottom">
          <div className="avatar" aria-hidden="true">SC</div>
          <div><div className="row-title">My workspace</div><div className="tiny">{persistent ? 'Saved on this device' : 'Not saving — storage unavailable'}</div></div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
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
          <footer className="app-footer">SoundCheck · Reference only — it never connects to or controls a mixer. Always verify routing, levels and safe listening conditions.</footer>
        </div>
      </main>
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

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { GuideStatus } from '../data/schema';

/* ---------- toast ---------- */
const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = useCallback((m: string) => {
    setMsg(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(null), 2400);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className="toast" role="status" aria-live="polite" style={{ display: msg ? 'block' : 'none' }}>{msg}</div>
    </ToastCtx.Provider>
  );
}

/* ---------- headings ---------- */
export function PageHead({ title, desc, children }: { title: string; desc?: string; children?: ReactNode }) {
  useEffect(() => {
    document.title = `${title} · SoundCheck`;
  }, [title]);
  return (
    <div className="headrow">
      <div>
        <h1>{title}</h1>
        {desc && <p className="muted" style={{ marginTop: 6 }}>{desc}</p>}
      </div>
      {children}
    </div>
  );
}

/* ---------- guide status ---------- */
export const statusText: Record<GuideStatus, string> = {
  'docs-verified': '✓ Checked against manufacturer manual',
  'hardware-tested': '✓ Hardware tested',
  'needs-verification': '⚠ Unverified draft — check the manual',
  'general-guidance': 'General guidance · exact controls unverified'
};
export function StatusBadge({ status }: { status: GuideStatus }) {
  const cls = status === 'docs-verified' || status === 'hardware-tested' ? 'verified' : status === 'needs-verification' ? 'unverified' : 'general';
  return <span className={`status ${cls}`}>{statusText[status]}</span>;
}

/** Link that opens a card as an overlay over the current page (keeps scroll and filters). */
export function CardLink({ id, className, children, ariaLabel }: { id: string; className?: string; children: ReactNode; ariaLabel?: string }) {
  const location = useLocation();
  const background = (location.state as { background?: unknown } | null)?.background ?? location;
  return (
    <Link to={`/card/${id}`} state={{ background }} className={className} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}

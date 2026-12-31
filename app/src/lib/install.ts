/**
 * "Add to Home Screen" support.
 * Chrome/Edge on Android fire `beforeinstallprompt` once the app is installable; we keep it so a button can
 * show the native install dialog. iPhones never fire it, so they get manual Share → Add to Home Screen steps.
 */
type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };

let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const SEEN_KEY = 'sc-install-seen';

/** Call once at startup, before React renders, so an early event is not missed. */
export function captureInstallPrompt() {
  if (typeof window === 'undefined') return;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallPromptEvent; emit(); });
  window.addEventListener('appinstalled', () => { deferred = null; markInstallSeen(); emit(); });
}

export const subscribeInstall = (l: () => void) => { listeners.add(l); return () => listeners.delete(l); };
export const canPromptInstall = () => deferred !== null;

export async function promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
  const e = deferred;
  if (!e) return 'unavailable';
  deferred = null; // each prompt can only be used once
  emit();
  await e.prompt();
  return (await e.userChoice).outcome;
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export type Platform = 'iphone' | 'android';
export function detectPlatform(ua = typeof navigator === 'undefined' ? '' : navigator.userAgent): Platform {
  return /Android/i.test(ua) ? 'android' : 'iphone';
}
/** iPhone/iPad in a browser other than Safari can't add to the home screen on older iOS. */
export function isIosNonSafari(ua = typeof navigator === 'undefined' ? '' : navigator.userAgent): boolean {
  return /iPhone|iPad|iPod/.test(ua) && /CriOS|FxiOS|EdgiOS|GSA\//.test(ua);
}

export const installSeen = () => { try { return localStorage.getItem(SEEN_KEY) === '1'; } catch { return false; } };
export const markInstallSeen = () => { try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* private mode */ } };

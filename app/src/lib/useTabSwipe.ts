import { useEffect, useRef } from 'react';

/**
 * Swipe left/right anywhere on the page to move between tabs.
 * `ids` is the tab order, `active` the current one, `go` selects a tab.
 * Ignores swipes that start on something that scrolls sideways (the tab strip, tables),
 * on form controls, or near the screen edges (iOS back gesture).
 */
export function useTabSwipe(ids: readonly string[], active: string, go: (id: string) => void, stripSelector?: string) {
  const state = useRef({ ids, active, go });
  state.current = { ids, active, go };

  useEffect(() => {
    let start: { x: number; y: number; t: number } | null = null;
    const EDGE = 24;

    const scrollsSideways = (el: Element | null): boolean => {
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        if (n.matches('input, textarea, select, [contenteditable="true"]')) return true;
        if (n.scrollWidth > n.clientWidth + 1) {
          const ox = getComputedStyle(n).overflowX;
          if (ox === 'auto' || ox === 'scroll') return true;
        }
      }
      return false;
    };

    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) { start = null; return; }
      const t = e.touches[0];
      if (t.clientX < EDGE || t.clientX > window.innerWidth - EDGE || scrollsSideways(e.target as Element)) { start = null; return; }
      start = { x: t.clientX, y: t.clientY, t: Date.now() };
    };
    const onEnd = (e: TouchEvent) => {
      if (!start) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      const quick = Date.now() - start.t < 700;
      start = null;
      if (!quick || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 2) return;
      const { ids, active, go } = state.current;
      const i = ids.indexOf(active);
      const next = dx < 0 ? i + 1 : i - 1;
      if (i < 0 || next < 0 || next >= ids.length) return;
      go(ids[next]);
    };

    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend', onEnd, { passive: true });
    const onCancel = () => { start = null; };
    window.addEventListener('touchcancel', onCancel, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onCancel);
    };
  }, []);

  // keep the selected tab visible in a sideways-scrolling tab strip
  useEffect(() => {
    if (!stripSelector) return;
    const strip = document.querySelector<HTMLElement>(stripSelector);
    const chip = strip?.querySelector<HTMLElement>('.active, [aria-selected="true"], [aria-current="true"]');
    if (!strip || !chip) return;
    const s = strip.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    const left = strip.scrollLeft + (c.left - s.left) - (s.width - c.width) / 2;
    if (typeof strip.scrollTo === 'function') strip.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [active, stripSelector]);
}

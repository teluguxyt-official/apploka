import { useEffect, useState } from 'react';

const KEY = 'txy-theme';
const EVENT = 'txy-theme';

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void> };
};

export const isDark = () => document.documentElement.classList.contains('dark');

function paint(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

/** Runs once before the first render so the saved theme never flashes. */
export function applyInitialTheme() {
  const saved = localStorage.getItem(KEY);
  paint(saved ? saved === 'dark' : true);
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Switch theme. Where the browser supports the View Transitions API the new
 * theme sweeps out of the button that was pressed; elsewhere it just flips.
 */
export function setTheme(dark: boolean, origin?: { x: number; y: number }) {
  const commit = () => {
    paint(dark);
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
    window.dispatchEvent(new Event(EVENT));
  };

  const doc = document as ViewTransitionDoc;
  if (!doc.startViewTransition || !origin || reducedMotion()) {
    commit();
    return;
  }

  const transition = doc.startViewTransition(commit);
  transition.ready
    .then(() => {
      const reach = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x),
        Math.max(origin.y, window.innerHeight - origin.y),
      );
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${reach}px at ${origin.x}px ${origin.y}px)`] },
        { duration: 620, easing: 'cubic-bezier(0.22, 0.9, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
}

export function useTheme() {
  const [dark, setDark] = useState(() => isDark());
  useEffect(() => {
    const sync = () => setDark(isDark());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  const toggle = (origin?: { x: number; y: number }) => setTheme(!isDark(), origin);
  return { dark, toggle };
}

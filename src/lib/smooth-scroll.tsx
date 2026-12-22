import { useEffect, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

let smoother: ScrollSmoother | null = null;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const hasSmoother = () => smoother !== null;

/** Jump or glide to the top of the page — uses the smoother when it is running. */
export function scrollToTop(smooth = false) {
  if (smoother) smoother.scrollTo(0, smooth);
  else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
}

export function scrollToElement(el: Element, smooth = true) {
  if (smoother) smoother.scrollTo(el as HTMLElement, smooth, 'top 88px');
  else el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
}

export function refreshScroll() {
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

/**
 * Wraps the app in GSAP's ScrollSmoother. The wrapper is the page frame and it
 * stays put; the content inside is translated for the eased scroll. Fixed
 * chrome (header, bottom bar, toasts) lives outside this component.
 *
 * Touch devices get a light amount of easing (smoothTouch) instead of the full
 * desktop glide, so native momentum still feels right on a phone. Reduced-motion
 * users get no smoothing at all — both paths render the same wrapper so layout
 * never shifts.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (prefersReducedMotion()) return;

    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1.05,
      smoothTouch: 0.1,
      effects: false,
      normalizeScroll: false,
    });

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);

    const announce = () => window.dispatchEvent(new Event('txy-smoother-change'));
    announce();

    return () => {
      window.removeEventListener('load', onLoad);
      smoother?.kill();
      smoother = null;
      announce();
    };
  }, []);

  return (
    <div id="smooth-wrapper" className="page-frame md:p-5">
      <div id="smooth-content">{children}</div>
    </div>
  );
}

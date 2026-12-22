import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import gsap from 'gsap';
import { hasSmoother } from '@/lib/smooth-scroll';
import { DeviceMobile, FileText, GameController, Lock, Newspaper, ShieldCheck, ShieldWarning, ShoppingBag } from '@/components/icons';
import { useSite } from '../data/listings';
import { cn } from '@/lib/utils';

const link = ({ isActive }: { isActive: boolean }) =>
  cn('flex h-9 items-center gap-2.5 border-l-2 px-3 text-sm transition-colors',
    isActive ? 'border-primary font-medium text-foreground' : 'border-transparent text-foreground/50 hover:border-foreground/20 hover:text-foreground');

const heading = 'px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-foreground/35 first:pt-0';

/** Where the rail parks below the header once it has reached the top of the column. */
const REST_TOP = 100;

/**
 * Minimal desktop sidebar.
 *
 * Outside the smoothed layout it is plain CSS-sticky. Inside GSAP ScrollSmoother
 * (which moves the page with a transform) sticky cannot stick, so the rail is
 * translated by hand and clamped to the main column — it can never slide over
 * the footer.
 */
export default function SideRail() {
  const { listings, blogs } = useSite();
  const rail = useRef<HTMLElement>(null);
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rail.current;
    const col = holder.current;
    if (!el || !col) return;
    const main = el.closest('main');
    if (!main) return;

    const mq = window.matchMedia('(min-width: 1024px)');

    const update = () => {
      const mainRect = main.getBoundingClientRect();
      const colRect = col.getBoundingClientRect();
      const travel = REST_TOP - colRect.top;
      // Stop before the column ends: the rail may never slide over the footer.
      const max = Math.max(0, mainRect.height - el.offsetHeight - (colRect.top - mainRect.top));
      const y = Math.min(Math.max(travel, 0), max);
      el.style.transform = y > 0.5 ? `translate3d(0, ${y}px, 0)` : '';
    };

    const setup = () => {
      gsap.ticker.remove(update);
      el.style.transform = '';
      el.style.position = '';
      if (!mq.matches || !hasSmoother()) return; // CSS sticky handles it
      el.style.position = 'static';
      // The smoother moves the page with a transform, so the rail is placed by
      // hand every frame and clamped to the column it belongs to.
      gsap.ticker.add(update);
      update();
    };

    const t = setTimeout(setup, 0);
    mq.addEventListener('change', setup);
    window.addEventListener('txy-smoother-change', setup);
    window.addEventListener('resize', update);
    return () => {
      clearTimeout(t);
      mq.removeEventListener('change', setup);
      window.removeEventListener('txy-smoother-change', setup);
      window.removeEventListener('resize', update);
      gsap.ticker.remove(update);
      el.style.transform = '';
      el.style.position = '';
    };
  }, []);

  const count = (c: string) => listings.filter((l) => l.category === c).length;
  const browse = [
    { to: '/apps', label: 'Apps', Icon: DeviceMobile, n: count('Apps') },
    { to: '/games', label: 'Games', Icon: GameController, n: count('Games') },
    { to: '/products', label: 'Products', Icon: ShoppingBag, n: count('Products') },
    { to: '/blog', label: 'Blog', Icon: Newspaper, n: blogs.length },
  ];

  return (
    <div ref={holder} className="hidden w-52 shrink-0 self-start lg:block">
      <aside ref={rail} className="sticky top-24 pb-6 pt-12">
        <p className={heading}>Browse</p>
        <nav className="flex flex-col">
          {browse.map(({ to, label, Icon, n }) => (
            <NavLink key={to} to={to} className={link}>
              <Icon className="h-4 w-4" /><span className="flex-1">{label}</span><span className="font-mono text-[11px] opacity-50">{n}</span>
            </NavLink>
          ))}
        </nav>
        <p className={heading}>Legal</p>
        <nav className="flex flex-col">
          <NavLink to="/terms" className={link}><FileText className="h-4 w-4" />Terms</NavLink>
          <NavLink to="/privacy" className={link}><Lock className="h-4 w-4" />Privacy Policy</NavLink>
          <NavLink to="/disclaimer" className={link}><ShieldWarning className="h-4 w-4" />Disclaimer</NavLink>
        </nav>
        <div className="mt-8 border-t border-foreground/[0.08] px-3 pt-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/70"><ShieldCheck className="h-3.5 w-3.5 text-primary" />Reviewed links</p>
          <p className="mt-2 text-xs leading-relaxed text-foreground/45">Links open the original source. We don't host files. <Link to="/disclaimer" className="text-primary hover:underline">Learn more</Link></p>
        </div>
      </aside>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { hasSmoother } from '@/lib/smooth-scroll';
import { GameController, Lock, Newspaper, ShieldWarning, ShieldCheck, ShoppingBag, DeviceMobile } from '@/components/icons';
import { useSite } from '../data/listings';
import { cn } from '@/lib/utils';

const link = ({ isActive }: { isActive: boolean }) =>
  cn('flex h-9 items-center gap-2.5 border-l-2 px-3 text-sm transition-colors',
    isActive ? 'border-primary font-medium text-foreground' : 'border-transparent text-foreground/50 hover:border-foreground/20 hover:text-foreground');

const heading = 'px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-foreground/35 first:pt-0';

/** Minimal sticky desktop sidebar — fits the viewport, never scrolls on its own. */
export default function SideRail() {
  const { listings, blogs } = useSite();
  const rail = useRef<HTMLElement>(null);

  // Inside the smoothed content `position: sticky` cannot stick, so the rail is
  // pinned with ScrollTrigger instead. Without the smoother it stays CSS-sticky.
  useEffect(() => {
    const el = rail.current;
    const main = el?.closest('main');
    if (!el || !main) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    let pin: ScrollTrigger | undefined;
    const setup = () => {
      pin?.kill(true);
      pin = undefined;
      if (!mq.matches || !hasSmoother()) return;
      el.style.position = 'static';
      pin = ScrollTrigger.create({
        trigger: main,
        start: 0,
        end: () => main.getBoundingClientRect().bottom + window.scrollY - el.offsetHeight,
        pin: el,
        pinSpacing: false,
        pinType: 'transform',
      });
    };
    const t = setTimeout(setup, 0);
    mq.addEventListener('change', setup);
    return () => { clearTimeout(t); mq.removeEventListener('change', setup); pin?.kill(true); el.style.position = ''; };
  }, []);
  const count = (c: string) => listings.filter((l) => l.category === c).length;
  const main = [
    { to: '/apps', label: 'Apps', Icon: DeviceMobile, n: count('Apps') }, { to: '/games', label: 'Games', Icon: GameController, n: count('Games') },
    { to: '/products', label: 'Products', Icon: ShoppingBag, n: count('Products') }, { to: '/blog', label: 'Blog', Icon: Newspaper, n: blogs.length },
  ];
  return (
    <aside ref={rail} className="sticky top-24 hidden w-52 shrink-0 self-start pb-6 pt-12 lg:block">
      <p className={heading}>Browse</p>
      <nav className="flex flex-col">
        {main.map(({ to, label, Icon, n }) => (
          <NavLink key={to} to={to} className={link}><Icon className="h-4 w-4" /><span className="flex-1">{label}</span><span className="font-mono text-[11px] opacity-50">{n}</span></NavLink>
        ))}
      </nav>
      <p className={heading}>Legal</p>
      <nav className="flex flex-col">
        <NavLink to="/privacy" className={link}><Lock className="h-4 w-4" />Privacy Policy</NavLink>
        <NavLink to="/disclaimer" className={link}><ShieldWarning className="h-4 w-4" />Disclaimer</NavLink>
      </nav>
      <div className="mt-8 border-t border-foreground/[0.08] px-3 pt-4">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/70"><ShieldCheck className="h-3.5 w-3.5 text-primary" />Reviewed links</p>
        <p className="mt-2 text-xs leading-relaxed text-foreground/45">Links open the original source. We don't host files. <Link to="/disclaimer" className="text-primary hover:underline">Learn more</Link></p>
      </div>
    </aside>
  );
}

import { Link, NavLink } from 'react-router-dom';
import { Gamepad2, Lock, Newspaper, ShieldAlert, ShieldCheck, ShoppingBag, Smartphone } from 'lucide-react';
import { useSite } from '../data/listings';
import { cn } from '@/lib/utils';

const link = ({ isActive }: { isActive: boolean }) =>
  cn('flex h-9 items-center gap-2.5 border-l-2 px-3 text-sm transition-colors',
    isActive ? 'border-primary font-medium text-foreground' : 'border-transparent text-foreground/50 hover:border-foreground/20 hover:text-foreground');

const heading = 'px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-foreground/35 first:pt-0';

/** Minimal sticky desktop sidebar — fits the viewport, never scrolls on its own. */
export default function SideRail() {
  const { listings, blogs } = useSite();
  const count = (c: string) => listings.filter((l) => l.category === c).length;
  const main = [
    { to: '/apps', label: 'Apps', Icon: Smartphone, n: count('Apps') }, { to: '/games', label: 'Games', Icon: Gamepad2, n: count('Games') },
    { to: '/products', label: 'Products', Icon: ShoppingBag, n: count('Products') }, { to: '/blog', label: 'Blog', Icon: Newspaper, n: blogs.length },
  ];
  return (
    <aside className="sticky top-24 hidden w-52 shrink-0 self-start pb-6 pt-12 lg:block">
      <p className={heading}>Browse</p>
      <nav className="flex flex-col">
        {main.map(({ to, label, Icon, n }) => (
          <NavLink key={to} to={to} className={link}><Icon className="h-4 w-4" /><span className="flex-1">{label}</span><span className="font-mono text-[11px] opacity-50">{n}</span></NavLink>
        ))}
      </nav>
      <p className={heading}>Legal</p>
      <nav className="flex flex-col">
        <NavLink to="/privacy" className={link}><Lock className="h-4 w-4" />Privacy Policy</NavLink>
        <NavLink to="/disclaimer" className={link}><ShieldAlert className="h-4 w-4" />Disclaimer</NavLink>
      </nav>
      <div className="mt-8 border-t border-foreground/[0.08] px-3 pt-4">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/70"><ShieldCheck className="h-3.5 w-3.5 text-primary" />Reviewed links</p>
        <p className="mt-2 text-xs leading-relaxed text-foreground/45">Links open the original source. We don't host files. <Link to="/disclaimer" className="text-primary hover:underline">Learn more</Link></p>
      </div>
    </aside>
  );
}

import { Link, NavLink } from 'react-router-dom';
import { Gamepad2, Lock, Newspaper, ShieldAlert, ShieldCheck, ShoppingBag, Smartphone } from 'lucide-react';
import { useSite } from '../data/listings';
import { cn } from '@/lib/utils';

const link = ({ isActive }: { isActive: boolean }) =>
  cn('flex h-9 items-center gap-2.5 rounded-xl px-3 text-sm transition-colors', isActive ? 'bg-primary/10 font-medium text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground');

/** Minimal sticky desktop sidebar — fits the viewport, never scrolls on its own. */
export default function SideRail() {
  const { listings, blogs } = useSite();
  const count = (c: string) => listings.filter((l) => l.category === c).length;
  const main = [
    { to: '/apps', label: 'Apps', Icon: Smartphone, n: count('Apps') }, { to: '/games', label: 'Games', Icon: Gamepad2, n: count('Games') },
    { to: '/products', label: 'Products', Icon: ShoppingBag, n: count('Products') }, { to: '/blog', label: 'Blog', Icon: Newspaper, n: blogs.length },
  ];
  return (
    <aside className="sticky top-20 hidden w-56 shrink-0 self-start pb-6 pt-10 lg:block">
      <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">Browse</p>
      <nav className="flex flex-col gap-0.5">
        {main.map(({ to, label, Icon, n }) => (
          <NavLink key={to} to={to} className={link}><Icon className="h-4 w-4" /><span className="flex-1">{label}</span><span className="text-xs tabular-nums opacity-60">{n}</span></NavLink>
        ))}
      </nav>
      <p className="px-3 pb-2 pt-6 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/70">Legal</p>
      <nav className="flex flex-col gap-0.5">
        <NavLink to="/privacy" className={link}><Lock className="h-4 w-4" />Privacy Policy</NavLink>
        <NavLink to="/disclaimer" className={link}><ShieldAlert className="h-4 w-4" />Disclaimer</NavLink>
      </nav>
      <div className="mt-6 rounded-2xl border bg-card p-3.5">
        <p className="flex items-center gap-1.5 text-xs font-semibold"><ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />Reviewed & safe links</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Links open the original source. We don't host files. <Link to="/disclaimer" className="text-primary">Learn more</Link></p>
      </div>
    </aside>
  );
}

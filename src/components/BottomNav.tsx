import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronRight, Gamepad2, Home, Lock, ShoppingBag, LayoutGrid, Newspaper, Search, ShieldAlert, Smartphone, Moon, Sun } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { openSearch, useTheme } from './Header';
import { openDisclaimer } from './DisclaimerModal';
import { cn } from '@/lib/utils';

const row = 'flex min-h-14 w-full items-center gap-3 border-b border-foreground/[0.07] px-1 text-left text-sm font-medium transition-colors hover:text-primary';

/** Floating pill tab bar — flat, icon-first, with the label shown on the active tab. */
export default function BottomNav() {
  const [more, setMore] = useState(false);
  const { dark, toggle } = useTheme();
  const close = () => setMore(false);
  const links = [
    { to: '/products', label: 'Products', Icon: ShoppingBag },
    { to: '/privacy', label: 'Privacy Policy', Icon: Lock },
  ];
  const tab = ({ isActive }: { isActive: boolean }) => cn(
    'flex h-11 items-center gap-2 rounded-full px-3 transition-all',
    isActive ? 'bg-foreground/[0.09] text-foreground' : 'text-foreground/55',
  );

  return (
    <>
      <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="pointer-events-auto mx-auto flex h-14 max-w-md items-center justify-between gap-1 rounded-full border border-foreground/10 bg-background/95 px-2 shadow-[0_18px_40px_-18px_hsl(var(--foreground)/0.55)] backdrop-blur-xl">
          <NavLink to="/" end className={tab}>
            {({ isActive }) => <><Home className="h-[18px] w-[18px]" />{isActive && <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Home</span>}</>}
          </NavLink>
          <NavLink to="/apps" className={tab}>
            {({ isActive }) => <><Smartphone className="h-[18px] w-[18px]" />{isActive && <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Apps</span>}</>}
          </NavLink>
          <NavLink to="/games" className={tab}>
            {({ isActive }) => <><Gamepad2 className="h-[18px] w-[18px]" />{isActive && <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Games</span>}</>}
          </NavLink>
          <NavLink to="/blog" className={tab}>
            {({ isActive }) => <><Newspaper className="h-[18px] w-[18px]" />{isActive && <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">Blog</span>}</>}
          </NavLink>
          <button onClick={() => setMore(true)} aria-label="More" className={cn('flex h-11 items-center gap-2 rounded-full px-3 transition-all', more ? 'bg-foreground/[0.09] text-foreground' : 'text-foreground/55')}>
            <LayoutGrid className="h-[18px] w-[18px]" />
          </button>
        </div>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="inset-x-0 bottom-0 rounded-t-xl border-t border-foreground/10 bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <SheetHeader><SheetTitle className="text-left text-base font-semibold uppercase tracking-[0.18em]">More</SheetTitle></SheetHeader>
          <button onClick={() => { close(); openSearch(); }} className="mt-4 flex h-11 w-full items-center gap-2.5 rounded-md border border-foreground/10 bg-background px-4 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />Search apps, games, products…
          </button>
          <div className="mt-3 flex flex-col">
            {links.map(({ to, label, Icon }) => (
              <Link key={to} to={to} onClick={close} className={row}>
                <Icon className="h-4 w-4 text-primary" />{label}
                <ChevronRight className="ml-auto h-4 w-4 text-foreground/30" />
              </Link>
            ))}
            <button onClick={() => { close(); openDisclaimer(); }} className={row}>
              <ShieldAlert className="h-4 w-4 text-primary" />Disclaimer
              <ChevronRight className="ml-auto h-4 w-4 text-foreground/30" />
            </button>
            <button onClick={toggle} className={row}>
              {dark ? <Sun className="h-4 w-4 text-primary" /> : <Moon className="h-4 w-4 text-primary" />}
              {dark ? 'Light theme' : 'Dark theme'}
              <span className={cn('ml-auto flex h-6 w-10 items-center rounded-full p-0.5 transition-colors', dark ? 'bg-primary' : 'bg-foreground/20')}>
                <span className={cn('h-5 w-5 rounded-full bg-white shadow transition-transform', dark && 'translate-x-4')} />
              </span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

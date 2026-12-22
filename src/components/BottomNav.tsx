import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CaretRight, DeviceMobile, GameController, House, Lock, MagnifyingGlass, Moon, Newspaper, ShieldWarning, ShoppingBag, SquaresFour, Sun } from '@/components/icons';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { openSearch } from './Header';
import { openDisclaimer } from './DisclaimerModal';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

const row = 'flex min-h-14 w-full items-center gap-3 border-b border-foreground/[0.07] px-1 text-left text-sm font-medium transition-colors hover:text-primary';

const tabs = [
  { to: '/', label: 'Home', Icon: House, end: true },
  { to: '/apps', label: 'Apps', Icon: DeviceMobile },
  { to: '/games', label: 'Games', Icon: GameController },
  { to: '/blog', label: 'Blog', Icon: Newspaper },
];

/** Floating pill tab bar — icon-first, the active tab widens to show its label. */
export default function BottomNav() {
  const [more, setMore] = useState(false);
  const { dark, toggle } = useTheme();
  const close = () => setMore(false);
  const extra = [
    { to: '/products', label: 'Products', Icon: ShoppingBag },
    { to: '/privacy', label: 'Privacy Policy', Icon: Lock },
  ];

  return (
    <>
      <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] md:hidden">
        <div className="pointer-events-auto mx-auto flex h-14 max-w-md items-center justify-between gap-1 rounded-full border border-foreground/10 bg-background/90 px-2 shadow-[0_18px_40px_-18px_hsl(var(--foreground)/0.55)] backdrop-blur-xl">
          {tabs.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => cn(
                'flex h-11 items-center gap-2 rounded-full px-3.5 transition-all duration-300 ease-[cubic-bezier(0.22,0.9,0.24,1)]',
                isActive ? 'bg-foreground/[0.08] text-foreground' : 'text-foreground/50 hover:text-foreground/80',
              )}
            >
              {({ isActive }) => (
                <>
                  <Icon weight={isActive ? 'fill' : 'regular'} className="h-[19px] w-[19px] shrink-0" />
                  {isActive && <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">{label}</span>}
                </>
              )}
            </NavLink>
          ))}
          <button
            onClick={() => setMore(true)}
            aria-label="More"
            className={cn('flex h-11 items-center rounded-full px-3.5 transition-all duration-300', more ? 'bg-foreground/[0.08] text-foreground' : 'text-foreground/50 hover:text-foreground/80')}
          >
            <SquaresFour className="h-[19px] w-[19px]" />
          </button>
        </div>
      </nav>

      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="inset-x-0 bottom-0 rounded-t-2xl border-t border-foreground/10 bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <SheetHeader><SheetTitle className="text-left text-base font-semibold uppercase tracking-[0.18em]">More</SheetTitle></SheetHeader>
          <button onClick={() => { close(); openSearch(); }} className="mt-4 flex h-11 w-full items-center gap-2.5 rounded-xl border border-foreground/10 bg-background px-4 text-sm text-muted-foreground">
            <MagnifyingGlass className="h-4 w-4" />Search apps, games, products…
          </button>
          <div className="mt-3 flex flex-col">
            {extra.map(({ to, label, Icon }) => (
              <Link key={to} to={to} onClick={close} className={row}>
                <Icon className="h-4 w-4 text-primary" />{label}
                <CaretRight className="ml-auto h-4 w-4 text-foreground/30" />
              </Link>
            ))}
            <button onClick={() => { close(); openDisclaimer(); }} className={row}>
              <ShieldWarning className="h-4 w-4 text-primary" />Disclaimer
              <CaretRight className="ml-auto h-4 w-4 text-foreground/30" />
            </button>
            <button
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
              className={row}
            >
              {dark ? <Sun weight="fill" className="h-4 w-4 text-primary" /> : <Moon weight="fill" className="h-4 w-4 text-primary" />}
              {dark ? 'Light theme' : 'Dark theme'}
              <span className={cn('ml-auto flex h-6 w-10 items-center rounded-full p-0.5 transition-colors duration-300', dark ? 'bg-primary' : 'bg-foreground/20')}>
                <span className={cn('h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 ease-[cubic-bezier(0.22,0.9,0.24,1)]', dark && 'translate-x-4')} />
              </span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

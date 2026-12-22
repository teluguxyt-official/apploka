import { NavLink } from 'react-router-dom';
import { DeviceMobile, GameController, House, Newspaper, ShoppingBag } from '@/components/icons';
import { cn } from '@/lib/utils';

const tabs = [
  { to: '/', label: 'Home', Icon: House, end: true },
  { to: '/apps', label: 'Apps', Icon: DeviceMobile },
  { to: '/games', label: 'Games', Icon: GameController },
  { to: '/products', label: 'Products', Icon: ShoppingBag },
  { to: '/blog', label: 'Blog', Icon: Newspaper },
];

/**
 * Floating pill tab bar for small screens.
 *
 * Every tab is a real link, so a normal tap navigates in place and a long-press
 * or modifier-click opens the page in a new tab, exactly like the header nav.
 */
export default function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="pointer-events-auto mx-auto flex h-14 max-w-md items-center justify-between gap-0.5 rounded-full border border-foreground/10 bg-background/90 px-1.5 shadow-[0_18px_40px_-18px_hsl(var(--foreground)/0.55)] backdrop-blur-xl">
        {tabs.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => cn(
              'flex h-11 items-center gap-1.5 rounded-full px-2.5 transition-all duration-300 ease-[cubic-bezier(0.22,0.9,0.24,1)]',
              isActive ? 'bg-foreground/[0.08] px-3 text-foreground' : 'text-foreground/50 hover:text-foreground/80',
            )}
          >
            {({ isActive }) => (
              <>
                <Icon weight={isActive ? 'fill' : 'regular'} className="h-[19px] w-[19px] shrink-0" />
                {isActive && <span className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em]">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

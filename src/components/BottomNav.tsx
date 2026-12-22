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
 * Floating tab bar for small screens.
 *
 * Every tab is a real link, so a normal tap navigates in place and a long-press
 * or modifier-click opens the page in a new tab, exactly like the header nav.
 * Each tab is always icon-over-label; the active one is marked in the accent
 * colour with a filled icon and a short underline.
 */
export default function BottomNav() {
  return (
    <nav
      aria-label="Primary"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md items-stretch gap-0.5 rounded-[26px] border border-foreground/10 bg-background/90 px-1.5 py-1.5 shadow-[0_18px_40px_-18px_hsl(var(--foreground)/0.55)] backdrop-blur-xl">
        {tabs.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'group relative flex flex-1 flex-col items-center justify-center gap-1 rounded-[20px] px-1 pb-1.5 pt-2 transition-colors duration-300',
                isActive ? 'bg-primary/[0.12] text-primary' : 'text-foreground/45 active:bg-foreground/[0.06]',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  weight={isActive ? 'fill' : 'regular'}
                  className="h-[21px] w-[21px] shrink-0 transition-transform duration-300"
                />
                <span className="max-w-full truncate text-[10px] font-semibold uppercase leading-none tracking-[0.1em]">
                  {label}
                </span>
                <span
                  aria-hidden
                  className={cn(
                    'absolute bottom-0.5 h-[2px] w-5 rounded-full bg-primary transition-all duration-300',
                    isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0',
                  )}
                />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

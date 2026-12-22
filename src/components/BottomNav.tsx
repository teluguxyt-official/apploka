import { NavLink, useLocation } from 'react-router-dom';
import { DeviceMobile, GameController, House, Newspaper, ShoppingBag } from '@/components/icons';
import { cn } from '@/lib/utils';
import { typePath, useSite } from '../data/listings';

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
 * Icons only — no labels and no underline. Every tab is a real link, so a tap
 * navigates in place and a long-press or modifier-click opens a new tab. The
 * active tab is filled and tinted with the accent colour; on an item page the
 * tab for that item's category stays lit.
 */
export default function BottomNav() {
  const { pathname } = useLocation();
  const { listings } = useSite();

  const itemId = pathname.startsWith('/item/') ? pathname.split('/')[2] : null;
  const inherited = itemId ? typePath[listings.find((l) => l.id === itemId)?.category ?? ''] ?? null : null;

  return (
    <nav
      aria-label="Primary"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.7rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="pointer-events-auto mx-auto flex max-w-md items-stretch gap-1 rounded-full border border-foreground/10 bg-background/90 p-1.5 shadow-[0_18px_40px_-18px_hsl(var(--foreground)/0.55)] backdrop-blur-xl">
        {tabs.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            title={label}
            className={({ isActive }) =>
              cn(
                'flex h-12 flex-1 items-center justify-center rounded-full transition-colors duration-300',
                isActive || inherited === to
                  ? 'bg-primary/[0.14] text-primary'
                  : 'text-foreground/45 active:bg-foreground/[0.06]',
              )
            }
          >
            {({ isActive }) => (
              <Icon
                weight={isActive || inherited === to ? 'fill' : 'regular'}
                className="h-[22px] w-[22px]"
              />
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

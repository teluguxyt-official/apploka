import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { MagnifyingGlass, Moon, Sun } from '@/components/icons';
import SearchPanel from './SearchPanel';
import { useSite } from '../data/listings';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

export const navLinks = [
  { to: '/apps', label: 'Apps' },
  { to: '/games', label: 'Games' },
  { to: '/products', label: 'Products' },
  { to: '/blog', label: 'Blog' },
];

export const openSearch = () => window.dispatchEvent(new Event('txy-open-search'));

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  const { settings } = useSite();
  const size = compact ? 'h-8 sm:h-9' : 'h-9 md:h-10';
  return (
    <Link to="/" aria-label={`${settings.siteName} home`} className={cn('flex shrink-0 items-center', className)}>
      {/* Two colour variants of the brand mark: ink letters on paper, white letters on ink. */}
      <img src="/app-loka-logo.png" alt={settings.siteName} width={760} height={125} className={cn('w-auto dark:hidden', size)} />
      <img src="/app-loka-logo-ondark.png" alt="" aria-hidden width={760} height={125} className={cn('hidden w-auto dark:block', size)} />
    </Link>
  );
}

const iconButton =
  'flex h-10 w-10 items-center justify-center rounded-full text-foreground/65 transition-colors hover:bg-foreground/[0.06] hover:text-foreground';

/** Sun / moon cross-fade; the theme itself sweeps out from the button. */
export function ThemeToggle({ className }: { className?: string }) {
  const { dark, toggle } = useTheme();
  return (
    <button
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
      className={cn(iconButton, className)}
    >
      <span className="relative block h-[19px] w-[19px]">
        <Sun
          weight="fill"
          className={cn(
            'absolute inset-0 h-[19px] w-[19px] transition-all duration-500 ease-[cubic-bezier(0.22,0.9,0.24,1)]',
            dark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0',
          )}
        />
        <Moon
          weight="fill"
          className={cn(
            'absolute inset-0 h-[19px] w-[19px] transition-all duration-500 ease-[cubic-bezier(0.22,0.9,0.24,1)]',
            dark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100',
          )}
        />
      </span>
    </button>
  );
}

export default function Header() {
  const { settings } = useSite();
  const { pathname } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const on = () => setSearchOpen(true);
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true); }
    };
    window.addEventListener('txy-open-search', on);
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('txy-open-search', on); window.removeEventListener('keydown', key); };
  }, []);

  const solid = scrolled || pathname !== '/';
  const contact = settings.telegram || settings.youtube || (settings.contactEmail ? `mailto:${settings.contactEmail}` : '');

  return (
    <>
      {/* Fixed chrome: it sits outside the smoothed content so it never scrolls away. */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300 md:left-5 md:right-5 md:top-5',
          solid ? 'border-b border-foreground/[0.08] bg-background/85 backdrop-blur-xl md:rounded-t-[26px]' : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:h-[76px] md:gap-4 md:px-8">
          <Logo compact />
          <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 md:flex">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => cn(
                  'relative py-1 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-primary after:transition-all',
                  isActive ? 'text-foreground after:w-full' : 'text-foreground/55 after:w-0 hover:text-foreground hover:after:w-full',
                )}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 md:gap-1.5">
            <button onClick={() => setSearchOpen(true)} aria-label="Search" className={iconButton}>
              <MagnifyingGlass weight="bold" className="h-[18px] w-[18px]" />
            </button>
            <ThemeToggle />
            {contact && <a href={contact} target="_blank" rel="noreferrer" className="btn-red btn-sm ml-1.5 hidden sm:inline-flex">Contact us</a>}
          </div>
        </div>
      </header>
      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

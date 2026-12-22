import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Moon, Search, Sun } from 'lucide-react';
import SearchPanel from './SearchPanel';
import { useSite } from '../data/listings';
import { cn } from '@/lib/utils';

export const navLinks = [
  { to: '/apps', label: 'Apps' },
  { to: '/games', label: 'Games' },
  { to: '/products', label: 'Products' },
  { to: '/blog', label: 'Blog' },
];

const THEME_KEY = 'txy-theme';

export function applyInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const dark = saved ? saved === 'dark' : true;
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains('dark'));
    window.addEventListener('txy-theme', sync);
    return () => window.removeEventListener('txy-theme', sync);
  }, []);
  const toggle = () => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    document.documentElement.style.colorScheme = next ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
    window.dispatchEvent(new Event('txy-theme'));
  };
  return { dark, toggle };
}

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

export default function Header() {
  const { settings } = useSite();
  const { pathname } = useLocation();
  const { dark, toggle } = useTheme();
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
      <header
        className={cn(
          'sticky top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300',
          solid ? 'border-b border-foreground/[0.08] bg-background/90 backdrop-blur-xl' : 'border-b border-transparent bg-transparent',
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
              <Search className="h-[18px] w-[18px]" />
            </button>
            <button onClick={toggle} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} className={iconButton}>
              {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
            {contact && <a href={contact} target="_blank" rel="noreferrer" className="btn-red btn-sm ml-1.5 hidden sm:inline-flex">Contact us</a>}
          </div>
        </div>
      </header>
      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

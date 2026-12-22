import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import SearchPanel from './SearchPanel';
import { useSite } from '../data/listings';
import { LOGO } from '../lib/schema';
import { cn } from '@/lib/utils';

export const navLinks = [
  { to: '/apps', label: 'Apps' },
  { to: '/games', label: 'Games' },
  { to: '/products', label: 'Products' },
  { to: '/blog', label: 'Blog' },
];

/** The site has one dark, cinematic theme. */
export function applyInitialTheme() {
  document.documentElement.classList.add('dark');
  document.documentElement.style.colorScheme = 'dark';
}

export const openSearch = () => window.dispatchEvent(new Event('txy-open-search'));

export function Logo({ className }: { className?: string }) {
  const { settings } = useSite();
  return (
    <Link to="/" aria-label={`${settings.siteName} home`} className={cn('flex shrink-0 flex-col items-center gap-1', className)}>
      <img src={settings.logoUrl || LOGO} alt="" className="h-7 w-7 rounded-full object-cover ring-1 ring-white/20" />
      <span className="border-b border-white/45 pb-0.5 text-[9px] font-semibold uppercase leading-none tracking-[0.2em] text-white">
        {settings.siteName}
      </span>
    </Link>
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
      <header
        className={cn(
          'sticky top-0 z-50 pt-[env(safe-area-inset-top)] transition-colors duration-300',
          solid ? 'border-b border-white/[0.07] bg-background/90 backdrop-blur-xl' : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-4 px-5 md:h-[76px] md:px-8">
          <Logo />
          <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-9 md:flex">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) => cn(
                  'relative py-1 text-[11px] font-medium uppercase tracking-[0.22em] transition-colors after:absolute after:-bottom-0.5 after:left-0 after:h-px after:bg-primary after:transition-all',
                  isActive ? 'text-white after:w-full' : 'text-white/55 after:w-0 hover:text-white hover:after:w-full',
                )}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
            {contact && <a href={contact} target="_blank" rel="noreferrer" className="btn-red btn-sm hidden sm:inline-flex">Contact us</a>}
          </div>
        </div>
      </header>
      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

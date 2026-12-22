import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Moon, Search, Sun } from 'lucide-react';
import SearchPanel from './SearchPanel';
import { useSite } from '../data/listings';
import { LOGO } from '../lib/schema';
import { cn } from '@/lib/utils';

export const navLinks = [
  { to: '/apps', label: 'Apps' }, { to: '/games', label: 'Games' }, { to: '/products', label: 'Products' },
  { to: '/blog', label: 'Blog' },
];

export const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
export function applyInitialTheme() {
  const saved = localStorage.getItem('txy-theme');
  document.documentElement.classList.toggle('dark', saved ? saved === 'dark' : systemDark());
}

export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const sync = () => setDark(document.documentElement.classList.contains('dark'));
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const on = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('txy-theme')) { document.documentElement.classList.toggle('dark', e.matches); sync(); }
    };
    mq.addEventListener('change', on); window.addEventListener('txy-theme', sync);
    return () => { mq.removeEventListener('change', on); window.removeEventListener('txy-theme', sync); };
  }, []);
  const toggle = () => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('txy-theme', next ? 'dark' : 'light');
    window.dispatchEvent(new Event('txy-theme'));
  };
  return { dark, toggle };
}

export const openSearch = () => window.dispatchEvent(new Event('txy-open-search'));

export function Logo() {
  const { settings } = useSite();
  return (
    <Link to="/" className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
      <img src={settings.logoUrl || LOGO} alt={`${settings.siteName} logo`} className="h-8 w-8 rounded-full bg-zinc-950 object-contain p-0.5" />
      <span>{settings.siteName}</span>
    </Link>
  );
}

export default function Header() {
  const { dark, toggle } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  useEffect(() => {
    const on = () => setSearchOpen(true);
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true); } };
    window.addEventListener('txy-open-search', on); window.addEventListener('keydown', key);
    return () => { window.removeEventListener('txy-open-search', on); window.removeEventListener('keydown', key); };
  }, []);

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/[0.97] pt-[env(safe-area-inset-top)] shadow-[0_1px_12px_-6px_rgb(0_0_0/0.12)] backdrop-blur-xl dark:shadow-[0_1px_12px_-6px_rgb(0_0_0/0.6)]">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 pl-4 pr-2 md:h-16 md:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
          {navLinks.map((l) => (
            <NavLink key={l.to} to={l.to}
              className={({ isActive }) => cn('rounded-full px-3 py-1.5 text-sm transition-colors', isActive ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-3 md:border-l md:pl-3">
          <button onClick={() => setSearchOpen(true)} aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted">
            <Search className="h-[18px] w-[18px]" />
          </button>
          <button onClick={toggle} aria-label="Toggle theme" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted">
            {dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>
    </header>
    <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronRight, Gamepad2, Home, Lock, ShoppingBag, LayoutGrid, Newspaper, Search, ShieldAlert, Smartphone } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { openSearch } from './Header';
import { openDisclaimer } from './DisclaimerModal';
import { cn } from '@/lib/utils';

const tab = 'flex flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors active:scale-95';
const row = 'flex min-h-14 w-full items-center gap-3 border-b border-white/[0.07] px-1 text-left text-sm font-medium transition-colors hover:text-primary';

export default function BottomNav() {
  const [more, setMore] = useState(false);
  const cls = ({ isActive }: { isActive: boolean }) => cn(tab, isActive ? 'text-primary' : 'text-white/45');
  const close = () => setMore(false);
  const links = [
    { to: '/products', label: 'Products', Icon: ShoppingBag },
    { to: '/privacy', label: 'Privacy Policy', Icon: Lock },
  ];
  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.08] bg-background/[0.96] pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex h-16 max-w-md gap-1 px-2 py-2">
          <NavLink to="/" end className={cls}><Home className="h-5 w-5" />Home</NavLink>
          <NavLink to="/apps" className={cls}><Smartphone className="h-5 w-5" />Apps</NavLink>
          <NavLink to="/games" className={cls}><Gamepad2 className="h-5 w-5" />Games</NavLink>
          <NavLink to="/blog" className={cls}><Newspaper className="h-5 w-5" />Blog</NavLink>
          <button onClick={() => setMore(true)} className={cn(tab, more ? 'text-primary' : 'text-white/45')}><LayoutGrid className="h-5 w-5" />More</button>
        </div>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="inset-x-0 bottom-0 rounded-t-xl border-t border-white/10 bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <SheetHeader><SheetTitle className="text-left text-base font-semibold uppercase tracking-[0.18em]">More</SheetTitle></SheetHeader>
          <button onClick={() => { close(); openSearch(); }} className="mt-4 flex h-11 w-full items-center gap-2.5 rounded-md border border-white/10 bg-background px-4 text-sm text-white/50">
            <Search className="h-4 w-4" />Search apps, games, products…
          </button>
          <div className="mt-3 flex flex-col">
            {links.map(({ to, label, Icon }) => (
              <Link key={to} to={to} onClick={close} className={row}>
                <Icon className="h-4 w-4 text-primary" />{label}
                <ChevronRight className="ml-auto h-4 w-4 text-white/30" />
              </Link>
            ))}
            <button onClick={() => { close(); openDisclaimer(); }} className={row}>
              <ShieldAlert className="h-4 w-4 text-primary" />Disclaimer
              <ChevronRight className="ml-auto h-4 w-4 text-white/30" />
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ChevronRight, Gamepad2, Home, Lock, ShoppingBag, LayoutGrid, Moon, Newspaper, Search, ShieldAlert, Smartphone, Sun } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { openSearch, useTheme } from './Header';
import { openDisclaimer } from './DisclaimerModal';
import { cn } from '@/lib/utils';

const item = 'flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-medium transition-all active:scale-95';
const row = 'flex min-h-14 w-full items-center gap-3 rounded-2xl px-3 text-left text-sm font-medium transition-colors hover:bg-muted';
const iconBox = 'flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary';

export default function BottomNav() {
  const [more, setMore] = useState(false);
  const { dark, toggle } = useTheme();
  const tab = ({ isActive }: { isActive: boolean }) => cn(item, isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground');
  const close = () => setMore(false);
  const links = [
    { to: '/products', label: 'Products', Icon: ShoppingBag },
    { to: '/privacy', label: 'Privacy Policy', Icon: Lock },
  ];
  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-border/70 bg-background/[0.97] pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_12px_-6px_rgb(0_0_0/0.12)] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex h-16 max-w-md gap-1 px-2 py-1.5">
          <NavLink to="/" end className={tab}><Home className="h-5 w-5" />Home</NavLink>
          <NavLink to="/apps" className={tab}><Smartphone className="h-5 w-5" />Apps</NavLink>
          <NavLink to="/games" className={tab}><Gamepad2 className="h-5 w-5" />Games</NavLink>
          <NavLink to="/blog" className={tab}><Newspaper className="h-5 w-5" />Blog</NavLink>
          <button onClick={() => setMore(true)} className={cn(item, more ? 'bg-primary/10 text-primary' : 'text-muted-foreground')}><LayoutGrid className="h-5 w-5" />More</button>
        </div>
      </nav>
      <Sheet open={more} onOpenChange={setMore}>
        <SheetContent side="bottom" className="inset-x-3 bg-background bottom-3 rounded-[2rem] border p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto -mt-2 mb-3 h-1.5 w-10 rounded-full bg-muted-foreground/30" />
          <SheetHeader><SheetTitle className="text-left text-lg">More</SheetTitle></SheetHeader>
          <button onClick={() => { close(); openSearch(); }} className="mt-4 flex h-12 w-full items-center gap-2 rounded-full bg-muted px-4 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />Search apps, games, products…
          </button>
          <div className="mt-3 flex flex-col">
            {links.map(({ to, label, Icon }) => (
              <Link key={to} to={to} onClick={close} className={row}>
                <span className={iconBox}><Icon className="h-[18px] w-[18px]" /></span>{label}
                <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
            <button onClick={() => { close(); openDisclaimer(); }} className={row}>
              <span className={iconBox}><ShieldAlert className="h-[18px] w-[18px]" /></span>Disclaimer
              <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground" />
            </button>
            <button onClick={toggle} className={row}>
              <span className={iconBox}>{dark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}</span>
              {dark ? 'Light mode' : 'Dark mode'}
              <span className={cn('ml-auto flex h-6 w-10 items-center rounded-full p-0.5 transition-colors', dark ? 'bg-primary' : 'bg-muted-foreground/30')}>
                <span className={cn('h-5 w-5 rounded-full bg-white shadow transition-transform', dark && 'translate-x-4')} />
              </span>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

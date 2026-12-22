import { Link } from 'react-router-dom';
import { ArrowRight, Gamepad2, Newspaper, Search, ShieldCheck, Smartphone, Star, ShoppingBag } from 'lucide-react';
import { useSite } from '../data/listings';
import { openSearch } from './Header';
import { DEFAULT_HERO } from '../lib/schema';

export default function Hero() {
  const { settings } = useSite();
  const shortcuts = [
    { to: '/apps', label: 'Apps', Icon: Smartphone }, { to: '/products', label: 'Products', Icon: ShoppingBag },
    { to: '/games', label: 'Games', Icon: Gamepad2 }, { to: '/blog', label: 'Blog', Icon: Newspaper },
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/[0.08] via-primary/[0.03] to-transparent">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-48 left-1/2 h-[480px] w-[760px] -translate-x-1/2 rounded-full bg-primary/10 blur-[110px]" />
        <div className="absolute inset-0 bg-[radial-gradient(hsl(var(--foreground)/0.06)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      </div>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-10 pt-5 md:gap-12 md:px-8 md:pb-20 md:pt-12 lg:grid-cols-2">
        <div className="page-fade flex flex-col items-center gap-5 text-center lg:items-start lg:text-left">
          <h1 className="text-[2.1rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">{settings.heroTitle}</h1>
          <p className="max-w-lg text-[15px] leading-relaxed text-muted-foreground md:text-lg">{settings.heroSubtitle}</p>
          <button onClick={openSearch} className="liquid-glass flex h-12 w-full items-center gap-2 rounded-full px-5 text-sm text-muted-foreground sm:hidden">
            <Search className="h-4 w-4" />Search apps, games, products…
          </button>
          <div className="grid w-full grid-cols-4 gap-2 sm:hidden">
            {shortcuts.map(({ to, label, Icon }) => (
              <Link key={to} to={to} className="liquid-glass flex flex-col items-center gap-1.5 rounded-2xl py-3 text-xs font-medium active:scale-95">
                <Icon className="h-5 w-5 text-primary" />{label}
              </Link>
            ))}
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link to="/apps" className="btn-red inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 font-medium shadow-lg shadow-primary/25">Explore apps <ArrowRight className="h-4 w-4" /></Link>
            <button onClick={openSearch} className="hidden h-12 items-center justify-center rounded-full border bg-card px-7 font-medium transition-colors hover:bg-muted sm:inline-flex">Search the library</button>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground lg:justify-start">
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-emerald-500" /> Reviewed listings</span>
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-amber-500" /> No account needed</span>
          </div>
        </div>
        <div className="page-fade order-first w-full lg:order-last" style={{ animationDelay: '.15s' }}>
          <div className="relative mx-auto max-w-xl lg:max-w-none">
            <div aria-hidden className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-primary/25 via-transparent to-[hsl(var(--gold)/0.25)] blur-2xl" />
            <div className="liquid-glass relative overflow-hidden rounded-[2rem] p-2">
              <img src={settings.heroImage || DEFAULT_HERO} alt={settings.siteName} fetchPriority="high"
                className="aspect-[4/3] w-full rounded-[1.6rem] object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

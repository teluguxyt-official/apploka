import { Link } from 'react-router-dom';
import { ArrowRight, Camera, Send, Youtube } from 'lucide-react';
import { useSite } from '../data/listings';
import { openSearch } from './Header';
import { DEFAULT_HERO } from '../lib/schema';

/** Dry-brush slash marks scattered around the hero, matching the painted wordmark. */
function BrushAccents() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      <svg className="absolute right-[5%] top-[26%] hidden h-20 w-20 text-primary md:block" viewBox="0 0 100 100" fill="currentColor">
        <path d="M18 62C36 40 58 24 86 12 66 30 48 48 30 70 22 80 12 72 18 62Z" />
      </svg>
      <svg className="absolute left-[6%] top-[34%] hidden h-14 w-14 text-white/70 md:block" viewBox="0 0 100 100" fill="currentColor">
        <path d="M20 30C40 24 62 22 84 26 62 32 42 40 26 50 14 58 8 38 20 30Z" />
      </svg>
      <span className="absolute left-[20%] top-[14%] h-1.5 w-1.5 rotate-45 bg-white/60" />
      <span className="absolute right-[24%] top-[10%] h-1 w-1 rotate-12 bg-primary/80" />
      <span className="absolute bottom-[34%] left-[12%] h-1 w-3 -rotate-[28deg] bg-primary/70" />
      <span className="absolute bottom-[42%] right-[14%] h-1 w-2 rotate-[24deg] bg-white/50" />
    </div>
  );
}

export default function Hero() {
  const { settings, listings, blogs } = useSite();
  const words = settings.siteName.trim().toUpperCase().split(/\s+/).filter(Boolean);
  const lineA = words[0] || 'APP';
  const lineB = words.slice(1).join(' ');

  const released = listings.filter((l) => l.status !== 'upcoming');
  const stats = [
    { n: released.filter((l) => l.category === 'Apps').length, label: 'Apps' },
    { n: released.filter((l) => l.category === 'Games').length, label: 'Games' },
    { n: released.filter((l) => l.category === 'Products').length, label: 'Products' },
    { n: blogs.length, label: 'Guides' },
  ].filter((s) => s.n > 0);

  const socials = [
    { Icon: Youtube, href: settings.youtube, label: 'YouTube' },
    { Icon: Send, href: settings.telegram, label: 'Telegram' },
    { Icon: Camera, href: settings.instagram, label: 'Instagram' },
  ].filter((s) => s.href);

  return (
    <section className="relative isolate flex flex-col overflow-hidden md:min-h-[calc(100svh-77px)] md:justify-center md:pb-32">
      {/* Backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_78%)]" />
        <div className="absolute -left-24 top-10 h-[420px] w-[420px] rounded-full bg-[#16305c]/50 blur-[110px]" />
        <div className="absolute -right-20 top-24 h-[380px] w-[380px] rounded-full bg-[#123f6b]/40 blur-[110px]" />
        <div className="absolute -bottom-52 left-1/2 h-[560px] w-[980px] -translate-x-1/2 rounded-full bg-primary/40 blur-[130px]" />
      </div>
      <BrushAccents />

      {/* Painted wordmark sitting behind the artwork */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 bottom-[36%] z-0 flex select-none flex-col items-center justify-center px-2 md:bottom-[30%]">
        <div className="hero-brush -translate-x-[10%] -rotate-[4deg] text-[30vw] drop-shadow-[0_10px_40px_rgb(0_0_0/0.5)] md:text-[clamp(8rem,19vw,15.5rem)]">{lineA}</div>
        {lineB && (
          <div className="hero-brush -mt-[4vw] translate-x-[10%] -rotate-[4deg] text-[30vw] text-white/85 md:-mt-6 md:text-[clamp(8rem,19vw,15.5rem)]">{lineB}</div>
        )}
      </div>

      {/* Center artwork */}
      <div className="relative z-10 mx-auto w-full max-w-[min(86vw,430px)] pt-5 md:max-w-[480px] md:pt-8">
        <img src={settings.heroImage || DEFAULT_HERO} alt={settings.siteName} className="hero-art aspect-[4/3] w-full object-contain" />
      </div>

      {/* Copy + actions */}
      <div className="relative z-20 mx-auto mt-2 flex max-w-2xl flex-col items-center px-5 text-center">
        <span aria-hidden className="absolute -top-10 bottom-0 -z-10 -mx-[100vw] bg-[linear-gradient(180deg,transparent,hsl(var(--background)/0.86)_42%,hsl(var(--background)))] md:hidden" />
        <h1 className="text-balance text-xl font-semibold tracking-tight text-white md:text-2xl">{settings.heroTitle}</h1>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/55 md:text-[15px]">{settings.heroSubtitle}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link to="/apps" className="btn-red">Explore the library <ArrowRight className="h-3.5 w-3.5" /></Link>
          <button onClick={openSearch} className="btn-line">Search</button>
        </div>
      </div>

      {/* Stats + socials */}
      <div className="relative z-20 mx-auto mt-9 flex w-full max-w-6xl flex-col gap-6 px-5 pb-9 md:absolute md:inset-x-0 md:bottom-0 md:mt-0 md:flex-row md:items-end md:justify-between md:px-8 md:pb-8">
        {stats.length > 0 && (
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            {stats.map((s, i) => (
              <div key={s.label} className={i > 0 ? 'border-l border-white/10 pl-8' : ''}>
                <p className="text-3xl font-semibold tracking-tight text-white md:text-4xl">{s.n}{s.n >= 20 ? '+' : ''}</p>
                <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">{s.n === 1 ? s.label.replace(/s$/, '') : s.label}</p>
              </div>
            ))}
          </div>
        )}
        {socials.length > 0 && (
          <div className="flex gap-2.5">
            {socials.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-background transition-all hover:-translate-y-0.5 hover:bg-primary hover:text-white"
              >
                <Icon className="h-[18px] w-[18px]" />
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

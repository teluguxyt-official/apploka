import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, InstagramLogo, PaperPlaneTilt, YoutubeLogo } from '@/components/icons';
import { useSite } from '../data/listings';
import { openSearch } from './Header';
import { prefersReducedMotion } from '@/lib/smooth-scroll';

gsap.registerPlugin(ScrollTrigger);

/** Dry-brush marks scattered around the hero, matching the painted wordmark. */
function BrushAccents() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
      <svg className="absolute right-[6%] top-[24%] hidden h-16 w-16 text-primary md:block" viewBox="0 0 100 100" fill="currentColor">
        <path d="M18 62C36 40 58 24 86 12 66 30 48 48 30 70 22 80 12 72 18 62Z" />
      </svg>
      <svg className="absolute left-[7%] top-[32%] hidden h-12 w-12 text-foreground/60 md:block" viewBox="0 0 100 100" fill="currentColor">
        <path d="M20 30C40 24 62 22 84 26 62 32 42 40 26 50 14 58 8 38 20 30Z" />
      </svg>
      <span className="absolute left-[22%] top-[18%] h-1.5 w-1.5 rotate-45 bg-foreground/50" />
      <span className="absolute right-[22%] top-[14%] h-1 w-1 rotate-12 bg-primary/80" />
      <span className="absolute bottom-[36%] left-[14%] h-1 w-3 -rotate-[28deg] bg-primary/70" />
      <span className="absolute bottom-[42%] right-[16%] h-1 w-2 rotate-[24deg] bg-foreground/40" />
    </div>
  );
}

export default function Hero() {
  const { settings, listings, blogs } = useSite();
  const root = useRef<HTMLElement>(null);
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
    { Icon: YoutubeLogo, href: settings.youtube, label: 'YouTube' },
    { Icon: PaperPlaneTilt, href: settings.telegram, label: 'Telegram' },
    { Icon: InstagramLogo, href: settings.instagram, label: 'Instagram' },
  ].filter((s) => s.href);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      // The artwork stays visible from the first frame — it settles in quickly
      // instead of fading up from nothing, so the hero never looks empty.
      gsap.set('[data-hero-copy] > *', { opacity: 0, y: 20 });
      gsap.set('[data-hero-word]', { opacity: 0, y: 26 });
      gsap.set('[data-hero-meta]', { opacity: 0, y: 16 });

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.fromTo('[data-hero-art]', { y: 14, scale: 0.985 }, { y: 0, scale: 1, duration: 0.6, clearProps: 'transform' })
        .to('[data-hero-word]', { opacity: 1, y: 0, duration: 0.7, stagger: 0.07 }, 0.05)
        .to('[data-hero-copy] > *', { opacity: 1, y: 0, duration: 0.55, stagger: 0.06 }, 0.2)
        .to('[data-hero-meta]', { opacity: 1, y: 0, duration: 0.55 }, 0.35);

      // Gentle scroll parallax once the entrance has settled.
      gsap.to('[data-hero-art]', {
        yPercent: -6,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('[data-hero-word]', {
        yPercent: 5,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true },
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={root}
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden md:min-h-[calc(100svh-40px)]"
    >
      {/* Backdrop — ink-blue in dark, soft paper glow in light */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-lines absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_76%)]" />
        <div className="absolute -left-24 top-10 h-[420px] w-[420px] rounded-full bg-[#16305c]/45 blur-[110px] dark:bg-[#16305c]/55" />
        <div className="absolute -right-20 top-24 h-[380px] w-[380px] rounded-full bg-primary/20 blur-[110px] dark:bg-[#123f6b]/40" />
        <div className="absolute -bottom-56 left-1/2 h-[560px] w-[980px] -translate-x-1/2 rounded-full bg-primary/25 blur-[130px] dark:bg-primary/40" />
      </div>
      <BrushAccents />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-6 pt-24 md:px-8 md:pb-28 md:pt-24">
        {/* Stage: painted wordmark locked behind the artwork, both sized to the viewport. */}
        <div className="relative flex w-full max-w-4xl flex-col items-center">
          <div aria-hidden className="pointer-events-none absolute inset-0 flex select-none flex-col items-center justify-center">
            <div
              data-hero-word
              className="hero-brush -ml-[16%] rotate-[-4deg] text-[min(33vw,20svh)] md:-ml-[10%] md:text-[min(22vw,25svh)]"
            >
              {lineA}
            </div>
            {lineB && (
              <div
                data-hero-word
                className="hero-brush -mt-[2vw] ml-[16%] rotate-[-4deg] text-[min(33vw,20svh)] md:-mt-6 md:ml-[10%] md:text-[min(22vw,25svh)]"
              >
                {lineB}
              </div>
            )}
          </div>

          <picture>
            <source media="(max-width: 767px)" srcSet="/hero-samurai-sm.webp" type="image/webp" />
            <img
              data-hero-art
              src="/hero-samurai.webp"
              alt={settings.siteName}
              width={800}
              height={1062}
              loading="eager"
              {...{ fetchpriority: 'high' }}
              decoding="async"
              className="hero-art relative z-10 aspect-[3/4] h-[34svh] max-h-[400px] w-auto object-contain md:h-[43svh] md:max-h-[470px]"
            />
          </picture>
        </div>

        <div data-hero-copy className="relative z-20 mt-6 flex max-w-2xl flex-col items-center text-center">
          <span className="eyebrow justify-center">Apps · Games · Guides</span>
          <h1 className="mt-4 text-balance text-2xl font-semibold tracking-tight md:text-[34px] md:leading-[1.15]">{settings.heroTitle}</h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-[15px]">{settings.heroSubtitle}</p>
          <div className="mt-6 flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Link to="/apps" className="btn-red">Explore the library <ArrowRight weight="bold" className="h-3.5 w-3.5" /></Link>
            <button onClick={openSearch} className="btn-line">Search</button>
          </div>
        </div>
      </div>

      {/* Stats + socials sit on the baseline of the first screen */}
      <div
        data-hero-meta
        className="pointer-events-none relative z-20 mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 pb-[calc(5.75rem+env(safe-area-inset-bottom))] md:absolute md:inset-x-0 md:bottom-0 md:flex-row md:items-end md:justify-between md:px-8 md:pb-7"
      >
        {stats.length > 0 && (
          <div className="pointer-events-auto flex flex-wrap gap-x-7 gap-y-3">
            {stats.map((s, i) => (
              <div key={s.label} className={i > 0 ? 'border-l border-foreground/10 pl-7' : ''}>
                <p className="text-2xl font-semibold tracking-tight md:text-[30px]">{s.n}{s.n >= 20 ? '+' : ''}</p>
                <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.22em] text-muted-foreground">{s.n === 1 ? s.label.replace(/s$/, '') : s.label}</p>
              </div>
            ))}
          </div>
        )}
        {socials.length > 0 && (
          <div className="pointer-events-auto hidden gap-2.5 md:flex">
            {socials.map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-foreground/10 bg-foreground/[0.04] text-foreground/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                <Icon weight="fill" className="h-[17px] w-[17px]" />
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

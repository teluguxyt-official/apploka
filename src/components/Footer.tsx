import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Camera, ChatCircle, PaperPlaneTilt, YoutubeLogo } from '@/components/icons';
import { useSite } from '../data/listings';
import { openDisclaimer } from './DisclaimerModal';
import { scrollToTop } from '@/lib/smooth-scroll';

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <button
      aria-label="Back to top"
      onClick={() => scrollToTop(true)}
      className={`fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-foreground/10 bg-background/90 text-foreground/70 shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:text-foreground md:bottom-8 md:right-8 ${show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
    >
      <ArrowUp weight="bold" className="h-[18px] w-[18px]" />
    </button>
  );
}

const heading = 'text-[11px] font-semibold uppercase tracking-[0.22em] text-foreground/40';
const linkCls = 'text-sm text-foreground/65 transition-colors hover:text-foreground';

const Col = ({ title, rows }: { title: string; rows: [string, string][] }) => (
  <div className="flex flex-col gap-3">
    <p className={heading}>{title}</p>
    {rows.map(([l, to]) => <Link key={l} to={to} className={linkCls}>{l}</Link>)}
  </div>
);

export default function Footer() {
  const { settings } = useSite();
  const socials = [
    { Icon: YoutubeLogo, href: settings.youtube, label: 'YouTube' },
    { Icon: PaperPlaneTilt, href: settings.telegram, label: 'Telegram' },
    { Icon: Camera, href: settings.instagram, label: 'Instagram' },
    { Icon: ChatCircle, href: settings.whatsapp, label: 'WhatsApp' },
  ].filter((s) => s.href);

  return (
    <footer className="border-t border-foreground/[0.07] bg-background">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-5 py-14 md:grid-cols-5 md:px-8">
        <div className="col-span-2 flex flex-col gap-5">
          <Link to="/" className="flex w-fit items-center">
            <img src="/app-loka-logo.png" alt={settings.siteName} width={760} height={125} className="h-9 w-auto dark:hidden" />
            <img src="/app-loka-logo-ondark.png" alt={settings.siteName} width={760} height={125} className="hidden h-9 w-auto dark:block" />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-foreground/55">{settings.footerText}</p>
          {socials.length > 0 && (
            <div className="flex gap-2">
              {socials.map(({ Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-foreground/[0.06] text-foreground/70 transition-colors hover:bg-primary hover:text-foreground">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          )}
        </div>
        <Col title="Explore" rows={[['Apps', '/apps'], ['Games', '/games'], ['Products', '/products']]} />
        <Col title="Resources" rows={[['Blog', '/blog'], ['FAQ', '/#faq']]} />
        <div className="flex flex-col gap-3">
          <p className={heading}>Legal</p>
          <Link to="/terms" className={linkCls}>Terms &amp; Conditions</Link>
          <Link to="/privacy" className={linkCls}>Privacy Policy</Link>
          <Link to="/disclaimer" className={linkCls}>Disclaimer</Link>
          <button onClick={openDisclaimer} className={`text-left ${linkCls}`}>Safety notice</button>
          <Link to="/search" className={linkCls}>Search</Link>
          {settings.contactEmail && <a href={`mailto:${settings.contactEmail}`} className={linkCls}>Contact</a>}
        </div>
      </div>
      <div className="border-t border-foreground/[0.07]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-foreground/40 md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <p className="max-w-xl leading-relaxed md:text-right">Content is for informational and educational purposes only and is not financial or investment advice. Do your own research. Third-party downloads are used at your own risk.</p>
        </div>
      </div>

      {/* Oversized brand mark fading out at the very bottom of the page. */}
      <div aria-hidden className="relative select-none overflow-hidden pt-10">
        <div className="pointer-events-none mx-auto w-[min(118%,1040px)] translate-y-[14%]">
          <img
            src="/app-loka-logo.png"
            alt=""
            width={760}
            height={125}
            className="w-full opacity-[0.07] [mask-image:linear-gradient(to_bottom,black_18%,transparent_78%)] dark:hidden"
          />
          <img
            src="/app-loka-logo-ondark.png"
            alt=""
            width={760}
            height={125}
            className="hidden w-full opacity-[0.1] [mask-image:linear-gradient(to_bottom,black_18%,transparent_78%)] dark:block"
          />
        </div>
      </div>
    </footer>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Camera, MessageCircle, Send, Youtube } from 'lucide-react';
import { useSite } from '../data/listings';
import { openDisclaimer } from './DisclaimerModal';

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <button
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`cut fixed bottom-[calc(9rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-10 w-10 items-center justify-center bg-background text-white/70 shadow-[inset_0_0_0_1px_hsl(0_0%_100%/0.16)] transition-all hover:text-white md:bottom-[5.5rem] md:right-6 ${show ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}

const heading = 'text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40';
const linkCls = 'text-sm text-white/65 transition-colors hover:text-white';

const Col = ({ title, rows }: { title: string; rows: [string, string][] }) => (
  <div className="flex flex-col gap-3">
    <p className={heading}>{title}</p>
    {rows.map(([l, to]) => <Link key={l} to={to} className={linkCls}>{l}</Link>)}
  </div>
);

export default function Footer() {
  const { settings } = useSite();
  const socials = [
    { Icon: Youtube, href: settings.youtube, label: 'YouTube' },
    { Icon: Send, href: settings.telegram, label: 'Telegram' },
    { Icon: Camera, href: settings.instagram, label: 'Instagram' },
    { Icon: MessageCircle, href: settings.whatsapp, label: 'WhatsApp' },
  ].filter((s) => s.href);

  return (
    <footer className="border-t border-white/[0.07] bg-background">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-5 py-14 md:grid-cols-5 md:px-8">
        <div className="col-span-2 flex flex-col gap-5">
          <Link to="/" className="flex w-fit items-center gap-3">
            <img src={settings.logoUrl} alt="" className="h-9 w-9 rounded-full object-cover ring-1 ring-white/20" />
            <span className="text-lg font-semibold tracking-tight">{settings.siteName}</span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-white/55">{settings.footerText}</p>
          {socials.length > 0 && (
            <div className="flex gap-2">
              {socials.map(({ Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.06] text-white/70 transition-colors hover:bg-primary hover:text-white">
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
          <Link to="/privacy" className={linkCls}>Privacy Policy</Link>
          <Link to="/disclaimer" className={linkCls}>Disclaimer</Link>
          <button onClick={openDisclaimer} className={`text-left ${linkCls}`}>Safety notice</button>
          {settings.contactEmail && <a href={`mailto:${settings.contactEmail}`} className={linkCls}>Contact</a>}
        </div>
      </div>
      <div className="border-t border-white/[0.07]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-white/40 md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <p className="max-w-xl leading-relaxed md:text-right">Content is for informational and educational purposes only and is not financial or investment advice. Do your own research. Third-party downloads are used at your own risk.</p>
        </div>
      </div>
      <BackToTop />
    </footer>
  );
}

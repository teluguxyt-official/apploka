import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Camera, MessageCircle, Send, Youtube } from 'lucide-react';
import { useSite } from '../data/listings';
import { openDisclaimer } from './DisclaimerModal';
import { Logo } from './Header';

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <button aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className={`glass fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full shadow-lg transition-all md:bottom-6 md:right-6 ${show ? 'opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}>
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}

const col = (title: string, rows: [string, string][]) => (
  <div className="flex flex-col gap-2.5 text-sm">
    <p className="font-medium">{title}</p>
    {rows.map(([l, to]) => <Link key={l} to={to} className="text-muted-foreground transition-colors hover:text-foreground">{l}</Link>)}
  </div>
);

export default function Footer() {
  const { settings } = useSite();
  const socials = [
    { Icon: Youtube, href: settings.youtube, label: 'YouTube' }, { Icon: Send, href: settings.telegram, label: 'Telegram' },
    { Icon: Camera, href: settings.instagram, label: 'Instagram' }, { Icon: MessageCircle, href: settings.whatsapp, label: 'WhatsApp' },
  ].filter((s) => s.href);

  return (
    <footer className="border-t bg-card">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-10 px-5 py-14 md:grid-cols-5 md:px-8">
        <div className="col-span-2 flex flex-col gap-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">{settings.footerText}</p>
          {socials.length > 0 && (
            <div className="flex gap-2">
              {socials.map(({ Icon, href, label }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border text-muted-foreground transition-colors hover:text-foreground"><Icon className="h-4 w-4" /></a>
              ))}
            </div>
          )}
        </div>
        {col('Explore', [['Apps', '/apps'], ['Games', '/games'], ['Products', '/products']])}
        {col('Resources', [['Blog', '/blog'], ['FAQ', '/#faq']])}
        <div className="flex flex-col gap-2.5 text-sm">
          <p className="font-medium">Legal</p>
          <Link to="/privacy" className="text-muted-foreground hover:text-foreground">Privacy Policy</Link>
          <Link to="/disclaimer" className="text-muted-foreground hover:text-foreground">Disclaimer</Link>
          <button onClick={openDisclaimer} className="text-left text-muted-foreground hover:text-foreground">Safety notice</button>
          {settings.contactEmail && <a href={`mailto:${settings.contactEmail}`} className="text-muted-foreground hover:text-foreground">Contact</a>}
        </div>
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-muted-foreground md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <p className="max-w-xl md:text-right">Content is for informational and educational purposes only and is not financial or investment advice. Do your own research. Third-party downloads are used at your own risk.</p>
        </div>
      </div>
      <BackToTop />
    </footer>
  );
}

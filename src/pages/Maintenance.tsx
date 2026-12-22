import { Wrench } from '@/components/icons';
import { SiteSettings } from '../data/listings';

export default function Maintenance({ settings }: { settings: SiteSettings }) {
  return (
    <div className="page-frame flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="page-fade flex max-w-md flex-col items-center gap-5">
        <div className="flex h-14 w-14 rounded-2xl items-center justify-center bg-primary/10 text-primary shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.4)]"><Wrench className="h-6 w-6" /></div>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">We'll be back soon</h1>
        <p className="leading-relaxed text-foreground/55">
          {settings.maintenanceMessage || `${settings.siteName} is temporarily unavailable while we carry out scheduled maintenance. Please check back shortly.`}
        </p>
        <div className="mt-2 flex gap-2">
          {settings.youtube && <a href={settings.youtube} target="_blank" rel="noreferrer" className="btn-line">YouTube</a>}
          {settings.telegram && <a href={settings.telegram} target="_blank" rel="noreferrer" className="btn-red">Telegram</a>}
        </div>
        <p className="text-xs text-foreground/35">— {settings.siteName}</p>
      </div>
    </div>
  );
}

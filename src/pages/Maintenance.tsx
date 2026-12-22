import { Wrench } from 'lucide-react';
import { SiteSettings } from '../data/listings';

export default function Maintenance({ settings }: { settings: SiteSettings }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-center">
      <div className="page-fade flex max-w-md flex-col items-center gap-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-3xl border bg-card shadow-sm"><Wrench className="h-7 w-7 text-primary" /></div>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">We'll be back soon</h1>
        <p className="leading-relaxed text-muted-foreground">
          {settings.maintenanceMessage || `${settings.siteName} is temporarily unavailable while we carry out scheduled maintenance. Please check back shortly.`}
        </p>
        <div className="mt-2 flex gap-2">
          {settings.youtube && <a href={settings.youtube} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center rounded-full border bg-card px-5 text-sm font-medium hover:bg-muted">YouTube</a>}
          {settings.telegram && <a href={settings.telegram} target="_blank" rel="noreferrer" className="inline-flex h-11 items-center rounded-full border bg-card px-5 text-sm font-medium hover:bg-muted">Telegram</a>}
        </div>
        <p className="text-xs text-muted-foreground">— {settings.siteName}</p>
      </div>
    </div>
  );
}

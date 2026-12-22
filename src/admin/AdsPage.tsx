import { useEffect, useRef, useState } from 'react';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { AlertTriangle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { Settings, toSettings } from '../lib/schema';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { PageHeader } from './shared';

/** Mirrors src/components/AdTags.tsx — shown here so the panel matches reality. */
const TAGS = [{ src: 'https://quge5.com/88/tag.min.js', zone: '289313' }];

export default function AdsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const dirtyRef = useRef(false);

  useEffect(() => onSnapshot(doc(db, 'config', 'site'),
    (d) => { if (!dirtyRef.current) setS(toSettings(d.exists() ? d.data() : null)); },
    (e) => {
      toast.error(e instanceof Error ? e.message : 'Could not read settings');
      setS((p) => p ?? toSettings(null));
    }), []);

  if (!s) return <Skeleton className="h-64" />;

  const save = async (on: boolean) => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'config', 'site'), { adsEnabled: on }, { merge: true });
      // Read back so a rules rejection can never look like success.
      let stored = true;
      try {
        const check = await getDoc(doc(db, 'config', 'site'));
        if (check.exists()) stored = toSettings(check.data()).adsEnabled === on;
      } catch { /* the write already succeeded */ }
      dirtyRef.current = false;
      setS({ ...s, adsEnabled: on });
      if (stored) toast.success(on ? 'Ads switched on for every visitor' : 'Ads switched off everywhere');
      else toast.error('Saved locally, but the server did not store the value. Check that Firestore rules allow admins to write config/site.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Ads"
        sub="Applies to every visitor as soon as you save — no rebuild needed."
        action={
          <Button onClick={() => save(!s.adsEnabled)} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {s.adsEnabled ? 'Turn ads off' : 'Turn ads on'}
          </Button>
        }
      />

      <div className="rounded-2xl border bg-card p-5">
        <div className="flex items-center justify-between rounded-xl border p-4">
          <div>
            <p className="text-sm font-medium">Show ads on the public site</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Currently <span className="font-medium text-foreground">{s.adsEnabled ? 'ON' : 'OFF'}</span> for everyone.
            </p>
          </div>
          <Switch checked={s.adsEnabled} onCheckedChange={(v) => save(v)} disabled={saving} />
        </div>
      </div>

      <div className="rounded-2xl border bg-card p-5">
        <p className="font-medium">Ad tag</p>
        <p className="mb-3 mt-1 text-xs text-muted-foreground">
          Loaded only on public pages. The admin panel and the maintenance page never load it.
        </p>
        <div className="space-y-2">
          {TAGS.map((t) => (
            <div key={t.src} className="rounded-xl border p-3 text-xs">
              <p className="truncate font-mono">{t.src}</p>
              <p className="mt-1 text-muted-foreground">
                zone <span className="font-mono">{t.zone}</span> · async · cfasync off
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-2xl border p-4">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="text-xs text-muted-foreground">
          <p className="mb-1 font-medium text-foreground">If ads "don't appear"</p>
          <p>
            Open the browser console on a public page and run{' '}
            <code className="rounded bg-muted px-1 font-mono">document.documentElement.dataset.ads</code> — it reads
            <span className="font-mono"> on</span> when the tag has been injected and <span className="font-mono">off</span> when the switch
            is off. If it says <span className="font-mono">on</span> and the script is listed under Network, the tag is
            loading correctly and anything further belongs to the ad network's own dashboard, not this site.
          </p>
        </div>
      </div>
    </div>
  );
}
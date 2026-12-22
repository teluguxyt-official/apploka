import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { AlertTriangle, CheckCircle2, CircleDashed, Loader2, RefreshCw, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { Settings, toSettings } from '../lib/schema';
import { AD_TAGS, probeAd, readAdHealth, type AdHealth, type Probe } from '../lib/ads';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { PageHeader, Panel } from './shared';

/** Circular 0–100 score, drawn with a stroke ring so it reads at any size. */
function ScoreRing({ value, label }: { value: number | null; label: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const pct = value === null ? 0 : Math.max(0, Math.min(100, value));
  const tone = value === null ? 'text-muted-foreground' : pct >= 80 ? 'text-emerald-500' : pct >= 50 ? 'text-amber-500' : 'text-destructive';
  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <div className="relative h-24 w-24">
        <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
          <circle cx="40" cy="40" r={r} fill="none" strokeWidth="7" className="stroke-muted" />
          <circle
            cx="40" cy="40" r={r} fill="none" strokeWidth="7" strokeLinecap="round"
            className={cn('stroke-current transition-[stroke-dashoffset] duration-700', tone)}
            strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-semibold tabular-nums">{value === null ? '—' : pct}</span>
          <span className="text-[10px] uppercase tracking-wide text-muted-foreground">/ 100</span>
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function HealthBadge({ state }: { state?: 'loaded' | 'failed' | 'pending' }) {
  if (state === 'loaded') return <Badge variant="secondary" className="gap-1 text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-3 w-3" />Loaded</Badge>;
  if (state === 'failed') return <Badge variant="secondary" className="gap-1 text-destructive"><XCircle className="h-3 w-3" />Blocked</Badge>;
  return <Badge variant="outline" className="gap-1 text-muted-foreground"><CircleDashed className="h-3 w-3" />Not measured</Badge>;
}

export default function AdsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const dirtyRef = useRef(false);
  const [health, setHealth] = useState<AdHealth | null>(null);
  const [probes, setProbes] = useState<Record<string, Probe>>({});
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    setHealth(readAdHealth());
    const unsub = onSnapshot(doc(db, 'config', 'site'),
      (d) => { if (!dirtyRef.current) setS(toSettings(d.exists() ? d.data() : null)); },
      (e) => {
        toast.error(e instanceof Error ? e.message : 'Could not read settings');
        setS((p) => p ?? toSettings(null));
      });
    return unsub;
  }, []);

  const check = useCallback(async () => {
    setChecking(true);
    try {
      const results = await Promise.all(AD_TAGS.map(async (t) => [t.id, await probeAd(t.src)] as const));
      setProbes(Object.fromEntries(results));
      const up = results.filter(([, r]) => r.state === 'reachable').length;
      toast[up === results.length ? 'success' : 'message'](`${up} of ${results.length} ad hosts answered`);
    } finally { setChecking(false); }
  }, []);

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

  const total = AD_TAGS.length;
  const loaded = health ? AD_TAGS.filter((t) => health.results[t.id] === 'loaded').length : 0;
  const failed = health ? AD_TAGS.filter((t) => health.results[t.id] === 'failed').length : 0;
  const probed = Object.values(probes);
  const reachable = probed.filter((p) => p.state === 'reachable').length;
  const score = health ? Math.round((loaded / total) * 100) : probed.length ? Math.round((reachable / probed.length) * 100) : null;
  const scoreLabel = health
    ? `${loaded} of ${total} tags loaded on the last public page visit`
    : probed.length ? `${reachable} of ${probed.length} hosts reachable` : 'Run a check to score the tags';

  return (
    <div className="space-y-4">
      <PageHeader
        title="Ads"
        sub="Applies to every visitor as soon as you save — no rebuild needed."
        action={
          <>
            <Button variant="outline" onClick={check} disabled={checking}>
              {checking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}Check now
            </Button>
            <Button onClick={() => save(!s.adsEnabled)} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />}
              {s.adsEnabled ? 'Turn ads off' : 'Turn ads on'}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-[220px_1fr]">
        <Panel className="flex items-center justify-center">
          <ScoreRing value={score} label={scoreLabel} />
        </Panel>

        <Panel title="Ad switch" description="One switch for every tag below.">
          <div className="flex items-center justify-between gap-4 rounded-xl border p-4">
            <div className="min-w-0">
              <p className="text-sm font-medium">Show ads on the public site</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Currently <span className="font-medium text-foreground">{s.adsEnabled ? 'ON' : 'OFF'}</span> for everyone.
                The admin panel and the maintenance page never load a tag.
              </p>
            </div>
            <Switch checked={s.adsEnabled} onCheckedChange={(v) => save(v)} disabled={saving} />
          </div>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
            <span><span className="font-medium text-foreground">{loaded}</span> loaded</span>
            <span><span className="font-medium text-foreground">{failed}</span> blocked</span>
            <span>{health ? `measured ${new Date(health.at).toLocaleString()}` : 'no public visit measured yet'}</span>
          </div>
        </Panel>
      </div>

      <Panel title={`Ad tags (${total})`} description="Loaded on public pages only, in this order.">
        <div className="divide-y">
          {AD_TAGS.map((t) => {
            const p = probes[t.id];
            return (
              <div key={t.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {t.network} · {t.label}
                    <Badge variant="outline" className="text-[10px] uppercase tracking-wide">{t.kind}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t.note}</p>
                  <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">{t.src}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <HealthBadge state={health?.results[t.id]} />
                  {p && (
                    <span className={cn('text-[11px] tabular-nums', p.state === 'reachable' ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive')}>
                      {p.state === 'reachable' ? `host answered · ${p.ms} ms` : p.state === 'timeout' ? 'host timed out' : 'host unreachable'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <div className="flex items-start gap-2 rounded-2xl border p-4">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
        <div className="text-xs text-muted-foreground">
          <p className="mb-1 font-medium text-foreground">If ads &quot;don&apos;t appear&quot;</p>
          <p>
            <span className="font-medium text-foreground">Blocked</span> means the browser asked for the script and the
            request failed — usually an ad blocker, a filter list, or the network refusing the host. A tag that never shows
            up in this list has not been measured yet: open any public page in this browser, then come back.
            You can also confirm the switch from the console:{' '}
            <code className="rounded bg-muted px-1 font-mono">document.documentElement.dataset.ads</code> reads{' '}
            <span className="font-mono">on</span> or <span className="font-mono">off</span>. When a host answers the check
            and the script still does not pay, the problem is on the ad network&apos;s side, not this site.
          </p>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { AlertTriangle, Loader2, Send } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { Settings, toSettings } from '../lib/schema';
import { isEmail, normalizeSocial, SocialField } from '../lib/urls';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Field, ImageField, isUrl, PageHeader } from './shared';

const text: [keyof Settings, string][] = [['siteName', 'Site name'], ['heroTitle', 'Homepage title'], ['contactEmail', 'Contact email']];
const socials: [keyof Settings, SocialField, string][] = [
  ['youtube', 'youtube', 'YouTube'], ['telegram', 'telegram', 'Telegram channel link'],
  ['instagram', 'instagram', 'Instagram'], ['whatsapp', 'whatsapp', 'WhatsApp'],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="rounded-2xl border bg-card p-5"><p className="mb-4 font-medium">{title}</p><div className="grid gap-4 sm:grid-cols-2">{children}</div></div>;
}

export default function SettingsPage() {
  const [s, setS] = useState<Settings | null>(null);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  // Once the admin edits, don't let a live snapshot overwrite their unsaved input.
  const dirtyRef = useRef(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'config', 'site'),
      (d) => { if (!dirtyRef.current) setS(toSettings(d.exists() ? d.data() : null)); },
      (e) => { setLoadError(e instanceof Error ? e.message : 'Could not read settings'); setS((p) => p ?? toSettings(null)); });
    return unsub;
  }, []);

  if (!s) return <Skeleton className="h-96" />;

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => { dirtyRef.current = true; setDirty(true); setS({ ...s, [k]: v }); };

  // Normalized values: what will actually be saved, so bare handles/domains stay valid.
  const clean: Settings = {
    ...s,
    siteName: s.siteName.trim(),
    contactEmail: s.contactEmail.trim(),
    ...Object.fromEntries(socials.map(([k, field]) => [k, normalizeSocial(field, String(s[k]))])),
  } as Settings;

  const errors: Record<string, string> = {};
  if (!clean.siteName) errors.siteName = 'Required';
  if (!isEmail(clean.contactEmail)) errors.contactEmail = 'Enter a valid email address';
  for (const [k, , label] of socials) if (!isUrl(String(clean[k]))) errors[k] = `Enter a valid ${label} link`;

  const save = async () => {
    if (Object.keys(errors).length) return;
    setSaving(true);
    try {
      await setDoc(doc(db, 'config', 'site'), clean, { merge: true });
      // Verify the server actually stored the values (rules/permission problems must not look like success).
      let stored = true;
      try {
        const check = await getDoc(doc(db, 'config', 'site'));
        if (check.exists()) {
          const back = toSettings(check.data());
          stored = back.maintenanceEnabled === clean.maintenanceEnabled && back.siteName === clean.siteName;
        }
      } catch { /* the write already succeeded; a failed read-back is not fatal */ }
      setS(clean);
      dirtyRef.current = false;
      setDirty(false);
      setLoadError('');
      if (stored) toast.success('Settings saved — live on the website');
      else toast.error('Saved locally, but the server did not store the values. Check that Firestore rules allow admins to write config/site.');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Save failed');
    } finally { setSaving(false); }
  };

  const sw = (k: 'disclaimerNotice' | 'maintenanceEnabled', label: string) => (
    <div className="flex items-center justify-between rounded-xl border p-3 sm:col-span-2"><span className="text-sm">{label}</span><Switch checked={clean[k]} onCheckedChange={(v) => set(k, v)} /></div>
  );

  return (
    <div className="space-y-4">
      <PageHeader title="Settings" sub={dirty ? 'Unsaved changes' : undefined}
        action={<Button onClick={save} disabled={saving || Object.keys(errors).length > 0}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save changes</Button>} />

      {loadError && (
        <div className="flex items-start gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-3">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div className="text-sm"><p className="font-medium">Could not load the saved settings</p>
            <p className="text-xs text-muted-foreground">{loadError} — the fields below show defaults. Saving will overwrite them.</p></div>
        </div>
      )}

      <Section title="Branding">
        {text.map(([k, l]) => <Field key={k} label={l} error={errors[k]}><Input value={String(s[k])} onChange={(e) => set(k, e.target.value)} /></Field>)}
        <Field label="Homepage subtitle" className="sm:col-span-2"><Textarea rows={2} value={s.heroSubtitle} onChange={(e) => set('heroSubtitle', e.target.value)} /></Field>
        <Field label="Homepage hero image" className="sm:col-span-2"><ImageField value={s.heroImage} onChange={(v) => set('heroImage', v)} /></Field>
        <Field label="Logo"><ImageField value={s.logoUrl} onChange={(v) => set('logoUrl', v)} /></Field>
        <Field label="Favicon"><ImageField value={s.faviconUrl} onChange={(v) => set('faviconUrl', v)} /></Field>
        <Field label="Footer text" className="sm:col-span-2"><Input value={s.footerText} onChange={(e) => set('footerText', e.target.value)} /></Field>
      </Section>

      <Section title="Social links">
        {socials.map(([k, field, l]) => (
          <Field key={k} label={l} error={errors[k]}>
            <Input value={String(s[k])} onChange={(e) => set(k, e.target.value)}
              onBlur={(e) => set(k, normalizeSocial(field, e.target.value))}
              placeholder={field === 'telegram' ? '@yourchannel or https://t.me/yourchannel'
                : field === 'youtube' ? '@yourchannel or https://youtube.com/@yourchannel'
                : field === 'instagram' ? '@yourhandle or https://instagram.com/yourhandle'
                : '+919000000000 or https://wa.me/919000000000'} />
          </Field>
        ))}
        <div className="flex items-center gap-3 rounded-xl border p-3 sm:col-span-2">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Send className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-medium">Floating Telegram button</p>
            <p className="truncate text-muted-foreground">{clean.telegram ? <>Shown in the corner of every public page and opens <span className="font-mono">{clean.telegram}</span></> : 'Hidden until a channel link or @handle is set above.'}</p>
          </div>
        </div>
      </Section>

      <Section title="Disclaimer">
        {sw('disclaimerNotice', 'Show disclaimer popup to first-time visitors')}
        <Field label="Disclaimer text" className="sm:col-span-2"><Textarea rows={3} value={s.disclaimerText} onChange={(e) => set('disclaimerText', e.target.value)} /></Field>
      </Section>

      <Section title="Maintenance">
        {sw('maintenanceEnabled', 'Maintenance mode (hides the public site; the admin panel keeps working)')}
        <Field label="Maintenance message" className="sm:col-span-2"><Textarea rows={2} value={s.maintenanceMessage} onChange={(e) => set('maintenanceMessage', e.target.value)} /></Field>
        {clean.maintenanceEnabled && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs sm:col-span-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <p>While this is on, every visitor sees the maintenance page. Your admin panel stays reachable at <span className="font-mono">/weback30</span>. Turn it off here when you are ready to reopen.</p>
          </div>
        )}
      </Section>
    </div>
  );
}

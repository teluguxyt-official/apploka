import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Field, ImageField } from './shared';
import { cn } from '@/lib/utils';

type SeoShape = { seoTitle: string; seoDescription: string; seoKeywords: string; ogImage: string; noindex: boolean };

export function Counter({ n, min, max }: { n: number; min: number; max: number }) {
  const ok = n === 0 || (n >= min && n <= max);
  return <span className={cn('text-[11px] tabular-nums', ok ? 'text-muted-foreground' : 'text-amber-600')}>{n}/{max}</span>;
}

/** SEO overrides for an item or post. Empty fields fall back to auto-generated values from the content. */
export function SeoFields<T extends SeoShape>({ f, set }: { f: T; set: <K extends keyof T>(k: K, v: T[K]) => void }) {
  return (
    <div className="space-y-3 rounded-xl border p-3 sm:col-span-2">
      <div><p className="text-sm font-medium">SEO</p><p className="text-xs text-muted-foreground">Leave blank to auto-generate from the title, description and images.</p></div>
      <Field label="SEO title"><div className="relative"><Input value={f.seoTitle} onChange={(e) => set('seoTitle', e.target.value as T['seoTitle'])} className="pr-14" />
        <span className="absolute right-3 top-1/2 -translate-y-1/2"><Counter n={f.seoTitle.length} min={15} max={60} /></span></div></Field>
      <Field label="Meta description"><Textarea rows={2} value={f.seoDescription} onChange={(e) => set('seoDescription', e.target.value as T['seoDescription'])} />
        <div className="text-right"><Counter n={f.seoDescription.length} min={70} max={160} /></div></Field>
      <Field label="Keywords (comma separated)"><Input value={f.seoKeywords} onChange={(e) => set('seoKeywords', e.target.value as T['seoKeywords'])} /></Field>
      <Field label="Social share image (Open Graph)"><ImageField value={f.ogImage} onChange={(v) => set('ogImage', v as T['ogImage'])} /></Field>
      <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3"><div><p className="text-sm">Hide from search engines</p><p className="text-xs text-muted-foreground">Adds noindex and removes it from the sitemap.</p></div>
        <Switch checked={f.noindex} onCheckedChange={(v) => set('noindex', v as T['noindex'])} /></div>
    </div>
  );
}

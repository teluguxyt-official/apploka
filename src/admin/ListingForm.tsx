import { useEffect, useState } from 'react';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { Loader2, Plus, X } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { Category, fmtCount, ITEM_TYPES, Listing, ListingFields } from '../lib/schema';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Field, ImageField, isUrl } from './shared';
import { SeoFields } from './SeoFields';

const blank = (category: Category): ListingFields => ({
  title: '', description: '', image: '', category, toolType: '', platform: '', version: '', status: 'released',
  published: true, featured: false, releaseDate: '', rating: 0, ratingMode: 'auto', manualRating: 0, manualCount: 0,
  downloads: '', downloadMode: 'auto', itemType: category === 'Apps' ? 'Mobile App' : category === 'Games' ? 'Mobile Game' : 'Website',
  icon: '', banner: '', screenshots: [], downloadUrl: '', playUrl: '', previewUrl: '', websiteUrl: '', howToUrl: '',
  seoTitle: '', seoDescription: '', seoKeywords: '', ogImage: '', noindex: false,
});
const links = [['downloadUrl', 'Download URL', 'https://… file, store or Play link'], ['websiteUrl', 'Website URL', 'https://… official site'], ['howToUrl', 'How-to-Use URL', 'YouTube, Telegram or any tutorial link']] as const;

function Screenshots({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="space-y-2">
      {value.map((u, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="flex-1"><ImageField value={u} onChange={(v) => onChange(value.map((x, j) => (j === i ? v : x)))} /></div>
          <Button size="icon" variant="ghost" aria-label="Remove screenshot" onClick={() => onChange(value.filter((_, j) => j !== i))}><X className="h-4 w-4" /></Button>
        </div>
      ))}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...value, ''])}><Plus className="mr-1.5 h-3.5 w-3.5" />Add screenshot</Button>
    </div>
  );
}

export default function ListingForm({ category, item, open, onClose, categories }:
  { category: Category; item: Listing | null; open: boolean; onClose: () => void; categories: string[] }) {
  const [f, setF] = useState<ListingFields>(blank(category));
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!open) return;
    if (!item) return setF(blank(category));
    const { id: _i, updatedAt: _u, ratingCount: _c, views: _v, opens: _o, websiteClicks: _w, howtoClicks: _h, ...rest } = item; setF(rest);
  }, [open, item, category]);
  const set = <K extends keyof ListingFields>(k: K, v: ListingFields[K]) => setF((p) => ({ ...p, [k]: v }));
  const cats = f.toolType && !categories.includes(f.toolType) ? [...categories, f.toolType] : categories;

  const errors: Record<string, string> = {};
  if (!f.title.trim()) errors.title = 'Title is required';
  if (!isUrl(f.ogImage)) errors.ogImage = 'Enter a valid image URL';
  for (const [k] of links) if (!isUrl(f[k])) errors[k] = 'Enter a full URL starting with https://';
  for (const k of ['image', 'icon', 'banner'] as const) if (!isUrl(f[k])) errors[k] = 'Enter a valid image URL';
  if (f.screenshots.some((s) => !isUrl(s))) errors.screenshots = 'One of the screenshot URLs is invalid';
  if (f.downloadMode === 'custom' && !f.downloads.trim()) errors.downloads = 'Enter the text to display';
  if (f.ratingMode === 'manual' && (f.manualRating < 0 || f.manualRating > 5)) errors.manualRating = 'Between 0 and 5';
  if (f.ratingMode === 'manual' && (f.manualCount < 0 || !Number.isInteger(f.manualCount))) errors.manualCount = 'Whole number';
  const invalid = Object.keys(errors).length > 0;

  const save = async () => {
    setSaving(true);
    try {
      const data = { ...f, title: f.title.trim(), screenshots: f.screenshots.filter(Boolean), updatedAt: serverTimestamp() };
      if (item) await updateDoc(doc(db, 'listings', item.id), data);
      else await addDoc(collection(db, 'listings'), { ...data, createdAt: serverTimestamp() });
      toast.success(item ? 'Saved' : `${category.slice(0, -1)} added`); onClose();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Save failed'); } finally { setSaving(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>{item ? `Edit ${item.title}` : `New ${category.slice(0, -1).toLowerCase()}`}</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" error={errors.title} className="sm:col-span-2"><Input value={f.title} onChange={(e) => set('title', e.target.value)} /></Field>
          <Field label="Type">
            <Select value={f.itemType || undefined} onValueChange={(v) => set('itemType', v)}>
              <SelectTrigger><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent>{ITEM_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Category">
            <Select value={f.toolType || undefined} onValueChange={(v) => set('toolType', v)}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>{cats.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Description" className="sm:col-span-2"><Textarea rows={4} value={f.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <Field label="Icon / logo" error={errors.icon}><ImageField value={f.icon} onChange={(v) => set('icon', v)} /></Field>
          <Field label="Card thumbnail" error={errors.image}><ImageField value={f.image} onChange={(v) => set('image', v)} /></Field>
          <Field label="Banner image (detail page)" error={errors.banner} className="sm:col-span-2"><ImageField value={f.banner} onChange={(v) => set('banner', v)} /></Field>
          <Field label="Screenshots" error={errors.screenshots} className="sm:col-span-2"><Screenshots value={f.screenshots} onChange={(v) => set('screenshots', v)} /></Field>
          <Field label="Status">
            <Select value={f.status} onValueChange={(v) => set('status', v as ListingFields['status'])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="released">Released</SelectItem><SelectItem value="upcoming">Upcoming</SelectItem><SelectItem value="unavailable">Unavailable</SelectItem></SelectContent>
            </Select>
          </Field>
          <Field label="Platform"><Input value={f.platform} onChange={(e) => set('platform', e.target.value)} placeholder="Android, iOS, PC, Web…" /></Field>
          <Field label="Version"><Input value={f.version} onChange={(e) => set('version', e.target.value)} /></Field>
          <Field label="Release date"><Input type="date" value={f.releaseDate.slice(0, 10)} onChange={(e) => set('releaseDate', e.target.value)} /></Field>
          <div className="space-y-3 rounded-xl border p-3 sm:col-span-2">
            <div><p className="text-sm font-medium">Action buttons</p><p className="text-xs text-muted-foreground">Each filled link shows a button on the item page. Clicks are counted per item.</p></div>
            {links.map(([k, l, ph]) => <Field key={k} label={l} error={errors[k]}><Input value={f[k]} onChange={(e) => set(k, e.target.value)} placeholder={ph} /></Field>)}
            {f.playUrl && !f.downloadUrl && <p className="text-xs text-muted-foreground">Legacy open link {f.playUrl} is used as the Download button until you set a Download URL.</p>}
          </div>
          <SeoFields f={f} set={set} />
          <div className="space-y-3 rounded-xl border p-3 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="text-sm font-medium">Download display text</p>
                <p className="text-xs text-muted-foreground">Auto shows the real tracked count{item ? ` (currently ${fmtCount(item.opens)})` : ''}.</p></div>
              <Tabs value={f.downloadMode} onValueChange={(v) => set('downloadMode', v as 'auto' | 'custom')}><TabsList><TabsTrigger value="auto">Auto</TabsTrigger><TabsTrigger value="custom">Custom</TabsTrigger></TabsList></Tabs>
            </div>
            {f.downloadMode === 'custom' && <Field label="Custom text" error={errors.downloads}><Input value={f.downloads} onChange={(e) => set('downloads', e.target.value)} placeholder="10K+ downloads" /></Field>}
          </div>
          <div className="flex items-center justify-between rounded-xl border p-3"><span className="text-sm">Enabled (visible on site)</span><Switch checked={f.published} onCheckedChange={(v) => set('published', v)} /></div>
          <div className="flex items-center justify-between rounded-xl border p-3"><span className="text-sm">Featured</span><Switch checked={f.featured} onCheckedChange={(v) => set('featured', v)} /></div>
          <div className="space-y-3 rounded-xl border p-3 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div><p className="text-sm font-medium">Rating</p><p className="text-xs text-muted-foreground">Automatic = real average of visitor ratings. Manual keeps real ratings stored.</p></div>
              <Tabs value={f.ratingMode} onValueChange={(v) => set('ratingMode', v as 'auto' | 'manual')}><TabsList><TabsTrigger value="auto">Automatic</TabsTrigger><TabsTrigger value="manual">Manual</TabsTrigger></TabsList></Tabs>
            </div>
            {f.ratingMode === 'manual' && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Rating (0–5)" error={errors.manualRating}><Input type="number" step="0.1" min={0} max={5} value={f.manualRating} onChange={(e) => set('manualRating', Number(e.target.value))} /></Field>
                <Field label="Rating count" error={errors.manualCount}><Input type="number" min={0} value={f.manualCount} onChange={(e) => set('manualCount', Number(e.target.value))} /></Field>
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={invalid || saving}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

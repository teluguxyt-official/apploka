import { useState } from 'react';
import { doc, setDoc } from 'firebase/firestore';
import { Check, Pencil, Plus, RotateCcw, X } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { CATEGORIES, Category, DEFAULT_CATEGORIES } from '../lib/schema';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCategories } from './data';
import { DeleteButton, PageHeader } from './shared';

function Row({ name, onRename, onDelete, taken }: { name: string; onRename: (n: string) => Promise<void>; onDelete: () => Promise<void>; taken: (n: string) => boolean }) {
  const [edit, setEdit] = useState(false); const [v, setV] = useState(name);
  const bad = !v.trim() || (v.trim() !== name && taken(v.trim()));
  if (edit) return (
    <div className="flex items-center gap-2 p-2">
      <Input className="h-8" value={v} onChange={(e) => setV(e.target.value)} autoFocus />
      <Button size="icon" variant="ghost" disabled={bad} aria-label="Save" onClick={() => onRename(v.trim()).then(() => setEdit(false))}><Check className="h-4 w-4" /></Button>
      <Button size="icon" variant="ghost" aria-label="Cancel" onClick={() => { setV(name); setEdit(false); }}><X className="h-4 w-4" /></Button>
    </div>
  );
  return (
    <div className="flex items-center gap-2 p-2 pl-3 text-sm">
      <span className="flex-1">{name}</span>
      <Button size="icon" variant="ghost" aria-label="Rename" onClick={() => setEdit(true)}><Pencil className="h-4 w-4" /></Button>
      <DeleteButton what={`category "${name}"`} onConfirm={onDelete} />
    </div>
  );
}

function Section({ cat, list, save }: { cat: Category; list: string[]; save: (c: Category, l: string[]) => Promise<void> }) {
  const [n, setN] = useState('');
  const taken = (x: string) => list.some((l) => l.toLowerCase() === x.toLowerCase());
  const add = () => save(cat, [...list, n.trim()]).then(() => setN(''));
  return (
    <div className="rounded-2xl border bg-card">
      <div className="flex items-center justify-between border-b p-3"><p className="font-medium">{cat}</p>
        <Button size="sm" variant="ghost" onClick={() => save(cat, DEFAULT_CATEGORIES[cat])}><RotateCcw className="mr-1.5 h-3.5 w-3.5" />Defaults</Button></div>
      <div className="divide-y">{list.map((name) => (
        <Row key={name} name={name} taken={taken}
          onRename={(v) => save(cat, list.map((x) => (x === name ? v : x)))} onDelete={() => save(cat, list.filter((x) => x !== name))} />
      ))}</div>
      <div className="flex gap-2 border-t p-3">
        <Input className="h-9" value={n} onChange={(e) => setN(e.target.value)} placeholder="New category" onKeyDown={(e) => e.key === 'Enter' && n.trim() && !taken(n.trim()) && add()} />
        <Button size="sm" disabled={!n.trim() || taken(n.trim())} onClick={add}><Plus className="mr-1 h-4 w-4" />Add</Button>
      </div>
    </div>
  );
}

export default function Categories() {
  const cats = useCategories();
  if (!cats) return <Skeleton className="h-96" />;
  const save = (c: Category, l: string[]) => setDoc(doc(db, 'config', 'categories'), { ...cats, [c]: l })
    .then(() => { toast.success('Categories updated'); }).catch((e) => { toast.error(e.message); throw e; });
  return (
    <div>
      <PageHeader title="Categories" sub="Pick from these when adding items. Renaming or deleting doesn't change items already saved." />
      <div className="grid gap-4 lg:grid-cols-3">{CATEGORIES.map((c) => <Section key={c} cat={c} list={cats[c]} save={save} />)}</div>
    </div>
  );
}

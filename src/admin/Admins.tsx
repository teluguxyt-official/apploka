import { useState } from 'react';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { db } from '../lib/firebase';
import { iso } from '../lib/schema';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useCol } from './useAdmin';
import { DeleteButton, PageHeader } from './shared';

export default function Admins({ me }: { me: string }) {
  const admins = useCol('admins', (d) => ({ id: d.id, role: String(d.role ?? 'admin'), addedBy: String(d.addedBy ?? ''), createdAt: iso(d.createdAt) }));
  const [email, setEmail] = useState(''); const [busy, setBusy] = useState(false);
  const owner = admins?.find((a) => a.id === me)?.role === 'owner';
  const e = email.trim().toLowerCase();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  const exists = admins?.some((a) => a.id === e);
  const add = async () => {
    setBusy(true);
    try { await setDoc(doc(db, 'admins', e), { email: e, role: 'admin', addedBy: me, createdAt: serverTimestamp() }); setEmail(''); toast.success(`${e} is now an admin`); }
    catch (err) { toast.error(err instanceof Error ? err.message : 'Failed'); } finally { setBusy(false); }
  };
  return (
    <div>
      <PageHeader title="Admins" sub="Admins sign in at the admin URL with the Google account matching their email." />
      {owner ? <div className="mb-4 rounded-2xl border bg-card p-4">
        <p className="mb-2 text-sm font-medium">Add admin</p>
        <div className="flex gap-2">
          <Input value={email} onChange={(ev) => setEmail(ev.target.value)} placeholder="name@gmail.com" onKeyDown={(ev) => ev.key === 'Enter' && valid && !exists && add()} />
          <Button disabled={!valid || exists || busy} onClick={add}>{busy ? <Loader2 className="mr-1.5 h-4 w-4 animate-spin" /> : <UserPlus className="mr-1.5 h-4 w-4" />}Add</Button>
        </div>
        {email && !valid && <p className="mt-1 text-xs text-destructive">Enter a valid email address</p>}
        {exists && <p className="mt-1 text-xs text-destructive">Already an admin</p>}
      </div> : <p className="mb-4 rounded-2xl border bg-card p-4 text-sm text-muted-foreground">Only the owner can add or remove admins.</p>}
      <div className="divide-y rounded-2xl border bg-card">
        {!admins ? <Skeleton className="m-3 h-12" /> : admins.map((a) => (
          <div key={a.id} className="flex items-center gap-3 p-3 text-sm">
            <div className="min-w-0 flex-1"><p className="truncate font-medium">{a.id}</p><p className="text-xs text-muted-foreground">{a.addedBy && a.addedBy !== a.id ? `Added by ${a.addedBy}` : 'Owner'}{a.createdAt && ` · ${new Date(a.createdAt).toLocaleDateString()}`}</p></div>
            {a.role === 'owner' && <Badge>Owner</Badge>}{a.id === me && <Badge variant="outline">You</Badge>}
            {owner && a.id !== me && a.role !== 'owner' && <DeleteButton what={`admin ${a.id}`} onConfirm={() => deleteDoc(doc(db, 'admins', a.id))} />}
          </div>
        ))}
      </div>
    </div>
  );
}

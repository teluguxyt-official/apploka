import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { collection, doc, getDoc, onSnapshot, serverTimestamp, setDoc, writeBatch, QueryConstraint, query } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { clearCache, readCache, writeCache } from './cache';

export type AdminState = { user: User | null; isAdmin: boolean; loading: boolean; error: string; ownerEmail: string };

/**
 * Google sign-in + admin check. Admins live in `admins/{email}`.
 * The very first person to sign in (when no `config/bootstrap` exists) becomes the owner admin.
 */
export function useAdmin(): AdminState {
  const [s, setS] = useState<AdminState>({ user: null, isAdmin: false, loading: true, error: '', ownerEmail: '' });
  useEffect(() => onAuthStateChanged(auth, async (user) => {
    if (!user?.email) return setS({ user, isAdmin: false, loading: false, error: '', ownerEmail: '' });
    setS({ user, isAdmin: false, loading: true, error: '', ownerEmail: '' });
    const email = user.email.toLowerCase();
    try {
      await setDoc(doc(db, 'users', user.uid), {
        email, name: user.displayName ?? '', photo: user.photoURL ?? '', lastLogin: serverTimestamp(),
      }, { merge: true });
      const [adminDoc, bootstrapDoc] = await Promise.all([
        getDoc(doc(db, 'admins', email)),
        getDoc(doc(db, 'config', 'bootstrap')),
      ]);
      const ownerEmail = String(bootstrapDoc.data()?.ownerEmail ?? '').toLowerCase();
      let ok = adminDoc.exists();
      if (!ok && !bootstrapDoc.exists()) {
        const b = writeBatch(db);
        b.set(doc(db, 'config', 'bootstrap'), { ownerEmail: email, createdAt: serverTimestamp() });
        b.set(doc(db, 'admins', email), { email, role: 'owner', addedBy: email, createdAt: serverTimestamp() });
        await b.commit();
        ok = true;
      }
      setS({ user, isAdmin: ok, loading: false, error: '', ownerEmail: ok && !ownerEmail ? email : ownerEmail });
    } catch (e) {
      setS({ user, isAdmin: false, loading: false, error: e instanceof Error ? e.message : 'Could not verify admin access', ownerEmail: '' });
    }
  }), []);
  return s;
}

export const signInGoogle = () => signInWithPopup(auth, googleProvider);
export const signOutAdmin = () => { clearCache(); return signOut(auth); };

/* ------------------------------------------------------------------ *
 * Admin data reads: a rejected read (rules/sign-in) must never look
 * like "there is no data", so failures are reported to the UI.
 * ------------------------------------------------------------------ */
export type DataError = { name: string; message: string };
let dataError: DataError | null = null;
const dataErrorListeners = new Set<(e: DataError | null) => void>();

function reportDataError(name: string, e: unknown) {
  dataError = { name, message: e instanceof Error ? e.message : String(e) };
  dataErrorListeners.forEach((l) => l(dataError));
}

/** The most recent failed admin collection read, shown as a banner in the admin shell. */
export function useDataError(): DataError | null {
  const [err, setErr] = useState<DataError | null>(dataError);
  useEffect(() => { dataErrorListeners.add(setErr); return () => { dataErrorListeners.delete(setErr); }; }, []);
  return err;
}

/** Live collection subscription for admin screens, seeded from the local cache. */
export function useCol<T>(name: string, map: (d: Record<string, unknown> & { id: string }) => T, ...q: QueryConstraint[]) {
  const cached = q.length === 0;
  const [rows, setRows] = useState<T[] | null>(() => (cached ? readCache<T>(name) : null));
  useEffect(() => onSnapshot(query(collection(db, name), ...q),
    (s) => {
      const mapped = s.docs.map((d) => map({ ...d.data(), id: d.id }));
      setRows(mapped);
      if (cached) writeCache(name, mapped);
      if (dataError?.name === name) { dataError = null; dataErrorListeners.forEach((l) => l(null)); }
    },
    (e) => { console.error(name, e); reportDataError(name, e); setRows([]); },
  ),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [name]);
  return rows;
}

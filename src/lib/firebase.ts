import { initializeApp } from 'firebase/app';
import { getFirestore, addDoc, collection, doc, increment, serverTimestamp, setDoc } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Public web config — safe to ship to the browser. Access is enforced by Firestore security rules.
const firebaseConfig = {
  apiKey: 'AIzaSyCyP_0u4dts5etqOWDw8kpiFePMlx59_JM',
  authDomain: 'teluguxytv2.firebaseapp.com',
  projectId: 'teluguxytv2',
  storageBucket: 'teluguxytv2.firebasestorage.app',
  messagingSenderId: '228791355588',
  appId: '1:228791355588:web:912a1dda3d2c2b77892191',
  measurementId: 'G-TKPJQ04P03',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

/** Stable anonymous id for this browser, used for rating de-duplication and unique-visitor analytics. */
export function visitorId() {
  let id = localStorage.getItem('txy-vid');
  if (!id) {
    id = (crypto.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/[^a-zA-Z0-9]/g, '');
    localStorage.setItem('txy-vid', id);
  }
  return id;
}

export type TrackType = 'view' | 'click' | 'website' | 'howto' | 'share';
const counter: Record<TrackType, string> = { view: 'views', click: 'opens', website: 'websiteClicks', howto: 'howtoClicks', share: 'shares' };

/** Logs an analytics event; for items also bumps the public per-item counter (click = download/open). */
export function track(type: TrackType, path: string, itemId = '') {
  if (window.top !== window && location.search.includes('seo-audit')) return; // admin SEO scan — don't count
  addDoc(collection(db, 'events'), { type, path, itemId, visitorId: visitorId(), createdAt: serverTimestamp() }).catch(() => {});
  if (itemId) setDoc(doc(db, 'stats', itemId), { [counter[type]]: increment(1) }, { merge: true }).catch(() => {});
}

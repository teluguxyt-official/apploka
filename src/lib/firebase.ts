import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Public web config — safe to ship to the browser. Access is enforced by Firestore security rules.
const firebaseConfig = {
  apiKey: 'AIzaSyCyP_0u4dts5etqOWDw8kpiFePMlx59_JM',
  authDomain: 'teluguxytv2.firebaseapp.com',
  projectId: 'teluguxytv2',
  storageBucket: 'teluguxytv2.firebasestorage.app',
  messagingSenderId: '228791355588',
  appId: '1:228791355588:web:912a1dda3d2c2b77892191',
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

/** Random id kept in this browser only, so a star rating can be recorded once per browser. */
export function visitorId() {
  let id = localStorage.getItem('txy-vid');
  if (!id) {
    id = (crypto.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/[^a-zA-Z0-9]/g, '');
    localStorage.setItem('txy-vid', id);
  }
  return id;
}

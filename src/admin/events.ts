import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, orderBy, query, Timestamp, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

export type Ev = { type: string; path: string; itemId: string; visitorId: string; at: Date };

export function useEvents(days: number) {
  const [events, setEvents] = useState<Ev[] | null>(null);
  useEffect(() => {
    setEvents(null);
    const since = Timestamp.fromDate(new Date(Date.now() - days * 864e5));
    getDocs(query(collection(db, 'events'), where('createdAt', '>=', since), orderBy('createdAt', 'desc'), limit(20000)))
      .then((s) => setEvents(s.docs.map((d) => {
        const x = d.data();
        return { type: x.type, path: x.path, itemId: x.itemId ?? '', visitorId: x.visitorId ?? '', at: (x.createdAt as Timestamp)?.toDate() ?? new Date() };
      })))
      .catch((e) => { console.error(e); setEvents([]); });
  }, [days]);
  return events;
}

export function useDaily(events: Ev[] | null, days: number) {
  return useMemo(() => {
    const out: { day: string; views: number; visitors: number }[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 864e5);
      const key = d.toDateString();
      const evs = (events ?? []).filter((e) => e.type === 'view' && e.at.toDateString() === key);
      out.push({ day: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }), views: evs.length, visitors: new Set(evs.map((e) => e.visitorId)).size });
    }
    return out;
  }, [events, days]);
}

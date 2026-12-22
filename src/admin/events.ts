import { useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, orderBy, query, Timestamp, where } from 'firebase/firestore';
import { db } from '../lib/firebase';

export type Ev = { type: string; path: string; itemId: string; visitorId: string; at: Date };

/**
 * Event reads are the heaviest query in the panel (up to 20,000 documents), so
 * a result is kept in memory for a couple of minutes. Moving between Dashboard
 * and View Analytics then costs nothing instead of re-reading the collection.
 */
const TTL = 2 * 60 * 1000;
const mem = new Map<string, { at: number; rows: Ev[] }>();

/** Firestore rejects a limit above 10,000, so that is the ceiling for one read. */
export const MAX_EVENTS = 10000;

export function useEventsSince(since: Date | null) {
  const key = since ? String(since.getTime()) : 'all';
  const [events, setEvents] = useState<Ev[] | null>(() => mem.get(key)?.rows ?? null);
  useEffect(() => {
    const hit = mem.get(key);
    if (hit && Date.now() - hit.at < TTL) { setEvents(hit.rows); return; }
    let alive = true;
    setEvents(null);
    const q = [orderBy('createdAt', 'desc'), limit(MAX_EVENTS)];
    const full = since ? [where('createdAt', '>=', Timestamp.fromDate(since)), ...q] : q;
    getDocs(query(collection(db, 'events'), ...full))
      .then((s) => {
        const rows: Ev[] = s.docs.map((d) => {
          const x = d.data();
          return { type: x.type, path: x.path, itemId: x.itemId ?? '', visitorId: x.visitorId ?? '', at: (x.createdAt as Timestamp)?.toDate() ?? new Date() };
        });
        mem.set(key, { at: Date.now(), rows });
        if (alive) setEvents(rows);
      })
      .catch((e) => { console.error(e); if (alive) setEvents([]); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return events;
}

export function useEvents(days: number) {
  const since = useMemo(() => new Date(Date.now() - days * 864e5), [days]);
  return useEventsSince(since);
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

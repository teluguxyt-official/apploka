import { useEffect, useState } from 'react';
import { useInView } from './Reveal';
import { useSite } from '../data/listings';

function Counter({ value, run }: { value: number; run: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - start) / 1200, 1);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value]);
  return <>{n}</>;
}

/** Real counts of published content; hidden entirely until something is published. */
export default function StatsSection() {
  const { ref, inView } = useInView<HTMLDivElement>(0.3);
  const { listings, blogs } = useSite();
  const released = listings.filter((l) => l.status !== 'upcoming');
  const stats = [
        { value: released.filter((l) => l.category === 'Apps').length, label: 'Apps' },
    { value: released.filter((l) => l.category === 'Games').length, label: 'Games' },
    { value: released.filter((l) => l.category === 'Products').length, label: 'Products' },
    { value: blogs.length, label: 'Blog posts' },
  ];
  if (stats.every((s) => s.value === 0)) return null;
  return (
    <section className="mx-auto max-w-6xl px-5 md:px-8">
      <div ref={ref} className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border md:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-card px-6 py-8 text-center">
            <p className="text-4xl font-semibold tracking-tight md:text-5xl"><Counter value={s.value} run={inView} /></p>
            <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

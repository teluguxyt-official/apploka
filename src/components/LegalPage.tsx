import { Link } from 'react-router-dom';
import Reveal from './Reveal';

export type LegalSection = { title: string; body: string[] };

/** Shared layout for Terms, Privacy Policy and Disclaimer pages. */
export default function LegalPage({ title, intro, updated, sections, other }:
  { title: string; intro: string; updated: string; sections: LegalSection[]; other: { to: string; label: string }[] }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">{intro}</p>
      <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-background/60 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        Last updated · {updated}
      </p>

      {/* Contents */}
      <nav aria-label="Contents" className="mt-10 rounded-2xl border border-foreground/[0.08] bg-card p-5 sm:p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">On this page</p>
        <ol className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
          {sections.map((s, i) => (
            <li key={s.title}>
              <a href={`#s-${i + 1}`} className="flex items-baseline gap-3 text-sm text-foreground/65 transition-colors hover:text-primary">
                <span className="font-mono text-[11px] text-primary/80">{String(i + 1).padStart(2, '0')}</span>
                <span>{s.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-4 flex flex-col">
        {sections.map((s, i) => (
          <Reveal key={s.title} delay={Math.min(i, 6) * 20}>
            <section id={`s-${i + 1}`} className="scroll-mt-28 border-t border-foreground/[0.08] py-7 first:border-t-0">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="text-lg font-semibold tracking-tight">{s.title}</h2>
              </div>
              {s.body.map((p) => <p key={p} className="mt-3 pl-8 text-sm leading-[1.75] text-foreground/65">{p}</p>)}
            </section>
          </Reveal>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-foreground/[0.08] pt-6 text-sm text-muted-foreground">
        <span>See also</span>
        {other.map((o, i) => (
          <span key={o.to}>
            {i > 0 && <span className="mr-2 opacity-40">·</span>}
            <Link to={o.to} className="font-medium text-primary hover:underline">{o.label}</Link>
          </span>
        ))}
        <span>.</span>
      </div>
    </div>
  );
}

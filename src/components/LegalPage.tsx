import { Link } from 'react-router-dom';
import Reveal from './Reveal';

export type LegalSection = { title: string; body: string[] };

/** Shared layout for Privacy Policy and Disclaimer pages. */
export default function LegalPage({ title, intro, updated, sections, other }:
  { title: string; intro: string; updated: string; sections: LegalSection[]; other: { to: string; label: string } }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">{intro}</p>
      <p className="mt-2 text-xs text-muted-foreground">Last updated: {updated}</p>
      <div className="mt-10 flex flex-col gap-3">
        {sections.map((s, i) => (
          <Reveal key={s.title} delay={i * 25}>
            <section className="rounded-3xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">{i + 1}. {s.title}</h2>
              {s.body.map((p) => <p key={p} className="mt-2 text-sm leading-relaxed text-muted-foreground">{p}</p>)}
            </section>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted-foreground">See also our <Link to={other.to} className="font-medium text-primary">{other.label}</Link>.</p>
    </div>
  );
}

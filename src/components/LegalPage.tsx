import { Link } from 'react-router-dom';
import Reveal from './Reveal';

export type LegalSection = { title: string; body: string[] };

/** Shared layout for Privacy Policy and Disclaimer pages. */
export default function LegalPage({ title, intro, updated, sections, other }:
  { title: string; intro: string; updated: string; sections: LegalSection[]; other: { to: string; label: string } }) {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:px-8 md:py-16">
      <p className="eyebrow">Legal</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-5 leading-relaxed text-foreground/60">{intro}</p>
      <p className="mt-2 text-xs text-foreground/40">Last updated: {updated}</p>
      <div className="mt-10 flex flex-col">
        {sections.map((s, i) => (
          <Reveal key={s.title} delay={i * 20}>
            <section className="border-t border-foreground/[0.08] py-7">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-xs text-primary">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="text-lg font-semibold tracking-tight">{s.title}</h2>
              </div>
              {s.body.map((p) => <p key={p} className="mt-3 pl-8 text-sm leading-relaxed text-foreground/60">{p}</p>)}
            </section>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 border-t border-foreground/[0.08] pt-6 text-sm text-foreground/50">See also our <Link to={other.to} className="font-medium text-primary hover:underline">{other.label}</Link>.</p>
    </div>
  );
}

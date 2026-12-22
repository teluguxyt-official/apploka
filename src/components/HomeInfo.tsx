import Reveal from './Reveal';

const steps = [
  { n: '01', title: 'Browse or search', desc: 'Pick a category or search by name to find what you saw in a video.' },
  { n: '02', title: 'Check the details', desc: 'See the platform, version, rating and notes before you decide.' },
  { n: '03', title: 'Download, play or preview', desc: 'Use the buttons shown for each item. They only appear when a real link exists.' },
];

const principles = [
  { n: '01', title: 'Hand-picked, not scraped', desc: 'Every app, game and product is added and checked by the channel team before it appears here.' },
  { n: '02', title: 'Straight to the source', desc: 'Each button opens the official destination. We never mirror files or wrap links in redirects.' },
  { n: '03', title: 'No tracking, no accounts', desc: 'Search runs in your browser and we do not store page views, IP addresses or profiles.' },
  { n: '04', title: 'Clear about the limits', desc: 'Prediction and investment content is labelled as information — never as advice or a promise.' },
];

export function Overview() {
  return (
    <section id="how-it-works" className="section scroll-mt-20 border-t border-foreground/[0.06]">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <Reveal>
          <p className="eyebrow">How it works</p>
          <h2 className="section-title">From video to your device in three steps.</h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            App Loka is the companion site to our YouTube channel. Everything we review or recommend is listed here with the right links, so you never have to hunt through comments or sketchy mirror sites.
          </p>
        </Reveal>
        <div className="flex flex-col">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 80}>
              <div className="flex gap-6 border-t border-foreground/[0.08] py-7 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-7">
                <span className="font-mono text-xs leading-6 text-primary">{s.n}</span>
                <div>
                  <p className="text-lg font-semibold tracking-tight">{s.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section className="section border-t border-foreground/[0.06]">
      <Reveal>
        <p className="eyebrow">Why App Loka</p>
        <h2 className="section-title">Simple, honest and fast.</h2>
      </Reveal>
      <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2">
        {principles.map(({ n, title, desc }) => (
          <Reveal key={n}>
            <div className="border-t border-foreground/[0.1] pt-5">
              <div className="flex items-baseline gap-4">
                <span className="font-mono text-[11px] text-primary">{n}</span>
                <p className="text-[17px] font-semibold tracking-tight">{title}</p>
              </div>
              <p className="mt-2 pl-9 text-sm leading-relaxed text-muted-foreground">{desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

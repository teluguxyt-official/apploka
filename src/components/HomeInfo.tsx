import { SealCheck, DownloadSimple, Eye, GlobeHemisphereWest, Moon, MagnifyingGlass, ShieldCheck, DeviceMobile } from '@/components/icons';
import Reveal from './Reveal';

const steps = [
  { n: '01', title: 'Browse or search', desc: 'Pick a category or search by name to find what you saw in a video.' },
  { n: '02', title: 'Check the details', desc: 'See the platform, version, rating and notes before you decide.' },
  { n: '03', title: 'Download, play or preview', desc: 'Use the buttons shown for each item. They only appear when a real link exists.' },
];

const features = [
  { Icon: SealCheck, title: 'Curated listings', desc: 'Every item is added and reviewed by the channel team.' },
  { Icon: DownloadSimple, title: 'Direct downloads', desc: 'Clear download buttons that link to the official source.' },
  { Icon: Eye, title: 'Previews & web play', desc: 'Try games and web apps in your browser before installing.' },
  { Icon: MagnifyingGlass, title: 'Fast search', desc: 'Find anything instantly, filtered by category.' },
  { Icon: DeviceMobile, title: 'Built for phones', desc: 'Designed mobile-first, and it works just as well on desktop.' },
  { Icon: Moon, title: 'Dark by design', desc: 'One focused, low-glare theme that is easy on the eyes.' },
  { Icon: ShieldCheck, title: 'Honest disclaimers', desc: 'Prediction content is clearly marked as informational only.' },
  { Icon: GlobeHemisphereWest, title: 'Free to use', desc: 'No account or sign-up needed to browse and download.' },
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
        <h2 className="section-title">Simple, safe and fast.</h2>
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-x-14 sm:grid-cols-2">
        {features.map(({ Icon, title, desc }) => (
          <Reveal key={title}>
            <div className="flex gap-4 border-t border-foreground/[0.08] py-6">
              <Icon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-primary" />
              <div>
                <p className="font-medium">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{desc}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import { ArrowUpRight, GameController, Newspaper, ShoppingBag, DeviceMobile } from '@/components/icons';
import Reveal from './Reveal';
import { useListings } from '../data/listings';

const cards = [
  { Icon: DeviceMobile, title: 'Apps', desc: 'Android, iOS and PC apps for work, study and everyday use', to: '/apps', key: 'Apps' },
  { Icon: GameController, title: 'Games', desc: 'Trending mobile, PC and web games you can download or play', to: '/games', key: 'Games' },
  { Icon: ShoppingBag, title: 'Products', desc: 'Software, services and gear reviewed on the channel', to: '/products', key: 'Products' },
  { Icon: Newspaper, title: 'Blog', desc: 'Guides, tips and explainers on software and tech', to: '/blog', key: 'Blog' },
];

export default function CategoryCards() {
  const { listings, blogs } = useListings();
  return (
    <section id="categories" className="section scroll-mt-20">
      <Reveal className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow">What you'll find</p>
          <h2 className="section-title">Apps, games, products<br className="hidden sm:block" /> and guides, in one place.</h2>
        </div>
      </Reveal>
      <div className="mt-12 grid gap-px overflow-hidden rounded-md border border-foreground/[0.08] bg-foreground/[0.08] sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ Icon, title, desc, to, key }, i) => {
          const count = key === 'Blog' ? blogs.length : listings.filter((l) => l.category === key && l.status !== 'upcoming').length;
          return (
            <Reveal key={title} delay={i * 70}>
              <Link to={to} className="group flex h-full flex-col bg-background p-6 transition-colors hover:bg-card">
                <div className="flex items-start justify-between">
                  <span className="font-mono text-xs text-foreground/30">{String(i + 1).padStart(2, '0')}</span>
                  <Icon className="h-5 w-5 text-foreground/35 transition-colors group-hover:text-primary" />
                </div>
                <div className="mt-14 flex-1">
                  <p className="text-xl font-semibold tracking-tight group-hover:text-primary">{title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{desc}</p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-foreground/[0.07] pt-4 text-[11px] uppercase tracking-[0.18em] text-foreground/45">
                  <span>{count > 0 ? `${count} available` : 'Coming soon'}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

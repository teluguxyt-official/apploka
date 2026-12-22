import { Link } from 'react-router-dom';
import { Gamepad2, Newspaper, ShoppingBag, Smartphone } from 'lucide-react';
import Reveal from './Reveal';
import { useListings } from '../data/listings';

const cards = [
  { Icon: Smartphone, title: 'Apps', desc: 'Android, iOS and PC apps for work, study and everyday use', to: '/apps', tint: 'bg-primary/10 text-primary', key: 'Apps' },
  { Icon: Gamepad2, title: 'Games', desc: 'Trending mobile, PC and web games you can download or play', to: '/games', tint: 'bg-amber-500/15 text-amber-600 dark:text-amber-400', key: 'Games' },
  { Icon: ShoppingBag, title: 'Products', desc: 'Software, services and gear reviewed on the channel', to: '/products', tint: 'bg-blue-500/15 text-blue-600 dark:text-blue-400', key: 'Products' },
  { Icon: Newspaper, title: 'Blog', desc: 'Guides, tips and explainers on software and tech', to: '/blog', tint: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', key: 'Blog' },
];

export default function CategoryCards() {
  const { listings, blogs } = useListings();
  return (
    <section id="categories" className="section scroll-mt-20">
      <Reveal>
        <p className="eyebrow">What you'll find</p>
        <h2 className="section-title">Apps, games, products and guides, in one place.</h2>
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ Icon, title, desc, to, tint, key }, i) => {
          const count = key === 'Blog' ? blogs.length : listings.filter((l) => l.category === key && l.status !== 'upcoming').length;
          return (
            <Reveal key={title} delay={i * 80}>
              <Link to={to} className="lift group flex h-full flex-col gap-5 rounded-3xl border bg-card p-6 shadow-sm">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tint} transition-transform duration-300 group-hover:scale-110`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{desc}</p>
                </div>
                <p className="text-xs font-medium text-muted-foreground">{count} available →</p>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

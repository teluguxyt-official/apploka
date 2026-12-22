import { Link } from 'react-router-dom';
import { ArrowRight } from '@/components/icons';
import { useSite } from '../data/listings';
import { PostCard } from '../pages/Blog';
import Reveal from './Reveal';

export default function LatestPosts() {
  const { blogs } = useSite();
  if (!blogs.length) return null;
  return (
    <section className="section border-t border-foreground/[0.06]">
      <Reveal className="flex items-end justify-between gap-4">
        <div><p className="eyebrow">Blog</p><h2 className="section-title">Latest from the blog.</h2></div>
        <Link to="/blog" className="group inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground/70 transition-colors hover:text-primary">
          All posts <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {blogs.slice(0, 3).map((p) => <PostCard key={p.id} post={p} />)}
      </div>
    </section>
  );
}

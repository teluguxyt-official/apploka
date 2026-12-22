import { Link } from 'react-router-dom';
import { useSite } from '../data/listings';
import { PostCard } from '../pages/Blog';
import Reveal from './Reveal';

export default function LatestPosts() {
  const { blogs } = useSite();
  if (!blogs.length) return null;
  return (
    <section className="section">
      <Reveal className="flex items-end justify-between gap-4">
        <div><p className="eyebrow">Blog</p><h2 className="section-title">Latest from the blog.</h2></div>
        <Link to="/blog" className="shrink-0 text-sm font-medium text-primary hover:underline">All posts →</Link>
      </Reveal>
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {blogs.slice(0, 3).map((p) => <PostCard key={p.id} post={p} />)}
      </div>
    </section>
  );
}

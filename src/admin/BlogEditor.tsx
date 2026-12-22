import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ArrowLeft, Code2, ExternalLink, Eye, FileCode, ImagePlus, Loader2, PenLine } from 'lucide-react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { MarkdownEditor } from '@/components/markdown-editor';
import { Markdown } from '@/components/markdown';
import { db } from '../lib/firebase';
import { Blog } from '../lib/schema';
import { sanitizeHtml } from '../lib/seo';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Field, ImageField, isUrl } from './shared';
import { SeoFields } from './SeoFields';
import { useAllBlogs } from './data';

type F = Omit<Blog, 'id' | 'updatedAt' | 'published' | 'status'>;
type Mode = 'visual' | 'markdown' | 'html' | 'preview';
const blank = (author: string): F => ({
  title: '', slug: '', excerpt: '', image: '', category: '', tags: '', author, publishDate: new Date().toISOString().slice(0, 10),
  seoTitle: '', seoDescription: '', seoKeywords: '', ogImage: '', noindex: false, content: '', contentFormat: 'markdown', featured: false,
});
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9\u0C00-\u0C7F]+/g, '-').replace(/^-+|-+$/g, '');

function InsertImage({ onUrl }: { onUrl: (url: string) => void }) {
  const { upload, isUploading } = useUpload();
  return (
    <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-sm hover:bg-muted">
      {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}Insert image
      <input type="file" accept="image/*" hidden disabled={isUploading}
        onChange={async (e) => { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; try { onUrl((await upload(file)).url); } catch { toast.error('Upload failed'); } }} />
    </label>
  );
}

function Preview({ f }: { f: F }) {
  const html = useMemo(() => (f.contentFormat === 'html' ? sanitizeHtml(f.content) : ''), [f.content, f.contentFormat]);
  return (
    <article className="mx-auto max-w-3xl rounded-2xl border bg-background p-6 md:p-10">
      <p className="text-sm text-muted-foreground">{[f.category, f.publishDate].filter(Boolean).join(' · ')}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">{f.title || 'Untitled post'}</h1>
      {f.excerpt && <p className="mt-3 text-lg text-muted-foreground">{f.excerpt}</p>}
      {f.image && <img src={f.image} alt={f.title} className="mt-6 aspect-[16/9] w-full rounded-2xl object-cover" />}
      {f.contentFormat === 'html'
        ? <div className="prose prose-neutral mt-6 max-w-none dark:prose-invert" dangerouslySetInnerHTML={{ __html: html }} />
        : <Markdown className="prose-neutral mt-6 dark:prose-invert">{f.content || '_Nothing written yet._'}</Markdown>}
    </article>
  );
}

export default function BlogEditor({ author }: { author: string }) {
  const { id } = useParams(); const nav = useNavigate();
  const blogs = useAllBlogs();
  const post = id ? blogs?.find((b) => b.id === id) ?? null : null;
  const [f, setF] = useState<F | null>(id ? null : blank(author));
  const [autoSlug, setAutoSlug] = useState(!id);
  const [mode, setMode] = useState<Mode>('visual');
  const [rev, setRev] = useState(0);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!post || f) return;
    const { id: _i, updatedAt: _u, published: _p, status: _s, ...rest } = post; setF(rest);
    setMode(rest.contentFormat === 'html' ? 'html' : 'visual');
  }, [post, f]);

  if (id && blogs && !post) return <p className="text-sm text-muted-foreground">Post not found. <Link to="/weback30/blogs" className="text-primary">Back to blogs</Link></p>;
  if (!f || !blogs) return <Skeleton className="h-[70vh]" />;

  const set = <K extends keyof F>(k: K, v: F[K]) => setF((p) => p && ({ ...p, [k]: v, ...(k === 'title' && autoSlug ? { slug: slugify(String(v)) } : {}) }));
  const switchMode = (m: Mode) => {
    if (m === 'html' && f.contentFormat !== 'html') set('contentFormat', 'html');
    if ((m === 'visual' || m === 'markdown') && f.contentFormat === 'html') set('contentFormat', 'markdown');
    setMode(m); setRev((r) => r + 1);
  };
  const insertImg = (url: string) => {
    const snippet = f.contentFormat === 'html' ? `\n<img src="${url}" alt="${f.title.replace(/"/g, '')}" />\n` : `\n\n![${f.title || 'image'}](${url})\n`;
    set('content', f.content + snippet); setRev((r) => r + 1);
  };

  const errors: Record<string, string> = {};
  if (!f.title.trim()) errors.title = 'Title is required';
  if (!f.slug) errors.slug = 'Slug is required';
  else if (blogs.some((b) => b.slug === f.slug && b.id !== post?.id)) errors.slug = 'Another post already uses this slug';
  if (!isUrl(f.image)) errors.image = 'Enter a valid image URL';
  const bad = Object.keys(errors).length > 0 || saving;

  const save = async (status: Blog['status']) => {
    setSaving(true);
    try {
      const data = { ...f, title: f.title.trim(), status, published: status === 'published', updatedAt: serverTimestamp() };
      if (post) await updateDoc(doc(db, 'blogs', post.id), data);
      else { const ref = await addDoc(collection(db, 'blogs'), { ...data, createdAt: serverTimestamp() }); nav(`/weback30/blogs/${ref.id}`, { replace: true }); }
      toast.success(status === 'published' ? 'Published — sitemap will update automatically' : status === 'draft' ? 'Draft saved' : 'Saved as unpublished');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Save failed'); } finally { setSaving(false); }
  };
  const status = post?.status ?? 'draft';

  return (
    <div className="-m-4 min-h-screen md:-m-8">
      <div className="sticky top-14 z-20 flex flex-wrap items-center gap-2 border-b bg-card/95 px-4 py-3 backdrop-blur md:top-0 md:px-8">
        <Button asChild size="sm" variant="ghost"><Link to="/weback30/blogs"><ArrowLeft className="mr-1 h-4 w-4" />Blogs</Link></Button>
        <Badge variant={status === 'published' ? 'default' : 'secondary'} className="capitalize">{status}</Badge>
        <div className="ml-auto flex flex-wrap gap-2">
          {post?.published && <Button asChild size="sm" variant="ghost"><a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer"><ExternalLink className="mr-1.5 h-4 w-4" />View live</a></Button>}
          <Button size="sm" variant="outline" onClick={() => switchMode('preview')}><Eye className="mr-1.5 h-4 w-4" />Preview</Button>
          {post?.published && <Button size="sm" variant="outline" disabled={bad} onClick={() => save('unpublished')}>Unpublish</Button>}
          {!post?.published && <Button size="sm" variant="secondary" disabled={bad} onClick={() => save('draft')}>Save draft</Button>}
          <Button size="sm" disabled={bad} onClick={() => save('published')}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{post?.published ? 'Update' : 'Publish'}</Button>
        </div>
      </div>
      <div className="grid gap-6 p-4 md:p-8 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-4">
          <input value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="Post title"
            className="w-full bg-transparent text-3xl font-semibold tracking-tight outline-none placeholder:text-muted-foreground/50 md:text-4xl" />
          {errors.title && <p className="text-xs text-destructive">{errors.title}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <Tabs value={mode} onValueChange={(v) => switchMode(v as Mode)}>
              <TabsList>
                <TabsTrigger value="visual"><PenLine className="mr-1.5 h-3.5 w-3.5" />Visual</TabsTrigger>
                <TabsTrigger value="markdown"><Code2 className="mr-1.5 h-3.5 w-3.5" />Markdown</TabsTrigger>
                <TabsTrigger value="html"><FileCode className="mr-1.5 h-3.5 w-3.5" />HTML</TabsTrigger>
                <TabsTrigger value="preview"><Eye className="mr-1.5 h-3.5 w-3.5" />Preview</TabsTrigger>
              </TabsList>
            </Tabs>
            {mode !== 'preview' && <InsertImage onUrl={insertImg} />}
          </div>
          {mode === 'visual' && <MarkdownEditor key={`v${rev}`} content={f.content} onChange={(v) => set('content', v)} className="min-h-[60vh] rounded-xl border bg-card" editorClassName="min-h-[55vh] px-5 py-4" />}
          {(mode === 'markdown' || mode === 'html') && (
            <Textarea key={`c${rev}`} value={f.content} onChange={(e) => set('content', e.target.value)} spellCheck={false}
              placeholder={mode === 'html' ? '<h2>Heading</h2>\n<p>Write HTML…</p>' : '## Heading\n\nWrite Markdown…'}
              className="min-h-[60vh] font-mono text-sm leading-relaxed" />
          )}
          {mode === 'html' && <p className="text-xs text-muted-foreground">HTML mode: scripts, event handlers and non-YouTube/Vimeo iframes are removed when shown on the site.</p>}
          {mode === 'preview' && <Preview f={f} />}
        </div>
        <aside className="space-y-4">
          <div className="space-y-4 rounded-2xl border bg-card p-4">
            <Field label="URL slug" error={errors.slug}><Input value={f.slug} onChange={(e) => { setAutoSlug(false); set('slug', slugify(e.target.value)); }} />
              <p className="truncate text-[11px] text-muted-foreground">/blog/{f.slug || '…'}</p></Field>
            <Field label="Publish date"><Input type="date" value={f.publishDate.slice(0, 10)} onChange={(e) => set('publishDate', e.target.value)} /></Field>
            <Field label="Category"><Input value={f.category} onChange={(e) => set('category', e.target.value)} placeholder="Guides, Reviews…" list="blog-cats" />
              <datalist id="blog-cats">{[...new Set(blogs.map((b) => b.category).filter(Boolean))].map((c) => <option key={c} value={c} />)}</datalist></Field>
            <Field label="Tags (comma separated)"><Input value={f.tags} onChange={(e) => set('tags', e.target.value)} /></Field>
            <Field label="Author"><Input value={f.author} onChange={(e) => set('author', e.target.value)} /></Field>
            <div className="flex items-center justify-between"><span className="text-sm">Featured</span><Switch checked={f.featured} onCheckedChange={(v) => set('featured', v)} /></div>
          </div>
          <div className="space-y-4 rounded-2xl border bg-card p-4">
            <Field label="Cover image" error={errors.image}><ImageField value={f.image} onChange={(v) => set('image', v)} /></Field>
            <Field label="Excerpt"><Textarea rows={3} value={f.excerpt} onChange={(e) => set('excerpt', e.target.value)} /></Field>
          </div>
          <div className="rounded-2xl border bg-card p-1"><SeoFields f={f} set={set} /></div>
        </aside>
      </div>
    </div>
  );
}

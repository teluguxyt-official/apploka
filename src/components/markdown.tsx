import type { ComponentProps } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '@/lib/utils';

/** Tables get a horizontal scroll container so a wide comparison stays readable on a phone. */
const components = {
  table: (props: ComponentProps<'table'>) => (
    <div className="not-prose my-7 overflow-x-auto rounded-xl border border-foreground/10">
      <table className="w-full min-w-[44rem] border-collapse text-left text-[13px] leading-relaxed" {...props} />
    </div>
  ),
  th: (props: ComponentProps<'th'>) => (
    <th {...props} className="border-b border-foreground/10 bg-foreground/[0.03] px-4 py-3 align-bottom text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/60" />
  ),
  td: (props: ComponentProps<'td'>) => (
    <td {...props} className="border-b border-foreground/[0.06] px-4 py-3 align-top text-foreground/70" />
  ),
};

export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn('prose prose-neutral max-w-none dark:prose-invert', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{children}</ReactMarkdown>
    </div>
  );
}

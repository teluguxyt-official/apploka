import type { ReactNode } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import type { JSONContent } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { marked } from 'marked';
import {
  Bold, Code, Heading2, Heading3, Italic, Link2, List, ListOrdered, Minus, Quote, Strikethrough,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ *
 * Markdown -> editor HTML (TipTap parses HTML into its document)
 * ------------------------------------------------------------------ */
const toHtml = (md: string) => marked.parse(md || '', { async: false }) as string;

/* ------------------------------------------------------------------ *
 * Editor document -> Markdown
 * ------------------------------------------------------------------ */
type Marks = NonNullable<JSONContent['marks']>;

function applyMarks(text: string, marks?: Marks): string {
  let out = text;
  for (const m of marks ?? []) {
    switch (m.type) {
      case 'bold': out = `**${out}**`; break;
      case 'italic': out = `*${out}*`; break;
      case 'strike': out = `~~${out}~~`; break;
      case 'code': out = `\`${out}\``; break;
      case 'link': out = `[${out}](${String(m.attrs?.href ?? '')})`; break;
      default: break; // underline/highlight have no markdown equivalent
    }
  }
  return out;
}

function inline(nodes: JSONContent[] = []): string {
  return nodes
    .map((n) => {
      if (n.type === 'text') return applyMarks(n.text ?? '', n.marks);
      if (n.type === 'hardBreak') return '\n';
      if (n.type === 'image') return applyMarks(`![${n.attrs?.alt ?? ''}](${n.attrs?.src ?? ''})`, n.marks);
      const inner = inline(n.content);
      return n.marks?.length ? applyMarks(inner, n.marks) : inner;
    })
    .join('');
}

const stripTrailing = (s: string) => s.replace(/\n+$/, '');

function serializeList(list: JSONContent, ordered: boolean): string {
  const start = Number(list.attrs?.start ?? 1) || 1;
  const items = list.content ?? [];
  const body = items
    .map((item, i) => {
      const marker = ordered ? `${start + i}. ` : '- ';
      const lines: string[] = [];
      (item.content ?? []).forEach((block, bi) => {
        const nested = block.type === 'bulletList' || block.type === 'orderedList';
        stripTrailing(serializeNode(block))
          .split('\n')
          .forEach((line, li) => {
            if (nested) lines.push(`  ${line}`);
            else if (bi === 0 && li === 0) lines.push(marker + line);
            else lines.push(`  ${line}`);
          });
      });
      return (lines.join('\n') || marker.trim()) + '\n';
    })
    .join('');
  return body + '\n';
}

function serializeNode(node: JSONContent): string {
  const children = node.content ?? [];
  switch (node.type) {
    case 'doc':
      return children.map(serializeNode).join('');
    case 'paragraph':
      return inline(children) + '\n\n';
    case 'heading': {
      const level = Math.min(6, Math.max(1, Number(node.attrs?.level ?? 1)));
      return `${'#'.repeat(level)} ${inline(children)}\n\n`;
    }
    case 'blockquote': {
      const body = stripTrailing(children.map(serializeNode).join(''));
      return body.split('\n').map((l) => `> ${l}`).join('\n') + '\n\n';
    }
    case 'bulletList':
      return serializeList(node, false);
    case 'orderedList':
      return serializeList(node, true);
    case 'codeBlock': {
      const lang = String(node.attrs?.language ?? '');
      const code = children.map((c) => c.text ?? '').join('');
      return `\`\`\`${lang}\n${code}\n\`\`\`\n\n`;
    }
    case 'horizontalRule':
      return '---\n\n';
    case 'text':
      return applyMarks(node.text ?? '', node.marks);
    default:
      return inline(children);
  }
}

const toMarkdown = (doc: JSONContent) => stripTrailing(serializeNode(doc)) + '\n';

/* ------------------------------------------------------------------ *
 * Component
 * ------------------------------------------------------------------ */
export type MarkdownEditorProps = {
  content?: string;
  onChange: (value: string) => void;
  className?: string;
  editorClassName?: string;
};

function ToolButton({
  label, active, onClick, children,
}: { label: string; active?: boolean; onClick: () => void;  children: ReactNode }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        'inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
        active && 'bg-accent text-accent-foreground',
      )}
    >
      {children}
    </button>
  );
}

export function MarkdownEditor({ content, onChange, className, editorClassName }: MarkdownEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit, Image.configure({ inline: true, allowBase64: true })],
    content: toHtml(content ?? ''),
    onUpdate: ({ editor: e }) => onChange(toMarkdown(e.getJSON())),
    editorProps: {
      attributes: {
        class: cn('prose prose-neutral max-w-none focus:outline-none dark:prose-invert', editorClassName),
      },
    },
  });

  const setLink = () => {
    if (!editor) return;
    const prev = (editor.getAttributes('link').href as string | undefined) ?? '';
    const href = window.prompt('Link URL', prev || 'https://');
    if (href === null) return;
    if (!href) editor.chain().focus().extendMarkRange('link').unsetLink().run();
    else editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
  };

  return (
    <div className={cn('overflow-hidden', className)}>
      {editor && (
        <div className="flex flex-wrap items-center gap-0.5 border-b bg-muted/40 px-2 py-1.5">
          <ToolButton label="Bold" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
            <Bold className="h-4 w-4" />
          </ToolButton>
          <ToolButton label="Italic" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
            <Italic className="h-4 w-4" />
          </ToolButton>
          <ToolButton label="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}>
            <Strikethrough className="h-4 w-4" />
          </ToolButton>
          <ToolButton label="Inline code" active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()}>
            <Code className="h-4 w-4" />
          </ToolButton>
          <span className="mx-1 h-5 w-px bg-border" />
          <ToolButton label="Heading 2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
            <Heading2 className="h-4 w-4" />
          </ToolButton>
          <ToolButton label="Heading 3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
            <Heading3 className="h-4 w-4" />
          </ToolButton>
          <ToolButton label="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
            <List className="h-4 w-4" />
          </ToolButton>
          <ToolButton label="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
            <ListOrdered className="h-4 w-4" />
          </ToolButton>
          <ToolButton label="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
            <Quote className="h-4 w-4" />
          </ToolButton>
          <span className="mx-1 h-5 w-px bg-border" />
          <ToolButton label="Link" active={editor.isActive('link')} onClick={setLink}>
            <Link2 className="h-4 w-4" />
          </ToolButton>
          <ToolButton label="Divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
            <Minus className="h-4 w-4" />
          </ToolButton>
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}

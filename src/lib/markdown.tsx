import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export type ParsedFaq = { q: string; a: string };

/** Split markdown into body + FAQ pairs under a "Frequently asked questions" h2. */
export function splitContentAndFaqs(content: string): { body: string; faqs: ParsedFaq[] } {
  const normalized = content.replace(/\r\n/g, "\n").trim();
  const match = normalized.match(
    /\n##\s+Frequently asked questions\s*\n([\s\S]*)$/i,
  );
  if (!match) return { body: normalized, faqs: [] };

  const body = normalized.slice(0, match.index).trim();
  const faqBlock = match[1].trim().replace(/^###\s+/, "");
  const chunks = faqBlock.split(/\n###\s+/).filter(Boolean);
  const faqs: ParsedFaq[] = [];

  for (const chunk of chunks) {
    const lines = chunk.trim().split("\n");
    const q = (lines[0] || "").replace(/^#+\s*/, "").trim();
    const a = lines
      .slice(1)
      .join(" ")
      .replace(/\s+/g, " ")
      .replace(/^#+\s*/, "")
      .trim();
    if (q && a) faqs.push({ q: q.endsWith("?") ? q : `${q}?`, a });
  }

  return { body, faqs };
}

export type ParsedImage = { alt: string; src: string; caption?: string };

/** Parse a block that is only an image: `![alt](/images/x.jpg "Optional caption")`. Site images only. */
export function parseImageBlock(block: string): ParsedImage | null {
  const match = block.trim().match(/^!\[([^\]]*)\]\((\/images\/[^\s)]+)(?:\s+"([^"]*)")?\)$/);
  if (!match) return null;
  const [, alt, src, caption] = match;
  return { alt, src, ...(caption ? { caption } : {}) };
}

export type ParsedTable = { header: string[]; rows: string[][] };

/** Parse a pipe table block (header row, `|---|` divider, body rows). */
export function parseTableBlock(block: string): ParsedTable | null {
  const lines = block.trim().split("\n").map((l) => l.trim());
  if (lines.length < 3 || !lines.every((l) => l.startsWith("|") && l.endsWith("|"))) return null;
  const cells = (line: string) => line.slice(1, -1).split("|").map((c) => c.trim());
  if (!cells(lines[1]).every((c) => /^:?-{3,}:?$/.test(c))) return null;
  return { header: cells(lines[0]), rows: lines.slice(2).map(cells) };
}

/** Minimal safe markdown-ish renderer for blog content (headings, paragraphs, lists, tables, images, bold, links). */
export function renderSimpleMarkdown(content: string): ReactNode[] {
  const blocks = content
    .replace(/\r\n/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/\n\n+/);
  return blocks.map((block, i) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith("## ")) {
      const text = trimmed.slice(3).trim();
      const id = slugifyHeading(stripMd(text));
      return (
        <h2 key={i} id={id} className="headline-md mt-10 scroll-mt-28 text-navy-900">
          {inline(text)}
        </h2>
      );
    }
    if (trimmed.startsWith("### ")) {
      const text = trimmed.slice(4).trim();
      const id = slugifyHeading(stripMd(text));
      return (
        <h3 key={i} id={id} className="mt-8 scroll-mt-28 text-xl font-extrabold text-navy-900">
          {inline(text)}
        </h3>
      );
    }
    const image = parseImageBlock(trimmed);
    if (image) {
      return (
        <figure key={i} className="mt-8">
          <Image
            src={image.src}
            alt={image.alt}
            width={1200}
            height={900}
            sizes="(min-width: 1024px) 768px, 100vw"
            className="h-auto w-full rounded-2xl"
          />
          {image.caption && (
            <figcaption className="mt-3 text-sm text-slate-600">{image.caption}</figcaption>
          )}
        </figure>
      );
    }
    const table = parseTableBlock(trimmed);
    if (table) {
      return (
        <div key={i} className="mt-6 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full border-collapse text-left text-sm text-slate-600 sm:text-base">
            <thead className="bg-mist text-navy-900">
              <tr>
                {table.header.map((c, j) =>
                  c ? (
                    <th key={j} scope="col" className="px-3 py-3 sm:px-4 font-bold">
                      {inline(c)}
                    </th>
                  ) : (
                    <td key={j} className="px-3 py-3 sm:px-4" />
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, r) => (
                <tr key={r} className="border-t border-line align-top">
                  {row.map((c, j) => (
                    <td key={j} className="px-3 py-3 sm:px-4">
                      {inline(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    if (trimmed.split("\n").every((l) => l.trim().startsWith("- "))) {
      return (
        <ul key={i} className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
          {trimmed.split("\n").map((l, j) => (
            <li key={j}>{inline(l.replace(/^\s*-\s*/, ""))}</li>
          ))}
        </ul>
      );
    }
    if (/^\d+\.\s/.test(trimmed.split("\n")[0] || "")) {
      return (
        <ol key={i} className="mt-4 list-decimal space-y-2 pl-5 text-slate-600">
          {trimmed.split("\n").map((l, j) => (
            <li key={j}>{inline(l.replace(/^\s*\d+\.\s*/, ""))}</li>
          ))}
        </ol>
      );
    }
    return (
      <p key={i} className="mt-4 text-[1.05rem] leading-relaxed text-slate-600">
        {inline(trimmed)}
      </p>
    );
  });
}

function stripMd(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

function inline(text: string): ReactNode[] {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g);
  return parts.filter(Boolean).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      const external = href.startsWith("http://") || href.startsWith("https://");
      if (external) {
        return (
          <a
            key={i}
            href={href}
            className="font-semibold text-blue-600 underline-offset-2 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            {label}
          </a>
        );
      }
      return (
        <Link
          key={i}
          href={href}
          className="font-semibold text-blue-600 underline-offset-2 hover:underline"
        >
          {label}
        </Link>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-bold text-navy-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

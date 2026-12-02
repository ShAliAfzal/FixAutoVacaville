import type { ReactNode } from "react";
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

/** Minimal safe markdown-ish renderer for blog content (headings, paragraphs, lists, bold, links). */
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

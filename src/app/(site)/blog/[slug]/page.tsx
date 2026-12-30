import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { buildMetadata, faqJsonLd, webPageJsonLd } from "@/lib/seo";
import { SITE_URL, business, fullAddress } from "@/lib/site";
import {
  renderSimpleMarkdown,
  slugifyHeading,
  splitContentAndFaqs,
} from "@/lib/markdown";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { FaqList } from "@/components/shared/FaqList";
import { JsonLd } from "@/components/ui/JsonLd";
import { Section } from "@/components/ui/Section";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) return {};
  return buildMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.coverImage || undefined,
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();

  const related = await prisma.blogPost.findMany({
    where: { published: true, slug: { not: post.slug }, category: post.category },
    take: 3,
    orderBy: { publishedAt: "desc" },
  });

  const { body, faqs } = splitContentAndFaqs(post.content);
  const headings = [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage ? `${SITE_URL}${post.coverImage}` : `${SITE_URL}/images/repair-workshop-service-bays.jpg`,
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt.toISOString(),
    author: { "@type": "Organization", name: post.authorName },
    publisher: {
      "@type": "Organization",
      name: business.name,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/brand/fixauto-logo-navy.png` },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/blog/${post.slug}`,
    },
    articleSection: post.category,
    inLanguage: "en-US",
    wordCount: body.trim().split(/\s+/).length,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: `${SITE_URL}/blog/${post.slug}`,
      },
    ],
  };

  const jsonLd = [
    webPageJsonLd({
      path: `/blog/${post.slug}`,
      title: post.title,
      description: post.excerpt,
    }),
    articleLd,
    breadcrumbLd,
    ...(faqs.length ? [faqJsonLd(faqs)] : []),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      <article>
        <header className="bg-navy-950 text-white">
          <div className="container-x py-12 sm:py-16">
            <Breadcrumbs
              dark
              items={[
                { name: "Home", path: "/" },
                { name: "Blog", path: "/blog" },
                { name: post.title, path: `/blog/${post.slug}` },
              ]}
            />
            <p className="eyebrow mb-4 text-blue-400">
              {post.category} · {post.readingMins} min read
            </p>
            <h1 className="headline-lg max-w-4xl text-white">{post.title}</h1>
            <p className="mt-4 text-white/70">
              By {post.authorName}
              {post.publishedAt
                ? ` · ${post.publishedAt.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`
                : ""}
            </p>
          </div>
        </header>

        <div className="relative mx-auto aspect-[21/9] w-full max-w-[1280px] overflow-hidden">
          <Image
            src={post.coverImage || "/images/repair-workshop-service-bays.jpg"}
            alt={post.coverAlt || post.title}
            fill
            priority
            className="object-cover"
            sizes="100vw"
          />
        </div>

        <Section tone="paper" labelledBy="article-body">
          <div className="container-x grid gap-12 lg:grid-cols-[1fr_280px]">
            <div id="article-body" className="min-w-0 max-w-3xl">
              {renderSimpleMarkdown(body)}

              {faqs.length > 0 && (
                <div className="mt-12">
                  <h2
                    id="frequently-asked-questions"
                    className="headline-md scroll-mt-28 text-navy-900"
                  >
                    Frequently asked questions
                  </h2>
                  <div className="mt-4">
                    <FaqList faqs={faqs} withSchema={false} />
                  </div>
                </div>
              )}

              <div className="mt-12 rounded-2xl border border-line bg-mist p-6 sm:p-8">
                <h2 className="text-xl font-extrabold text-navy-900">
                  Need collision help in Vacaville?
                </h2>
                <p className="mt-2 text-slate-600">
                  Get a free photo estimate, call {business.phone}, or visit us at{" "}
                  {fullAddress}.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/estimate" className="btn-primary !text-sm">
                    Free photo estimate
                  </Link>
                  <Link href="/contact" className="btn-ghost-dark !text-sm">
                    Contact the shop
                  </Link>
                  <a href={business.phoneHref} className="btn-ghost-dark !text-sm">
                    Call {business.phone}
                  </a>
                </div>
              </div>
            </div>

            <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              {headings.length > 0 && (
                <nav className="rounded-2xl border border-line p-5" aria-label="On this page">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    On this page
                  </p>
                  <ul className="mt-3 space-y-2">
                    {headings.map((h) => (
                      <li key={h}>
                        <a
                          href={`#${slugifyHeading(h)}`}
                          className="text-sm font-semibold text-navy-900 hover:text-blue-600"
                        >
                          {h}
                        </a>
                      </li>
                    ))}
                    {faqs.length > 0 && (
                      <li>
                        <a
                          href="#frequently-asked-questions"
                          className="text-sm font-semibold text-navy-900 hover:text-blue-600"
                        >
                          Frequently asked questions
                        </a>
                      </li>
                    )}
                  </ul>
                </nav>
              )}
              <div className="rounded-2xl border border-line p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Start a repair
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <Link href="/estimate" className="text-sm font-bold text-blue-600 hover:underline">
                    Photo estimate
                  </Link>
                  <Link href="/services" className="text-sm font-bold text-blue-600 hover:underline">
                    All services
                  </Link>
                  <a
                    href={business.phoneHref}
                    className="text-sm font-bold text-blue-600 hover:underline"
                  >
                    {business.phone}
                  </a>
                </div>
              </div>
              <div className="rounded-2xl border border-line p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Share</p>
                <div className="mt-3 flex flex-col gap-2 text-sm font-bold text-blue-600">
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`${SITE_URL}/blog/${post.slug}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Facebook
                  </a>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(`${SITE_URL}/blog/${post.slug}`)}`}
                  >
                    Email
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </Section>

        {related.length > 0 && (
          <Section tone="mist" labelledBy="related-posts">
            <div className="container-x">
              <h2 id="related-posts" className="headline-md text-navy-900">
                Related articles
              </h2>
              <div className="mt-8 grid gap-6 sm:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    href={`/blog/${r.slug}`}
                    className="rounded-2xl border border-line bg-paper p-5 shadow-soft hover:shadow-lift"
                  >
                    <p className="text-xs font-bold uppercase text-blue-600">{r.category}</p>
                    <h3 className="mt-2 font-extrabold text-navy-900">{r.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{r.excerpt}</p>
                  </Link>
                ))}
              </div>
            </div>
          </Section>
        )}
      </article>
    </>
  );
}

import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";

export const instant = false;

export async function generateMetadata() {
  return buildMetadata({
    title: "Auto Repair & Collision Blog | Vacaville Tips",
    description:
      "Practical collision, maintenance and safety articles from Fix Auto Vacaville. Estimates, oil changes, brakes and more for Vacaville drivers.",
    path: "/blog",
  });
}

export default async function BlogIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; page?: string }>;
}) {
  await connection();
  const sp = await searchParams;
  const category = (sp.category || "").trim();
  const q = (sp.q || "").trim();
  const page = Math.max(1, Number(sp.page || 1));
  const pageSize = 10;

  const where = {
    published: true,
    AND: [
      category ? { category } : {},
      q
        ? {
            OR: [
              { title: { contains: q } },
              { excerpt: { contains: q } },
              { category: { contains: q } },
            ],
          }
        : {},
    ],
  };

  const [total, posts, categories] = await Promise.all([
    prisma.blogPost.count({ where }),
    prisma.blogPost.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.blogPost.findMany({
      where: { published: true },
      select: { category: true },
      distinct: ["category"],
    }),
  ]);

  const featured = !category && !q && page === 1 ? posts[0] : null;
  const grid = featured ? posts.slice(1) : posts;
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <>
      <section className="bg-navy-950 text-white">
        <div className="container-x py-14 sm:py-16">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Blog", path: "/blog" },
            ]}
          />
          <p className="eyebrow mb-4 text-blue-400">Guides & tips</p>
          <h1 className="headline-lg max-w-3xl text-white">Vacaville auto care insights</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/75">
            Collision estimates, maintenance timing and safety checks written for local drivers.
          </p>
        </div>
      </section>

      <Section tone="paper" labelledBy="blog-filters">
        <div className="container-x">
          <form className="flex flex-col gap-3 sm:flex-row sm:items-center" id="blog-filters">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search articles"
              className="w-full rounded-xl border border-line bg-mist px-4 py-3 text-sm sm:max-w-xs"
            />
            <div className="flex flex-wrap gap-2">
              <Link
                href="/blog"
                className={`rounded-full px-4 py-2 text-sm font-bold ${
                  !category ? "bg-navy-950 text-white" : "bg-mist text-navy-900"
                }`}
              >
                All
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.category}
                  href={`/blog?category=${encodeURIComponent(c.category)}`}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${
                    category === c.category ? "bg-navy-950 text-white" : "bg-mist text-navy-900"
                  }`}
                >
                  {c.category}
                </Link>
              ))}
            </div>
            <button type="submit" className="btn-primary !min-h-11 !px-4 !text-sm sm:ml-auto">
              Search
            </button>
          </form>

          {featured && (
            <Link
              href={`/blog/${featured.slug}`}
              className="group mt-10 grid overflow-hidden rounded-2xl border border-line bg-paper shadow-soft lg:grid-cols-2"
            >
              <div className="relative min-h-[240px]">
                <Image
                  src={featured.coverImage || "/images/repair-workshop-service-bays.jpg"}
                  alt={featured.coverAlt || featured.title}
                  fill
                  className="object-cover transition duration-700 group-hover:scale-[1.03]"
                  sizes="(max-width:1024px) 100vw, 50vw"
                  priority
                />
              </div>
              <div className="flex flex-col justify-center p-7 sm:p-10">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  {featured.category} · {featured.readingMins} min read
                </p>
                <h2 className="mt-3 headline-md text-navy-900 group-hover:text-blue-600">
                  {featured.title}
                </h2>
                <p className="mt-4 text-slate-600">{featured.excerpt}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-600">
                  Read article <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          )}

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {grid.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group overflow-hidden rounded-2xl border border-line bg-paper shadow-soft transition hover:shadow-lift"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={post.coverImage || "/images/repair-workshop-service-bays.jpg"}
                    alt={post.coverAlt || post.title}
                    fill
                    className="object-cover transition duration-700 group-hover:scale-[1.04]"
                    sizes="(max-width:1024px) 50vw, 33vw"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    {post.category} · {post.readingMins} min
                  </p>
                  <h3 className="mt-2 text-lg font-extrabold text-navy-900 group-hover:text-blue-600">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-600">{post.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-blue-600">
                    Read more <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {!posts.length && (
            <p className="mt-12 text-center text-slate-600">No articles match that filter yet.</p>
          )}

          {pages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={`/blog?page=${p}${category ? `&category=${encodeURIComponent(category)}` : ""}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold ${
                    p === page ? "bg-navy-950 text-white" : "bg-mist text-navy-900"
                  }`}
                >
                  {p}
                </Link>
              ))}
            </div>
          )}
        </div>
      </Section>

      <Section tone="mist" labelledBy="blog-cta">
        <div className="container-x">
          <SectionHeading
            id="blog-cta"
            eyebrow="Need help now"
            title="Book collision repair or maintenance in Vacaville"
            lede="Call the shop, request an estimate, or use the chat assistant to start a service request."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/contact" className="btn-primary">
              Contact us
            </Link>
            <Link href="/services" className="btn-ghost-dark">
              Browse services
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}

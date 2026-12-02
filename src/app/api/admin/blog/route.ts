import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiSession } from "@/lib/admin-api";

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 100);
}

export async function GET() {
  const gate = await requireApiSession(["developer"]);
  if (gate.error) return gate.error;
  const items = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const gate = await requireApiSession(["developer"]);
  if (gate.error) return gate.error;
  const body = (await req.json()) as Record<string, string | boolean | number>;
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  const published = Boolean(body.published);
  const item = await prisma.blogPost.create({
    data: {
      title,
      slug: String(body.slug || slugify(title)),
      excerpt: String(body.excerpt || ""),
      content: String(body.content || ""),
      category: String(body.category || "General"),
      coverImage: body.coverImage ? String(body.coverImage) : null,
      coverAlt: body.coverAlt ? String(body.coverAlt) : null,
      readingMins: Number(body.readingMins || 5),
      seoTitle: body.seoTitle ? String(body.seoTitle) : null,
      seoDescription: body.seoDescription ? String(body.seoDescription) : null,
      published,
      publishedAt: published ? new Date() : null,
    },
  });
  return NextResponse.json({ ok: true, item });
}

export async function PATCH(req: Request) {
  const gate = await requireApiSession(["developer"]);
  if (gate.error) return gate.error;
  const body = (await req.json()) as Record<string, string | boolean | number>;
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const published = body.published !== undefined ? Boolean(body.published) : undefined;
  const item = await prisma.blogPost.update({
    where: { id },
    data: {
      title: body.title !== undefined ? String(body.title) : undefined,
      excerpt: body.excerpt !== undefined ? String(body.excerpt) : undefined,
      content: body.content !== undefined ? String(body.content) : undefined,
      category: body.category !== undefined ? String(body.category) : undefined,
      coverImage: body.coverImage !== undefined ? String(body.coverImage) : undefined,
      coverAlt: body.coverAlt !== undefined ? String(body.coverAlt) : undefined,
      readingMins: body.readingMins !== undefined ? Number(body.readingMins) : undefined,
      seoTitle: body.seoTitle !== undefined ? String(body.seoTitle) : undefined,
      seoDescription: body.seoDescription !== undefined ? String(body.seoDescription) : undefined,
      published,
      publishedAt: published === true ? new Date() : published === false ? null : undefined,
    },
  });
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(req: Request) {
  const gate = await requireApiSession(["developer"]);
  if (gate.error) return gate.error;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await prisma.blogPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

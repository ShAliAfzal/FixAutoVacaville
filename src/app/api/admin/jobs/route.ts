import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiSession } from "@/lib/admin-api";

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export async function GET() {
  const gate = await requireApiSession(["developer"]);
  if (gate.error) return gate.error;
  const items = await prisma.jobPosting.findMany({ orderBy: { updatedAt: "desc" } });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const gate = await requireApiSession(["developer"]);
  if (gate.error) return gate.error;
  const body = (await req.json()) as Record<string, string | boolean>;
  const title = String(body.title || "").trim();
  if (!title) return NextResponse.json({ error: "Title required" }, { status: 400 });
  const slug = String(body.slug || slugify(title));
  const item = await prisma.jobPosting.create({
    data: {
      title,
      slug,
      department: String(body.department || "General"),
      location: String(body.location || "Vacaville, CA"),
      employmentType: String(body.employmentType || "Full-time"),
      shortDescription: String(body.shortDescription || ""),
      overview: String(body.overview || ""),
      responsibilities: String(body.responsibilities || ""),
      requirements: String(body.requirements || ""),
      benefits: String(body.benefits || ""),
      published: Boolean(body.published),
    },
  });
  return NextResponse.json({ ok: true, item });
}

export async function PATCH(req: Request) {
  const gate = await requireApiSession(["developer"]);
  if (gate.error) return gate.error;
  const body = (await req.json()) as Record<string, string | boolean>;
  const id = String(body.id || "");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const item = await prisma.jobPosting.update({
    where: { id },
    data: {
      title: body.title !== undefined ? String(body.title) : undefined,
      department: body.department !== undefined ? String(body.department) : undefined,
      location: body.location !== undefined ? String(body.location) : undefined,
      employmentType: body.employmentType !== undefined ? String(body.employmentType) : undefined,
      shortDescription:
        body.shortDescription !== undefined ? String(body.shortDescription) : undefined,
      overview: body.overview !== undefined ? String(body.overview) : undefined,
      responsibilities:
        body.responsibilities !== undefined ? String(body.responsibilities) : undefined,
      requirements: body.requirements !== undefined ? String(body.requirements) : undefined,
      benefits: body.benefits !== undefined ? String(body.benefits) : undefined,
      published: body.published !== undefined ? Boolean(body.published) : undefined,
    },
  });
  return NextResponse.json({ ok: true, item });
}

export async function DELETE(req: Request) {
  const gate = await requireApiSession(["developer"]);
  if (gate.error) return gate.error;
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await prisma.jobPosting.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

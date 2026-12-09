import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { readSession } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const id = (url.searchParams.get("id") || "").trim();
  if (id) {
    const item = await prisma.lead.findUnique({ where: { id } });
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ item });
  }

  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(10, Number(url.searchParams.get("pageSize") || 25)));
  const q = (url.searchParams.get("q") || "").trim();
  const status = url.searchParams.get("status") || "";
  const service = url.searchParams.get("service") || "";
  const trash = url.searchParams.get("trash") === "1";

  const where = {
    AND: [
      trash ? { deletedAt: { not: null } } : { deletedAt: null },
      q
        ? {
            OR: [
              { name: { contains: q } },
              { email: { contains: q } },
              { phone: { contains: q } },
            ],
          }
        : {},
      status ? { status } : {},
      service ? { service: { contains: service } } : {},
    ],
  };

  const [total, items] = await Promise.all([
    prisma.lead.count({ where }),
    prisma.lead.findMany({
      where,
      orderBy: trash ? { deletedAt: "desc" } : { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return NextResponse.json({ total, page, pageSize, items, trash });
}

export async function PATCH(req: Request) {
  const session = await readSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json()) as {
    id?: string;
    status?: string;
    action?: "soft_delete" | "restore";
  };

  if (!body.id) {
    return NextResponse.json({ error: "id required" }, { status: 400 });
  }

  if (body.action === "soft_delete") {
    const existing = await prisma.lead.findUnique({ where: { id: body.id } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (existing.deletedAt) {
      return NextResponse.json({ ok: true, item: existing });
    }
    const item = await prisma.lead.update({
      where: { id: body.id },
      data: {
        deletedAt: new Date(),
        deletedBy: session.email,
      },
    });
    return NextResponse.json({ ok: true, item });
  }

  if (body.action === "restore") {
    const existing = await prisma.lead.findUnique({ where: { id: body.id } });
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const item = await prisma.lead.update({
      where: { id: body.id },
      data: {
        deletedAt: null,
        deletedBy: null,
      },
    });
    return NextResponse.json({ ok: true, item });
  }

  if (!body.status) {
    return NextResponse.json({ error: "id and status required" }, { status: 400 });
  }
  const allowed = ["new", "contacted", "qualified", "converted", "lost"];
  if (!allowed.includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const item = await prisma.lead.update({
    where: { id: body.id },
    data: { status: body.status },
  });
  return NextResponse.json({ ok: true, item });
}

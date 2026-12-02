import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiSession } from "@/lib/admin-api";

export async function GET(req: Request) {
  const gate = await requireApiSession(["staff", "developer"]);
  if (gate.error) return gate.error;

  const url = new URL(req.url);
  const page = Math.max(1, Number(url.searchParams.get("page") || 1));
  const pageSize = Math.min(100, Math.max(10, Number(url.searchParams.get("pageSize") || 25)));
  const q = (url.searchParams.get("q") || "").trim();
  const status = url.searchParams.get("status") || "";
  const position = url.searchParams.get("position") || "";

  const where = {
    AND: [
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
      position ? { position: { contains: position } } : {},
    ],
  };

  const [total, items] = await Promise.all([
    prisma.careerApplication.count({ where }),
    prisma.careerApplication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { job: { select: { title: true, slug: true } } },
    }),
  ]);

  return NextResponse.json({ total, page, pageSize, items });
}

export async function PATCH(req: Request) {
  const gate = await requireApiSession(["staff", "developer"]);
  if (gate.error) return gate.error;
  const body = (await req.json()) as { id?: string; status?: string };
  const allowed = ["new", "under_review", "shortlisted", "interview", "rejected", "hired"];
  if (!body.id || !body.status || !allowed.includes(body.status)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const item = await prisma.careerApplication.update({
    where: { id: body.id },
    data: { status: body.status },
  });
  return NextResponse.json({ ok: true, item });
}

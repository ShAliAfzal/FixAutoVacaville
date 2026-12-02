import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiSession } from "@/lib/admin-api";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const gate = await requireApiSession(["staff", "developer"]);
  if (gate.error) return gate.error;

  const { id } = await ctx.params;
  const app = await prisma.careerApplication.findUnique({ where: { id } });
  if (!app?.resumePath) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const full = path.join(process.cwd(), "data", "uploads", "resumes", app.resumePath);
  try {
    const buf = await readFile(full);
    const ext = path.extname(app.resumePath).toLowerCase();
    const type =
      ext === ".pdf"
        ? "application/pdf"
        : ext === ".doc"
          ? "application/msword"
          : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    return new NextResponse(buf, {
      headers: {
        "Content-Type": type,
        "Content-Disposition": `attachment; filename="${app.resumeName || app.resumePath}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }
}

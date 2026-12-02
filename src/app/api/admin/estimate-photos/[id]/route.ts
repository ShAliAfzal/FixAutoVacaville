import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { requireApiSession } from "@/lib/admin-api";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const gate = await requireApiSession(["staff", "developer"]);
  if (gate.error) return gate.error;

  const { id } = await ctx.params;
  const url = new URL(req.url);
  const file = (url.searchParams.get("file") || "").trim();
  if (!file || file.includes("..") || file.includes("/") || file.includes("\\")) {
    return NextResponse.json({ error: "Invalid file" }, { status: 400 });
  }

  const lead = await prisma.lead.findUnique({ where: { id }, select: { photosJson: true } });
  if (!lead?.photosJson) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let photos: string[] = [];
  try {
    photos = JSON.parse(lead.photosJson) as string[];
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!photos.includes(file)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const full = path.join(process.cwd(), "data", "uploads", "estimates", file);
  try {
    const buf = await readFile(full);
    const ext = path.extname(file).toLowerCase();
    const type =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
          ? "image/webp"
          : ext === ".heic" || ext === ".heif"
            ? "image/heic"
            : "image/jpeg";
    return new NextResponse(buf, {
      headers: {
        "Content-Type": type,
        "Content-Disposition": `inline; filename="${file}"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "File missing" }, { status: 404 });
  }
}

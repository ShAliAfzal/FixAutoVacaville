import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/db";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function POST(req: Request) {
  const form = await req.formData();
  const name = String(form.get("name") || "").trim();
  const email = String(form.get("email") || "").trim();
  const phone = String(form.get("phone") || "").trim();
  const position = String(form.get("position") || "").trim();
  const jobId = String(form.get("jobId") || "").trim() || null;
  const linkedinUrl = String(form.get("linkedinUrl") || "").trim() || null;
  const portfolioUrl = String(form.get("portfolioUrl") || "").trim() || null;
  const coverLetter = String(form.get("coverLetter") || "").trim() || null;
  const resume = form.get("resume");

  if (name.length < 2 || !email.includes("@") || phone.replace(/\D/g, "").length < 10 || !position) {
    return NextResponse.json({ ok: false, error: "Please complete required fields." }, { status: 400 });
  }

  let resumePath: string | null = null;
  let resumeName: string | null = null;

  if (resume && resume instanceof File && resume.size > 0) {
    if (resume.size > MAX_BYTES) {
      return NextResponse.json({ ok: false, error: "Resume must be under 5MB." }, { status: 400 });
    }
    if (resume.type && !ALLOWED.has(resume.type)) {
      return NextResponse.json(
        { ok: false, error: "Resume must be PDF or Word document." },
        { status: 400 },
      );
    }
    const ext = path.extname(resume.name || ".pdf") || ".pdf";
    const safeExt = [".pdf", ".doc", ".docx"].includes(ext.toLowerCase()) ? ext.toLowerCase() : ".pdf";
    const dir = path.join(process.cwd(), "data", "uploads", "resumes");
    await mkdir(dir, { recursive: true });
    const filename = `${randomUUID()}${safeExt}`;
    const full = path.join(dir, filename);
    const buf = Buffer.from(await resume.arrayBuffer());
    await writeFile(full, buf);
    resumePath = filename;
    resumeName = resume.name;
  }

  const app = await prisma.careerApplication.create({
    data: {
      name,
      email,
      phone,
      position,
      jobId,
      linkedinUrl,
      portfolioUrl,
      coverLetter,
      resumePath,
      resumeName,
    },
  });

  return NextResponse.json({ ok: true, id: app.id });
}

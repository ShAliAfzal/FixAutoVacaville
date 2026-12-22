import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { prisma } from "@/lib/db";
import { getClientIp, lookupGeo } from "@/lib/geo";
import { sendLeadEmail } from "@/lib/leadEmail";

const MAX_PHOTOS = 12;
const MAX_PHOTO_BYTES = 6 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

async function savePhotos(files: File[]) {
  if (!files.length) return [] as string[];
  const dir = path.join(process.cwd(), "data", "uploads", "estimates");
  await mkdir(dir, { recursive: true });
  const saved: string[] = [];
  for (const file of files.slice(0, MAX_PHOTOS)) {
    if (!ALLOWED_TYPES.has(file.type) && !file.name.match(/\.(jpe?g|png|webp|heic|heif)$/i)) {
      continue;
    }
    if (file.size <= 0 || file.size > MAX_PHOTO_BYTES) continue;
    const ext = path.extname(file.name).toLowerCase() || ".jpg";
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"].includes(ext) ? ext : ".jpg";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}${safeExt}`;
    const buf = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, filename), buf);
    saved.push(filename);
  }
  return saved;
}

export async function POST(req: Request) {
  try {
    return await handleEstimatePost(req);
  } catch (err) {
    console.error("[api/estimate]", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error && err.message
            ? err.message
            : "Unable to save your estimate right now. Please call the shop.",
      },
      { status: 500 },
    );
  }
}

async function handleEstimatePost(req: Request) {
  const contentType = req.headers.get("content-type") || "";
  let name = "";
  let phone = "";
  let email = "";
  let year = "";
  let make = "";
  let model = "";
  let service = "Not sure / Other";
  let description = "";
  let preferredContact = "phone";
  let source = "estimate";
  let landingPage: string | undefined;
  let referrer: string | undefined;
  let utmSource: string | undefined;
  let utmMedium: string | undefined;
  let utmCampaign: string | undefined;
  let deviceType: string | undefined;
  let browser: string | undefined;
  let os: string | undefined;
  let visitorId: string | undefined;
  let sessionId: string | undefined;
  let preferredDate = "";
  let preferredTime = "";
  let vin = "";
  let photoFiles: File[] = [];

  try {
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      name = String(form.get("name") || "").trim();
      phone = String(form.get("phone") || "").trim();
      email = String(form.get("email") || "").trim();
      year = String(form.get("year") || "").trim();
      make = String(form.get("make") || "").trim();
      model = String(form.get("model") || "").trim();
      vin = String(form.get("vin") || "").trim().toUpperCase().replace(/[\s-]/g, "");
      service = String(form.get("service") || "Not sure / Other").trim() || "Not sure / Other";
      description = String(form.get("description") || "").trim();
      preferredContact = String(form.get("preferredContact") || "phone").trim();
      source = String(form.get("source") || "estimate").trim() || "estimate";
      preferredDate = String(form.get("preferredDate") || "").trim();
      preferredTime = String(form.get("preferredTime") || "").trim();
      landingPage = String(form.get("landingPage") || "").trim() || undefined;
      referrer = String(form.get("referrer") || "").trim() || undefined;
      utmSource = String(form.get("utmSource") || "").trim() || undefined;
      utmMedium = String(form.get("utmMedium") || "").trim() || undefined;
      utmCampaign = String(form.get("utmCampaign") || "").trim() || undefined;
      deviceType = String(form.get("deviceType") || "").trim() || undefined;
      browser = String(form.get("browser") || "").trim() || undefined;
      os = String(form.get("os") || "").trim() || undefined;
      visitorId = String(form.get("visitorId") || "").trim() || undefined;
      sessionId = String(form.get("sessionId") || "").trim() || undefined;
      photoFiles = form
        .getAll("photos")
        .filter((v): v is File => typeof v !== "string" && !!v && "arrayBuffer" in v);
    } else {
      const body = (await req.json()) as Record<string, string | undefined>;
      name = String(body.name || "").trim();
      phone = String(body.phone || "").trim();
      email = String(body.email || "").trim();
      year = String(body.year || "").trim();
      make = String(body.make || "").trim();
      model = String(body.model || "").trim();
      vin = String(body.vin || "").trim().toUpperCase().replace(/[\s-]/g, "");
      service = String(body.service || "Not sure / Other").trim() || "Not sure / Other";
      description = String(body.description || "").trim();
      preferredContact = String(body.preferredContact || "phone").trim();
      source = String(body.source || "estimate").trim() || "estimate";
      landingPage = body.landingPage;
      referrer = body.referrer;
      utmSource = body.utmSource;
      utmMedium = body.utmMedium;
      utmCampaign = body.utmCampaign;
      deviceType = body.deviceType;
      browser = body.browser;
      os = body.os;
      visitorId = body.visitorId;
      sessionId = body.sessionId;
      preferredDate = String(body.preferredDate || "").trim();
      preferredTime = String(body.preferredTime || "").trim();
    }
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const digits = phone.replace(/\D/g, "");
  if (!name || name.length < 2) {
    return NextResponse.json({ ok: false, error: "Name is required." }, { status: 400 });
  }
  if (!phone || digits.length < 10) {
    return NextResponse.json(
      { ok: false, error: "A valid phone number is required." },
      { status: 400 },
    );
  }

  const photos = await savePhotos(photoFiles);
  const vehicleBits = [year, make, model].filter(Boolean).join(" ").trim();
  const notesWithVin =
    vin && !description.toUpperCase().includes(vin)
      ? [`VIN: ${vin}`, description].filter(Boolean).join("\n")
      : description;
  const answers = [
    vin ? { id: "vin", prompt: "VIN", answer: vin } : null,
    vehicleBits ? { id: "vehicle", prompt: "Vehicle", answer: vehicleBits } : null,
    preferredDate ? { id: "preferredDate", prompt: "Preferred date", answer: preferredDate } : null,
    preferredTime ? { id: "preferredTime", prompt: "Preferred time", answer: preferredTime } : null,
    notesWithVin ? { id: "notes", prompt: "Details", answer: notesWithVin } : null,
    photos.length
      ? { id: "photos", prompt: "Photos uploaded", answer: `${photos.length} photo(s)` }
      : null,
  ].filter(Boolean) as { id: string; prompt: string; answer: string }[];

  const ipAddress = getClientIp(req);
  const geo = await lookupGeo(ipAddress);

  let country = geo.country || null;
  let region = geo.region || null;
  let city = geo.city || null;
  if (visitorId) {
    try {
      const visitor = await prisma.visitor.findUnique({
        where: { id: visitorId },
        select: { country: true, region: true, city: true },
      });
      if (visitor?.country) country = visitor.country;
      if (visitor?.region) region = visitor.region;
      if (visitor?.city) city = visitor.city;
    } catch (err) {
      // Don't fail the lead if analytics Visitor table is unavailable
      console.warn("[api/estimate] visitor lookup skipped:", err);
    }
  }

  const lead = await prisma.lead.create({
    data: {
      name,
      email,
      phone,
      service,
      source,
      landingPage,
      referrer,
      utmSource,
      utmMedium,
      utmCampaign,
      deviceType,
      browser,
      os,
      ipAddress,
      country,
      region,
      city,
      visitorId,
      sessionId,
      answersJson: answers.length ? JSON.stringify(answers) : null,
      photosJson: photos.length ? JSON.stringify(photos) : null,
      notes: notesWithVin || null,
    },
  });

  const webhookPayload = {
    id: lead.id,
    name,
    phone,
    email,
    year,
    make,
    model,
    vin: vin || undefined,
    service,
    description: notesWithVin,
    preferredContact,
    source,
    photoCount: photos.length,
    receivedAt: lead.createdAt.toISOString(),
  };

  const webhook = process.env.ESTIMATE_WEBHOOK_URL;
  let delivered = false;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(webhookPayload),
      });
      delivered = res.ok;
    } catch {
      delivered = false;
    }
  }

  const emailed = await sendLeadEmail({
    id: lead.id,
    source,
    name,
    phone,
    email,
    service,
    notes: notesWithVin,
    answers,
    photoPaths: photos,
    receivedAt: lead.createdAt,
  });
  delivered = delivered || emailed;

  return NextResponse.json({ ok: true, id: lead.id, delivered, photoCount: photos.length });
}

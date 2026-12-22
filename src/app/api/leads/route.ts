import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getClientIp, lookupGeo } from "@/lib/geo";
import { sendLeadEmail } from "@/lib/leadEmail";

const schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().min(10).max(40),
  service: z.string().trim().min(2).max(80),
  source: z.string().trim().max(80).optional(),
  landingPage: z.string().trim().max(500).optional(),
  referrer: z.string().trim().max(500).optional(),
  utmSource: z.string().trim().max(120).optional(),
  utmMedium: z.string().trim().max(120).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  deviceType: z.string().trim().max(40).optional(),
  browser: z.string().trim().max(80).optional(),
  os: z.string().trim().max(80).optional(),
  visitorId: z.string().trim().max(80).optional(),
  sessionId: z.string().trim().max(80).optional(),
  answers: z
    .array(z.object({ id: z.string(), prompt: z.string(), answer: z.string() }))
    .max(20)
    .optional(),
  conversation: z
    .array(z.object({ role: z.enum(["bot", "user"]), text: z.string() }))
    .max(60)
    .optional(),
});

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please check your name, email, and phone." },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const digits = data.phone.replace(/\D/g, "");
  if (digits.length < 10) {
    return NextResponse.json(
      { ok: false, error: "A valid phone number is required." },
      { status: 400 },
    );
  }

  const ipAddress = getClientIp(req);
  const geo = await lookupGeo(ipAddress);

  // Prefer visitor country if we already know it from analytics.
  let country = geo.country || null;
  let region = geo.region || null;
  let city = geo.city || null;
  if (data.visitorId) {
    const visitor = await prisma.visitor.findUnique({
      where: { id: data.visitorId },
      select: { country: true, region: true, city: true },
    });
    if (visitor?.country) country = visitor.country;
    if (visitor?.region) region = visitor.region;
    if (visitor?.city) city = visitor.city;
  }

  const lead = await prisma.lead.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      service: data.service,
      source: data.source || "chatbot",
      landingPage: data.landingPage,
      referrer: data.referrer,
      utmSource: data.utmSource,
      utmMedium: data.utmMedium,
      utmCampaign: data.utmCampaign,
      deviceType: data.deviceType,
      browser: data.browser,
      os: data.os,
      ipAddress,
      country,
      region,
      city,
      visitorId: data.visitorId,
      sessionId: data.sessionId,
      answersJson: data.answers ? JSON.stringify(data.answers) : null,
      conversationJson: data.conversation ? JSON.stringify(data.conversation) : null,
    },
  });

  const emailed = await sendLeadEmail({
    id: lead.id,
    source: data.source || "chatbot",
    name: data.name,
    phone: data.phone,
    email: data.email,
    service: data.service,
    answers: data.answers,
    receivedAt: lead.createdAt,
  });

  return NextResponse.json({ ok: true, id: lead.id, delivered: emailed });
}

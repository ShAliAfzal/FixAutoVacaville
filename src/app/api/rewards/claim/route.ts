import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { quoteReward, REWARD_STEPS } from "@/lib/rewards";
import { getClientIp, lookupGeo } from "@/lib/geo";
import { sendLeadEmail } from "@/lib/leadEmail";

export async function POST(req: Request) {
  let json: {
    name?: string;
    phone?: string;
    email?: string;
    steps?: string[];
  };
  try {
    json = (await req.json()) as typeof json;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const name = String(json.name || "").trim();
  const phone = String(json.phone || "").trim();
  const email = String(json.email || "").trim();
  const steps = Array.isArray(json.steps) ? json.steps.map(String) : [];

  if (name.length < 2 || phone.replace(/\D/g, "").length < 10) {
    return NextResponse.json({ ok: false, error: "Name and phone are required." }, { status: 400 });
  }

  const quote = quoteReward(steps);
  if (!quote.ok) {
    return NextResponse.json({ ok: false, error: quote.error || "Not enough steps." }, { status: 400 });
  }

  // A $20 thank-you requires any 5 of the 7 current steps. Six or seven still earn one $20.
  if (!quote.legacy && quote.amount === 20 && quote.completed < 5) {
    return NextResponse.json(
      { ok: false, error: "Complete any 5 steps and earn $20." },
      { status: 400 },
    );
  }

  const ipAddress = getClientIp(req);
  const geo = await lookupGeo(ipAddress);
  const stepLabels = steps.map((id) => REWARD_STEPS.find((s) => s.id === id)?.title || id);

  const lead = await prisma.lead.create({
    data: {
      name,
      email,
      phone,
      service: "Review thank-you",
      source: "rewards",
      ipAddress,
      country: geo.country || null,
      region: geo.region || null,
      city: geo.city || null,
      answersJson: JSON.stringify({
        steps,
        stepLabels,
        completed: quote.completed,
        amount: quote.amount,
        legacy: Boolean(quote.legacy),
      }),
      notes: `Review thank-you claim: $${quote.amount} for ${quote.completed} step(s).`,
    },
  });

  const webhook = process.env.ESTIMATE_WEBHOOK_URL;
  let delivered = false;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: lead.id,
          source: "rewards",
          name,
          phone,
          email,
          amount: quote.amount,
          completed: quote.completed,
          steps: stepLabels,
        }),
      });
      delivered = res.ok;
    } catch {
      delivered = false;
    }
  }

  const emailed = await sendLeadEmail({
    id: lead.id,
    source: "rewards",
    name,
    phone,
    email,
    service: "Review thank-you",
    notes: lead.notes,
    answers: [
      { prompt: "Amount", answer: `$${quote.amount}` },
      { prompt: "Completed steps", answer: String(quote.completed) },
      { prompt: "Steps", answer: stepLabels.join(", ") },
    ],
    receivedAt: lead.createdAt,
  });
  delivered = delivered || emailed;

  return NextResponse.json({ ok: true, id: lead.id, amount: quote.amount, delivered });
}

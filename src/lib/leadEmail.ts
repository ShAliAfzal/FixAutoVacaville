import { readFile } from "fs/promises";
import path from "path";

const SENDGRID_URL = "https://api.sendgrid.com/v3/mail/send";
const MAX_ATTACHMENT_BYTES = 15 * 1024 * 1024;

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".heic": "image/heic",
  ".heif": "image/heif",
};

export type LeadEmailAnswer = { prompt: string; answer: string };

export type LeadEmailInput = {
  id: string;
  source: string;
  name: string;
  phone: string;
  email?: string | null;
  service?: string | null;
  notes?: string | null;
  answers?: LeadEmailAnswer[] | null;
  photoPaths?: string[];
  receivedAt?: Date | string;
};

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function clean(value: string | null | undefined) {
  return String(value || "").trim();
}

export function leadEmailSubject(input: Pick<LeadEmailInput, "name" | "service" | "source">) {
  const service = clean(input.service) || "New lead";
  const name = clean(input.name) || "Unknown";
  return `New lead: ${name} · ${service}`;
}

export function leadEmailText(input: LeadEmailInput) {
  const lines = [
    `Lead ID: ${input.id}`,
    `Source: ${clean(input.source) || "unknown"}`,
    `Name: ${clean(input.name)}`,
    `Phone: ${clean(input.phone)}`,
    `Email: ${clean(input.email) || "—"}`,
    `Service: ${clean(input.service) || "—"}`,
    `Received: ${input.receivedAt ? new Date(input.receivedAt).toISOString() : new Date().toISOString()}`,
  ];
  if (input.answers?.length) {
    lines.push("", "Details:");
    for (const row of input.answers) {
      lines.push(`${row.prompt}: ${row.answer}`);
    }
  } else if (clean(input.notes)) {
    lines.push("", `Notes: ${clean(input.notes)}`);
  }
  if (input.photoPaths?.length) {
    lines.push("", `Photos: ${input.photoPaths.length}`);
  }
  return lines.join("\n");
}

export function leadEmailHtml(input: LeadEmailInput) {
  const rows: [string, string][] = [
    ["Lead ID", input.id],
    ["Source", clean(input.source) || "unknown"],
    ["Name", clean(input.name)],
    ["Phone", clean(input.phone)],
    ["Email", clean(input.email) || "—"],
    ["Service", clean(input.service) || "—"],
    [
      "Received",
      input.receivedAt ? new Date(input.receivedAt).toISOString() : new Date().toISOString(),
    ],
  ];
  if (input.answers?.length) {
    for (const row of input.answers) rows.push([row.prompt, row.answer]);
  } else if (clean(input.notes)) {
    rows.push(["Notes", clean(input.notes)]);
  }
  if (input.photoPaths?.length) {
    rows.push(["Photos", String(input.photoPaths.length)]);
  }

  const body = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;font-weight:700;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0;white-space:pre-wrap">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  return `<div style="font-family:Arial,sans-serif;color:#0f172a"><h2 style="margin:0 0 12px">New Fix Auto Vacaville lead</h2><table>${body}</table></div>`;
}

async function photoAttachments(photoPaths: string[] | undefined) {
  if (!photoPaths?.length) return [] as { content: string; filename: string; type: string; disposition: string }[];
  const dir = path.join(process.cwd(), "data", "uploads", "estimates");
  const attachments: { content: string; filename: string; type: string; disposition: string }[] = [];
  let total = 0;
  for (const filename of photoPaths) {
    const safe = path.basename(filename);
    const ext = path.extname(safe).toLowerCase();
    try {
      const buf = await readFile(path.join(dir, safe));
      if (total + buf.length > MAX_ATTACHMENT_BYTES) break;
      total += buf.length;
      attachments.push({
        content: buf.toString("base64"),
        filename: safe,
        type: MIME_BY_EXT[ext] || "application/octet-stream",
        disposition: "attachment",
      });
    } catch (err) {
      console.warn("[lead-email] photo attach skipped:", safe, err);
    }
  }
  return attachments;
}

/** Notify the shop about a saved lead. Never throws; lead save stays independent. */
export async function sendLeadEmail(input: LeadEmailInput): Promise<boolean> {
  const apiKey = process.env.SENDGRID_API_KEY?.trim();
  const fromEmail = process.env.SENDGRID_FROM_EMAIL?.trim() || "info@flowtomorrow.com";
  const fromName = process.env.SENDGRID_FROM_NAME?.trim() || "flowTomorrow";
  const toEmail = process.env.LEAD_NOTIFY_TO?.trim() || "vacaville@fixautousa.com";
  const bccEmail = process.env.LEAD_NOTIFY_BCC?.trim() || "socialaliafzal@gmail.com";

  if (!apiKey) {
    console.warn("[lead-email] SENDGRID_API_KEY is not set");
    return false;
  }

  const customerEmail = clean(input.email);
  const payload: Record<string, unknown> = {
    personalizations: [
      {
        to: [{ email: toEmail }],
        ...(bccEmail && bccEmail.toLowerCase() !== toEmail.toLowerCase()
          ? { bcc: [{ email: bccEmail }] }
          : {}),
      },
    ],
    from: { email: fromEmail, name: fromName },
    subject: leadEmailSubject(input),
    content: [
      { type: "text/plain", value: leadEmailText(input) },
      { type: "text/html", value: leadEmailHtml(input) },
    ],
  };

  if (customerEmail.includes("@")) {
    payload.reply_to = { email: customerEmail, name: clean(input.name) || undefined };
  }

  const attachments = await photoAttachments(input.photoPaths);
  if (attachments.length) payload.attachments = attachments;

  try {
    const res = await fetch(SENDGRID_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (res.status === 202) return true;
    const detail = await res.text().catch(() => "");
    console.error("[lead-email] SendGrid rejected the message", res.status, detail.slice(0, 500));
    return false;
  } catch (err) {
    console.error("[lead-email] SendGrid request failed", err);
    return false;
  }
}

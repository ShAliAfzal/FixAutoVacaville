import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hasClientReviewAccess } from "@/lib/clientReviewAccess.server";
import {
  REVIEW_NAME_MAX,
  answersMapFromStored,
  fieldSavedAtFromStored,
  labeledReviewAnswers,
  parseStoredReviewAnswers,
  sanitizeReviewAnswers,
  withFallbackSavedAt,
} from "@/lib/clientReview";

function privateJson(body: unknown, status = 200) {
  const response = NextResponse.json(body, { status });
  response.headers.set(
    "X-Robots-Tag",
    "noindex, nofollow, noarchive, nosnippet, noimageindex",
  );
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export async function GET() {
  if (!(await hasClientReviewAccess())) {
    return privateJson({ ok: false, error: "Not found." }, 404);
  }
  const latest = await prisma.clientReview.findFirst({
    orderBy: { createdAt: "desc" },
  });
  if (!latest) {
    return privateJson({ ok: true, review: null });
  }
  return privateJson({
    ok: true,
    review: {
      id: latest.id,
      reviewerName: latest.reviewerName,
      savedAt: latest.createdAt.toISOString(),
      answers: answersMapFromStored(latest.answersJson),
      fieldSavedAt: fieldSavedAtFromStored(latest.answersJson, latest.createdAt.toISOString()),
    },
  });
}

export async function POST(req: Request) {
  if (!(await hasClientReviewAccess())) {
    return privateJson({ ok: false, error: "Not found." }, 404);
  }
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return privateJson({ ok: false, error: "Invalid JSON." }, 400);
  }

  const body = json && typeof json === "object" ? (json as Record<string, unknown>) : {};
  if (typeof body.company_website === "string" && body.company_website.trim()) {
    return privateJson({ ok: true });
  }

  const reviewerName =
    typeof body.reviewerName === "string" ? body.reviewerName.trim().slice(0, REVIEW_NAME_MAX) : "";
  const answers = sanitizeReviewAnswers(body.answers);
  const previous = await prisma.clientReview.findFirst({
    orderBy: { createdAt: "desc" },
  });
  const previousAnswers = previous ? answersMapFromStored(previous.answersJson) : {};
  if (Object.keys(answers).length === 0 && Object.keys(previousAnswers).length === 0) {
    return privateJson(
      { ok: false, error: "Please fill in at least one answer before sending." },
      400,
    );
  }
  const savedAt = new Date().toISOString();
  const labeled = labeledReviewAnswers(
    answers,
    savedAt,
    previous
      ? withFallbackSavedAt(
          parseStoredReviewAnswers(previous.answersJson),
          previous.createdAt.toISOString(),
        )
      : [],
  );
  const saved = await prisma.clientReview.create({
    data: {
      reviewerName,
      answersJson: JSON.stringify(labeled),
    },
  });

  return privateJson({
    ok: true,
    review: {
      id: saved.id,
      reviewerName: saved.reviewerName,
      savedAt: saved.createdAt.toISOString(),
      answers,
      fieldSavedAt: fieldSavedAtFromStored(saved.answersJson, saved.createdAt.toISOString()),
    },
  });
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiSession } from "@/lib/admin-api";
import { parseStoredReviewAnswers, withFallbackSavedAt } from "@/lib/clientReview";

export async function GET(req: Request) {
  const gate = await requireApiSession(["staff", "developer"]);
  if (gate.error) return gate.error;

  const url = new URL(req.url);
  const id = (url.searchParams.get("id") || "").trim();
  if (id) {
    const item = await prisma.clientReview.findUnique({ where: { id } });
    if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({
      item: {
        id: item.id,
        reviewerName: item.reviewerName,
        createdAt: item.createdAt.toISOString(),
        answers: withFallbackSavedAt(
          parseStoredReviewAnswers(item.answersJson),
          item.createdAt.toISOString(),
        ),
      },
    });
  }

  const items = await prisma.clientReview.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({
    items: items.map((item) => {
      const answers = parseStoredReviewAnswers(item.answersJson);
      return {
        id: item.id,
        reviewerName: item.reviewerName,
        createdAt: item.createdAt.toISOString(),
        answerCount: answers.length,
      };
    }),
  });
}

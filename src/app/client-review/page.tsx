import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ClientReviewForm } from "@/components/client-review/ClientReviewForm";
import { hasClientReviewAccess } from "@/lib/clientReviewAccess.server";
import { answersMapFromStored, clientReviewCatalog, fieldSavedAtFromStored } from "@/lib/clientReview";
import { prisma } from "@/lib/db";
import { business } from "@/lib/site";

export const instant = false;

export const metadata: Metadata = {
  title: "Chat and pricing review",
  description: "Private review sheet for Fix Auto Vacaville website services, chatbot questions, and prices.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      noarchive: true,
      nosnippet: true,
    },
  },
  alternates: {
    canonical: "/client-review",
    languages: {
      "en-US": "/client-review",
    },
  },
  openGraph: {
    title: "Private review",
    description: "Private review sheet for Fix Auto Vacaville.",
    url: "/client-review",
  },
  twitter: {
    card: "summary",
    title: "Private review",
    description: "Private review sheet for Fix Auto Vacaville.",
  },
};

export default async function ClientReviewPage() {
  await connection();
  if (!(await hasClientReviewAccess())) notFound();

  const catalog = clientReviewCatalog();
  let initialReview: {
    id: string;
    reviewerName: string;
    savedAt: string;
    answers: Record<string, string>;
    fieldSavedAt: Record<string, string>;
  } | null = null;

  try {
    const latest = await prisma.clientReview.findFirst({
      orderBy: { createdAt: "desc" },
    });
    if (latest) {
      initialReview = {
        id: latest.id,
        reviewerName: latest.reviewerName,
        savedAt: latest.createdAt.toISOString(),
        answers: answersMapFromStored(latest.answersJson),
        fieldSavedAt: fieldSavedAtFromStored(latest.answersJson, latest.createdAt.toISOString()),
      };
    }
  } catch {
    initialReview = null;
  }

  return (
    <div className="min-h-full bg-mist">
      <header className="border-b border-line bg-navy-950 text-white">
        <div className="container-x py-10 sm:py-14">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-400">Private review sheet</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Help us improve the website chat
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/75">
            This page lists the services and questions customers already see. Please confirm prices,
            correct anything that is wrong, and tell us how the chat should talk to customers.
          </p>
          <p className="mt-4 text-sm text-white/60">
            Fill in the boxes, then click Send review. Saved answers stay on this page. Shop phone: {business.phone}
          </p>
        </div>
      </header>

      <main className="container-x space-y-8 py-10 sm:py-14">
        <section className="rounded-2xl border border-line bg-white p-6 shadow-soft sm:p-8">
          <h2 className="text-2xl font-extrabold text-navy-900">How the chat handles prices today</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
            <li>If a customer asks for a price and that service is on your General Price list, the chat shows that posted price.</li>
            <li>If the service is not on the price list, the chat says pricing depends on the vehicle, offers to take the request, or gives {business.phone}.</li>
            <li>The chat does not show the full price list all at once.</li>
          </ul>
        </section>

        <ClientReviewForm catalog={catalog} initialReview={initialReview} />
      </main>
    </div>
  );
}

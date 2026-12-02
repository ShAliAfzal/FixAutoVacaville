import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { CareerApplyForm } from "@/components/careers/CareerApplyForm";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const job = await prisma.jobPosting.findFirst({ where: { slug, published: true } });
  if (!job) return {};
  return buildMetadata({
    title: `${job.title} | Careers`,
    description: job.shortDescription,
    path: `/careers/${job.slug}`,
  });
}

function lines(text: string) {
  return text
    .split("\n")
    .map((l) => l.replace(/^\s*-\s*/, "").trim())
    .filter(Boolean);
}

export default async function CareerJobPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const job = await prisma.jobPosting.findFirst({ where: { slug, published: true } });
  if (!job) notFound();

  return (
    <>
      <section className="bg-navy-950 text-white">
        <div className="container-x py-14 sm:py-16">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Careers", path: "/careers" },
              { name: job.title, path: `/careers/${job.slug}` },
            ]}
          />
          <p className="eyebrow mb-4 text-blue-400">
            {job.department} · {job.employmentType}
          </p>
          <h1 className="headline-lg max-w-3xl text-white">{job.title}</h1>
          <p className="mt-4 text-white/75">{job.location}</p>
        </div>
      </section>

      <Section tone="paper" labelledBy="job-overview">
        <div className="container-x grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h2 id="job-overview" className="headline-md text-navy-900">
              Role overview
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-600">{job.overview}</p>

            <h3 className="mt-10 text-xl font-extrabold text-navy-900">Responsibilities</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
              {lines(job.responsibilities).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <h3 className="mt-10 text-xl font-extrabold text-navy-900">Requirements</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
              {lines(job.requirements).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <h3 className="mt-10 text-xl font-extrabold text-navy-900">Benefits</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-600">
              {lines(job.benefits).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <Link href="/careers" className="mt-10 inline-flex text-sm font-bold text-blue-600">
              ← All openings
            </Link>
          </div>

          <div className="rounded-2xl border border-line bg-mist p-6 sm:p-8">
            <h2 className="text-xl font-extrabold text-navy-900">Apply for this role</h2>
            <p className="mt-2 text-sm text-slate-600">
              Upload a PDF or Word resume (max 5MB). We store applications securely for hiring review only.
            </p>
            <div className="mt-6">
              <CareerApplyForm jobId={job.id} position={job.title} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

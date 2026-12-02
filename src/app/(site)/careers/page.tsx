import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight, MapPin, Briefcase } from "lucide-react";
import { prisma } from "@/lib/db";
import { buildMetadata } from "@/lib/seo";
import { business } from "@/lib/site";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { Section, SectionHeading } from "@/components/ui/Section";

export const instant = false;

export async function generateMetadata() {
  return buildMetadata({
    title: "Careers at Fix Auto Vacaville | Join Our Team",
    description:
      "Explore open positions at Fix Auto Vacaville. Collision technicians, advisors and support roles at 70 Peabody Road.",
    path: "/careers",
  });
}

export default async function CareersPage({
  searchParams,
}: {
  searchParams: Promise<{ dept?: string }>;
}) {
  await connection();
  const { dept } = await searchParams;
  const jobs = await prisma.jobPosting.findMany({
    where: {
      published: true,
      ...(dept ? { department: dept } : {}),
    },
    orderBy: { updatedAt: "desc" },
  });
  const departments = await prisma.jobPosting.findMany({
    where: { published: true },
    distinct: ["department"],
    select: { department: true },
  });

  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <div className="container-x relative py-16 sm:py-20">
          <Breadcrumbs
            dark
            items={[
              { name: "Home", path: "/" },
              { name: "Careers", path: "/careers" },
            ]}
          />
          <p className="eyebrow mb-4 text-blue-400">Careers</p>
          <h1 className="headline-lg max-w-3xl text-white">Build your trade career in Vacaville</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/75">
            Fix Auto Vacaville is a locally operated collision and maintenance shop with Fix Auto USA
            network backing. We hire people who care about craftsmanship and clear customer communication.
          </p>
        </div>
      </section>

      <Section tone="paper" labelledBy="why-join">
        <div className="container-x grid gap-10 lg:grid-cols-2">
          <SectionHeading
            id="why-join"
            eyebrow="Why work here"
            title="Real shop work, weekday structure, local team"
            lede="Weekday hours, modern repair processes and a team that takes pride in returning vehicles looking right."
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {[
              "Hands-on collision and maintenance work",
              "Training support through the Fix Auto network",
              "Spanish-friendly customer environment",
              "Growth from tech to leadership roles",
            ].map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-line bg-mist px-5 py-4 text-sm font-semibold text-navy-900"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="mist" labelledBy="open-roles">
        <div className="container-x">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              id="open-roles"
              eyebrow="Open positions"
              title="Current openings"
              lede={`Apply online and we will follow up at ${business.email}.`}
            />
            <div className="flex flex-wrap gap-2">
              <Link
                href="/careers"
                className={`rounded-full px-4 py-2 text-sm font-bold ${!dept ? "bg-navy-950 text-white" : "bg-paper text-navy-900"}`}
              >
                All
              </Link>
              {departments.map((d) => (
                <Link
                  key={d.department}
                  href={`/careers?dept=${encodeURIComponent(d.department)}`}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${
                    dept === d.department ? "bg-navy-950 text-white" : "bg-paper text-navy-900"
                  }`}
                >
                  {d.department}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-5">
            {jobs.map((job) => (
              <Link
                key={job.id}
                href={`/careers/${job.slug}`}
                className="group flex flex-col justify-between gap-4 rounded-2xl border border-line bg-paper p-6 shadow-soft transition hover:shadow-lift sm:flex-row sm:items-center"
              >
                <div>
                  <h2 className="text-xl font-extrabold text-navy-900 group-hover:text-blue-600">
                    {job.title}
                  </h2>
                  <p className="mt-2 max-w-2xl text-slate-600">{job.shortDescription}</p>
                  <div className="mt-3 flex flex-wrap gap-3 text-sm font-semibold text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-4 w-4" /> {job.department}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-4 w-4" /> {job.location}
                    </span>
                    <span>{job.employmentType}</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-2 text-sm font-bold text-blue-600">
                  Apply now <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
            {!jobs.length && (
              <p className="rounded-2xl border border-dashed border-line bg-paper p-8 text-center text-slate-600">
                No open roles in this department right now. Send a general application to{" "}
                {business.email}.
              </p>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}

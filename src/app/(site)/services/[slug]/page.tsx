import { Suspense } from "react";
import { notFound } from "next/navigation";
import { services, getService } from "@/lib/services";
import { ServicePage } from "@/components/services/ServicePage";
import { buildMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return buildMetadata({
    title: service.title,
    description: service.description,
    path: `/services/${service.slug}`,
    image: service.heroImage.src,
  });
}

function ServiceFallback() {
  return (
    <div className="min-h-[50vh] bg-navy-950">
      <div className="container-x py-20">
        <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
        <div className="mt-6 h-12 w-full max-w-xl animate-pulse rounded-lg bg-white/15" />
        <div className="mt-4 h-6 w-full max-w-lg animate-pulse rounded bg-white/10" />
      </div>
    </div>
  );
}

async function ServiceSlugContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();
  return <ServicePage service={service} />;
}

export default function ServiceSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ServiceFallback />}>
      <ServiceSlugContent params={params} />
    </Suspense>
  );
}

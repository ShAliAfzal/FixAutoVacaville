import Link from "next/link";
import { SnapFinanceBanner } from "@/components/shared/SnapFinanceBanner";

/** Home-page financing strip: Snap Finance banner near payments. */
export function PaymentOptionsTeaser() {
  return (
    <section aria-label="Payment options" className="border-b border-line bg-mist py-8 sm:py-10">
      <div className="container-x max-w-4xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold uppercase tracking-[0.14em] text-blue-600">
            Payment options
          </p>
          <Link href="/financing" className="text-sm font-semibold text-navy-900 hover:text-blue-600">
            All payment options
          </Link>
        </div>
        <SnapFinanceBanner location="home_snap_finance" />
      </div>
    </section>
  );
}

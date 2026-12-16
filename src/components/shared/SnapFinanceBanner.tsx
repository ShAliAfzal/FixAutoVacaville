import { TrackedA } from "@/components/ui/TrackedLink";

const SNAP_APPLY_URL = "https://snapf.in/McejQSb";
const SNAP_BANNER_SRC =
  "https://merchant-banners-s3.snapfinance.com/Loans/EN/A1280x158.jpeg";

type SnapFinanceBannerProps = {
  className?: string;
  /** Analytics location label */
  location?: string;
};

/** Merchant Snap Finance apply banner — image only, opens apply link. */
export function SnapFinanceBanner({
  className = "",
  location = "snap_finance_banner",
}: SnapFinanceBannerProps) {
  return (
    <TrackedA
      href={SNAP_APPLY_URL}
      event="cta_click"
      payload={{ location }}
      target="_blank"
      rel="noopener noreferrer"
      className={`block overflow-hidden ${className}`}
      aria-label="Snap Finance — Apply here"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- external merchant banner CDN */}
      <img
        src={SNAP_BANNER_SRC}
        alt="Snap Finance - Apply Here"
        width={1280}
        height={158}
        className="h-auto w-full border-none"
        style={{ boxShadow: "4px 2px 6px #010101", border: "none" }}
        loading="lazy"
        decoding="async"
      />
    </TrackedA>
  );
}

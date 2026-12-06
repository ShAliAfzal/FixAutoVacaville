import { Camera } from "lucide-react";
import { estimateHref } from "@/lib/site";
import { TrackedLink } from "@/components/ui/TrackedLink";

type Props = {
  location: string;
  /** Ghost light matches hero action row; primary matches header when needed. */
  variant?: "light" | "primary" | "dark";
  className?: string;
};

/** Photo Estimate CTA — camera icon + label, same ghost style as hero actions. */
export function PhotoEstimateButton({
  location,
  variant = "light",
  className = "",
}: Props) {
  const styles =
    variant === "dark"
      ? "btn-ghost-dark"
      : variant === "primary"
        ? "btn-primary"
        : "btn-ghost-light";

  return (
    <TrackedLink
      href={estimateHref}
      event="estimate_cta_click"
      payload={{ location }}
      className={`${styles} ${className}`}
    >
      <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
      Photo Estimate
    </TrackedLink>
  );
}

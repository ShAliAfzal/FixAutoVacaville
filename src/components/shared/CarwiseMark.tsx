/** Simple text mark for Carwise attribution (no third-party logo asset). */
export function CarwiseMark({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md bg-[#0b5cab] px-1.5 py-0.5 text-[0.62rem] font-extrabold uppercase tracking-wide text-white ${className}`}
      aria-hidden="true"
    >
      Carwise
    </span>
  );
}

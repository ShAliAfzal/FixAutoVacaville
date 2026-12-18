import { type ReactNode } from "react";

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <h1 className="text-xl font-extrabold tracking-tight text-navy-900 sm:text-2xl">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div>
      ) : null}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  hint,
  help,
}: {
  label: string;
  value: string | number;
  hint?: string;
  /** Short plain-language description shown on hover via ? */
  help?: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-paper p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-600">{label}</p>
        {help ? (
          <span className="group relative inline-flex shrink-0">
            <span
              className="inline-flex h-5 w-5 cursor-help items-center justify-center rounded-full border border-line bg-mist text-[0.7rem] font-bold text-slate-500"
              aria-label={help}
              title={help}
            >
              ?
            </span>
            <span className="pointer-events-none absolute right-0 top-7 z-20 hidden w-56 rounded-lg border border-line bg-navy-950 px-3 py-2 text-left text-xs font-medium leading-relaxed text-white shadow-lift group-hover:block group-focus-within:block">
              {help}
            </span>
          </span>
        ) : null}
      </div>
      <p className="mt-2 text-2xl font-extrabold tabular-nums text-navy-900">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-600">{hint}</p> : null}
    </div>
  );
}

export function AdminPanel({
  title,
  children,
  className = "",
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-xl border border-line bg-paper shadow-sm ${className}`}
    >
      {title ? (
        <div className="border-b border-line px-4 py-3">
          <h2 className="text-sm font-bold text-navy-900">{title}</h2>
        </div>
      ) : null}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function BarChart({
  items,
  maxHeight = 160,
}: {
  items: { name: string; count: number }[];
  maxHeight?: number;
}) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="flex items-end gap-2" style={{ minHeight: maxHeight }}>
      {items.length === 0 ? (
        <p className="text-sm text-slate-600">No data for this range.</p>
      ) : (
        items.map((item) => {
          const h = Math.round((item.count / max) * (maxHeight - 24));
          return (
            <div key={item.name} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span className="text-[0.65rem] font-semibold tabular-nums text-charcoal">
                {item.count}
              </span>
              <div
                className="w-full max-w-12 rounded-t bg-blue-600 transition-all"
                style={{ height: Math.max(4, h) }}
                title={`${item.name}: ${item.count}`}
              />
              <span className="w-full truncate text-center text-[0.6rem] text-slate-600">
                {item.name}
              </span>
            </div>
          );
        })
      )}
    </div>
  );
}

export function LineAreaChart({
  points,
  maxHeight = 180,
}: {
  points: { date: string; views: number }[];
  maxHeight?: number;
}) {
  if (points.length === 0) {
    return <p className="text-sm text-slate-600">No traffic in this range.</p>;
  }
  const width = 640;
  const height = maxHeight;
  const pad = 8;
  const max = Math.max(1, ...points.map((p) => p.views));
  const step = (width - pad * 2) / Math.max(1, points.length - 1);
  const coords = points.map((p, i) => {
    const x = pad + i * step;
    const y = height - pad - (p.views / max) * (height - pad * 2);
    return { x, y, ...p };
  });
  const line = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const area = `${pad},${height - pad} ${line} ${pad + (points.length - 1) * step},${height - pad}`;

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full min-w-[320px]">
        <polygon points={area} fill="var(--color-blue-50)" />
        <polyline
          points={line}
          fill="none"
          stroke="var(--color-blue-600)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {coords.map((c) => (
          <circle key={c.date} cx={c.x} cy={c.y} r="3" fill="var(--color-blue-600)" />
        ))}
      </svg>
      <div className="mt-2 flex justify-between gap-1 text-[0.65rem] text-slate-600">
        <span>{points[0]?.date}</span>
        <span>{points[points.length - 1]?.date}</span>
      </div>
    </div>
  );
}

export function DataTable({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`-mx-1 overflow-x-auto overscroll-x-contain sm:mx-0 ${className}`}>
      <table className="w-full min-w-[560px] border-collapse text-left text-sm sm:min-w-[640px]">
        {children}
      </table>
    </div>
  );
}

export function Th({ children, className = "" }: { children?: ReactNode; className?: string }) {
  return (
    <th
      className={`border-b border-line bg-mist/80 px-3 py-2.5 text-xs font-bold uppercase tracking-wide text-charcoal ${className}`}
    >
      {children}
    </th>
  );
}

export function Td({
  children,
  className = "",
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={`border-b border-line px-3 py-2.5 text-charcoal ${className}`} {...props}>
      {children}
    </td>
  );
}

export function BtnPrimary({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-navy-800 disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function BtnSecondary({
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`rounded-lg border border-line bg-paper px-4 py-2 text-sm font-semibold text-charcoal transition hover:bg-mist disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function FieldLabel({ children, htmlFor }: { children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-xs font-bold text-charcoal">
      {children}
    </label>
  );
}

export function TextInput({
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 ${className}`}
      {...props}
    />
  );
}

export function TextArea({
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 ${className}`}
      {...props}
    />
  );
}

export function SelectInput({
  className = "",
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`max-w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-blue-600 ${className}`}
      {...props}
    />
  );
}
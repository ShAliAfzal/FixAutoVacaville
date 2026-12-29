"use client";

import { useId, useState } from "react";

const defaultRewards = [
  { steps: "Any 2 steps", amount: "$5" },
  { steps: "Any 3 steps", amount: "$10" },
  { steps: "Any 5 steps", amount: "$20" },
] as const;

type Reward = { steps: string; amount: string };

function shortSteps(steps: string) {
  if (/5 steps/i.test(steps)) return "Any 5 steps";
  return steps;
}

export function GiftRewardVisual({
  className = "",
  rewards = defaultRewards,
}: {
  className?: string;
  rewards?: readonly Reward[];
}) {
  const labelId = useId();
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const open = pinned || hovered;

  const scrollToSteps = () => {
    document.getElementById("reward-steps")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className={`relative mx-auto w-full max-w-[26rem] ${className}`}>
      <p id={labelId} className="mb-3 text-center text-sm font-semibold text-white/70">
        {open ? "Your thank-you options" : "Hover or tap the gift to open"}
      </p>

      <div
        className={`gift-interactive rounded-[1.75rem] border bg-white/[0.04] p-4 shadow-[0_24px_60px_-28px_rgb(0_0_0_/_0.7)] transition-[border-color,background-color] duration-300 sm:p-5 ${
          open ? "is-open border-signal/45 bg-white/[0.07]" : "border-white/10"
        }`}
      >
        <button
          type="button"
          aria-labelledby={labelId}
          aria-expanded={open}
          aria-controls={`${labelId}-rewards`}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={() => setPinned((v) => !v)}
          className="group relative mx-auto flex h-[210px] w-full cursor-pointer items-center justify-center rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-blue-400/50 sm:h-[230px]"
        >
          <span className="gift-spark gift-spark-a absolute left-[14%] top-[16%] h-2 w-2 rounded-full bg-signal" />
          <span className="gift-spark gift-spark-b absolute right-[16%] top-[24%] h-1.5 w-1.5 rounded-full bg-blue-400" />
          <span className="gift-spark gift-spark-c absolute bottom-[18%] left-[18%] h-1.5 w-1.5 rounded-full bg-blue-400/80" />
          <span className="gift-spark gift-spark-d absolute bottom-[24%] right-[18%] h-2 w-2 rounded-full bg-signal/80" />

          <div className={`gift-stage relative z-10 h-[180px] w-[180px] sm:h-[200px] sm:w-[200px] ${open ? "" : "gift-float"}`}>
            <svg viewBox="0 0 220 220" className="h-full w-full drop-shadow-[0_18px_40px_rgb(0_0_0_/_0.35)]">
              <ellipse cx="110" cy="188" rx="68" ry="12" fill="rgb(255 255 255 / 0.08)" />

              <g className={`gift-rays transition-opacity duration-400 ${open ? "opacity-100" : "opacity-0"}`}>
                <path d="M110 100 L96 40 L110 48 L124 40 Z" fill="rgb(242 183 5 / 0.35)" />
                <path d="M110 100 L150 52 L142 62 L158 70 Z" fill="rgb(90 147 242 / 0.3)" />
                <path d="M110 100 L70 70 L78 62 L62 52 Z" fill="rgb(90 147 242 / 0.3)" />
              </g>

              <rect x="48" y="96" width="124" height="86" rx="10" fill="#1a5fd6" />
              <rect x="48" y="96" width="124" height="18" fill="#2b72ea" />
              <rect x="100" y="96" width="20" height="86" fill="#f2b705" />
              <rect x="48" y="128" width="124" height="16" fill="#f2b705" />

              <rect
                x="56"
                y="108"
                width="108"
                height="64"
                rx="6"
                className={`transition-opacity duration-400 ${open ? "opacity-100" : "opacity-0"}`}
                fill="rgb(242 183 5 / 0.35)"
              />

              <g className="gift-lid">
                <rect x="40" y="78" width="140" height="28" rx="8" fill="#163e74" />
                <rect x="100" y="78" width="20" height="28" fill="#f2b705" />
                <path d="M110 78 C88 48 62 52 70 70 C78 84 98 78 110 78 Z" fill="#f2b705" />
                <path d="M110 78 C132 48 158 52 150 70 C142 84 122 78 110 78 Z" fill="#f2b705" />
                <circle cx="110" cy="78" r="8" fill="#f7c93a" />
              </g>

              <g
                transform="translate(128 36)"
                className={`transition-opacity duration-300 ${open ? "opacity-0" : "opacity-100"}`}
              >
                <g className="gift-card-tilt">
                  <rect x="0" y="0" width="72" height="46" rx="6" fill="#ffffff" stroke="#dfe4ec" strokeWidth="2" />
                  <rect x="8" y="10" width="28" height="6" rx="2" fill="#1a5fd6" />
                  <rect x="8" y="22" width="40" height="4" rx="2" fill="#dfe4ec" />
                  <rect x="8" y="30" width="24" height="4" rx="2" fill="#dfe4ec" />
                  <text
                    x="56"
                    y="34"
                    textAnchor="end"
                    fill="#0a1f3d"
                    fontSize="11"
                    fontWeight="800"
                    fontFamily="var(--font-manrope), system-ui, sans-serif"
                  >
                    ???
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </button>

        <div
          id={`${labelId}-rewards`}
          className={`gift-reward-list grid gap-2 overflow-hidden transition-[max-height,opacity,margin] duration-300 ${
            open ? "is-open mt-3 max-h-[22rem] opacity-100" : "mt-0 max-h-0 opacity-0"
          }`}
          aria-hidden={!open}
          inert={!open ? true : undefined}
        >
          {rewards.map((tier, i) => (
            <button
              key={tier.amount}
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => {
                setPinned(true);
                scrollToSteps();
              }}
              className={`gift-reward-chip flex min-h-14 w-full items-center gap-3 rounded-2xl border border-white/15 bg-navy-900 px-3.5 py-3 text-left shadow-lift transition-[opacity,transform,border-color,background-color] duration-500 ease-[var(--ease-out-expo)] hover:border-signal/50 hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/60 ${
                open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
              }`}
              style={{ ["--chip-i" as string]: String(i) }}
            >
              <span className="inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-xl bg-signal/15 text-xl font-extrabold tracking-tight text-signal">
                {tier.amount}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.95rem] font-bold leading-snug text-white">
                  {shortSteps(tier.steps)}
                </span>
                <span className="mt-0.5 block text-xs font-medium text-white/60">Gift card</span>
              </span>
              <span className="hidden shrink-0 text-xs font-bold uppercase tracking-wide text-white/50 sm:inline">
                See steps
              </span>
            </button>
          ))}
        </div>
      </div>

      {open ? (
        <p className="mt-3 text-center text-xs leading-relaxed text-white/60">
          Tap an amount to jump to the steps
        </p>
      ) : null}
    </div>
  );
}

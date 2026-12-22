"use client";

import { useId, useState } from "react";

const defaultRewards = [
  { steps: "Any 2 steps", amount: "$5" },
  { steps: "Any 3 steps", amount: "$10" },
  { steps: "Complete any 5 steps and earn $20", amount: "$20" },
] as const;

type Reward = { steps: string; amount: string };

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
    <div className={`relative mx-auto w-full max-w-[320px] ${className}`}>
      <p id={labelId} className="mb-3 text-center text-sm font-semibold text-white/65">
        {open ? "Your thank-you options" : "Hover or tap the gift to open"}
      </p>

      <div
        role="button"
        tabIndex={0}
        aria-labelledby={labelId}
        aria-expanded={open}
        aria-controls={`${labelId}-rewards`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => setPinned((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setPinned((v) => !v);
          }
        }}
        className={`gift-interactive group relative mx-auto flex h-[260px] w-full cursor-pointer items-center justify-center rounded-3xl border border-white/10 bg-white/[0.03] outline-none transition-[border-color,background-color,box-shadow] duration-300 focus-visible:border-blue-400/60 focus-visible:ring-2 focus-visible:ring-blue-400/40 sm:h-[300px] ${
          open ? "is-open border-signal/40 bg-white/[0.06] shadow-[0_0_0_1px_rgb(242_183_5_/_0.2)]" : "hover:border-white/25"
        }`}
      >
        <span className="gift-spark gift-spark-a absolute left-[12%] top-[18%] h-2 w-2 rounded-full bg-signal" />
        <span className="gift-spark gift-spark-b absolute right-[14%] top-[28%] h-1.5 w-1.5 rounded-full bg-blue-400" />
        <span className="gift-spark gift-spark-c absolute bottom-[22%] left-[18%] h-1.5 w-1.5 rounded-full bg-blue-400/80" />
        <span className="gift-spark gift-spark-d absolute bottom-[30%] right-[20%] h-2 w-2 rounded-full bg-signal/80" />

        {/* Burst reward chips */}
        <div
          id={`${labelId}-rewards`}
          className="pointer-events-none absolute inset-0 z-20"
          aria-hidden={!open}
        >
          {rewards.map((tier, i) => (
            <button
              key={tier.amount}
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={(e) => {
                e.stopPropagation();
                setPinned(true);
                scrollToSteps();
              }}
              className={`gift-reward-chip pointer-events-auto absolute rounded-xl border border-white/20 bg-navy-900/95 px-3 py-2 text-left shadow-lift backdrop-blur-sm transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)] ${
                open ? "opacity-100" : "opacity-0"
              }`}
              style={{
                ["--chip-i" as string]: String(i),
                left: i === 0 ? "4%" : i === 1 ? "34%" : "auto",
                right: i === 2 ? "4%" : "auto",
                top: i === 1 ? "6%" : "18%",
              }}
            >
              <span className="block text-lg font-extrabold text-signal">{tier.amount}</span>
              <span className="block text-[0.7rem] font-semibold uppercase tracking-wide text-white/70">
                {tier.steps}
              </span>
            </button>
          ))}
        </div>

        <div className={`gift-stage relative z-10 h-[200px] w-[200px] sm:h-[220px] sm:w-[220px] ${open ? "" : "gift-float"}`}>
          <svg viewBox="0 0 220 220" className="h-full w-full drop-shadow-[0_18px_40px_rgb(0_0_0_/_0.35)]">
            <ellipse cx="110" cy="188" rx="68" ry="12" fill="rgb(255 255 255 / 0.08)" />

            {/* Light rays when open */}
            <g className={`gift-rays transition-opacity duration-400 ${open ? "opacity-100" : "opacity-0"}`}>
              <path d="M110 100 L96 40 L110 48 L124 40 Z" fill="rgb(242 183 5 / 0.35)" />
              <path d="M110 100 L150 52 L142 62 L158 70 Z" fill="rgb(90 147 242 / 0.3)" />
              <path d="M110 100 L70 70 L78 62 L62 52 Z" fill="rgb(90 147 242 / 0.3)" />
            </g>

            {/* Gift box body */}
            <rect x="48" y="96" width="124" height="86" rx="10" fill="#1a5fd6" />
            <rect x="48" y="96" width="124" height="18" fill="#2b72ea" />
            <rect x="100" y="96" width="20" height="86" fill="#f2b705" />
            <rect x="48" y="128" width="124" height="16" fill="#f2b705" />

            {/* Glow inside when open */}
            <rect
              x="56"
              y="108"
              width="108"
              height="64"
              rx="6"
              className={`transition-opacity duration-400 ${open ? "opacity-100" : "opacity-0"}`}
              fill="rgb(242 183 5 / 0.35)"
            />

            {/* Lid */}
            <g className="gift-lid">
              <rect x="40" y="78" width="140" height="28" rx="8" fill="#163e74" />
              <rect x="100" y="78" width="20" height="28" fill="#f2b705" />
              <path d="M110 78 C88 48 62 52 70 70 C78 84 98 78 110 78 Z" fill="#f2b705" />
              <path d="M110 78 C132 48 158 52 150 70 C142 84 122 78 110 78 Z" fill="#f2b705" />
              <circle cx="110" cy="78" r="8" fill="#f7c93a" />
            </g>

            {/* Peek card (idle only) */}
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
      </div>

      {open ? (
        <p className="mt-3 text-center text-xs text-white/50">
          Tap a gift amount to jump to the steps
        </p>
      ) : null}
    </div>
  );
}

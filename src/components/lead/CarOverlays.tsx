/** Premium wireframe car sketches for guided photo capture. */

import type { ReactNode } from "react";

type OverlayProps = { className?: string };

function Frame({
  children,
  className = "",
  label,
}: {
  children: ReactNode;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 400 280"
      className={`pointer-events-none h-full w-full ${className}`}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {label ? (
        <text
          x="200"
          y="28"
          textAnchor="middle"
          fill="currentColor"
          stroke="none"
          fontSize="14"
          fontWeight="800"
          letterSpacing="0.12em"
          opacity="0.95"
        >
          {label}
        </text>
      ) : null}
      {children}
    </svg>
  );
}

export function OverlayDriverFront({ className }: OverlayProps) {
  return (
    <Frame className={className} label="DRIVER FRONT">
      <path
        d="M40 200 L70 155 L130 125 L250 115 L330 140 L360 185 L360 210 L40 210 Z"
        opacity="0.95"
      />
      <path d="M130 125 L155 85 L245 80 L285 115" opacity="0.8" />
      <circle cx="105" cy="210" r="28" strokeWidth="3.5" />
      <circle cx="300" cy="210" r="28" strokeWidth="3.5" />
      <path d="M70 155 L110 145 L130 125" opacity="0.65" />
      <path d="M250 115 L285 115 L330 140" opacity="0.65" />
      <rect x="78" y="165" width="40" height="18" rx="3" opacity="0.55" />
      <path d="M200 125 L200 210" strokeDasharray="8 8" opacity="0.35" />
    </Frame>
  );
}

export function OverlayDriverRear({ className }: OverlayProps) {
  return (
    <Frame className={className} label="DRIVER REAR">
      <path
        d="M360 200 L330 155 L270 125 L150 115 L70 140 L40 185 L40 210 L360 210 Z"
        opacity="0.95"
      />
      <path d="M270 125 L245 85 L155 80 L115 115" opacity="0.8" />
      <circle cx="295" cy="210" r="28" strokeWidth="3.5" />
      <circle cx="100" cy="210" r="28" strokeWidth="3.5" />
      <path d="M330 155 L290 145 L270 125" opacity="0.65" />
      <rect x="282" y="165" width="40" height="18" rx="3" opacity="0.55" />
    </Frame>
  );
}

export function OverlayPassengerRear({ className }: OverlayProps) {
  return (
    <Frame className={className} label="PASSENGER REAR">
      <path
        d="M40 200 L70 155 L130 125 L250 115 L330 140 L360 185 L360 210 L40 210 Z"
        opacity="0.95"
      />
      <path d="M130 125 L155 85 L245 80 L285 115" opacity="0.8" />
      <circle cx="105" cy="210" r="28" strokeWidth="3.5" />
      <circle cx="300" cy="210" r="28" strokeWidth="3.5" />
      <rect x="282" y="165" width="40" height="18" rx="3" opacity="0.55" />
    </Frame>
  );
}

export function OverlayPassengerFront({ className }: OverlayProps) {
  return (
    <Frame className={className} label="PASSENGER FRONT">
      <path
        d="M360 200 L330 155 L270 125 L150 115 L70 140 L40 185 L40 210 L360 210 Z"
        opacity="0.95"
      />
      <path d="M270 125 L245 85 L155 80 L115 115" opacity="0.8" />
      <circle cx="295" cy="210" r="28" strokeWidth="3.5" />
      <circle cx="100" cy="210" r="28" strokeWidth="3.5" />
      <rect x="78" y="165" width="40" height="18" rx="3" opacity="0.55" />
    </Frame>
  );
}

export function OverlayDamageCenter({ className }: OverlayProps) {
  return (
    <Frame className={className} label="DAMAGE · CENTER">
      <rect x="70" y="70" width="260" height="150" rx="16" strokeDasharray="10 7" strokeWidth="3.5" />
      <circle cx="200" cy="145" r="42" strokeDasharray="6 5" strokeWidth="3" opacity="0.9" />
      <path d="M120 155 L160 120 L200 160 L250 125 L290 150" opacity="0.7" />
    </Frame>
  );
}

export function OverlayDamageLeft({ className }: OverlayProps) {
  return (
    <Frame className={className} label="DAMAGE · LEFT ANGLE">
      <path
        d="M35 220 L95 75 L250 60 L360 120 L330 220 Z"
        strokeDasharray="10 7"
        strokeWidth="3.5"
        opacity="0.9"
      />
      <circle cx="155" cy="140" r="48" strokeDasharray="6 5" />
    </Frame>
  );
}

export function OverlayDamageRight({ className }: OverlayProps) {
  return (
    <Frame className={className} label="DAMAGE · RIGHT ANGLE">
      <path
        d="M365 220 L305 75 L150 60 L40 120 L70 220 Z"
        strokeDasharray="10 7"
        strokeWidth="3.5"
        opacity="0.9"
      />
      <circle cx="245" cy="140" r="48" strokeDasharray="6 5" />
    </Frame>
  );
}

export function OverlayVinPlate({ className }: OverlayProps) {
  return (
    <Frame className={className} label="VIN PLATE">
      <rect x="80" y="85" width="240" height="100" rx="10" strokeWidth="3.5" />
      <rect x="100" y="110" width="200" height="36" rx="4" opacity="0.55" />
      <path d="M110 128 H280" opacity="0.7" strokeWidth="2.5" />
      <text
        x="200"
        y="220"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontSize="13"
        fontWeight="600"
        opacity="0.85"
      >
        Dash by windshield · or door jamb
      </text>
    </Frame>
  );
}

export type CaptureOverlayId =
  | "vin"
  | "driver-front"
  | "driver-rear"
  | "passenger-rear"
  | "passenger-front"
  | "damage-center"
  | "damage-left"
  | "damage-right";

export function CaptureOverlay({ id, className }: { id: CaptureOverlayId; className?: string }) {
  switch (id) {
    case "vin":
      return <OverlayVinPlate className={className} />;
    case "driver-front":
      return <OverlayDriverFront className={className} />;
    case "driver-rear":
      return <OverlayDriverRear className={className} />;
    case "passenger-rear":
      return <OverlayPassengerRear className={className} />;
    case "passenger-front":
      return <OverlayPassengerFront className={className} />;
    case "damage-center":
      return <OverlayDamageCenter className={className} />;
    case "damage-left":
      return <OverlayDamageLeft className={className} />;
    case "damage-right":
      return <OverlayDamageRight className={className} />;
    default:
      return null;
  }
}

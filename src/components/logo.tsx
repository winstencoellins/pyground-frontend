import { brand } from "@/config/brand";

const text = {
  y: 250,
  fontFamily: "var(--font-grotesk), system-ui, sans-serif",
  fontWeight: 700,
  fontSize: 150,
  lengthAdjust: "spacing",
  fill: "currentColor",
} as const;

/** "pygr🦉und" wordmark. Letters take currentColor (works on light, dark and ink panels); the owl keeps its colors. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="36 138 662 150" role="img" aria-label={brand.name} className={className}>
      {/* textLength pins each word's width so a fallback font can't push into the owl. */}
      <text x="40" textLength="310" {...text}>
        pygr
      </text>
      <g transform="matrix(0.85 0 0 0.85 340 132.3)">
        <OwlParts />
      </g>
      <text x="436" textLength="258" {...text}>
        und
      </text>
    </svg>
  );
}

/** The mascot on its own (the favicon's art, src/app/icon.svg). Decorative: pass a label to make it an image. */
export function Owl({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="-6 9 132 132"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <OwlParts />
    </svg>
  );
}

/** Drawn in a 120×140 box; Logo scales it into the "o", Owl shows it alone. */
function OwlParts() {
  return (
    <>
      <path d="M22 38 Q16 12 36 20 Q43 24 45 31 Z" fill="#0F766E" />
      <path d="M98 38 Q104 12 84 20 Q77 24 75 31 Z" fill="#0F766E" />
      <path
        d="M60 22 C96 22 112 46 110 80 C108 116 88 134 60 134 C32 134 12 116 10 80 C8 46 24 22 60 22 Z"
        fill="#0F766E"
      />
      <path d="M13 80 Q3 100 19 116 Q23 97 21 81 Z" fill="#0B2421" />
      <path d="M107 80 Q117 100 101 116 Q97 97 99 81 Z" fill="#0B2421" />
      <circle cx="40" cy="60" r="23" fill="#A3E635" />
      <circle cx="80" cy="60" r="23" fill="#A3E635" />
      <circle cx="40" cy="60" r="18" fill="#FFFFFF" />
      <circle cx="80" cy="60" r="18" fill="#FFFFFF" />
      <circle cx="43" cy="63" r="12" fill="#0B2421" />
      <circle cx="77" cy="63" r="12" fill="#0B2421" />
      <circle cx="47" cy="57.5" r="4.5" fill="#FFFFFF" />
      <circle cx="81" cy="57.5" r="4.5" fill="#FFFFFF" />
      <circle cx="39" cy="68" r="2" fill="#FFFFFF" />
      <circle cx="73" cy="68" r="2" fill="#FFFFFF" />
      <path d="M54.5 80 Q60 76.5 65.5 80 Q62.5 88 60 90 Q57.5 88 54.5 80 Z" fill="#0B2421" />
      <ellipse cx="22" cy="90" rx="6.5" ry="4" fill="#A3E635" />
      <ellipse cx="98" cy="90" rx="6.5" ry="4" fill="#A3E635" />
      <g fill="none" stroke="#A3E635" strokeWidth="3" strokeLinecap="round">
        <path d="M46 104 Q50 109 54 104" />
        <path d="M66 104 Q70 109 74 104" />
        <path d="M56 115 Q60 120 64 115" />
      </g>
      <ellipse cx="46" cy="134" rx="8" ry="4.5" fill="#A3E635" />
      <ellipse cx="74" cy="134" rx="8" ry="4.5" fill="#A3E635" />
    </>
  );
}

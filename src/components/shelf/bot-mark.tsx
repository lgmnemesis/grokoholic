import { cn } from "@/lib/utils";
import type { HappShape } from "@/lib/happ-art";

const SHAPE: Record<HappShape, string> = {
  circle: "M114.27 114.27m-108 0a108 108 0 1 0 216 0a108 108 0 1 0 -216 0",
  hex: "M199.6 184.5 132.4 223.3a18.2 18.2 0 0 1-18.2 0L47 184.5A18.2 18.2 0 0 1 37.9 168.7V75.5A18.2 18.2 0 0 1 47 59.7L114.2 20.9a18.2 18.2 0 0 1 18.2 0L199.6 59.7a18.2 18.2 0 0 1 9.1 15.8v93.2a18.2 18.2 0 0 1-9.1 15.8Z",
  squircle:
    "M40 74c0-22 10-34 34-34h80c24 0 34 12 34 34v80c0 22-10 34-34 34H74c-24 0-34-12-34-34V74Z",
};

const EYE = "#07090e";

/** Per-happ face. Even eyes — the stock. Grokoholic himself is lopsided. */
export function BotMark({
  color,
  shape = "circle",
  className,
}: {
  color: string;
  shape?: HappShape;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex size-11 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-110",
        className,
      )}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-[-18%] rounded-full blur-xl"
        style={{ backgroundColor: color, opacity: 0.28 }}
      />
      <svg viewBox="-15 -15 259 259" className="relative size-full" aria-hidden>
        <path d={SHAPE[shape]} fill={color} />
        <ellipse
          cx="92"
          cy="108"
          rx="11"
          ry="22"
          transform="rotate(16 92 108)"
          fill={EYE}
        />
        <ellipse
          cx="140"
          cy="102"
          rx="11"
          ry="22"
          transform="rotate(16 140 102)"
          fill={EYE}
        />
      </svg>
    </span>
  );
}

/** Porcelain brick — the wordmark, not the flat SVG face. */
export function WordmarkMark({ className }: { className?: string }) {
  return (
    <img
      src="/bots/orb-cream.png"
      alt=""
      className={cn(
        "size-7 shrink-0 drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]",
        className,
      )}
    />
  );
}

/** Face on the primary pill. Disc is currentColor (label); eyes are the pill fill. */
export function ButtonMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-4 shrink-0", className)}
      aria-hidden
    >
      <circle cx="16" cy="16" r="16" fill="currentColor" />
      <ellipse
        cx="12.2"
        cy="15.2"
        rx="2.1"
        ry="4.1"
        transform="rotate(22 12.2 15.2)"
        className="fill-primary"
      />
      <ellipse
        cx="20.4"
        cy="13.4"
        rx="1.55"
        ry="3.1"
        transform="rotate(6 20.4 13.4)"
        className="fill-primary"
      />
    </svg>
  );
}

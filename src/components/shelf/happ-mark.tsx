import { cn } from "@/lib/utils";
import { artFor } from "@/lib/happ-art";

/** Unique glyph per happ. Not the quote-mark face. */
export function HappMark({
  happId,
  name,
  className,
}: {
  happId: string;
  name?: string;
  className?: string;
}) {
  const art = artFor(happId);
  return (
    <span
      className={cn("inline-flex size-10 shrink-0 items-center justify-center", className)}
      style={{ color: art.color }}
      aria-hidden
    >
      <svg viewBox="0 0 32 32" className="size-full" fill="none">
        <Glyph id={happId} name={name} />
      </svg>
    </span>
  );
}

function Glyph({ id, name }: { id: string; name?: string }) {
  switch (id) {
    case "notebooks":
      return (
        <>
          <rect x="7" y="5" width="18" height="22" rx="2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M11 5v22" stroke="currentColor" strokeWidth="1.8" />
          <path d="M15 11h6M15 16h6M15 21h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case "unyt":
      return (
        <>
          <path d="M7 8h18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M16 8v16" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 14h6M8 19h5M18 14h6M18 19h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case "moss-group":
      return (
        <>
          <ellipse cx="12" cy="18" rx="5" ry="3.2" fill="currentColor" opacity="0.9" />
          <ellipse cx="18" cy="19.5" rx="6" ry="3.4" fill="currentColor" />
          <ellipse cx="15" cy="15" rx="4.2" ry="2.6" fill="currentColor" opacity="0.85" />
          <ellipse cx="21" cy="16" rx="3.2" ry="2.1" fill="currentColor" opacity="0.7" />
          <ellipse cx="10" cy="15.5" rx="2.6" ry="1.7" fill="currentColor" opacity="0.65" />
        </>
      );
    case "board":
      return (
        <>
          <rect x="6" y="8" width="20" height="16" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
          <path d="M10 8v16" stroke="currentColor" strokeWidth="1.6" strokeDasharray="1.6 2" />
          <path d="M14 13h8M14 17h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case "ping":
      return (
        <>
          <circle cx="16" cy="16" r="2.4" fill="currentColor" />
          <path d="M11 16h-5M21 16h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M16 8v-3M16 24v3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </>
      );
    case "shelf":
      return (
        <>
          <path d="M5 20h22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M8 20v4M24 20v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M7 14h6v6H7zM14 11h6v9h-6zM22 16h5v4h-5z" stroke="currentColor" strokeWidth="1.5" />
        </>
      );
    default: {
      const letter = (name || id).replace(/[^a-zA-Z0-9]/g, "").slice(0, 1).toUpperCase() || "?";
      return (
        <>
          <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <text
            x="16"
            y="21.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="13"
            fontWeight="600"
            fontFamily="ui-sans-serif, system-ui, sans-serif"
          >
            {letter}
          </text>
        </>
      );
    }
  }
}


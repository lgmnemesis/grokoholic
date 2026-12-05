import { useRef, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { ExpandedCreate } from "@/components/shelf/create-panel";
import { ExpandedGet } from "@/components/shelf/get-panel";
import { GroveBots } from "@/components/shelf/grove-bots";
import { PeerField, PeerTintProvider } from "@/components/shelf/peer-field";
import { useCatalog } from "@/lib/catalog/context";
import { cn } from "@/lib/utils";

export function Shell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const forest = path === "/" || path === "/eco";
  return (
    <PeerTintProvider>
      <div
        className={cn(
          "relative flex min-h-dvh flex-col text-foreground",
          !forest && "bg-background",
        )}
      >
        {forest ? <FixedHero /> : null}
        <PeerField />
        <SiteHeader forest={forest} />
        <main className="relative z-10 flex-1">{children}</main>
      </div>
    </PeerTintProvider>
  );
}

function FixedHero() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <img src="/heroes/grove.jpg" alt="" className="size-full object-cover" />
      <GroveBots />
    </div>
  );
}

function SiteHeader({ forest }: { forest?: boolean }) {
  const agentsView = useRouterState({
    select: (s) => {
      const search = s.location.search as { view?: string };
      return s.location.pathname === "/" && search.view === "agents";
    },
  });
  const path = useRouterState({ select: (s) => s.location.pathname });
  const eco = path === "/eco";
  const happs = path === "/" && !agentsView;
  const cream = (on: boolean) =>
    forest
      ? on
        ? "text-[#f3ece2]"
        : "text-[#f3ece2]/80 hover:text-[#f3ece2]"
      : on
        ? "text-foreground"
        : "text-muted-foreground hover:text-foreground";
  const createRef = useRef<HTMLButtonElement>(null);
  const getRef = useRef<HTMLButtonElement>(null);
  const [createOrigin, setCreateOrigin] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const [getOrigin, setGetOrigin] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);

  function openFrom(el: HTMLButtonElement | null, set: typeof setCreateOrigin) {
    if (!el) return;
    const r = el.getBoundingClientRect();
    set({ x: r.left, y: r.top, w: r.width, h: r.height });
  }

  return (
    <>
    <header
      className={cn(
        "sticky top-0 z-50 pt-[env(safe-area-inset-top)]",
        forest
          ? "bg-transparent"
          : "border-b border-border/70 bg-background/70 backdrop-blur-xl",
      )}
    >
      <div className="site-container flex h-14 items-center justify-between gap-2 sm:gap-4">
        {forest ? (
          <span />
        ) : (
          <Link
            to="/"
            search={{ view: undefined, open: undefined }}
            aria-label="Grokoholic home"
            className="truncate text-[15px] font-medium tracking-[-0.01em] text-foreground no-underline"
          >
            Grokoholic
          </Link>
        )}
        <nav aria-label="Main" className="flex items-center gap-4 sm:gap-8">
          <Link
            to="/"
            search={{ view: undefined, open: undefined }}
            hash="shelf"
            className={cn("text-sm no-underline transition-colors", cream(happs))}
          >
            Happs
          </Link>
          <Link
            to="/"
            search={{ view: "agents", open: undefined }}
            hash="shelf"
            className={cn("text-sm no-underline transition-colors", cream(agentsView))}
          >
            Agents
          </Link>
          <Link
            to="/eco"
            className={cn("text-sm no-underline transition-colors", cream(eco))}
          >
            Film
          </Link>
          <button
            ref={createRef}
            type="button"
            onClick={() => openFrom(createRef.current, setCreateOrigin)}
            className={cn(
              "inline-flex items-center gap-1.5 text-sm transition-colors",
              forest ? "text-[#f3ece2]/70 hover:text-[#f3ece2]" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Plus className="size-3.5" aria-hidden />
            Create
          </button>
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <CatalogStatus forest={forest} />
          <button
            ref={getRef}
            type="button"
            onClick={() => openFrom(getRef.current, setGetOrigin)}
            aria-label="Get Grokoholic"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium backdrop-blur-md transition-[background-color,transform] duration-150 active:scale-[0.96]",
              forest
                ? "border border-[#f3ece2]/25 bg-[#f3ece2]/12 text-[#f3ece2] hover:bg-[#f3ece2]/20"
                : "border border-border bg-card/70 text-foreground hover:bg-card",
            )}
          >
            <img
              src="/bots/orb-cream.png"
              alt=""
              className="size-5 drop-shadow-[0_1px_3px_rgba(0,0,0,0.55)]"
            />
            Get Grokoholic
          </button>
        </div>
      </div>
    </header>
    {createOrigin ? (
      <ExpandedCreate origin={createOrigin} onClose={() => setCreateOrigin(null)} />
    ) : null}
    {getOrigin ? (
      <ExpandedGet origin={getOrigin} onClose={() => setGetOrigin(null)} />
    ) : null}
    </>
  );
}

function CatalogStatus({ forest }: { forest?: boolean }) {
  const state = useCatalog();
  if (state.status !== "ready") return null;
  if (state.via === "live" && !state.stale) return null;
  const when = state.fetchedAt || state.catalog.generatedAt;
  const baked = bakeLabel(when);
  return (
    <span
      title={baked ? `Snapshot · ${baked}` : "Snapshot"}
      className={cn(
        "hidden text-xs sm:inline",
        forest ? "text-[#f3ece2]/70" : "text-muted-foreground",
      )}
    >
      Snapshot{baked ? ` · ${baked}` : ""}
    </span>
  );
}

function bakeLabel(iso: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!match) return null;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = months[Number(match[2]) - 1];
  if (!month) return null;
  return `${Number(match[3])} ${month} ${match[1]}`;
}

export function PageWrap({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("site-container py-10 sm:py-14", className)}>{children}</div>
  );
}

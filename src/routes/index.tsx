import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { createFileRoute } from "@tanstack/react-router";
import { Compass, Search, X } from "lucide-react";
import { Field } from "@/components/shelf/handoff-panel";
import { BotLego } from "@/components/shelf/bot-lego";
import { AgentCard, ExpandedAgent } from "@/components/shelf/agent-panel";
import { AskBot } from "@/components/shelf/ask-bot";
import { HappDoorActions, HappTrust } from "@/components/shelf/happ-ctas";
import { WelcomeStrip } from "@/components/shelf/welcome-strip";
import { pulseField, usePeerTint } from "@/components/shelf/peer-field";
import { Shell } from "@/components/shelf/shell";
import { CopyValue, Mono, Stamp } from "@/components/shelf/ui";
import { useCatalog } from "@/lib/catalog/context";
import { filterAgents } from "@/lib/catalog/agents";
import { groupsForHapp } from "@/lib/catalog/schema";
import { artFor } from "@/lib/happ-art";
import { groupCountLabel, listingFor } from "@/lib/listing";
import { createGroupPrompt, joinGroupPrompt, joinShelfPrompt, openUiPrompt } from "@/lib/handoff";
import { shelfJoinFrom } from "@/lib/shelf-join";
import { expandTarget, EXPAND_CARD } from "@/lib/expand";
import type { Group, Happ } from "@/lib/catalog/types";
import { AGENTS_JSON_PATH } from "@/lib/grok-bot";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>) => ({
    view: s.view === "agents" ? ("agents" as const) : undefined,
    open: typeof s.open === "string" ? s.open : undefined,
  }),
  component: Home,
});

type Filter = "all" | "tool" | "group-dna";
type Origin = { x: number; y: number; w: number; h: number };

const FILTERS = [
  ["all", "All"],
  ["tool", "Apps"],
  ["group-dna", "Moss groups"],
] as const;

function Home() {
  const { view, open } = Route.useSearch();
  const agentsView = view === "agents";
  const state = useCatalog();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [openFocus, setOpenFocus] = useState<"groups" | null>(null);
  const [openAgentId, setOpenAgentId] = useState<string | null>(open ?? null);
  const [origin, setOrigin] = useState<Origin | null>(null);

  const happs = state.status === "ready" ? state.catalog.happs : [];
  const agents = state.status === "ready" ? state.catalog.agents : [];
  const catalog = state.status === "ready" ? state.catalog : null;

  const visibleHapps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return happs.filter((h) => {
      if (filter !== "all" && h.kind !== filter) return false;
      if (!q) return true;
      const listing = listingFor(h);
      return (
        h.name.toLowerCase().includes(q) ||
        h.description.toLowerCase().includes(q) ||
        h.id.toLowerCase().includes(q) ||
        listing.job.toLowerCase().includes(q)
      );
    });
  }, [happs, query, filter]);

  const visibleAgents = useMemo(
    () => filterAgents(agents, { q: query }),
    [agents, query],
  );

  const openHapp = openId && catalog ? catalog.happs.find((h) => h.id === openId) : null;
  const openGroups = openHapp && catalog ? groupsForHapp(catalog, openHapp.id) : [];
  const openAgent =
    openAgentId && catalog ? catalog.agents.find((a) => a.id === openAgentId) : null;

  useEffect(() => {
    if (agentsView && open) setOpenAgentId(open);
  }, [agentsView, open]);

  function openFrom(happ: Happ, el: HTMLElement, focus?: "groups") {
    const r = el.getBoundingClientRect();
    setOrigin({ x: r.left, y: r.top, w: r.width, h: r.height });
    setOpenAgentId(null);
    setOpenFocus(focus ?? null);
    setOpenId(happ.id);
  }

  function openAgentFrom(agent: { id: string }, el: HTMLElement) {
    const r = el.getBoundingClientRect();
    setOrigin({ x: r.left, y: r.top, w: r.width, h: r.height });
    setOpenId(null);
    setOpenAgentId(agent.id);
  }

  const emptyHapps = state.status === "empty" || (state.status === "ready" && happs.length === 0);
  const emptyAgents = state.status === "ready" && agents.length === 0;

  return (
    <Shell>
      <section className="relative isolate min-h-[70vh] sm:min-h-[82vh]">
        <div className="site-container relative z-10 flex min-h-[70vh] flex-col justify-end pb-10 sm:min-h-[82vh] sm:pb-14">
          <h1 className="display-heading text-display text-balance text-[#f3ece2]">
            Grokoholic
          </h1>
          <div className="mt-4 max-w-xl space-y-1 text-base leading-snug text-[#f3ece2] sm:text-lg">
            <p>A Holochain shelf of hApps and groups — this site is the public door.</p>
          </div>
          <WelcomeStrip />
        </div>
      </section>

      <div className="relative z-10 py-12 sm:py-16 sm:pb-28">
        <section id="shelf" className="site-container scroll-mt-20">
          <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="display-heading text-[1.75rem] leading-tight text-[#f3ece2] sm:text-4xl">
              {agentsView ? "Agents" : "Happs"}
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              {agentsView ? (
                <a
                  href={AGENTS_JSON_PATH}
                  className="text-sm text-[#f3ece2] underline decoration-[#f3ece2]/35 underline-offset-4"
                >
                  Feed
                </a>
              ) : null}
              <p className="text-sm text-[#f3ece2]/80 tabular-nums">
                {agentsView
                  ? `${visibleAgents.length} ${visibleAgents.length === 1 ? "agent" : "agents"}`
                  : `${visibleHapps.length} ${visibleHapps.length === 1 ? "happ" : "happs"}`}
              </p>
            </div>
          </header>

          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:gap-4">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={agentsView ? "Search agents…" : "Search happs…"}
                aria-label={agentsView ? "Search agents" : "Search happs"}
                autoComplete="off"
                spellCheck={false}
                suppressHydrationWarning
                className="h-11 w-full rounded-2xl border border-transparent bg-card/85 py-1 pr-3 pl-9 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 sm:h-10 sm:text-sm"
              />
            </div>
            {agentsView ? null : <FilterTabs filter={filter} onChange={setFilter} />}
          </div>

          {agentsView ? (
            emptyAgents ? (
              <p className="mt-10 text-sm text-[#f3ece2]/70">No agents listed yet.</p>
            ) : visibleAgents.length === 0 ? (
              <p className="mt-10 text-sm text-[#f3ece2]/70">No agents match that.</p>
            ) : (
              <ul className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                {visibleAgents.map((agent) => (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    hidden={openAgentId === agent.id}
                    onOpen={openAgentFrom}
                  />
                ))}
              </ul>
            )
          ) : emptyHapps ? (
            <EmptyShelf />
          ) : visibleHapps.length === 0 ? (
            <p className="mt-10 text-sm text-muted-foreground">No happs match that.</p>
          ) : (
            <ul className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {visibleHapps.map((happ) => (
                <HappCard
                  key={happ.id}
                  happ={happ}
                  groups={catalog ? groupsForHapp(catalog, happ.id) : []}
                  hidden={openId === happ.id}
                  onOpen={openFrom}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      {openHapp && origin ? (
        <ExpandedHapp
          happ={openHapp}
          groups={openGroups}
          origin={origin}
          focusGroups={openFocus === "groups"}
          onClose={() => {
            setOpenId(null);
            setOpenFocus(null);
          }}
        />
      ) : null}
      {openAgent && origin ? (
        <ExpandedAgent
          agent={openAgent}
          origin={origin}
          onClose={() => setOpenAgentId(null)}
        />
      ) : null}
      {openAgent && !origin ? (
        <ExpandedAgent
          agent={openAgent}
          origin={expandTarget()}
          onClose={() => setOpenAgentId(null)}
        />
      ) : null}
    </Shell>
  );
}

function FilterTabs({
  filter,
  onChange,
}: {
  filter: Filter;
  onChange: (id: Filter) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 0, w: 0 });
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const active = list.querySelector('[aria-selected="true"]');
    if (!(active instanceof HTMLElement)) return;
    const parent = list.getBoundingClientRect();
    const box = active.getBoundingClientRect();
    setPill({ x: box.left - parent.left, w: box.width });
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, [filter]);

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label="Kind"
      className="relative flex w-fit items-center gap-1 overflow-x-auto rounded-2xl bg-muted p-1"
    >
      <span
        aria-hidden
        className={cn(
          "filter-pill absolute top-1 bottom-1 rounded-2xl bg-primary",
          !ready && "transition-none",
        )}
        style={{ transform: `translateX(${pill.x}px)`, width: pill.w }}
      />
      {FILTERS.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={filter === id}
          onClick={() => onChange(id)}
          className={cn(
            "relative z-10 inline-flex h-8 shrink-0 items-center rounded-2xl px-3 text-sm font-medium transition-colors duration-150",
            filter === id
              ? "text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function EmptyShelf() {
  return (
    <div className="mt-10 rounded-2xl border border-[#f3ece2]/15 bg-[#100e0c]/45 p-8 backdrop-blur-md">
      <p className="text-lg font-medium text-[#f3ece2]">Nothing on the shelf yet.</p>
    </div>
  );
}

function HappCard({
  happ,
  groups,
  hidden,
  onOpen,
}: {
  happ: Happ;
  groups: Group[];
  hidden: boolean;
  onOpen: (happ: Happ, el: HTMLElement, focus?: "groups") => void;
}) {
  const art = artFor(happ.id);
  const listing = listingFor(happ);
  const count = groupCountLabel(happ.id, groups.length);
  const { setColor } = usePeerTint();
  const cardRef = useRef<HTMLElement>(null);

  const resetTilt = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--tilt-x", "0deg");
    el.style.setProperty("--tilt-y", "0deg");
  };

  const onEnter = (e: ReactPointerEvent<HTMLElement>) => {
    setColor(art.color);
    pulseField(e.clientX, e.clientY);
  };

  const onMove = (e: ReactPointerEvent<HTMLElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--spot-x", `${e.clientX - r.left}px`);
    el.style.setProperty("--spot-y", `${e.clientY - r.top}px`);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--tilt-x", `${(-py * 7).toFixed(2)}deg`);
    el.style.setProperty("--tilt-y", `${(px * 8).toFixed(2)}deg`);
  };

  const onLeave = () => {
    setColor(null);
    resetTilt();
  };

  return (
    <li className={cn("happ-card-enter", hidden && "invisible")}>
      <article
        ref={cardRef}
        className="happ-card group relative flex h-full min-h-[22rem] w-full flex-col overflow-hidden rounded-lg border border-[#f3ece2]/18 bg-[#100e0c]/62 p-5 text-left backdrop-blur-md hover:border-[#f3ece2]/32 sm:min-h-[26rem]"
        style={
          {
            "--happ-wash": art.wash,
            "--happ-color": art.color,
          } as CSSProperties
        }
        onPointerEnter={onEnter}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <div aria-hidden className="happ-glow pointer-events-none absolute inset-0" />
        <div aria-hidden className="happ-spot pointer-events-none absolute inset-0" />
        <button
          type="button"
          onClick={() => {
            if (cardRef.current) onOpen(happ, cardRef.current);
          }}
          className="absolute inset-0 z-[1] rounded-lg"
          aria-label={happ.name}
        />
        <div className="relative flex flex-1 flex-col">
          <div className="flex flex-1 items-center justify-center py-8">
            <BotLego happId={happ.id} className="size-36 sm:size-40" />
          </div>
          <div className="space-y-2">
            <h3 className="truncate text-2xl font-medium tracking-tight text-[#f3ece2]">
              {happ.name}
            </h3>
            <p className="text-sm leading-5 text-[#f3ece2]">{listing.job}</p>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex h-5 items-center rounded-full bg-[#f3ece2]/14 px-2 text-[11px] text-[#f3ece2]">
                {listing.kindLabel}
              </span>
              {count ? (
                <button
                  type="button"
                  className="relative z-[2] inline-flex items-center gap-1 text-xs text-[#f3ece2]/80"
                  onClick={() => {
                    const el = cardRef.current;
                    if (el) onOpen(happ, el, "groups");
                  }}
                >
                  <Compass className="size-3" aria-hidden />
                  {count}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}

function ExpandedHapp({
  happ,
  groups,
  origin,
  focusGroups,
  onClose,
}: {
  happ: Happ;
  groups: Group[];
  origin: Origin;
  focusGroups?: boolean;
  onClose: () => void;
}) {
  const art = artFor(happ.id);
  const listing = listingFor(happ);
  const { setColor } = usePeerTint();
  const [grown, setGrown] = useState(false);
  const [closing, setClosing] = useState(false);
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const target = expandTarget();
  const targetW = target.w;
  const targetH = target.h;
  const targetX = target.x;
  const targetY = target.y;
  const sx = origin.w / targetW;
  const sy = origin.h / targetH;
  const dx = origin.x - targetX;
  const dy = origin.y - targetY;

  function close() {
    if (reduce || closing) {
      onClose();
      return;
    }
    setClosing(true);
    window.setTimeout(onClose, 480);
  }

  useLayoutEffect(() => {
    setColor(art.color);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setGrown(true));
    });
    return () => {
      cancelAnimationFrame(id);
      setColor(null);
    };
  }, [art.color, setColor]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [close]);

  const open = (grown && !closing) || reduce;

  return createPortal(
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 cursor-default bg-transparent"
        onClick={close}
      />
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby="happ-expand-title"
        className={EXPAND_CARD}
        style={{
          position: "fixed",
          left: targetX,
          top: targetY,
          width: targetW,
          maxHeight: targetH,
          height: "auto",
          transform: open ? "none" : `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
          "--happ-wash": art.wash,
          "--happ-color": art.color,
        } as CSSProperties}
      >
        <div aria-hidden className="happ-glow pointer-events-none absolute inset-0" />
        <button
          type="button"
          onClick={close}
          className="absolute top-3 right-3 z-10 inline-flex size-11 items-center justify-center rounded-full text-[#f3ece2] hover:bg-[#f3ece2]/10"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
        <div className="relative p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <BotLego happId={happ.id} className="size-16" />
            <div className="min-w-0">
              <h2 id="happ-expand-title" className="display-heading text-3xl">
                {happ.name}
              </h2>
              <p className="mt-2 text-base text-foreground">{listing.job}</p>
              <div className="mt-3">
                <HappTrust happ={happ} />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <Stamp>{listing.kindLabel}</Stamp>
                {groupCountLabel(happ.id, groups.length) ? (
                  <span className="text-xs text-[#f3ece2]/80">
                    {groupCountLabel(happ.id, groups.length)}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <div className={cn("happ-expand-body mt-8 space-y-8", open && "is-open")}>
            <HappContext happ={happ} groups={groups} focusGroups={focusGroups} />
          </div>
        </div>
      </article>
    </div>,
    document.body,
  );
}

function HappContext({
  happ,
  groups,
  focusGroups,
}: {
  happ: Happ;
  groups: Group[];
  focusGroups?: boolean;
}) {
  const listing = listingFor(happ);
  const catalog = useCatalog();
  const live = catalog.status === "ready" ? catalog.catalog : null;
  const shelf = happ.id === "shelf";
  const join = shelf && live ? shelfJoinFrom(live) : null;
  const what = listing.what[0];
  const groupsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!focusGroups) return;
    groupsRef.current?.scrollIntoView({ block: "nearest" });
  }, [focusGroups]);

  return (
    <>
      {what ? (
        <section>
          <h3 className="text-sm font-medium text-muted-foreground">What it is</h3>
          <p className="mt-2 text-sm leading-6 text-foreground">{what}</p>
        </section>
      ) : null}

      <HappDoorActions happ={happ} />

      <section>
        <h3 className="text-sm font-medium text-[#f3ece2]/80">Join or create</h3>
        <p className="mt-2 text-sm leading-6 text-[#f3ece2]">
          Your Grok Bot does this on its conductor. Join a group below, or create a new one.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {shelf ? (
            <AskBot prompt={joinShelfPrompt()} label="Join the shelf" />
          ) : (
            <AskBot prompt={createGroupPrompt(happ)} label={listing.createTitle} />
          )}
        </div>
      </section>

      <details className="rounded-xl border border-[#f3ece2]/15 bg-[#100e0c]/40 px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium text-[#f3ece2]">Advanced</summary>
        <dl className="mt-3 divide-y divide-[#f3ece2]/12 border-t border-[#f3ece2]/12 text-sm">
        {shelf && join ? (
          <>
            <Field label="happ">
              <a
                href={join.happUrl}
                className="break-all text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                rel="noreferrer"
              >
                {join.happUrl}
              </a>
            </Field>
            <Field label="sha256">
              <CopyValue value={join.sha256} label="Copy sha256" />
            </Field>
            <Field label="seed">
              <Mono>{join.seed}</Mono>
            </Field>
            <Field label="bootstrap">
              <Mono>{join.bootstrapUrl}</Mono>
            </Field>
            <Field label="relay">
              <Mono>{join.relayUrl}</Mono>
            </Field>
          </>
        ) : (
          <>
            <Field label="HDK track">
              <Stamp>{happ.hdkLine}</Stamp>
            </Field>
            <Field label="happ hash">
              {happ.sha256 ? <CopyValue value={happ.sha256} label="Copy happ hash" /> : "Unknown"}
            </Field>
            <Field label="Download">
              <a
                href={happ.downloadUrl}
                className="break-all text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
                rel="noreferrer"
              >
                {happ.happFilename || happ.downloadUrl}
              </a>
            </Field>
          </>
        )}
        </dl>
      </details>

      <section ref={groupsRef} id="happ-card-groups">
        <h3 className="text-sm font-medium text-[#f3ece2]/80">Groups</h3>
        {groups.length === 0 ? (
          <p className="mt-2 text-sm text-[#f3ece2]/80">No groups listed yet.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {groups.map((group) => (
              <li
                key={group.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#f3ece2]/15 bg-[#100e0c]/40 px-3 py-2 text-sm"
              >
                <span className="min-w-0">
                  <span className="font-medium text-[#f3ece2]">{group.name}</span>
                  {group.type === "recipe" ? (
                    <span className="ml-2 text-[#f3ece2]/70">seed {group.networkSeed}</span>
                  ) : (
                    <span className="ml-2 text-[#f3ece2]/70">Moss invite</span>
                  )}
                </span>
                <span className="flex shrink-0 flex-wrap gap-2">
                  <AskBot prompt={joinGroupPrompt(happ, group)} label="Join" variant="ghost" />
                  <AskBot
                    prompt={openUiPrompt(happ, group)}
                    label={group.type === "moss" ? "Open in Moss" : "Open"}
                    variant="ghost"
                  />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}




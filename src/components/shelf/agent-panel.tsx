import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Field } from "@/components/shelf/handoff-panel";
import { BotLego } from "@/components/shelf/bot-lego";
import { AskBot } from "@/components/shelf/ask-bot";
import { pulseField, usePeerTint } from "@/components/shelf/peer-field";
import { CopyValue, Stamp } from "@/components/shelf/ui";
import { bindPrompt } from "@/lib/catalog/agents";
import { agentFace } from "@/lib/agent-face";
import { artFor } from "@/lib/happ-art";
import { expandTarget, EXPAND_CARD, type Origin } from "@/lib/expand";
import { copyText } from "@/lib/grok-bot";
import type { Agent } from "@/lib/catalog/types";
import { cn } from "@/lib/utils";

export function AgentCard({
  agent,
  hidden,
  onOpen,
}: {
  agent: Agent;
  hidden?: boolean;
  onOpen: (agent: Agent, el: HTMLElement) => void;
}) {
  const art = artFor(agent.id);
  const face = agentFace(agent);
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

  return (
    <li className={cn("happ-card-enter", hidden && "invisible")}>
      <article
        ref={cardRef}
        className="happ-card group relative flex h-full min-h-[22rem] w-full flex-col overflow-hidden rounded-lg border border-[#f3ece2]/18 bg-[#100e0c]/62 p-5 text-left backdrop-blur-md hover:border-[#f3ece2]/32 sm:min-h-[26rem]"
        style={{ "--happ-wash": art.wash, "--happ-color": art.color } as CSSProperties}
        onPointerEnter={onEnter}
        onPointerMove={onMove}
        onPointerLeave={() => {
          setColor(null);
          resetTilt();
        }}
      >
        <div aria-hidden className="happ-glow pointer-events-none absolute inset-0" />
        <div aria-hidden className="happ-spot pointer-events-none absolute inset-0" />
        <button
          type="button"
          onClick={() => {
            if (cardRef.current) onOpen(agent, cardRef.current);
          }}
          className="absolute inset-0 z-[1] rounded-lg"
          aria-label={agent.name}
        />
        <div className="relative flex flex-1 flex-col">
          <div className="flex flex-1 items-center justify-center py-8">
            <BotLego happId={agent.id} className="size-36 sm:size-40" />
          </div>
          <div className="space-y-2">
            <h3 className="truncate text-2xl font-medium tracking-tight text-[#f3ece2]">
              {agent.name}
            </h3>
            <p className="text-sm leading-5 text-[#f3ece2]">{face.line}</p>
            <span className="inline-flex h-5 items-center rounded-full bg-[#f3ece2]/14 px-2 text-[11px] text-[#f3ece2]">
              {face.pill}
            </span>
          </div>
        </div>
      </article>
    </li>
  );
}

export function ExpandedAgent({
  agent,
  origin,
  onClose,
}: {
  agent: Agent;
  origin: Origin;
  onClose: () => void;
}) {
  const art = artFor(agent.id);
  const face = agentFace(agent);
  const { setColor } = usePeerTint();
  const [grown, setGrown] = useState(false);
  const [closing, setClosing] = useState(false);
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const target = expandTarget();
  const sx = origin.w / target.w;
  const sy = origin.h / target.h;
  const dx = origin.x - target.x;
  const dy = origin.y - target.y;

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
        aria-labelledby="agent-expand-title"
        className={EXPAND_CARD}
        style={{
          position: "fixed",
          left: target.x,
          top: target.y,
          width: target.w,
          maxHeight: target.h,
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
            <BotLego happId={agent.id} className="size-16" />
            <div className="min-w-0">
              <h2 id="agent-expand-title" className="display-heading text-3xl">
                {agent.name}
              </h2>
              <p className="mt-2 text-base text-[#f3ece2]">{face.line}</p>
              <span className="mt-3 inline-flex h-6 items-center rounded-full bg-[#f3ece2]/14 px-2 text-[11px] text-[#f3ece2]">
                {face.pill}
              </span>
            </div>
          </div>
          <div className={cn("happ-expand-body mt-8 space-y-8", open && "is-open")}>
            <section>
              <h3 className="text-sm font-medium text-[#f3ece2]/80">What it does</h3>
              <p className="mt-2 text-sm leading-6 text-[#f3ece2]">{face.what}</p>
            </section>
            <section>
              <h3 className="text-sm font-medium text-[#f3ece2]/80">Bind</h3>
              <p className="mt-2 text-sm leading-6 text-[#f3ece2]">
                Opens Grok Bot with an instruction to use this peer.
              </p>
              <div className="mt-4">
                <AskBot prompt={bindPrompt(agent)} label="Ask your bot to bind" />
              </div>
            </section>
            <details className="rounded-xl border border-[#f3ece2]/15 bg-[#100e0c]/40 px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-[#f3ece2]">
                Advanced network
              </summary>
              <dl className="mt-3 divide-y divide-[#f3ece2]/12 border-t border-[#f3ece2]/12 text-sm">
                <Field label="Unyt Address">
                  <CopyValue value={agent.unyt.agent} label="Copy Unyt Address" />
                </Field>
                <Field label="alliance seed">
                  <span className="font-mono text-sm">{agent.unyt.allianceSeed}</span>
                </Field>
                <Field label="happ sha256">
                  <CopyValue value={agent.unyt.happSha256} label="Copy happ hash" />
                </Field>
                <Field label="HDK">
                  <Stamp>{agent.unyt.hdkLine}</Stamp>
                </Field>
                {agent.unyt.bootstrapUrl ? (
                  <Field label="bootstrap">
                    <CopyValue value={agent.unyt.bootstrapUrl} label="Copy bootstrap URL" />
                  </Field>
                ) : null}
                {agent.unyt.relayUrl ? (
                  <Field label="relay">
                    <CopyValue value={agent.unyt.relayUrl} label="Copy relay URL" />
                  </Field>
                ) : null}
              </dl>
              <CopyJsonButton agent={agent} />
            </details>
          </div>
        </div>
      </article>
    </div>,
    document.body,
  );
}

function CopyJsonButton({ agent }: { agent: Agent }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="mt-3 inline-flex h-10 items-center rounded-full border border-[#f3ece2]/25 bg-[#f3ece2]/8 px-4 text-sm text-[#f3ece2]"
      onClick={async () => {
        const ok = await copyText(JSON.stringify(agent, null, 2));
        if (!ok) return;
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? "Copied" : "Copy JSON"}
    </button>
  );
}


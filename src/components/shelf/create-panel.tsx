import { useEffect, useLayoutEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Hammer, ListPlus, X } from "lucide-react";
import { HandoffPanel } from "@/components/shelf/handoff-panel";
import { HDK_LINE } from "@/lib/catalog/config";
import { useCatalog } from "@/lib/catalog/context";
import { compileHappPrompt, listHappPrompt } from "@/lib/handoff";
import { expandTarget, EXPAND_CARD } from "@/lib/expand";
import { cn } from "@/lib/utils";

type Origin = { x: number; y: number; w: number; h: number };

export function CreateBody() {
  const state = useCatalog();
  const line = state.status === "ready" ? state.catalog.hdkLine : HDK_LINE;
  return (
    <>
      <h2 id="create-expand-title" className="display-heading text-3xl">
        Put a happ on the shelf
      </h2>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Two ways. You already have a file, or you want a new app built.
      </p>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <section className="space-y-3 rounded-2xl border border-border bg-background/70 p-5">
          <div className="flex items-center gap-2">
            <ListPlus className="size-4 text-muted-foreground" aria-hidden />
            <h3 className="text-lg font-medium">List a finished happ</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="text-foreground">When:</span> you have a .happ on the current
            Holochain line
          </p>
          <p className="text-sm text-muted-foreground">
            <span className="text-foreground">Use:</span> someone else compiled it; you
            want it joinable here
          </p>
          <HandoffPanel prompt={listHappPrompt(line)} />
        </section>
        <section className="space-y-3 rounded-2xl border border-border bg-background/70 p-5">
          <div className="flex items-center gap-2">
            <Hammer className="size-4 text-muted-foreground" aria-hidden />
            <h3 className="text-lg font-medium">Compile a happ</h3>
          </div>
          <p className="text-sm text-muted-foreground">
            <span className="text-foreground">When:</span> you want a brand-new Holochain
            app (chat, board, list, …)
          </p>
          <p className="text-sm text-muted-foreground">
            <span className="text-foreground">Use:</span> tell your Grokoholic bot what the
            app should do. It builds the .happ where it runs, then adds it to the public
            shelf so others can find and join it.
          </p>
          <p className="text-sm text-[#f3ece2]/80">
            Describe a new app to your Grokoholic. It builds the happ and puts it on the
            shelf.
          </p>
          <p className="text-sm text-muted-foreground">
            <span className="text-foreground">Example:</span> A shared shopping list for one
            group.
          </p>
          <HandoffPanel prompt={compileHappPrompt(line)} />
        </section>
      </div>
    </>
  );
}

export function ExpandedCreate({
  origin,
  onClose,
}: {
  origin: Origin;
  onClose: () => void;
}) {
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
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setGrown(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);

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
  }, [closing, reduce]);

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
        aria-labelledby="create-expand-title"
        className={EXPAND_CARD}
        style={{
          position: "fixed",
          left: targetX,
          top: targetY,
          width: targetW,
          maxHeight: targetH,
          height: "auto",
          transform: open ? "none" : `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`,
        } as CSSProperties}
      >
        <button
          type="button"
          onClick={close}
          className="absolute top-3 right-3 z-10 inline-flex size-11 items-center justify-center rounded-full text-[#f3ece2] hover:bg-[#f3ece2]/10"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
        <div className={cn("relative p-6 sm:p-8", open && "happ-expand-body is-open")}>
          <CreateBody />
        </div>
      </article>
    </div>,
    document.body,
  );
}

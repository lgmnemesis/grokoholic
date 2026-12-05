import { useEffect, useLayoutEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { BotBody } from "@/components/shelf/bot-body";
import { expandTarget, EXPAND_CARD } from "@/lib/expand";
import { cn } from "@/lib/utils";

type Origin = { x: number; y: number; w: number; h: number };

export function ExpandedGet({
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
        aria-labelledby="get-expand-title"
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
          <BotBody />
        </div>
      </article>
    </div>,
    document.body,
  );
}

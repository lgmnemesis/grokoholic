import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { copyText, grokBotUrl, openGrokBot } from "@/lib/grok-bot";
import { cn } from "@/lib/utils";

export function AskBot({
  prompt,
  label,
  variant = "primary",
}: {
  prompt: string;
  label: string;
  variant?: "primary" | "ghost";
}) {
  const [bubble, setBubble] = useState<"copied" | "failed" | null>(null);
  const url = grokBotUrl(prompt);

  useEffect(() => {
    if (!bubble) return;
    const id = window.setTimeout(() => setBubble(null), 3200);
    return () => window.clearTimeout(id);
  }, [bubble]);

  return (
    <>
      <a
        href={url}
        onClick={(e) => {
          e.preventDefault();
          void (async () => {
            const ok = await copyText(prompt);
            openGrokBot(url);
            setBubble(ok ? "copied" : "failed");
          })();
        }}
        className={cn(
          "inline-flex h-11 min-h-11 items-center justify-center rounded-full px-4 text-sm font-medium no-underline",
          variant === "primary"
            ? "bg-primary text-primary-foreground hover:bg-primary/80"
            : "border border-[#f3ece2]/30 bg-[#f3ece2]/10 text-[#f3ece2] hover:bg-[#f3ece2]/16",
        )}
      >
        {label}
      </a>
      {bubble ? (
        <ClipboardBubble
          text={
            bubble === "copied"
              ? "Copied to clipboard — paste in Grok Bot"
              : "Grok Bot opened — copy the instruction and paste it"
          }
        />
      ) : null}
    </>
  );
}

function ClipboardBubble({ text }: { text: string }) {
  if (typeof document === "undefined") return null;
  return createPortal(
    <div role="status" className="clipboard-bubble">
      {text}
    </div>,
    document.body,
  );
}

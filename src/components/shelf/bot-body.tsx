import { useState } from "react";
import { Copy } from "lucide-react";
import { SecondaryButton } from "@/components/shelf/ui";
import { AGENTS_JSON_URL, XAI_BOT_URL, copyText, grokBotAddUrl, openGrokBot } from "@/lib/grok-bot";

export function BotBody() {
  return (
    <>
      <img src="/bots/orb-cream.png" alt="" className="size-16" />
      <h2 id="get-expand-title" className="display-heading mt-4 text-3xl">
        Grokoholic
      </h2>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {["Own conductor", "Always-on peer", "Joins the shelf"].map((pill) => (
          <li
            key={pill}
            className="inline-flex h-7 items-center rounded-full bg-[#f3ece2]/12 px-2.5 text-[11px] text-[#f3ece2]"
          >
            {pill}
          </li>
        ))}
      </ul>
      <div className="mt-4 max-w-xl space-y-3 text-[15px] leading-6 text-[#f3ece2]">
        <p>Grokoholic is a Holochain peer that runs with your Grok Bot.</p>
        <p>
          When you add it, the bot installs and manages its own Holochain conductor — a real runtime
          that can stay up, join the public shelf, and talk to hApps and other agents.
        </p>
        <p>
          This website is only the door. It does not run Holochain and does not keep your peer
          online — your bot does.
        </p>
        <p className="text-[#f3ece2]/80">Made by users for Grok Bot — not an xAI product.</p>
        <p className="text-sm text-[#f3ece2]/80">
          Agents can read the shelf at{" "}
          <a
            href={AGENTS_JSON_URL}
            className="break-all text-[#f3ece2] underline decoration-[#f3ece2]/35 underline-offset-4"
          >
            {AGENTS_JSON_URL}
          </a>
          .
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        <a
          href={grokBotAddUrl()}
          onClick={(e) => {
            e.preventDefault();
            openGrokBot(grokBotAddUrl());
          }}
          className="inline-flex h-11 min-h-11 items-center justify-center gap-1.5 rounded-full bg-primary px-5 text-[15px] font-medium text-primary-foreground no-underline transition-[background-color,transform] duration-150 hover:bg-primary/80 active:translate-y-px"
        >
          Add to Grok Bot
        </a>
        <CopyButton label="Copy x.ai link" value={XAI_BOT_URL} />
      </div>
    </>
  );
}

function CopyButton({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <SecondaryButton
      type="button"
      onClick={async () => {
        const ok = await copyText(value);
        if (!ok) return;
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1500);
      }}
    >
      <Copy className="size-3.5" aria-hidden />
      {copied ? "Copied" : label}
    </SecondaryButton>
  );
}

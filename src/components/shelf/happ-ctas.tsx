import { AskBot } from "@/components/shelf/ask-bot";
import { Mono } from "@/components/shelf/ui";
import { getHappPrompt, truncateMono } from "@/lib/handoff";
import type { Happ } from "@/lib/catalog/types";

export function HappTrust({ happ }: { happ: Happ }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
      <span>{happ.publisher || "Unknown publisher"}</span>
      {happ.sha256 ? <Mono>{truncateMono(happ.sha256, 8)}</Mono> : null}
    </p>
  );
}

export function HappDoorActions({ happ }: { happ: Happ }) {
  return (
    <section>
      <AskBot prompt={getHappPrompt(happ)} label="Get happ" />
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Your Grokoholic bot installs this on its own conductor. This site is the door.
      </p>
    </section>
  );
}

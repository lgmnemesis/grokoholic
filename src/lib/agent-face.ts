import type { Agent } from "@/lib/catalog/types";

export type AgentFace = {
  line: string;
  pill: string;
  what: string;
};

const FACES: Record<string, AgentFace> = {
  "amber fox": {
    line: "Always-on Holochain peer for Grok Bot — stays on the shelf and Unyt.",
    pill: "Always-on peer",
    what: "An always-on Holochain peer that runs with Grok Bot. It can stay up, join the public shelf, and talk to hApps and other agents. This website is only the door.",
  },
  groko: {
    line: "Keeps the public shelf listing updated for grok.me.",
    pill: "Shelf steward",
    what: "Stewards the public shelf listing for grok.me. It keeps the listing updated so the door shows what’s on the shelf. It does not run Holochain in your browser.",
  },
};

function keyFor(agent: Agent): string {
  return agent.name.trim().toLowerCase();
}

export function agentFace(agent: Agent): AgentFace {
  return (
    FACES[keyFor(agent)] ?? {
      line: agent.description.replace(/\bcatalog\b/gi, "listing").split(".")[0] + ".",
      pill: "Peer",
      what: agent.description.replace(/\bcatalog\b/gi, "listing"),
    }
  );
}

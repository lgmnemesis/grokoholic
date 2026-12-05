import type { Agent } from "./types";

export const AGENT_CARD_TYPE = "https://grokoholic.grok.me/agent-card-v1";

export type AgentFilter = {
  q?: string;
  publisher?: string;
  trust?: string;
  seed?: string;
};

export function findAgent(agents: Agent[], id: string): Agent | undefined {
  return agents.find((agent) => agent.id === id);
}

export function filterAgents(agents: Agent[], filter: AgentFilter): Agent[] {
  const q = filter.q?.trim().toLowerCase() ?? "";
  const publisher = filter.publisher?.trim().toLowerCase() ?? "";
  const trust = filter.trust?.trim().toLowerCase() ?? "";
  const seed = filter.seed?.trim().toLowerCase() ?? "";
  return agents.filter((agent) => {
    if (q) {
      const hay = `${agent.id} ${agent.name} ${agent.description} ${agent.publisher}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (publisher && agent.publisher.toLowerCase() !== publisher) return false;
    if (trust && !agent.supportedTrust.some((tag) => tag.toLowerCase() === trust)) return false;
    if (seed && agent.unyt.allianceSeed.toLowerCase() !== seed) return false;
    return true;
  });
}

/** uhCAk + first 8 of the payload + last 4. */
export function truncateUnytAddress(addr: string): string {
  if (addr.startsWith("uhCAk") && addr.length > 17) {
    const rest = addr.slice(5);
    return `uhCAk${rest.slice(0, 8)}…${rest.slice(-4)}`;
  }
  if (addr.length <= 12) return addr;
  return `${addr.slice(0, 8)}…${addr.slice(-4)}`;
}

export function bindPrompt(agent: Agent): string {
  return `Bind to this Grokoholic agent card.
type: ${AGENT_CARD_TYPE}
id: ${agent.id}
unyt.agent: ${agent.unyt.agent}
unyt.allianceSeed: ${agent.unyt.allianceSeed}
unyt.happSha256: ${agent.unyt.happSha256}
Join that Unyt alliance on your conductor if needed, then use get_agent_state / request / pay against that Address.
Do not copy anyone's Lair.
`;
}

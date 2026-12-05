import { agentFace } from "@/lib/agent-face";
import { AGENT_CARD_TYPE, bindPrompt, filterAgents, findAgent } from "./agents";
import { jsonBody, notFoundJson, resolveCatalog } from "./serve.server";
import type { Agent } from "./types";

const ORIGIN = "https://grokoholic.grok.me";

function publicAgent(agent: Agent) {
  const face = agentFace(agent);
  return {
    type: agent.type,
    id: agent.id,
    name: agent.name,
    role: face.pill,
    description: face.line,
    publisher: agent.publisher,
    tags: agent.supportedTrust,
    unyt: {
      agent: agent.unyt.agent,
      allianceSeed: agent.unyt.allianceSeed,
      happSha256: agent.unyt.happSha256,
      hdkLine: agent.unyt.hdkLine,
      role: agent.unyt.role,
      bootstrapUrl: agent.unyt.bootstrapUrl,
      relayUrl: agent.unyt.relayUrl,
    },
    services: agent.services,
    supportedTrust: agent.supportedTrust,
    bind_prompt: bindPrompt(agent),
    href: `${ORIGIN}/?view=agents&open=${encodeURIComponent(agent.id)}`,
    card: `${ORIGIN}/api/agents/${encodeURIComponent(agent.id)}`,
  };
}

export async function agentsListBody(request: Request): Promise<Response> {
  const { catalog } = await resolveCatalog();
  const url = new URL(request.url);
  const agents = filterAgents(catalog.agents, {
    q: url.searchParams.get("q") ?? "",
    publisher: url.searchParams.get("publisher") ?? "",
    trust: url.searchParams.get("trust") ?? "",
    seed: url.searchParams.get("seed") ?? "",
  });
  return jsonBody({
    schema: AGENT_CARD_TYPE,
    version: "1",
    generated_at: catalog.generatedAt,
    agents: agents.map((agent) => publicAgent(agent)),
  });
}

export async function agentCardBody(id: string): Promise<Response> {
  const { catalog } = await resolveCatalog();
  const agent = findAgent(catalog.agents, id);
  if (!agent) return notFoundJson();
  return jsonBody(publicAgent(agent));
}

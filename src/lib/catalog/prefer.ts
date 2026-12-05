import type { Catalog } from "./types";

function generatedAtMs(catalog: Catalog): number {
  const ms = Date.parse(catalog.generatedAt);
  return Number.isNaN(ms) ? 0 : ms;
}

function covers(keep: Catalog, incoming: Catalog): boolean {
  const happIds = new Set(incoming.happs.map((happ) => happ.id));
  const groupKeys = new Set(incoming.groups.map((group) => `${group.happId}\0${group.id}`));
  const agentIds = new Set(incoming.agents.map((agent) => agent.id));
  for (const happ of keep.happs) {
    if (!happIds.has(happ.id)) return false;
  }
  for (const group of keep.groups) {
    if (!groupKeys.has(`${group.happId}\0${group.id}`)) return false;
  }
  for (const agent of keep.agents) {
    if (!agentIds.has(agent.id)) return false;
  }
  return true;
}

/** Keep the loader catalog when a live GET is older or missing items we already have. */
export function preferCatalog(keep: Catalog, incoming: Catalog): Catalog {
  if (generatedAtMs(incoming) < generatedAtMs(keep)) return keep;
  if (!covers(keep, incoming)) return keep;
  return incoming;
}

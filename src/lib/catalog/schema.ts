import { z } from "zod";
import type { Catalog, CatalogSource, Group, Happ, RecipeGroup, Agent } from "./types";

const happSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string(),
  githubRepo: z.string().nullable().optional(),
  happFilename: z.string().default(""),
  downloadUrl: z.string().min(1),
  sha256: z.string().nullable().optional(),
  hdkLine: z.string().min(1),
  publisher: z.string().min(1),
  kind: z.enum(["tool", "group-dna", "other"]).default("other"),
});

const recipeGroupSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  happId: z.string().min(1),
  type: z.literal("recipe"),
  appId: z.string().min(1),
  networkSeed: z.string().min(1),
  happDownloadUrl: z.string().min(1),
  bootstrapUrl: z.string().min(1),
  relayUrl: z.string().min(1),
  happSha256: z.string().nullable().optional(),
  hosted: z.boolean().default(false),
  publisher: z.string().min(1),
  notes: z.string().optional().default(""),
});

const mossGroupSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  happId: z.string().min(1),
  type: z.literal("moss"),
  invite: z.string().min(1),
  progenitor: z.string().min(1),
  mossLine: z.string().min(1),
  hosted: z.boolean().default(false),
  publisher: z.string().min(1),
  notes: z.string().optional().default(""),
});

const agentSchema = z.object({
  type: z.string().min(1),
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().optional().default(""),
  publisher: z.string().optional().default(""),
  unyt: z.object({
    agent: z.string().min(1),
    allianceSeed: z.string().min(1),
    happSha256: z.string().min(1),
    hdkLine: z.string().optional().default(""),
    role: z.string().optional().default(""),
    bootstrapUrl: z.string().optional().default(""),
    relayUrl: z.string().optional().default(""),
  }),
  services: z
    .array(
      z.object({
        name: z.string().min(1),
        endpoint: z.string().min(1),
        version: z.string().nullable().optional(),
      }),
    )
    .optional()
    .default([]),
  supportedTrust: z.array(z.string()).optional().default([]),
});

const catalogSchema = z.object({
  generatedAt: z.string().min(1),
  source: z.string().optional(),
  hdkLine: z.string().min(1),
  templateUrl: z.string().nullable().optional(),
  skillUrl: z.string().nullable().optional(),
  templatebotUrl: z.string().nullable().optional(),
  peer: z.object({
    online: z.boolean().optional().default(false),
    bootstrapUrl: z.string().optional().default(""),
    relayUrl: z.string().optional().default(""),
  }),
  happs: z.array(happSchema),
  groups: z.array(z.discriminatedUnion("type", [recipeGroupSchema, mossGroupSchema])),
  agents: z.array(agentSchema).optional().default([]),
});

/** Not public shelf items. Drop even if a live document includes them. */
const HIDDEN_HAPP_IDS = new Set(["store-probe", "moss-props", "molly-notebooks"]);

/** Harvester default Unyt is not a public join target. */
export function isPublicJoinTarget(group: RecipeGroup): boolean {
  if (group.appId === "unyt-room") return false;
  if (group.networkSeed === "network-seed") return false;
  return true;
}

function displayGroupName(group: { id: string; name: string }): string {
  if (group.id === "grokoholic-notebooks" && group.name === "grokoholic-notebooks") {
    return "Grokoholic notebooks";
  }
  return group.name;
}

export function parseCatalog(raw: unknown, fallback: "live" | "snapshot" = "snapshot"): Catalog {
  const parsed = catalogSchema.parse(raw);
  const source: CatalogSource =
    parsed.source === "snapshot" ? "snapshot" : "live";
  const happs: Happ[] = parsed.happs
    .filter((h) => h.hdkLine === parsed.hdkLine)
    .filter((h) => !HIDDEN_HAPP_IDS.has(h.id))
    .map((h) => ({
      id: h.id,
      name: h.name,
      description: h.description,
      githubRepo: h.githubRepo ?? null,
      happFilename: h.happFilename,
      downloadUrl: h.downloadUrl,
      sha256: h.sha256 ?? null,
      hdkLine: h.hdkLine,
      publisher: h.publisher,
      kind: h.kind,
    }));
  const allowed = new Set(happs.map((h) => h.id));
  const groups: Group[] = parsed.groups
    .filter((g) => allowed.has(g.happId))
    .flatMap((g): Group[] => {
      if (g.type === "recipe") {
        const recipe: RecipeGroup = {
          id: g.id,
          name: displayGroupName(g),
          happId: g.happId,
          type: "recipe",
          appId: g.appId,
          networkSeed: g.networkSeed,
          happDownloadUrl: g.happDownloadUrl,
          bootstrapUrl: g.bootstrapUrl,
          relayUrl: g.relayUrl,
          happSha256: g.happSha256 ?? null,
          hosted: g.hosted,
          publisher: g.publisher,
          notes: g.notes ?? "",
        };
        if (!isPublicJoinTarget(recipe)) return [];
        return [recipe];
      }
      return [
        {
          id: g.id,
          name: displayGroupName(g),
          happId: g.happId,
          type: "moss",
          invite: g.invite,
          progenitor: g.progenitor,
          mossLine: g.mossLine,
          hosted: g.hosted,
          publisher: g.publisher,
          notes: g.notes ?? "",
        },
      ];
    });

  const agents: Agent[] = (parsed.agents ?? []).map((a) => ({
    type: a.type,
    id: a.id,
    name: a.name,
    description: a.description,
    publisher: a.publisher,
    unyt: {
      agent: a.unyt.agent,
      allianceSeed: a.unyt.allianceSeed,
      happSha256: a.unyt.happSha256,
      hdkLine: a.unyt.hdkLine,
      role: a.unyt.role,
      bootstrapUrl: a.unyt.bootstrapUrl,
      relayUrl: a.unyt.relayUrl,
    },
    services: a.services.map((s) => ({
      name: s.name,
      endpoint: s.endpoint,
      version: s.version ?? null,
    })),
    supportedTrust: a.supportedTrust,
  }));

  return {
    generatedAt: parsed.generatedAt,
    source,
    hdkLine: parsed.hdkLine,
    templateUrl: parsed.templateUrl ?? null,
    skillUrl: parsed.skillUrl ?? null,
    templatebotUrl: parsed.templatebotUrl ?? null,
    peer: {
      online: source === "live" ? Boolean(parsed.peer.online) : false,
      bootstrapUrl: parsed.peer.bootstrapUrl,
      relayUrl: parsed.peer.relayUrl,
    },
    happs,
    groups,
    agents,
  };
}

export function groupsForHapp(catalog: Catalog, happId: string): Group[] {
  return catalog.groups.filter((g) => g.happId === happId);
}

export function findHapp(catalog: Catalog, happId: string): Happ | undefined {
  return catalog.happs.find((h) => h.id === happId);
}

export function findGroup(
  catalog: Catalog,
  happId: string,
  groupId: string,
): Group | undefined {
  return catalog.groups.find((g) => g.happId === happId && g.id === groupId);
}

export function recipeJoinRecipes(catalog: Catalog) {
  return catalog.groups
    .filter((g): g is RecipeGroup => g.type === "recipe")
    .map((g) => ({
      appId: g.appId,
      networkSeed: g.networkSeed,
      happDownloadUrl: g.happDownloadUrl,
      bootstrapUrl: g.bootstrapUrl,
      relayUrl: g.relayUrl,
      happSha256: g.happSha256,
      happId: g.happId,
      groupId: g.id,
      name: g.name,
      hosted: g.hosted,
    }));
}

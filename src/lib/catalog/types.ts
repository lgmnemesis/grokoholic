export type HappKind = "tool" | "group-dna" | "other";
export type GroupType = "recipe" | "moss";
export type CatalogSource = "live" | "snapshot";

export type Happ = {
  id: string;
  name: string;
  description: string;
  githubRepo: string | null;
  happFilename: string;
  downloadUrl: string;
  sha256: string | null;
  hdkLine: string;
  publisher: string;
  kind: HappKind;
};

export type RecipeGroup = {
  id: string;
  name: string;
  happId: string;
  type: "recipe";
  appId: string;
  networkSeed: string;
  happDownloadUrl: string;
  bootstrapUrl: string;
  relayUrl: string;
  happSha256: string | null;
  hosted: boolean;
  publisher: string;
  notes: string;
};

export type MossGroup = {
  id: string;
  name: string;
  happId: string;
  type: "moss";
  invite: string;
  progenitor: string;
  mossLine: string;
  hosted: boolean;
  publisher: string;
  notes: string;
};

export type Group = RecipeGroup | MossGroup;

export type AgentService = {
  name: string;
  endpoint: string;
  version: string | null;
};

export type AgentUnyt = {
  agent: string;
  allianceSeed: string;
  happSha256: string;
  hdkLine: string;
  role: string;
  bootstrapUrl: string;
  relayUrl: string;
};

export type Agent = {
  type: string;
  id: string;
  name: string;
  description: string;
  publisher: string;
  unyt: AgentUnyt;
  services: AgentService[];
  supportedTrust: string[];
};

export type Catalog = {
  generatedAt: string;
  source: CatalogSource;
  hdkLine: string;
  templateUrl: string | null;
  skillUrl: string | null;
  templatebotUrl: string | null;
  peer: {
    online: boolean;
    bootstrapUrl: string;
    relayUrl: string;
  };
  happs: Happ[];
  groups: Group[];
  agents: Agent[];
};

export type CatalogState =
  | { status: "loading"; hydrated?: boolean }
  | {
      status: "ready";
      catalog: Catalog;
      via: CatalogSource;
      fetchedAt?: string;
      stale?: boolean;
      hydrated?: boolean;
    }
  | { status: "empty"; hydrated?: boolean };

export type ResolvedCatalog = {
  catalog: Catalog;
  via: CatalogSource;
  fetchedAt: string;
  stale: boolean;
};

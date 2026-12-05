import { isGrokEmbedderOrigin, isSandboxPreviewGuestHost } from "@/lib/preview-embedder-origin";
import { resolveCatalog } from "@/lib/catalog/serve.server";
import { getSql } from "@/lib/db";

export type HappDropItem = {
  url: string;
  name: string;
  publisher: string;
  createdAt: string;
};

export type RecipeGroupDropItem = {
  kind: "recipe-group";
  happId: string;
  name: string;
  seed: string;
  publisher: string;
  createdAt: string;
};

export type DropItem = HappDropItem | RecipeGroupDropItem;

export type DropsDocument = {
  generatedAt: string;
  items: DropItem[];
};

export type EnqueueResult =
  | { ok: true; status: 200 | 201; item: DropItem }
  | { ok: false; status: 400 | 429; error: string };

type HappInput = { kind: "happ"; url: string; name: string; publisher: string };
type RecipeInput = {
  kind: "recipe-group";
  happId: string;
  name: string;
  seed: string;
  publisher: string;
};
export type DropInput = HappInput | RecipeInput;

const URL_MAX = 2000;
const LABEL_MAX = 80;
const MAX_PENDING = 50;
const MAX_BYTES = 64 * 1024;
const SLUG = /^[a-z0-9-]{1,63}$/;
const BLOCKED_RECIPE_HAPPS = new Set(["unyt", "moss-group", "shelf"]);

type Row = {
  kind: string;
  url: string;
  name: string;
  publisher: string;
  happ_id: string;
  seed: string;
  created_at: unknown;
};

function iso(value: unknown): string {
  if (typeof value === "string" && value) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
  }
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
  return new Date().toISOString();
}

function isPrivateHost(host: string): boolean {
  const raw = host.trim().toLowerCase().replace(/\.+$/, "").replace(/^\[|\]$/g, "");
  if (!raw) return true;
  if (raw === "localhost" || raw.endsWith(".localhost") || raw === "0.0.0.0") return true;
  if (raw === "::1" || raw === "localhost6") return true;
  const v4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(raw);
  if (v4) {
    const a = Number(v4[1]);
    const b = Number(v4[2]);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    return false;
  }
  if (raw.includes(":")) {
    if (raw === "::1") return true;
    if (raw.startsWith("fc") || raw.startsWith("fd")) return true;
    if (raw.startsWith("fe80")) return true;
  }
  return false;
}

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function publisherOf(value: unknown): string | { error: string } {
  const publisher = asText(value);
  if (publisher.length > LABEL_MAX) return { error: "Publisher is too long." };
  if (/^grokoholic$/i.test(publisher)) return { error: "Publisher cannot be Grokoholic." };
  return publisher;
}

export function validateDrop(input: Record<string, unknown>): { ok: true; value: DropInput } | { ok: false; error: string } {
  const kind = asText(input.kind) || "happ";
  const pub = publisherOf(input.publisher);
  if (typeof pub === "object") return { ok: false, error: pub.error };

  if (kind === "recipe-group") {
    const happId = asText(input.happId);
    const name = asText(input.name);
    const seed = asText(input.seed) || name;
    if (!SLUG.test(happId)) return { ok: false, error: "happId must be a short slug." };
    if (!SLUG.test(name)) return { ok: false, error: "Name must be a short slug." };
    if (!SLUG.test(seed)) return { ok: false, error: "Seed must be a short slug." };
    if (BLOCKED_RECIPE_HAPPS.has(happId)) {
      return { ok: false, error: "This happ does not take a recipe group." };
    }
    return { ok: true, value: { kind: "recipe-group", happId, name, seed, publisher: pub } };
  }

  if (kind !== "happ") return { ok: false, error: "Unknown drop kind." };

  const url = asText(input.url);
  const name = asText(input.name);
  if (!url) return { ok: false, error: "Happ URL is required." };
  if (url.length > URL_MAX) return { ok: false, error: "URL is too long." };
  if (name.length > LABEL_MAX) return { ok: false, error: "Name is too long." };

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, error: "URL must be https." };
  }
  if (parsed.protocol !== "https:") return { ok: false, error: "URL must be https." };
  if (isPrivateHost(parsed.hostname)) {
    return { ok: false, error: "URL host cannot be local or private." };
  }
  const path = decodeURIComponent(parsed.pathname).toLowerCase();
  if (!path.endsWith(".happ")) {
    return { ok: false, error: "URL should point at a .happ file." };
  }
  return { ok: true, value: { kind: "happ", url: parsed.toString(), name, publisher: pub } };
}

export function sameOriginPost(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }
  try {
    if (originUrl.host === new URL(request.url).host) return true;
  } catch {
    /* request.url may be relative in some runtimes */
  }
  if (isGrokEmbedderOrigin(origin)) return true;
  const host = originUrl.hostname.toLowerCase();
  if (host === "grok.me" || host.endsWith(".grok.me")) return true;
  if (isSandboxPreviewGuestHost(host)) return true;
  return false;
}

function toItem(row: Row): DropItem {
  const createdAt = iso(row.created_at);
  if (row.kind === "recipe-group") {
    return {
      kind: "recipe-group",
      happId: row.happ_id,
      name: row.name ?? "",
      seed: row.seed,
      publisher: row.publisher ?? "",
      createdAt,
    };
  }
  return {
    url: row.url,
    name: row.name ?? "",
    publisher: row.publisher ?? "",
    createdAt,
  };
}

function documentOf(items: DropItem[]): DropsDocument {
  return {
    generatedAt: items.at(-1)?.createdAt ?? new Date().toISOString(),
    items,
  };
}

function byteSize(doc: DropsDocument): number {
  return Buffer.byteLength(JSON.stringify(doc), "utf8");
}

async function liveCatalog() {
  try {
    return (await resolveCatalog()).catalog;
  } catch {
    return null;
  }
}

async function pruneDrops(): Promise<void> {
  const sql = await getSql();
  await sql`delete from happ_drops where created_at < now() - interval '48 hours'`;
  const catalog = await liveCatalog();
  if (!catalog) return;
  for (const happ of catalog.happs) {
    if (happ.downloadUrl) {
      await sql`delete from happ_drops where kind = ${"happ"} and url = ${happ.downloadUrl}`;
    }
  }
  for (const group of catalog.groups) {
    if (group.type !== "recipe") continue;
    await sql`delete from happ_drops where kind = ${"recipe-group"} and happ_id = ${group.happId} and seed = ${group.networkSeed}`;
  }
}

async function pendingRows() {
  const sql = await getSql();
  return sql<Row>`
    select kind, url, name, publisher, happ_id, seed, created_at
    from happ_drops
    order by created_at asc, id asc
  `;
}

export async function listDrops(): Promise<DropsDocument> {
  await pruneDrops();
  return documentOf((await pendingRows()).map(toItem));
}

async function recipeHappOk(happId: string): Promise<string | null> {
  const catalog = await liveCatalog();
  const happ = catalog?.happs.find((item) => item.id === happId);
  if (!happ) return "Unknown happ.";
  if (happ.kind !== "tool" || BLOCKED_RECIPE_HAPPS.has(happId)) {
    return "This happ does not take a recipe group.";
  }
  return null;
}

export async function enqueueDrop(input: DropInput): Promise<EnqueueResult> {
  await pruneDrops();
  const sql = await getSql();

  if (input.kind === "recipe-group") {
    const blocked = await recipeHappOk(input.happId);
    if (blocked) return { ok: false, status: 400, error: blocked };

    const catalog = await liveCatalog();
    const listed = catalog?.groups.some(
      (group) =>
        group.type === "recipe" &&
        group.happId === input.happId &&
        group.networkSeed === input.seed,
    );
    if (listed) {
      return {
        ok: true,
        status: 200,
        item: {
          kind: "recipe-group",
          happId: input.happId,
          name: input.name,
          seed: input.seed,
          publisher: input.publisher,
          createdAt: new Date().toISOString(),
        },
      };
    }

    const existing = await sql<Row>`
      select kind, url, name, publisher, happ_id, seed, created_at
      from happ_drops
      where kind = ${"recipe-group"} and happ_id = ${input.happId} and seed = ${input.seed}
      limit 1
    `;
    if (existing[0]) return { ok: true, status: 200, item: toItem(existing[0]) };

    const current = (await pendingRows()).map(toItem);
    const next: RecipeGroupDropItem = {
      kind: "recipe-group",
      happId: input.happId,
      name: input.name,
      seed: input.seed,
      publisher: input.publisher,
      createdAt: new Date().toISOString(),
    };
    if (current.length >= MAX_PENDING || byteSize(documentOf([...current, next])) > MAX_BYTES) {
      return { ok: false, status: 429, error: "The pending queue is full." };
    }

    try {
      const rows = await sql<Row>`
        insert into happ_drops (kind, url, name, publisher, happ_id, seed)
        values (${"recipe-group"}, ${""}, ${input.name}, ${input.publisher}, ${input.happId}, ${input.seed})
        returning kind, url, name, publisher, happ_id, seed, created_at
      `;
      if (!rows[0]) throw new Error("insert failed");
      return { ok: true, status: 201, item: toItem(rows[0]) };
    } catch {
      const again = await sql<Row>`
        select kind, url, name, publisher, happ_id, seed, created_at
        from happ_drops
        where kind = ${"recipe-group"} and happ_id = ${input.happId} and seed = ${input.seed}
        limit 1
      `;
      if (again[0]) return { ok: true, status: 200, item: toItem(again[0]) };
      throw new Error("insert failed");
    }
  }

  const listed = (await liveCatalog())?.happs.some((happ) => happ.downloadUrl === input.url);
  if (listed) {
    return {
      ok: true,
      status: 200,
      item: {
        url: input.url,
        name: input.name,
        publisher: input.publisher,
        createdAt: new Date().toISOString(),
      },
    };
  }

  const existing = await sql<Row>`
    select kind, url, name, publisher, happ_id, seed, created_at
    from happ_drops
    where kind = ${"happ"} and url = ${input.url}
    limit 1
  `;
  if (existing[0]) return { ok: true, status: 200, item: toItem(existing[0]) };

  const current = (await pendingRows()).map(toItem);
  const next: HappDropItem = {
    url: input.url,
    name: input.name,
    publisher: input.publisher,
    createdAt: new Date().toISOString(),
  };
  if (current.length >= MAX_PENDING || byteSize(documentOf([...current, next])) > MAX_BYTES) {
    return { ok: false, status: 429, error: "The pending queue is full." };
  }

  try {
    const rows = await sql<Row>`
      insert into happ_drops (kind, url, name, publisher, happ_id, seed)
      values (${"happ"}, ${input.url}, ${input.name}, ${input.publisher}, ${""}, ${""})
      returning kind, url, name, publisher, happ_id, seed, created_at
    `;
    if (!rows[0]) throw new Error("insert failed");
    return { ok: true, status: 201, item: toItem(rows[0]) };
  } catch {
    const again = await sql<Row>`
      select kind, url, name, publisher, happ_id, seed, created_at
      from happ_drops
      where kind = ${"happ"} and url = ${input.url}
      limit 1
    `;
    if (again[0]) return { ok: true, status: 200, item: toItem(again[0]) };
    throw new Error("insert failed");
  }
}

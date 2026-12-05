#!/usr/bin/env node
/**
 * Rebuild public snapshot files from the live catalog when VITE_CATALOG_URL /
 * CATALOG_URL is set. Always writes source: "snapshot" and peer.online: false.
 * Stamps templateUrl from GROKOHOLIC_TEMPLATE_URL / VITE_GROKOHOLIC_TEMPLATE_URL
 * (default: the published x.ai listing). Verifies happ sha256 when downloads
 * succeed; mismatch fails the bake.
 */
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const liveUrl = String(
  process.env.VITE_CATALOG_URL || process.env.CATALOG_URL || "",
).trim();

const DEFAULT_TEMPLATE_URL = "https://x.ai/bot/_8ghtZnE1qar0A01A_fMs";

const SNAP_SRC = join(root, "src/lib/catalog/snapshot.json");
const SNAP_PUBLIC = join(root, "public/catalog.snapshot.json");
const HAPPS_JSON = join(root, "public/api/happs.json");
const GROUPS_JSON = join(root, "public/api/groups.json");
const ROOMS_JSON = join(root, "public/api/rooms.json");

async function getJson(url, ms = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: "no-store",
      headers: { Accept: "application/json", "cache-control": "no-store" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function sha256Of(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, { signal: controller.signal, redirect: "follow" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    return createHash("sha256").update(buf).digest("hex");
  } finally {
    clearTimeout(timer);
  }
}

function asText(value, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function templateUrlOf(raw) {
  const fromEnv = String(
    process.env.GROKOHOLIC_TEMPLATE_URL || process.env.VITE_GROKOHOLIC_TEMPLATE_URL || "",
  ).trim();
  if (fromEnv) return fromEnv;
  const fromRaw = asText(raw.templateUrl).trim();
  return fromRaw || DEFAULT_TEMPLATE_URL;
}

const HIDDEN_HAPP_IDS = new Set(["store-probe", "moss-props", "molly-notebooks"]);

function normalize(raw) {
  const happs = Array.isArray(raw.happs) ? raw.happs : [];
  const groups = Array.isArray(raw.groups) ? raw.groups : [];
  const hdkLine = asText(raw.hdkLine, "0.7");
  const keptHapps = happs
    .filter((h) => asText(h.hdkLine, hdkLine) === hdkLine)
    .filter((h) => !HIDDEN_HAPP_IDS.has(asText(h.id)));
  const allowed = new Set(keptHapps.map((h) => h.id));
  const keptGroups = groups
    .filter((g) => allowed.has(g.happId))
    .filter((g) => {
      if (g.type === "recipe" && (g.appId === "unyt-room" || g.networkSeed === "network-seed")) {
        return false;
      }
      return true;
    })
    .map((g) => {
      if (g.id === "grokoholic-notebooks" && g.name === "grokoholic-notebooks") {
        return { ...g, name: "Grokoholic notebooks" };
      }
      return g;
    });

  return {
    generatedAt: asText(raw.generatedAt, new Date().toISOString()),
    source: "snapshot",
    hdkLine,
    templateUrl: templateUrlOf(raw),
    skillUrl: raw.skillUrl ?? null,
    templatebotUrl: raw.templatebotUrl ?? null,
    peer: {
      online: false,
      bootstrapUrl: asText(raw.peer?.bootstrapUrl),
      relayUrl: asText(raw.peer?.relayUrl),
    },
    happs: keptHapps,
    groups: keptGroups,
    agents: Array.isArray(raw.agents) ? raw.agents : [],
  };
}

function roomsFrom(catalog) {
  return catalog.groups
    .filter((g) => g.type === "recipe")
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

function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

const existing = JSON.parse(readFileSync(SNAP_SRC, "utf8"));
let raw = existing;
if (liveUrl) {
  try {
    raw = await getJson(liveUrl, 4000);
    console.log(`[bake] live catalog from ${liveUrl}`);
  } catch (err) {
    console.warn(`[bake] live catalog failed, keeping snapshot: ${err.message}`);
  }
} else {
  console.log("[bake] no live catalog URL — normalizing on-disk snapshot");
}

const catalog = normalize(raw);

let mismatch = false;
for (const happ of catalog.happs) {
  if (!happ.sha256 || !happ.downloadUrl) continue;
  try {
    const hex = await sha256Of(happ.downloadUrl);
    if (hex !== happ.sha256) {
      console.error(`[bake] sha256 mismatch ${happ.id}: expected ${happ.sha256} got ${hex}`);
      mismatch = true;
    } else {
      console.log(`[bake] sha256 ok ${happ.id}`);
    }
  } catch (err) {
    console.warn(`[bake] could not verify ${happ.id}: ${err.message}`);
  }
}
if (mismatch) process.exit(1);

writeJson(SNAP_SRC, catalog);
writeJson(SNAP_PUBLIC, catalog);
writeJson(HAPPS_JSON, catalog.happs);
writeJson(GROUPS_JSON, catalog.groups);
writeJson(ROOMS_JSON, roomsFrom(catalog));
console.log(`[bake] wrote snapshot ${catalog.generatedAt} (${catalog.happs.length} happs, ${catalog.groups.length} groups)`);

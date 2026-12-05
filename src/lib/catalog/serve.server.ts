import {
  DEFAULT_TEMPLATE_URL,
  LIVE_CATALOG_URL,
  LIVE_TIMEOUT_MS,
  TEMPLATEBOT_URL,
  TEMPLATE_URL,
} from "./config";
import { parseCatalog } from "./schema";
import type { Catalog, ResolvedCatalog } from "./types";

let lastGood: { at: number; value: ResolvedCatalog } | null = null;
const TTL_MS = 15_000;

function emptyCatalog(): Catalog {
  return {
    generatedAt: new Date().toISOString(),
    source: "snapshot",
    hdkLine: "0.7",
    templateUrl: DEFAULT_TEMPLATE_URL,
    skillUrl: null,
    templatebotUrl: null,
    peer: { online: false, bootstrapUrl: "", relayUrl: "" },
    happs: [],
    groups: [],
    agents: [],
  };
}

function envTrim(...values: Array<string | null | undefined>): string | null {
  for (const value of values) {
    const next = String(value ?? "").trim();
    if (next) return next;
  }
  return null;
}

function overlay(catalog: Catalog, fetchedAt: string, stale: boolean): ResolvedCatalog {
  const template = envTrim(
    typeof process !== "undefined" ? process.env.GROKOHOLIC_TEMPLATE_URL : "",
    typeof process !== "undefined" ? process.env.VITE_GROKOHOLIC_TEMPLATE_URL : "",
    TEMPLATE_URL,
    catalog.templateUrl,
    DEFAULT_TEMPLATE_URL,
  );
  const skill = catalog.skillUrl;
  const templatebot = envTrim(
    typeof process !== "undefined" ? process.env.VITE_TEMPLATEBOT_URL : "",
    TEMPLATEBOT_URL,
    catalog.templatebotUrl,
  );
  const via = stale ? "snapshot" : "live";
  return {
    via,
    fetchedAt,
    stale,
    catalog: {
      ...catalog,
      source: stale ? "snapshot" : "live",
      templateUrl: template,
      skillUrl: skill,
      templatebotUrl: templatebot,
      peer: {
        ...catalog.peer,
        online: !stale && catalog.peer.online,
      },
    },
  };
}

async function getJson(url: string, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      method: "GET",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "cache-control": "no-cache",
      },
    });
    if (!res.ok) throw new Error(`catalog ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLive(): Promise<ResolvedCatalog> {
  const liveUrl = envTrim(
    typeof process !== "undefined" ? process.env.CATALOG_URL : "",
    typeof process !== "undefined" ? process.env.VITE_CATALOG_URL : "",
    LIVE_CATALOG_URL,
  );
  if (!liveUrl) throw new Error("no live catalog url");
  const fetchedAt = new Date().toISOString();
  return overlay(parseCatalog(await getJson(liveUrl, LIVE_TIMEOUT_MS), "live"), fetchedAt, false);
}

export async function resolveCatalog(): Promise<ResolvedCatalog> {
  if (lastGood && !lastGood.value.stale && Date.now() - lastGood.at < TTL_MS) {
    return lastGood.value;
  }
  try {
    const value = await fetchLive();
    lastGood = { at: Date.now(), value };
    return value;
  } catch {
    if (lastGood) {
      return { ...lastGood.value, stale: true, via: "snapshot" };
    }
    return overlay(emptyCatalog(), new Date().toISOString(), true);
  }
}

export function jsonBody(data: unknown, status = 200, contentType = "application/json; charset=utf-8"): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": contentType,
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET",
    },
  });
}

export function catalogOptions(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET",
      "access-control-max-age": "86400",
    },
  });
}

export function notFoundJson(): Response {
  return jsonBody({ error: "not_found" }, 404);
}

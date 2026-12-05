import { CATALOG_PATH, LIVE_TIMEOUT_MS, SESSION_KEY } from "./config";
import { parseCatalog } from "./schema";
import type { Catalog, CatalogSource } from "./types";

export type LoadedCatalog = {
  catalog: Catalog;
  via: CatalogSource;
  fetchedAt: string;
  stale: boolean;
};

async function getJson(url: string, timeoutMs: number): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      method: "GET",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) throw new Error(`catalog ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

type Stored = { catalog: Catalog; fetchedAt: string };

function writeLastGood(catalog: Catalog, fetchedAt: string) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ catalog, fetchedAt } satisfies Stored));
  } catch {
    /* quota */
  }
}

function readLastGood(): Stored | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Stored | Catalog;
    if (parsed && typeof parsed === "object" && "catalog" in parsed && "fetchedAt" in parsed) {
      return parsed as Stored;
    }
    if (parsed && typeof parsed === "object" && "happs" in parsed) {
      return { catalog: parsed as Catalog, fetchedAt: (parsed as Catalog).generatedAt };
    }
    return null;
  } catch {
    return null;
  }
}

export async function loadCatalog(): Promise<LoadedCatalog | null> {
  try {
    const catalog = parseCatalog(await getJson(CATALOG_PATH, LIVE_TIMEOUT_MS), "live");
    const fetchedAt = new Date().toISOString();
    writeLastGood(catalog, fetchedAt);
    const via: CatalogSource = catalog.source === "snapshot" ? "snapshot" : "live";
    return { catalog, via, fetchedAt, stale: via !== "live" };
  } catch {
    const last = readLastGood();
    if (last) {
      return {
        catalog: last.catalog,
        via: "snapshot",
        fetchedAt: last.fetchedAt,
        stale: true,
      };
    }
  }
  return null;
}


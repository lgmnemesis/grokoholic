export const HDK_LINE = "0.7";

export const LIVE_CATALOG_URL = String(import.meta.env.VITE_CATALOG_URL ?? "").trim();

export const DEFAULT_TEMPLATE_URL = "https://x.ai/bot/_8ghtZnE1qar0A01A_fMs";

export const TEMPLATE_URL =
  String(import.meta.env.VITE_GROKOHOLIC_TEMPLATE_URL ?? "").trim() || DEFAULT_TEMPLATE_URL;

export const TEMPLATEBOT_URL = String(
  import.meta.env.VITE_TEMPLATEBOT_URL ?? "",
).trim();

export const DEFAULT_COMPOSE_URL =
  "grokbot://app/v1/bot-template?id=_8ghtZnE1qar0A01A_fMs";

export const BOT_COMPOSE_URL =
  String(import.meta.env.VITE_GROK_BOT_COMPOSE_URL ?? "").trim() || DEFAULT_COMPOSE_URL;

export const SNAPSHOT_PATH = "/catalog.snapshot.json";
export const CATALOG_PATH = "/catalog.json";
export const SESSION_KEY = "grokoholic.catalog";
export const LIVE_TIMEOUT_MS = 4000;

export const CANONICAL_CATALOG_URL = "https://grokoholic.grok.me/catalog.json";

export function catalogPublicUrl(): string {
  if (LIVE_CATALOG_URL) return LIVE_CATALOG_URL;
  const pub = String(import.meta.env.VITE_PUBLIC_CATALOG_URL ?? "").trim();
  if (pub) return pub;
  return CANONICAL_CATALOG_URL;
}

export function isMossCapable(kind: string): boolean {
  return kind === "group-dna";
}

export function isRecipeCapable(kind: string): boolean {
  return kind === "tool";
}

export function isTestBootstrap(url: string): boolean {
  return /dev-test-bootstrap/i.test(url);
}

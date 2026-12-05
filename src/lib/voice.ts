export const HERO_LINES = [
  "You’ve had enough Grok. Have a happ.",
  "Don’t browse. Join something.",
  "Happs. Groups. Your bot does the rest.",
] as const;

const HERO_KEY = "grokoholic.hero";

export function readHeroIndex(): number {
  if (typeof window === "undefined") return 0;
  try {
    const i = Number(sessionStorage.getItem(HERO_KEY) || "0");
    const n = ((i % HERO_LINES.length) + HERO_LINES.length) % HERO_LINES.length;
    sessionStorage.setItem(HERO_KEY, String(n + 1));
    return n;
  } catch {
    return 0;
  }
}

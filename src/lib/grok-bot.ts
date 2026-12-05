import {
  BOT_COMPOSE_URL,
  DEFAULT_TEMPLATE_URL,
  TEMPLATE_URL,
} from "@/lib/catalog/config";

export const AGENTS_JSON_URL = "https://grokoholic.grok.me/agents.json";
export const AGENTS_JSON_PATH = "/agents.json";

export const XAI_BOT_URL = TEMPLATE_URL || DEFAULT_TEMPLATE_URL;

const COMPOSE = "grokbot://app/v1/compose";

export async function copyText(value: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = value;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/** Add-bot template. Do not put a chat prompt on this URL — Grok Bot ignores it. */
export function grokBotAddUrl(): string {
  return BOT_COMPOSE_URL;
}

/** Open a compose with the instruction prefilled. */
export function grokBotUrl(prompt?: string): string {
  if (!prompt) return BOT_COMPOSE_URL;
  try {
    const url = new URL(COMPOSE);
    url.searchParams.set("text", prompt);
    url.searchParams.set("q", prompt);
    return url.toString();
  } catch {
    return `${COMPOSE}?text=${encodeURIComponent(prompt)}`;
  }
}

/**
 * Launch Grok Bot without a new tab.
 * Hidden iframe (Add-to-bot) plus a same-document <a> click so compose
 * schemes actually hand the prompt to the app.
 */
export function openGrokBot(url = BOT_COMPOSE_URL) {
  const frame = document.createElement("iframe");
  frame.src = url;
  frame.setAttribute("aria-hidden", "true");
  frame.style.display = "none";
  document.body.appendChild(frame);
  window.setTimeout(() => frame.remove(), 2000);

  const a = document.createElement("a");
  a.href = url;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

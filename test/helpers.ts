import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { AskYourAiClickDetail } from "../src/types";

type Attrs = Record<string, string>;

/** Creates the element with attributes set before it connects, like HTML parsing does, and appends it. */
export function mount(attrs: Attrs = {}, tag = "ask-your-ai"): HTMLElement {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.append(el);
  return el;
}

export const shadow = (el: HTMLElement): ShadowRoot => {
  if (!el.shadowRoot) throw new Error("no shadow root");
  return el.shadowRoot;
};

export const links = (el: HTMLElement): HTMLAnchorElement[] => [
  ...shadow(el).querySelectorAll<HTMLAnchorElement>("a[data-assistant]"),
];

/** Clicks a button without letting the test environment follow the link. */
export function clickWithoutNavigating(a: HTMLAnchorElement): void {
  const ev = new MouseEvent("click", { bubbles: true, cancelable: true, composed: true });
  a.addEventListener("click", (e) => e.preventDefault(), { once: true });
  a.dispatchEvent(ev);
}

/** Runs `fn` and returns every ask-your-ai:click detail heard on the document. */
export function captureClicks(fn: () => void): AskYourAiClickDetail[] {
  const seen: AskYourAiClickDetail[] = [];
  const listener = (e: Event) => seen.push((e as CustomEvent<AskYourAiClickDetail>).detail);
  document.addEventListener("ask-your-ai:click", listener);
  try {
    fn();
  } finally {
    document.removeEventListener("ask-your-ai:click", listener);
  }
  return seen;
}

/** Analytics globals the script may call. */
export type AnalyticsGlobals = {
  dataLayer?: unknown[];
  plausible?: unknown;
  gtag?: unknown;
};

export const analyticsWindow = (): Window & AnalyticsGlobals => window as Window & AnalyticsGlobals;

export function resetAnalytics(): void {
  const w = analyticsWindow();
  delete w.dataLayer;
  delete w.plausible;
  delete w.gtag;
}

/** Reads a repository file (paths from the repository root; tests run there). */
export const readRepoFile = (path: string): string => readFileSync(resolve(process.cwd(), path), "utf8");

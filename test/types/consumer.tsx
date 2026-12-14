// Type test, checked by `npm run typecheck` (never run). Proves ask-your-ai.d.ts gives React and DOM users
// a typed tag, typed attributes, a typed event and a typed window.AskYourAi.
/// <reference path="../../ask-your-ai.d.ts" />
import type { AskYourAiClickDetail } from "../../ask-your-ai";

export const ok = (
  <ask-your-ai product="Acme" facts="https://acme.example/llms.txt" variant="pill" placement="hero" className="x" />
);

// @ts-expect-error variant is "card" | "pill"
export const badVariant = <ask-your-ai product="Acme" variant="banner" />;

// @ts-expect-error product is required
export const noProduct = <ask-your-ai facts="https://acme.example/llms.txt" />;

const el = document.querySelector("ask-your-ai");
export const question: string | undefined = el?.prompt;

document.addEventListener("ask-your-ai:click", (e) => {
  const d: AskYourAiClickDetail = e.detail;
  const a: "chatgpt" | "claude" | "perplexity" = d.assistant;
  return a;
});

export const url: string | undefined = window.AskYourAi.url("claude", window.AskYourAi.prompt({ product: "Acme" }));
export const version: string = window.AskYourAi.version;

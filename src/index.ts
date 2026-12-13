/**
 * Entry point, bundled to the root ask-your-ai.js as an IIFE (see build.mjs).
 * Registers <ask-your-ai> once and exposes window.AskYourAi.
 */
import { ASSISTANTS, assistantUrl } from "./assistants";
import { AskYourAi } from "./element";
import { buildPrompt } from "./prompt";
import type { AskYourAiApi, AssistantId } from "./types";

declare const __VERSION__: string;

/** Same links without the element, for frameworks that render their own buttons. */
const api: AskYourAiApi = {
  prompt: buildPrompt,
  url: assistantUrl,
  assistants: Object.keys(ASSISTANTS) as AssistantId[],
  version: __VERSION__,
};
window.AskYourAi = api;

if (!customElements.get("ask-your-ai")) customElements.define("ask-your-ai", AskYourAi);

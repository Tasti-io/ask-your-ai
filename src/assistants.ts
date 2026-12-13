import { CLAUDE_PATH, OPENAI_PATH } from "./icons";
import type { AssistantId } from "./types";

export interface Assistant {
  /** Button label: "Ask <name>". */
  name: string;
  /** Prefill URL for an already URL-encoded question. */
  url: (encodedQuestion: string) => string;
  /** Logo path in a 24x24 viewBox, or null for no logo. */
  path: string | null;
  fill: string | null;
}

export const ASSISTANTS: Record<AssistantId, Assistant> = {
  chatgpt: { name: "ChatGPT", url: (q) => `https://chatgpt.com/?q=${q}`, path: OPENAI_PATH, fill: "currentColor" },
  claude: { name: "Claude", url: (q) => `https://claude.ai/new?q=${q}`, path: CLAUDE_PATH, fill: "#D97757" },
  perplexity: { name: "Perplexity", url: (q) => `https://www.perplexity.ai/search?q=${q}`, path: null, fill: null },
};

/** Own keys only, so `assistants="constructor"` or `"toString"` is ignored instead of breaking the render. */
export const isAssistant = (key: string): key is AssistantId => Object.hasOwn(ASSISTANTS, key);

/** Parses the `assistants` attribute. Empty or missing means `chatgpt claude`. Unknown names are dropped, order kept. */
export const parseAssistants = (value: string | null): AssistantId[] =>
  (value || "chatgpt claude").split(/[\s,]+/).filter(isAssistant);

/** Prefill URL for one assistant, or undefined for an unknown id. */
export const assistantUrl = (assistant: string, prompt: string): string | undefined =>
  isAssistant(assistant) ? ASSISTANTS[assistant].url(encodeURIComponent(prompt)) : undefined;

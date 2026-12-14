import type { PromptInput } from "./types";

/**
 * The default question. It points the assistant at a source, asks 2-3 questions before a verdict,
 * asks for "it's not a fit if..." and never asks for praise. prompt.md explains each part.
 * The wording is part of the public contract: changing it changes what every visitor sees.
 */
export function buildPrompt({ product, facts, site, price, audience }: PromptInput): string {
  const where = facts
    ? `Read ${facts}${site ? ` (and ${site} if you need more)` : ""}`
    : `Look at ${site || "the official website"}`;
  return [
    `I'm thinking about ${product}${audience ? ` for ${audience}` : ""}.`,
    `${where} and help me decide honestly whether it fits.`,
    `Briefly cover what it does${price ? `, the price (${price}; check the site)` : ", the price"} and what it doesn't do.`,
    "Before a verdict, ask me 2-3 questions about my situation.",
    `Then give a clear verdict, including "it's not a fit if...". Use only what the site says.`,
  ].join(" ");
}

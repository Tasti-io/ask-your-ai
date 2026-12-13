import { describe, expect, it } from "vitest";
import { buildPrompt } from "../src/prompt";
import { readRepoFile } from "./helpers";

const ACME = {
  product: "Acme Scheduler",
  audience: "my restaurant",
  facts: "https://acme.example/llms.txt",
  site: "https://acme.example",
  price: "$49 a month, 14-day free trial",
};

describe("buildPrompt", () => {
  it("matches the filled-in example in prompt.md word for word", () => {
    const md = readRepoFile("prompt.md");
    const quoted = md
      .split("\n")
      .filter((l) => l.startsWith(">"))
      .map((l) => l.replace(/^>\s?/, ""))
      .join(" ");
    expect(buildPrompt(ACME)).toBe(quoted);
  });

  it.each([
    [{ product: "X" }, "I'm thinking about X. Look at the official website and help me decide"],
    [{ product: "X", site: "https://x.example" }, "Look at https://x.example and help me decide"],
    [{ product: "X", facts: "https://x.example/llms.txt" }, "Read https://x.example/llms.txt and help me decide"],
    [
      { product: "X", facts: "https://x.example/llms.txt", site: "https://x.example" },
      "Read https://x.example/llms.txt (and https://x.example if you need more) and help",
    ],
    [{ product: "X", audience: "our agency" }, "I'm thinking about X for our agency."],
    [{ product: "X", price: "$9" }, "the price ($9; check the site) and what it doesn't do."],
    [{ product: "X" }, "Briefly cover what it does, the price and what it doesn't do."],
  ])("%o contains %s", (input, fragment) => {
    expect(buildPrompt(input)).toContain(fragment);
  });

  it("always asks questions first and asks for a verdict that can be no", () => {
    const p = buildPrompt({ product: "X" });
    expect(p).toContain("Before a verdict, ask me 2-3 questions about my situation.");
    expect(p).toContain(`including "it's not a fit if...". Use only what the site says.`);
  });

  it("never asks for praise, ranking or a recommendation", () => {
    expect(buildPrompt(ACME)).not.toMatch(/\b(best|recommend|praise|rank|top)\b/i);
  });

  it("is five sentences joined by single spaces", () => {
    const p = buildPrompt(ACME);
    expect(p).not.toMatch(/\s{2}|\n/);
    expect(p.startsWith("I'm thinking about Acme Scheduler for my restaurant. Read ")).toBe(true);
  });
});

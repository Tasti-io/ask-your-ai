import { describe, expect, it } from "vitest";
import { ASSISTANTS, assistantUrl, isAssistant, parseAssistants } from "../src/assistants";
import { buildPrompt } from "../src/prompt";

const TRICKY = `Fish & Chips "Co" #1? 50% off + tax / day\nCafé 🍜 <b>it's</b>`;

describe("assistantUrl", () => {
  it.each([
    ["chatgpt", "https://chatgpt.com/?q="],
    ["claude", "https://claude.ai/new?q="],
    ["perplexity", "https://www.perplexity.ai/search?q="],
  ])("%s uses %s", (id, prefix) => {
    const url = assistantUrl(id, "hello world");
    expect(url).toBe(`${prefix}hello%20world`);
  });

  it.each(Object.keys(ASSISTANTS))("%s round-trips any text through the query string", (id) => {
    const url = new URL(assistantUrl(id, TRICKY) as string);
    expect(url.searchParams.get("q")).toBe(TRICKY);
    // Only one parameter: "&" and "#" in the question must not split the URL.
    expect([...url.searchParams.keys()]).toEqual(["q"]);
    expect(url.hash).toBe("");
  });

  it("encodes with encodeURIComponent (spaces as %20, not +)", () => {
    expect(assistantUrl("claude", "a+b c")).toBe("https://claude.ai/new?q=a%2Bb%20c");
  });

  it("returns undefined for unknown or inherited names", () => {
    expect(assistantUrl("gemini", "q")).toBeUndefined();
    expect(assistantUrl("constructor", "q")).toBeUndefined();
    expect(assistantUrl("__proto__", "q")).toBeUndefined();
  });

  describe("length", () => {
    // Long but realistic inputs: the longest product, facts URL and price we would expect on a real site.
    const long = buildPrompt({
      product: "Harbour & Co Restaurant Group Back Office",
      audience: "a family-owned group of four restaurants and a bakery",
      facts: "https://www.harbour-and-co-restaurant-group.example/about/llms.txt",
      site: "https://www.harbour-and-co-restaurant-group.example",
      price: "$199 per location a month for 6 to 150 locations, rollout included, 30-day free trial",
    });

    it.each(Object.keys(ASSISTANTS))("%s stays under 2,000 characters for the default question", (id) => {
      // 2,000 is the conservative limit that every browser, proxy and chat service accepts.
      expect((assistantUrl(id, long) as string).length).toBeLessThan(2000);
    });

    it("the default question itself stays well under 1,000 characters", () => {
      expect(long.length).toBeLessThan(1000);
    });
  });
});

describe("parseAssistants", () => {
  it.each<[string | null, string[]]>([
    [null, ["chatgpt", "claude"]],
    ["", ["chatgpt", "claude"]],
    ["claude", ["claude"]],
    ["chatgpt claude perplexity", ["chatgpt", "claude", "perplexity"]],
    ["perplexity,chatgpt", ["perplexity", "chatgpt"]],
    ["  claude ,  chatgpt  ", ["claude", "chatgpt"]],
    ["chatgpt gemini claude", ["chatgpt", "claude"]],
    ["Claude", []],
    ["constructor toString __proto__ hasOwnProperty", []],
  ])("%j -> %j", (value, expected) => {
    expect(parseAssistants(value)).toEqual(expected);
  });

  it("isAssistant is a type guard over own keys only", () => {
    expect(isAssistant("chatgpt")).toBe(true);
    expect(isAssistant("valueOf")).toBe(false);
  });
});

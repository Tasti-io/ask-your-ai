/**
 * Backwards compatibility with v1.0.0, the version real sites load from
 * https://cdn.jsdelivr.net/gh/Tasti-io/ask-your-ai@v1.0.0/ask-your-ai.js
 *
 * Runs the untouched v1.0.0 file (test/fixtures) and the committed build side by side in one document,
 * under two tag names, and requires the same markup, links, events and analytics payloads for every case.
 */
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { AskYourAiApi } from "../src/types";
import {
  analyticsWindow,
  captureClicks,
  clickWithoutNavigating,
  links,
  mount,
  readRepoFile,
  resetAnalytics,
  shadow,
} from "./helpers";

/** Evaluates a build as a classic script would, registering the element under another tag name. */
function load(code: string, tag: string): AskYourAiApi {
  const renamed = code
    .replace('customElements.get("ask-your-ai")', `customElements.get("${tag}")`)
    .replace('customElements.define("ask-your-ai",', `customElements.define("${tag}",`);
  expect(renamed).not.toBe(code);
  new Function(renamed)();
  return window.AskYourAi;
}

let v1: AskYourAiApi;
let next: AskYourAiApi;

beforeAll(() => {
  v1 = load(readRepoFile("test/fixtures/ask-your-ai.v1.0.0.js"), "aya-v1");
  next = load(readRepoFile("ask-your-ai.js"), "aya-next");
});

afterEach(() => {
  document.body.innerHTML = "";
  resetAnalytics();
});

const CASES: Record<string, string>[] = [
  {},
  { product: "Acme Scheduler" },
  {
    product: "Acme Scheduler",
    audience: "my restaurant",
    facts: "https://acme.example/llms.txt",
    site: "https://acme.example",
    price: "$49 a month, 14-day free trial",
  },
  { product: "Tasti Desk", facts: "https://desk.tasti.io/llms.txt", variant: "pill", placement: "hero" },
  { product: "X", variant: "pill" },
  { product: "X", variant: "card", placement: "pricing" },
  { product: "X", assistants: "chatgpt claude perplexity" },
  { product: "X", assistants: "perplexity,claude" },
  { product: "X", assistants: "claude gemini" },
  { product: "X", assistants: "" },
  { product: "X", prompt: "Custom question with & and # and émoji 🍜" },
  { product: "X", heading: "Fit? <em>Ask.</em> <b>bold</b>", description: `<i>"quoted"</i> & 'single'` },
  { product: `Fish & Chips "Co" <script>`, price: "$5 & up", audience: "a café's <team>" },
  { site: "https://only-site.example" },
  { facts: "https://only-facts.example/llms.txt" },
];

describe("v1.0.0 compatibility", () => {
  it.each(CASES)("renders the same shadow DOM for %o", (attrs) => {
    const a = mount(attrs, "aya-v1");
    const b = mount(attrs, "aya-next");
    expect(shadow(b).innerHTML).toBe(shadow(a).innerHTML);
  });

  it.each(CASES)("re-renders the same after attribute changes for %o", (attrs) => {
    const a = mount(attrs, "aya-v1");
    const b = mount(attrs, "aya-next");
    for (const el of [a, b]) {
      el.setAttribute("product", "Changed");
      el.setAttribute("variant", "pill");
      el.removeAttribute("facts");
    }
    expect(shadow(b).innerHTML).toBe(shadow(a).innerHTML);
  });

  it.each(CASES)("sends the same event detail and analytics payloads for %o", (attrs) => {
    const run = (tag: string) => {
      resetAnalytics();
      const calls: unknown[] = [];
      const w = analyticsWindow();
      w.plausible = (...args: unknown[]) => calls.push(["plausible", ...args]);
      w.gtag = (...args: unknown[]) => calls.push(["gtag", ...args]);
      const el = mount(attrs, tag);
      const events = captureClicks(() => {
        for (const a of links(el)) clickWithoutNavigating(a);
      });
      return { events, calls, dataLayer: w.dataLayer };
    };
    expect(run("aya-next")).toEqual(run("aya-v1"));
  });

  it("window.AskYourAi keeps the v1 shape and results", () => {
    expect(next.assistants).toEqual(v1.assistants);
    const inputs = [
      { product: "Acme" },
      { product: "Acme", facts: "https://a.example/llms.txt", site: "https://a.example", price: "$1", audience: "me" },
    ];
    for (const input of inputs) expect(next.prompt(input)).toBe(v1.prompt(input));
    for (const id of ["chatgpt", "claude", "perplexity", "gemini"]) {
      expect(next.url(id, "a & b # c")).toBe(v1.url(id, "a & b # c"));
    }
    expect(Object.keys(next).sort()).toEqual([...Object.keys(v1), "version"].sort());
  });

  it("the element exposes the same public members", () => {
    const a = mount({ product: "X" }, "aya-v1") as HTMLElement & { prompt: string };
    const b = mount({ product: "X" }, "aya-next") as HTMLElement & { prompt: string };
    expect(b.prompt).toBe(a.prompt);
    const ctor = (el: HTMLElement) => el.constructor as unknown as { observedAttributes: string[] };
    expect(ctor(b).observedAttributes).toEqual(ctor(a).observedAttributes);
    expect(typeof (b as unknown as { render: unknown }).render).toBe("function");
  });
});

describe("intentional differences from v1.0.0", () => {
  it("ignores inherited object keys in `assistants` (v1 threw while rendering)", () => {
    const b = mount({ product: "X", assistants: "constructor claude" }, "aya-next");
    expect(links(b).map((a) => a.dataset.assistant)).toEqual(["claude"]);
  });

  it("adds window.AskYourAi.version", () => {
    expect(next.version).toBe(JSON.parse(readRepoFile("package.json")).version);
  });
});

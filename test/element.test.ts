import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { assistantUrl } from "../src/assistants";
import { DEFAULT_DESCRIPTION } from "../src/element";
import { buildPrompt } from "../src/prompt";
import {
  analyticsWindow,
  captureClicks,
  clickWithoutNavigating,
  links,
  mount,
  resetAnalytics,
  shadow,
} from "./helpers";

beforeAll(async () => {
  await import("../src/index");
});

afterEach(() => {
  document.body.innerHTML = "";
  document.title = "";
  resetAnalytics();
  vi.restoreAllMocks();
});

const ACME = {
  product: "Acme Scheduler",
  audience: "my restaurant",
  facts: "https://acme.example/llms.txt",
  site: "https://acme.example",
  price: "$49 a month, 14-day free trial",
};

describe("registration", () => {
  it("defines <ask-your-ai> once and exposes window.AskYourAi", () => {
    expect(customElements.get("ask-your-ai")).toBeTypeOf("function");
    expect(window.AskYourAi.assistants).toEqual(["chatgpt", "claude", "perplexity"]);
    expect(window.AskYourAi.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(window.AskYourAi.prompt(ACME)).toBe(buildPrompt(ACME));
    expect(window.AskYourAi.url("claude", "hi")).toBe("https://claude.ai/new?q=hi");
    expect(window.AskYourAi.url("nope", "hi")).toBeUndefined();
  });

  it("does not throw when the script runs twice", async () => {
    vi.resetModules();
    await expect(import("../src/index")).resolves.toBeDefined();
  });
});

describe("attributes", () => {
  it("builds the question from product, audience, facts, site and price", () => {
    const el = mount(ACME);
    expect((el as HTMLElementTagNameMap["ask-your-ai"]).prompt).toBe(buildPrompt(ACME));
    expect(shadow(el).querySelector("details p")?.textContent).toBe(buildPrompt(ACME));
  });

  it("falls back to document.title, then 'this product', and to the page origin for site", () => {
    document.title = "Shop Title";
    const a = mount({}) as HTMLElementTagNameMap["ask-your-ai"];
    expect(a.prompt).toContain("I'm thinking about Shop Title.");
    expect(a.prompt).toContain("Look at https://shop.example and help me");
    document.title = "";
    const b = mount({ facts: "https://f.example/llms.txt" }) as HTMLElementTagNameMap["ask-your-ai"];
    expect(b.prompt).toContain("I'm thinking about this product.");
    expect(b.prompt).toContain("(and https://shop.example if you need more)");
  });

  it("uses the prompt attribute verbatim when set", () => {
    const el = mount({ ...ACME, prompt: "Is Acme right for a 3-seat café? Be blunt." });
    expect(links(el)[0]?.href).toBe(
      `https://chatgpt.com/?q=${encodeURIComponent("Is Acme right for a 3-seat café? Be blunt.")}`,
    );
  });

  it("renders ChatGPT and Claude by default, in the order given otherwise", () => {
    expect(links(mount(ACME)).map((a) => a.dataset.assistant)).toEqual(["chatgpt", "claude"]);
    expect(links(mount({ ...ACME, assistants: "perplexity claude" })).map((a) => a.dataset.assistant)).toEqual([
      "perplexity",
      "claude",
    ]);
  });

  it("every button links to its assistant with the same question", () => {
    const el = mount({ ...ACME, assistants: "chatgpt claude perplexity" });
    const q = buildPrompt(ACME);
    for (const a of links(el)) expect(a.getAttribute("href")).toBe(assistantUrl(a.dataset.assistant as string, q));
  });

  it("re-renders when an attribute changes after connecting", () => {
    const el = mount(ACME);
    el.setAttribute("product", "Beta Bookings");
    expect(shadow(el).querySelector("details p")?.textContent).toContain("I'm thinking about Beta Bookings for");
    expect(decodeURIComponent(links(el)[1]?.href ?? "")).toContain("Beta Bookings");
  });

  it("does not render before it is connected", () => {
    const el = document.createElement("ask-your-ai");
    el.setAttribute("product", "X");
    expect(el.shadowRoot?.innerHTML).toBe("");
  });

  it("heading allows <em> and escapes every other tag", () => {
    const el = mount({ product: "X", heading: `Fit? <em>Ask.</em> <img src=x onerror="alert(1)"><script>1</script>` });
    const title = shadow(el).querySelector("[part=title]");
    expect(title?.querySelector("em")?.textContent).toBe("Ask.");
    expect(title?.querySelector("img, script")).toBeNull();
    expect(title?.textContent).toContain(`<img src=x onerror="alert(1)">`);
  });

  it("description and question are plain text", () => {
    const el = mount({ product: `<b>X</b>`, description: `<i>hi</i> & "bye"` });
    expect(shadow(el).querySelector("[part=description]")?.textContent).toBe(`<i>hi</i> & "bye"`);
    expect(shadow(el).querySelector("[part=description] i, details b")).toBeNull();
    expect(shadow(el).querySelector("details p")?.textContent).toContain("<b>X</b>");
  });

  it("uses the default description when none is given", () => {
    expect(shadow(mount(ACME)).querySelector("[part=description]")?.textContent).toBe(DEFAULT_DESCRIPTION);
  });
});

describe("variants", () => {
  it("card is the default and shows title, description, buttons and the question", () => {
    const root = shadow(mount(ACME));
    for (const part of ["box", "title", "description", "buttons", "prompt"]) {
      expect(root.querySelector(`[part~="${part}"]`), part).not.toBeNull();
    }
  });

  it("pill keeps the same buttons and hides description and question through CSS", () => {
    const el = mount({ ...ACME, variant: "pill" });
    expect(links(el)).toHaveLength(2);
    const css = shadow(el).querySelector("style")?.textContent ?? "";
    expect(css).toContain(":host([variant=pill]) .d,:host([variant=pill]) details{display:none}");
    expect(css).toContain(":host([variant=pill]) .box{flex-direction:row");
  });

  it("exposes stable ::part names for styling, one per assistant", () => {
    const el = mount({ ...ACME, assistants: "chatgpt claude perplexity" });
    expect(links(el).map((a) => a.getAttribute("part"))).toEqual([
      "button chatgpt",
      "button claude",
      "button perplexity",
    ]);
  });
});

describe("click event", () => {
  it("dispatches ask-your-ai:click with { assistant, placement, product }, bubbling out of the shadow root", () => {
    const el = mount({ ...ACME, placement: "pricing" });
    const [chatgpt, claude] = links(el);
    const seen = captureClicks(() => {
      clickWithoutNavigating(chatgpt as HTMLAnchorElement);
      clickWithoutNavigating(claude as HTMLAnchorElement);
    });
    expect(seen).toEqual([
      { assistant: "chatgpt", placement: "pricing", product: "Acme Scheduler" },
      { assistant: "claude", placement: "pricing", product: "Acme Scheduler" },
    ]);
  });

  it.each([
    [{ variant: "pill" }, "pill"],
    [{}, "card"],
    [{ variant: "pill", placement: "hero" }, "hero"],
  ])("placement falls back to the variant, then 'card' (%o -> %s)", (attrs, placement) => {
    const el = mount({ ...attrs });
    const [detail] = captureClicks(() => clickWithoutNavigating(links(el)[0] as HTMLAnchorElement));
    expect(detail).toEqual({ assistant: "chatgpt", placement, product: "" });
  });

  it("is a composed, bubbling CustomEvent dispatched on the element", () => {
    const el = mount(ACME);
    const handler = vi.fn();
    el.addEventListener("ask-your-ai:click", handler);
    clickWithoutNavigating(links(el)[1] as HTMLAnchorElement);
    const ev = handler.mock.calls[0]?.[0] as CustomEvent;
    expect(ev).toBeInstanceOf(CustomEvent);
    expect(ev.bubbles).toBe(true);
    expect(ev.composed).toBe(true);
    expect(ev.target).toBe(el);
  });
});

describe("analytics hooks", () => {
  const detail = { assistant: "claude", placement: "hero", product: "Acme Scheduler" };
  const clickClaude = () =>
    clickWithoutNavigating(links(mount({ ...ACME, placement: "hero" }))[1] as HTMLAnchorElement);

  it("pushes to an existing Google Tag Manager dataLayer", () => {
    const w = analyticsWindow();
    w.dataLayer = [{ existing: true }];
    clickClaude();
    expect(w.dataLayer).toEqual([{ existing: true }, { event: "ask_your_ai_click", ...detail }]);
  });

  it("creates dataLayer when there is none (same as v1)", () => {
    clickClaude();
    expect(analyticsWindow().dataLayer).toEqual([{ event: "ask_your_ai_click", ...detail }]);
  });

  it("calls Plausible and GA4 when present", () => {
    const w = analyticsWindow();
    const plausible = vi.fn();
    const gtag = vi.fn();
    w.plausible = plausible;
    w.gtag = gtag;
    clickClaude();
    expect(plausible).toHaveBeenCalledWith("Ask your AI", { props: detail });
    expect(gtag).toHaveBeenCalledWith("event", "ask_your_ai_click", detail);
  });

  it("a broken analytics setup never stops the event or the other hooks", () => {
    const w = analyticsWindow();
    Object.defineProperty(w, "dataLayer", {
      configurable: true,
      get: () => {
        throw new Error("blocked");
      },
    });
    w.plausible = () => {
      throw new Error("plausible down");
    };
    const gtag = vi.fn();
    w.gtag = gtag;
    const seen = captureClicks(clickClaude);
    expect(seen).toEqual([detail]);
    expect(gtag).toHaveBeenCalledOnce();
    Object.defineProperty(w, "dataLayer", { configurable: true, value: undefined, writable: true });
  });

  it("makes no network request of its own", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const beacon = vi.fn();
    Object.defineProperty(navigator, "sendBeacon", { configurable: true, value: beacon });
    clickClaude();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });
});

describe("accessibility", () => {
  it("every button has an accessible name that says it opens a new tab", () => {
    const el = mount({ ...ACME, assistants: "chatgpt claude perplexity" });
    expect(links(el).map((a) => a.textContent?.replace("↗", "").trim())).toEqual([
      "Ask ChatGPT (opens in a new tab)",
      "Ask Claude (opens in a new tab)",
      "Ask Perplexity (opens in a new tab)",
    ]);
  });

  it("logos and the arrow are hidden from assistive tech", () => {
    const root = shadow(mount(ACME));
    const decorative = [...root.querySelectorAll("svg, .ar")];
    expect(decorative.length).toBe(4);
    for (const node of decorative) expect(node.getAttribute("aria-hidden")).toBe("true");
    for (const svg of root.querySelectorAll("svg")) expect(svg.getAttribute("focusable")).toBe("false");
  });

  it("buttons are real links: keyboard focusable, new tab, no opener, no referrer", () => {
    const el = mount(ACME);
    for (const a of links(el)) {
      expect(a.tagName).toBe("A");
      expect(a.hasAttribute("href")).toBe(true);
      expect(a.hasAttribute("tabindex")).toBe(false);
      expect(a.target).toBe("_blank");
      expect(a.rel).toBe("noopener noreferrer");
      a.focus();
      expect(shadow(el).activeElement).toBe(a);
    }
  });

  it("the question sits in a native <details> with a visible summary, so it opens with the keyboard", () => {
    const root = shadow(mount(ACME));
    expect(root.querySelector("details > summary")?.textContent).toBe("See the question it asks");
  });

  it("has a visible focus style", () => {
    const css = shadow(mount(ACME)).querySelector("style")?.textContent ?? "";
    expect(css).toContain("a:focus-visible{outline:2px solid var(--aya-accent)");
  });
});

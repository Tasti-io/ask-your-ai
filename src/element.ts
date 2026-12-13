import { reportClick } from "./analytics";
import { ASSISTANTS, parseAssistants } from "./assistants";
import { esc, logo, safeHeading } from "./html";
import { buildPrompt } from "./prompt";
import { CSS } from "./styles";
import type { AskYourAiClickDetail } from "./types";

export const DEFAULT_HEADING = "Not sure it fits? <em>Ask your AI.</em>";
export const DEFAULT_DESCRIPTION =
  "One tap opens your assistant with a question already typed in: it reads our facts page, asks you a few questions, then tells you straight whether we fit, or don't.";

/**
 * `<ask-your-ai>`: renders the block into an open shadow root and re-renders on any attribute change.
 * The markup is the public styling contract (`part` names, classes), so it is kept byte-for-byte stable;
 * test/compat.test.ts compares it against v1.0.0.
 */
export class AskYourAi extends HTMLElement {
  static get observedAttributes(): string[] {
    return [
      "product",
      "facts",
      "site",
      "price",
      "audience",
      "prompt",
      "assistants",
      "heading",
      "description",
      "variant",
      "placement",
    ];
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.render();
  }

  /** The exact question the buttons send: the `prompt` attribute, or the default question built from the attributes. */
  get prompt(): string {
    const custom = this.getAttribute("prompt");
    if (custom) return custom;
    return buildPrompt({
      product: this.getAttribute("product") || document.title || "this product",
      facts: this.getAttribute("facts") || "",
      site: this.getAttribute("site") || location.origin,
      price: this.getAttribute("price") || "",
      audience: this.getAttribute("audience") || "",
    });
  }

  render(): void {
    const root = this.shadowRoot as ShadowRoot;
    const prompt = this.prompt;
    const q = encodeURIComponent(prompt);
    const keys = parseAssistants(this.getAttribute("assistants"));
    const title = this.getAttribute("heading") || DEFAULT_HEADING;
    const desc = this.getAttribute("description") || DEFAULT_DESCRIPTION;
    const placement = this.getAttribute("placement") || this.getAttribute("variant") || "card";

    root.innerHTML = `<style>${CSS}</style>
<div class="box" part="box">
  <p class="t" part="title">${safeHeading(title)}</p>
  <p class="d" part="description">${esc(desc)}</p>
  <div class="b" part="buttons">${keys
    .map((k) => {
      const a = ASSISTANTS[k];
      return `<a part="button ${k}" href="${a.url(q)}" target="_blank" rel="noopener noreferrer" data-assistant="${k}">${logo(a, 18)}<span>Ask ${a.name}</span><span class="sr"> (opens in a new tab)</span><span class="ar" aria-hidden="true">↗</span></a>`;
    })
    .join("")}</div>
  <details part="prompt"><summary>See the question it asks</summary><p>${esc(prompt)}</p></details>
</div>`;

    root.querySelectorAll<HTMLAnchorElement>("a[data-assistant]").forEach((el) => {
      el.addEventListener("click", () => {
        const detail: AskYourAiClickDetail = {
          assistant: el.dataset.assistant as AskYourAiClickDetail["assistant"],
          placement,
          product: this.getAttribute("product") || "",
        };
        this.dispatchEvent(new CustomEvent("ask-your-ai:click", { detail, bubbles: true, composed: true }));
        // Optional hooks for analytics you already run. Nothing is sent anywhere by this script.
        reportClick(detail);
      });
    });
  }
}

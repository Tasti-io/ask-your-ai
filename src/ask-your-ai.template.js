/*!
 * ask-your-ai v__VERSION__ · MIT · https://github.com/Tasti-io/ask-your-ai
 *
 * <ask-your-ai> : a "Not sure it fits? Ask your AI." block for any website.
 * One click opens ChatGPT or Claude with an honest question already typed in.
 * The visitor's own assistant reads your facts page (llms.txt), asks them a few
 * questions, then tells them whether your product fits, or doesn't.
 *
 * No dependencies, no tracking of its own, no network calls. ~10 KB unminified.
 */
(() => {
  const OPENAI = "__OPENAI_PATH__";
  const CLAUDE = "__CLAUDE_PATH__";

  const ASSISTANTS = {
    chatgpt: { name: "ChatGPT", url: (q) => `https://chatgpt.com/?q=${q}`, path: OPENAI, fill: "currentColor" },
    claude: { name: "Claude", url: (q) => `https://claude.ai/new?q=${q}`, path: CLAUDE, fill: "#D97757" },
    perplexity: { name: "Perplexity", url: (q) => `https://www.perplexity.ai/search?q=${q}`, path: null, fill: null },
  };

  /** The default question. Asks for an honest verdict and questions first; never asks for praise. */
  function buildPrompt({ product, facts, site, price, audience }) {
    const where = facts ? `Read ${facts}${site ? ` (and ${site} if you need more)` : ""}` : `Look at ${site || "the official website"}`;
    return [
      `I'm thinking about ${product}${audience ? ` for ${audience}` : ""}.`,
      `${where} and help me decide honestly whether it fits.`,
      `Briefly cover what it does${price ? `, the price (${price}; check the site)` : ", the price"} and what it doesn't do.`,
      `Before a verdict, ask me 2-3 questions about my situation.`,
      `Then give a clear verdict, including "it's not a fit if...". Use only what the site says.`,
    ].join(" ");
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const logo = (a, size) =>
    a.path ? `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${a.fill}" aria-hidden="true" focusable="false"><path d="${a.path}"/></svg>` : "";

  const CSS = `
:host{display:block;font:inherit;color:inherit;--aya-accent:#14a38b;--aya-bg:rgba(20,163,139,.08);--aya-border:rgba(20,163,139,.28);--aya-radius:16px}
.box{border:1px solid var(--aya-border);background:var(--aya-bg);border-radius:var(--aya-radius);padding:18px 20px;display:flex;flex-direction:column;gap:12px}
:host([variant=pill]) .box{flex-direction:row;flex-wrap:wrap;align-items:center;padding:10px 14px;border-radius:999px;gap:10px}
.t{margin:0;font-weight:650;font-size:1.05em;line-height:1.3}
.t em{font-style:normal;color:var(--aya-accent)}
.d{margin:0;opacity:.78;font-size:.95em;line-height:1.45}
:host([variant=pill]) .d,:host([variant=pill]) details{display:none}
.b{display:flex;flex-wrap:wrap;gap:8px}
a{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;border:1px solid var(--aya-border);background:Canvas;color:CanvasText;text-decoration:none;font-weight:600;font-size:.95em;line-height:1}
a:hover{border-color:var(--aya-accent)}
a:focus-visible{outline:2px solid var(--aya-accent);outline-offset:2px}
.ar{opacity:.55}
details{font-size:.88em;opacity:.8}
summary{cursor:pointer}
details p{margin:8px 0 0;line-height:1.45}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}`;

  class AskYourAi extends HTMLElement {
    static get observedAttributes() {
      return ["product", "facts", "site", "price", "audience", "prompt", "assistants", "heading", "description", "variant", "placement"];
    }
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
    }
    connectedCallback() { this.render(); }
    attributeChangedCallback() { if (this.isConnected) this.render(); }

    get prompt() {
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

    render() {
      const prompt = this.prompt;
      const q = encodeURIComponent(prompt);
      const keys = (this.getAttribute("assistants") || "chatgpt claude").split(/[\s,]+/).filter((k) => ASSISTANTS[k]);
      const title = this.getAttribute("heading") || "Not sure it fits? <em>Ask your AI.</em>";
      const desc = this.getAttribute("description") ||
        "One tap opens your assistant with a question already typed in: it reads our facts page, asks you a few questions, then tells you straight whether we fit, or don't.";
      const placement = this.getAttribute("placement") || this.getAttribute("variant") || "card";

      this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="box" part="box">
  <p class="t" part="title">${title.replace(/<(?!\/?em>)/g, "&lt;")}</p>
  <p class="d" part="description">${esc(desc)}</p>
  <div class="b" part="buttons">${keys.map((k) => {
    const a = ASSISTANTS[k];
    return `<a part="button ${k}" href="${a.url(q)}" target="_blank" rel="noopener noreferrer" data-assistant="${k}">${logo(a, 18)}<span>Ask ${a.name}</span><span class="sr"> (opens in a new tab)</span><span class="ar" aria-hidden="true">↗</span></a>`;
  }).join("")}</div>
  <details part="prompt"><summary>See the question it asks</summary><p>${esc(prompt)}</p></details>
</div>`;

      this.shadowRoot.querySelectorAll("a[data-assistant]").forEach((el) =>
        el.addEventListener("click", () => {
          const detail = { assistant: el.dataset.assistant, placement, product: this.getAttribute("product") || "" };
          this.dispatchEvent(new CustomEvent("ask-your-ai:click", { detail, bubbles: true, composed: true }));
          // Optional hooks for analytics you already run. Nothing is sent anywhere by this script.
          try { (window.dataLayer = window.dataLayer || []).push({ event: "ask_your_ai_click", ...detail }); } catch {}
          try { window.plausible && window.plausible("Ask your AI", { props: detail }); } catch {}
          try { window.gtag && window.gtag("event", "ask_your_ai_click", detail); } catch {}
        })
      );
    }
  }

  /** Same links without the element, for frameworks that render their own buttons. */
  window.AskYourAi = {
    prompt: buildPrompt,
    url: (assistant, prompt) => ASSISTANTS[assistant] && ASSISTANTS[assistant].url(encodeURIComponent(prompt)),
    assistants: Object.keys(ASSISTANTS),
  };

  if (!customElements.get("ask-your-ai")) customElements.define("ask-your-ai", AskYourAi);
})();

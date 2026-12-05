/*!
 * ask-your-ai v1.0.0 · MIT · https://github.com/Tasti-io/ask-your-ai
 *
 * <ask-your-ai> : a "Not sure it fits? Ask your AI." block for any website.
 * One click opens ChatGPT or Claude with an honest question already typed in.
 * The visitor's own assistant reads your facts page (llms.txt), asks them a few
 * questions, then tells them whether your product fits, or doesn't.
 *
 * No dependencies, no tracking of its own, no network calls. ~10 KB unminified.
 */
(() => {
  const OPENAI = "M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z";
  const CLAUDE = "m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z";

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

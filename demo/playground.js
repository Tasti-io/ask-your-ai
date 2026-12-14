// @ts-check
/// <reference path="../ask-your-ai.d.ts" />
/**
 * The demo page's playground. Plain JavaScript so GitHub Pages can serve it as-is; type-checked by
 * `npm run typecheck` through the @ts-check pragma and the published ask-your-ai.d.ts.
 * It only sets attributes on a real <ask-your-ai> and reads back what the element produces.
 */
export {};

/** The CDN tag the snippet points at. Update after a new tag is pushed. */
const CDN = "https://cdn.jsdelivr.net/gh/Tasti-io/ask-your-ai@v1.1.0/ask-your-ai.js";

/** @typedef {{ product: string, audience: string, facts: string, site: string, price: string }} Preset */
/** @type {Record<string, Preset>} */
const PRESETS = {
  desk: {
    product: "Tasti Desk",
    audience: "my business",
    facts: "https://desk.tasti.io/llms.txt",
    site: "https://desk.tasti.io",
    price: "$149 per location a month for 1 to 5 locations, 30-day free trial",
  },
  acme: {
    product: "Acme Scheduler",
    audience: "my restaurant",
    facts: "https://acme.example/llms.txt",
    site: "https://acme.example",
    price: "$49 a month, 14-day free trial",
  },
  blank: { product: "", audience: "", facts: "", site: "", price: "" },
};

/** Attributes the playground controls, in the order the snippet prints them. */
const ATTRS = /** @type {const} */ ([
  "variant",
  "product",
  "audience",
  "facts",
  "site",
  "price",
  "assistants",
  "placement",
  "heading",
  "prompt",
]);

/**
 * @template {Element} T
 * @param {string} selector
 * @param {new () => T} type
 * @returns {T}
 */
function $(selector, type) {
  const el = document.querySelector(selector);
  if (!(el instanceof type)) throw new Error(`missing ${selector}`);
  return el;
}

const form = $("#play-form", HTMLFormElement);
const preview = $("#preview", HTMLElement);
const questionEl = $("#question", HTMLElement);
const qLen = $("#q-len", HTMLElement);
const urlsEl = $("#urls", HTMLUListElement);
const snippetEl = $("#snippet", HTMLPreElement);
const logEl = $("#log", HTMLUListElement);
const copyStatus = $("#copy-status", HTMLElement);

/** @param {string} s */
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] || c);
/** Attribute values in the snippet: escape what would end or break the attribute. */
const attr = (/** @type {string} */ s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

/** @param {string} name */
const field = (name) => {
  const el = form.elements.namedItem(name);
  return el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? el : null;
};

/** Reads the form into the attribute set the element should have. Empty values are left out. */
function readForm() {
  const data = new FormData(form);
  /** @type {Partial<Record<(typeof ATTRS)[number], string>>} */
  const out = {};
  for (const name of ["product", "audience", "facts", "site", "price", "placement", "heading", "prompt"]) {
    const v = String(data.get(name) || "").trim();
    if (v) out[/** @type {(typeof ATTRS)[number]} */ (name)] = v;
  }
  const assistants = data.getAll("assistants").map(String);
  // The element's default is "chatgpt claude"; only write the attribute when it differs.
  if (assistants.join(" ") !== "chatgpt claude") out.assistants = assistants.join(" ") || "none";
  if (data.get("variant") === "pill") out.variant = "pill";
  return { attrs: out, matched: data.get("style") !== "default" };
}

/**
 * The question with the parts that came from the visitor's fields highlighted. Built by the element's own
 * prompt builder with marker characters around each value, so the highlight can never drift from the real text.
 * @param {Partial<Record<string, string>>} a
 */
function highlightedQuestion(a) {
  if (a.prompt) return esc(a.prompt);
  const OPEN = "";
  const CLOSE = "";
  /** @param {string | undefined} v */
  const mark = (v) => (v ? OPEN + v + CLOSE : "");
  const raw = window.AskYourAi.prompt({
    product: mark(a.product) || document.title || "this product",
    facts: mark(a.facts),
    site: mark(a.site) || location.origin,
    price: mark(a.price),
    audience: mark(a.audience),
  });
  return esc(raw).replaceAll(OPEN, "<mark>").replaceAll(CLOSE, "</mark>");
}

/** @param {Partial<Record<string, string>>} a @param {boolean} matched */
function snippet(a, matched) {
  const lines = ATTRS.filter((k) => a[k]).map((k) => `  <span class="a">${k}</span>="${esc(attr(a[k] || ""))}"`);
  const tag = lines.length
    ? `<span class="t">&lt;ask-your-ai</span>\n${lines.join("\n")}<span class="t">&gt;</span>`
    : `<span class="t">&lt;ask-your-ai&gt;</span>`;
  const css = matched
    ? `\n\n<span class="a">&lt;style&gt;</span>\n  ask-your-ai {\n    --aya-accent: #08807c;\n    --aya-bg: #e3f6f5;\n    --aya-border: rgba(10, 186, 181, .38);\n    --aya-radius: 18px;\n  }\n  ask-your-ai::part(button) { background: #fff; min-height: 44px; }\n<span class="a">&lt;/style&gt;</span>`
    : "";
  return `<span class="a">&lt;script src="${CDN}" defer&gt;&lt;/script&gt;</span>\n\n${tag}\n<span class="t">&lt;/ask-your-ai&gt;</span>${css}`;
}

function render() {
  const { attrs, matched } = readForm();
  for (const name of ATTRS) {
    const v = attrs[name];
    if (v) preview.setAttribute(name, v);
    else preview.removeAttribute(name);
  }
  if (!attrs.placement) preview.setAttribute("placement", "playground");
  preview.classList.toggle("matched", matched);

  const question = /** @type {HTMLElementTagNameMap["ask-your-ai"]} */ (preview).prompt;
  questionEl.innerHTML = highlightedQuestion(attrs);
  qLen.textContent = question.length.toLocaleString("en-US");

  const ids = (attrs.assistants || "chatgpt claude").split(" ").filter((id) => window.AskYourAi.url(id, ""));
  urlsEl.innerHTML = ids.length
    ? ids
        .map((id) => {
          const url = window.AskYourAi.url(id, question) || "";
          return `<li><strong>${id}</strong><code title="${attr(url)}">${esc(url)}</code><span class="len">${url.length.toLocaleString("en-US")}</span></li>`;
        })
        .join("")
    : `<li class="muted">No assistant selected: the block renders no buttons.</li>`;

  snippetEl.innerHTML = snippet(attrs, matched);
  for (const el of [questionEl, snippetEl]) {
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  }
}

/** @param {string} name */
function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  for (const [k, v] of Object.entries(p)) {
    const el = field(k);
    if (el) el.value = v;
  }
  render();
  if (name === "blank") field("product")?.focus();
}

/** @param {string} text */
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    copyStatus.textContent = "Copied to the clipboard";
  } catch {
    copyStatus.textContent = "Copy failed: select the text and copy it by hand";
  }
  setTimeout(() => {
    copyStatus.textContent = "";
  }, 2400);
}

form.addEventListener("input", render);
form.addEventListener("change", render);
form.addEventListener("submit", (e) => e.preventDefault());

for (const btn of document.querySelectorAll("[data-preset]")) {
  btn.addEventListener("click", () => applyPreset(btn.getAttribute("data-preset") || ""));
}

for (const btn of document.querySelectorAll("[data-copy]")) {
  btn.addEventListener("click", () => {
    const what = btn.getAttribute("data-copy");
    const source = {
      question: () => /** @type {HTMLElementTagNameMap["ask-your-ai"]} */ (preview).prompt,
      snippet: () => snippetEl.textContent || "",
      ai: () => $("#copy-ai", HTMLElement).textContent || "",
      plugin: () => $("#copy-plugin", HTMLElement).textContent || "",
    }[what || ""];
    if (source) copy(source());
  });
}

// Every block on the page reports its clicks here: the same event a site would forward to its analytics.
document.addEventListener("ask-your-ai:click", (e) => {
  logEl.querySelector(".empty")?.remove();
  const li = document.createElement("li");
  li.textContent = `ask-your-ai:click ${JSON.stringify(e.detail)}`;
  logEl.prepend(li);
});

// Theme toggle. The element's buttons use Canvas/CanvasText, so they follow color-scheme with no extra code.
const toggle = $("#theme-toggle", HTMLButtonElement);
const syncToggle = () => {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  toggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  toggle.setAttribute("aria-pressed", String(dark));
};
toggle.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem("aya-theme", next);
  } catch {}
  syncToggle();
});
syncToggle();

const version = $("[data-version]", HTMLElement);
version.textContent = `v${window.AskYourAi.version || "1.0.0"}`;

applyPreset("desk");

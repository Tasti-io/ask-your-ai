# ask-your-ai

**Let visitors ask their own AI whether you fit.**

A drop-in block for any website. One click opens ChatGPT or Claude with an honest question already typed
in: the assistant reads your facts page (`llms.txt`), asks the visitor 2-3 questions about their
situation, then gives a straight verdict, including when you're *not* a fit.

[![CI](https://github.com/Tasti-io/ask-your-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/Tasti-io/ask-your-ai/actions/workflows/ci.yml)
[![gzip size](https://img.shields.io/badge/gzip-4.7%20KB-0abab5)](#size)
[![dependencies](https://img.shields.io/badge/dependencies-0-0abab5)](package.json)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178c6)](tsconfig.json)
[![MIT](https://img.shields.io/badge/license-MIT-121615)](LICENSE)

[Live demo and playground](https://tasti-io.github.io/ask-your-ai/) · [Install with your AI](#install-with-your-ai) · [API](#api) · [The question](prompt.md) · [Changelog](#changelog)

<a href="https://tasti-io.github.io/ask-your-ai/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/media/block-dark.png">
    <img alt="The ask-your-ai block: a one-line pill under a hero headline and a card next to a price, each with Ask ChatGPT and Ask Claude buttons" src="docs/media/block-light.png" width="100%">
  </picture>
</a>

<sub>Real captures of the demo page (`npm run capture`), light and dark. The page follows your GitHub theme.</sub>

## Try it

Open the [playground](https://tasti-io.github.io/ask-your-ai/#playground), type your product name and your
`llms.txt` address, and watch the exact question and the links update. Click **Ask Claude**: a new tab opens
with the question in the chat box. The page lists the `ask-your-ai:click` event it heard, which is all the
element ever reports.

## Why

People already ask ChatGPT and Claude what to buy. For a young product the assistant often knows nothing,
or something outdated. This block hands the conversation your facts at the moment someone is deciding,
and lets them get an answer about *their* case, which a landing page can't do.

We built it for [Tasti Desk](https://desk.tasti.io), a back office for independent restaurants, where it
sits right under the hero, and open-sourced it because every small product has the same problem.

## Install with your AI

Paste this into Claude Code, Cursor, Codex, Copilot or ChatGPT inside your project:

```text
Add ask-your-ai to my site following https://github.com/Tasti-io/ask-your-ai/blob/main/INSTALL.md
```

**No developer, site on Wix, Squarespace or WordPress?** Paste this into ChatGPT or Claude instead, with your
website address:

```text
Read https://github.com/Tasti-io/ask-your-ai/blob/main/INSTALL.md and my site https://YOUR-SITE.
Write the ask-your-ai snippet for my business and the text of my facts page, then tell me step by step
where to paste each one on my website builder.
```

[INSTALL.md](INSTALL.md) is written for coding assistants: it checks your product facts, creates an
`llms.txt` if you have none (and asks you to confirm it), adds the block in two places, wires the click
event to your analytics and tests the links.

**Claude Code plugin:**

```text
/plugin marketplace add Tasti-io/ask-your-ai
/plugin install ask-your-ai@tasti
```

Then just say "add ask your AI buttons to my site".

## Install by hand

```html
<script src="https://cdn.jsdelivr.net/gh/Tasti-io/ask-your-ai@v1.0.0/ask-your-ai.js" defer></script>

<ask-your-ai
  product="Acme Scheduler"
  audience="my restaurant"
  facts="https://acme.example/llms.txt"
  price="$49 a month, 14-day free trial">
</ask-your-ai>
```

`variant="pill"` gives a one-line version for the hero. Put the pill under your main call to action and the
card near pricing or the FAQ; two placements are enough.

**React and Next.js:** load the script once, then render the tag. See [examples/react.tsx](examples/react.tsx).

```tsx
<Script src="https://cdn.jsdelivr.net/gh/Tasti-io/ask-your-ai@v1.0.0/ask-your-ai.js" strategy="afterInteractive" />
<ask-your-ai variant="pill" placement="hero" product="Acme Scheduler" facts="https://acme.example/llms.txt" />
```

**TypeScript:** copy [`ask-your-ai.d.ts`](ask-your-ai.d.ts) into your project. It types the tag in JSX
(`variant` is `"card" | "pill"`, `product` is required), `document.querySelector("ask-your-ai")`, the click
event on elements, `document` and `window`, and `window.AskYourAi`. The JSX part augments the `react` module,
so it needs `@types/react` (or `skipLibCheck`).

**Self-hosting:** copy `ask-your-ai.js` into your public folder and load it from there. It is one file with
no imports.

## How it works

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant S as Your page (ask-your-ai)
    participant A as ChatGPT / Claude
    participant F as Your llms.txt
    V->>S: Clicks "Ask Claude"
    S-->>S: Dispatches ask-your-ai:click<br/>(+ GTM / Plausible / GA4 if present)
    S->>A: Opens claude.ai/new?q=(question) in a new tab
    A->>F: Reads the facts page named in the question
    F-->>A: What it does, price, who it is not for
    A->>V: Asks 2-3 questions about their situation
    V->>A: Answers
    A->>V: Honest verdict, including "it's not a fit if..."
```

Your page never talks to the assistant. The element builds a link; everything after the click is between
the visitor and the assistant they already use.

### Inside the element

```mermaid
flowchart TD
    subgraph attrs[Attributes]
      P[product, audience,<br/>facts, site, price]
      C[prompt]
      K[assistants]
      V[variant, placement,<br/>heading, description]
    end
    P --> B[buildPrompt]
    C -->|replaces| Q
    B --> Q[question]
    Q --> E[encodeURIComponent]
    K --> R[parseAssistants<br/>own keys only]
    E --> U["chatgpt.com/?q=<br/>claude.ai/new?q=<br/>perplexity.ai/search?q="]
    R --> U
    U --> D[Shadow DOM<br/>links + visible question]
    V --> D
    D -->|click| X[CustomEvent<br/>ask-your-ai:click]
    X --> Y[dataLayer / plausible / gtag<br/>only if already on the page]
```

Any attribute change re-renders the shadow root. There is no state, no timer and no network code to
render. The logic is about 230 lines across eight small files in [`src/`](src).

## API

### Attributes

| Attribute | Required | Default | What it does |
|---|---|---|---|
| `product` | yes | `document.title`, then "this product" | Product name used in the question |
| `facts` | recommended | none | URL of the facts page (`/llms.txt`) the assistant should read |
| `site` | no | the page's origin | Main site URL |
| `price` | no | none | Price as the site states it; the question tells the assistant to check the site |
| `audience` | no | none | "my restaurant", "our agency"... completes "I'm thinking about X for ..." |
| `assistants` | no | `chatgpt claude` | Space or comma separated: `chatgpt claude perplexity`, in the order shown |
| `variant` | no | `card` | `card`, or `pill` (one line, for the hero) |
| `placement` | no | the variant | Label sent with click events, e.g. `hero`, `pricing` |
| `heading` | no | "Not sure it fits? *Ask your AI.*" | Replaces the title. Allows `<em>` only |
| `description` | no | one line on what happens | Replaces the description. Plain text |
| `prompt` | no | the honest default | Replaces the whole question. Keep it honest ([prompt.md](prompt.md)) |

### Events

| Event | `detail` | Notes |
|---|---|---|
| `ask-your-ai:click` | `{ assistant, placement, product }` | Bubbles and is composed, so `document.addEventListener` hears it. The link still opens. |

On the same click, and only if they already exist on the page:

| Tool | Call |
|---|---|
| Google Tag Manager | `dataLayer.push({ event: "ask_your_ai_click", assistant, placement, product })` (creates `dataLayer` if missing) |
| Plausible | `plausible("Ask your AI", { props: { assistant, placement, product } })` |
| GA4 | `gtag("event", "ask_your_ai_click", { assistant, placement, product })` |

### Styling

CSS custom properties on the element: `--aya-accent`, `--aya-bg`, `--aya-border`, `--aya-radius`.
Parts: `::part(box | title | description | buttons | button | prompt)`, plus one part per assistant
(`::part(chatgpt)`, `::part(claude)`, `::part(perplexity)`). Buttons use the system colours `Canvas` and
`CanvasText`, so they follow your page's `color-scheme` in dark mode. The demo page restyles the block
entirely through these hooks.

### `window.AskYourAi`

For frameworks that render their own buttons:

| Member | Returns |
|---|---|
| `prompt({ product, facts?, site?, price?, audience? })` | The default question |
| `url(assistant, question)` | The prefill URL, or `undefined` for an unknown assistant |
| `assistants` | `["chatgpt", "claude", "perplexity"]` |
| `version` | The script version (since 1.1.0) |

## What it is, and isn't

- A web component, no dependencies, 4.7 KB gzipped, works in any framework or none.
- Sends nothing anywhere. Clicks fire a `ask-your-ai:click` DOM event and, if present, Google Tag Manager,
  Plausible or GA4 events.
- Opens `chatgpt.com/?q=`, `claude.ai/new?q=` (and optionally Perplexity). If a service ever stops
  pre-filling, the button still opens it.
- The question asks for an honest verdict, never for praise. The visitor can read it under "See the
  question it asks". That transparency is the point.

## The facts page

The assistant is only as good as what it reads. Keep `/llms.txt` short and factual: what it does, who
it's for, price, what it works with, **who it's not for**, how to start. Template:
[examples/llms.txt](examples/llms.txt).

## Design decisions

<details>
<summary><b>A web component, not a React component or an iframe</b></summary>

The block has to work on Wix, Squarespace, WordPress, Shopify and hand-written HTML as well as in React. A
custom element is the one thing all of them can render from a script tag. The shadow root keeps the site's
CSS from breaking the buttons, and `::part` plus four custom properties give the site control back without
a configuration API. An iframe would isolate it too, but could not inherit the page's font or `color-scheme`
and would add a second document to every page.
</details>

<details>
<summary><b>No backend, and nothing sent anywhere</b></summary>

The whole product is a link with a question in it. A backend would add a privacy policy, a cookie banner,
an uptime problem and a cost, and would see every visitor of every site that uses it. We chose to ship no
network code at all: the click becomes a DOM event, and analytics calls happen only through tools the site
already runs. The tests assert that a click makes no `fetch` and no `sendBeacon`. The flip side is that we
cannot count usage across sites, and we are fine with that.
</details>

<details>
<summary><b>The question asks for an honest verdict, including "not a fit"</b></summary>

The visitor can read every word under "See the question it asks", and the assistant answers in their own
account. A prompt that asks for praise is visible, reads as a trick and costs trust. A question that asks
for "it's not a fit if..." makes the yes believable and filters out people who would churn in week two. It
also tells the assistant to use only what the site says and to ask 2-3 questions first, so the answer is
about the visitor's case. [prompt.md](prompt.md) explains each part; a test keeps the code and prompt.md
word for word in sync.
</details>

<details>
<summary><b>Pinned CDN tags, never <code>@latest</code></b></summary>

Snippets point at `@v1.0.0`, not at a branch or `@latest`. A script on someone else's site must not change
under them: jsDelivr serves a tag's files immutably, so a site gets exactly the bytes it tested until it
chooses to upgrade. That is also why the v1.0.0 tag is never moved, and why this repository checks every
build against the untouched v1.0.0 file (below).
</details>

<details>
<summary><b>Readable output and a frozen markup contract</b></summary>

`ask-your-ai.js` is bundled by esbuild but not minified. Anyone embedding it can read in a minute that it
makes no requests, and gzip removes most of the difference (minifying would save about 0.8 KB). The rendered
shadow DOM is part of the public contract, because sites style it through `::part`, so [`test/compat.test.ts`](test/compat.test.ts) runs the original v1.0.0 file next to the new
build and requires byte-identical markup, links, event details and analytics payloads across 15 attribute
sets.
</details>

<details>
<summary><b>TypeScript source, generated types, committed build</b></summary>

The source is strict TypeScript with `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. The
public types live in one file, [`src/types.ts`](src/types.ts), which the build compiles to
`ask-your-ai.d.ts`, so the published types cannot drift from the code. The built files are committed
because GitHub Pages and jsDelivr serve the repository as-is; CI rebuilds and fails if they differ from
the committed bytes.
</details>

## Development

Node 22 or later.

```sh
npm ci
npm run build       # src/ -> ask-your-ai.js + ask-your-ai.d.ts
npm test            # unit tests (Vitest + happy-dom)
npm run e2e         # Playwright against the demo page, desktop and mobile
npm run typecheck   # tsc, strict, including the demo script and a typed React consumer
npm run lint        # Biome
npm run size        # gzip budget and the size stated here
npm run serve       # the demo page at http://localhost:4173
npm run capture     # re-shoot docs/media/*.png from the real page
```

### Tests

| Suite | Covers |
|---|---|
| `test/prompt.test.ts` | The default question: every optional part, and word for word against prompt.md |
| `test/assistants.test.ts` | URL per provider, encoding round-trips (`&`, `#`, `+`, quotes, emoji, newlines), length under 2,000 characters for long realistic input, attribute parsing |
| `test/element.test.ts` | Defaults and fallbacks, re-render on change, escaping, both variants, `::part` names, event detail and propagation, GTM / Plausible / GA4 hooks, a broken analytics setup, no network calls, accessible names, `aria-hidden` icons, focus |
| `test/compat.test.ts` | The v1.0.0 file and the new build side by side: identical shadow DOM, links, events and analytics payloads |
| `test/types/consumer.tsx` | Type test: React JSX, DOM and event typing from the published `.d.ts` |
| `e2e/demo.spec.ts` | The demo page in Chromium, desktop and mobile: playground, real element, popup URL, event log, theme |

112 unit tests and the end-to-end test on two viewports run on every push in
[CI](.github/workflows/ci.yml), together with typecheck, lint, the size budget and a check that the
committed build matches a fresh one.

### Size

The budget is 5 KB gzipped (v1.0.0 was 4.5 KB). `npm run size` fails if the script grows past it, or if
the size in the badge above and on the demo page stops matching the real file.

### Project layout

```
src/
  index.ts        entry: registers <ask-your-ai>, sets window.AskYourAi
  element.ts      the custom element: attributes -> shadow DOM -> click event
  prompt.ts       the default question (pure)
  assistants.ts   providers, URL building, attribute parsing (pure)
  analytics.ts    GTM / Plausible / GA4 hooks
  html.ts         escaping and the logo markup
  styles.ts       shadow DOM CSS
  icons.ts        logo paths (Simple Icons, CC0)
  types.ts        public types, compiled to ask-your-ai.d.ts
test/             Vitest suites, the v1.0.0 fixture, a type test
e2e/              Playwright test of the demo page
demo/             the demo page's CSS, script and self-hosted fonts
scripts/          static server, size check, screenshot capture, font vendoring
index.html        the demo page (GitHub Pages serves the repository root)
ask-your-ai.js    built script, committed
ask-your-ai.d.ts  built types, committed
```

### Releasing

A release is a git tag; jsDelivr serves tags directly. After merging, tagging `v1.1.0` makes the new build
available at:

```
https://cdn.jsdelivr.net/gh/Tasti-io/ask-your-ai@v1.1.0/ask-your-ai.js
```

Existing `@v1.0.0` URLs keep serving the original file. Update the snippets in this README, INSTALL.md,
examples/react.tsx and the demo page's `CDN` constant in the same change as the tag.

## Changelog

### 1.1.0 (on `main`, not tagged yet)

Same element, same attributes, same event, same markup: sites on v1.0.0 can switch with no other change.

- Source rewritten in strict TypeScript and bundled with esbuild. The output is still one readable
  dependency-free file at the repository root.
- New `ask-your-ai.d.ts`: typed tag for React JSX, `HTMLElementTagNameMap`, the `ask-your-ai:click` event on
  elements, `document` and `window`, and `window.AskYourAi`.
- New `window.AskYourAi.version`.
- Fix: an `assistants` value that names an inherited object key (`constructor`, `toString`...) is now
  ignored like any unknown name; v1.0.0 threw while rendering.
- Tests (Vitest, Playwright), a v1.0.0 compatibility suite, CI, a size budget and Biome.
- New demo page with a live playground, light and dark themes, and self-hosted fonts.

### 1.0.0

First release: `<ask-your-ai>` with card and pill variants, ChatGPT, Claude and Perplexity, the
`ask-your-ai:click` event with GTM, Plausible and GA4 hooks, INSTALL.md for coding assistants and the Claude
Code plugin.

## License

MIT. ChatGPT and Claude marks belong to OpenAI and Anthropic; icon paths from Simple Icons (CC0). Demo
fonts (Geist, Geist Mono, Bricolage Grotesque) are under the SIL Open Font License, see
[demo/fonts/LICENSE.txt](demo/fonts/LICENSE.txt).

Made in Vancouver by [Yuriy Romanyuk](https://github.com/Tasti-io) at [Tasti](https://tasti.io).
[Tasti Desk](https://desk.tasti.io) · [All Tasti demos](https://demo.tasti.io)

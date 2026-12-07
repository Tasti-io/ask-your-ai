# ask-your-ai

**Let visitors ask their own AI whether you fit.**

A drop-in block for any website. One click opens ChatGPT or Claude with an honest question already typed
in: the assistant reads your facts page (`llms.txt`), asks the visitor 2-3 questions about their
situation, then gives a straight verdict, including when you're *not* a fit.

[Live demo](https://tasti-io.github.io/ask-your-ai/) · [Install with your AI](#install-with-your-ai) · [The question](prompt.md)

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

`variant="pill"` gives a one-line version for the hero. React and Next.js: see
[examples/react.tsx](examples/react.tsx). All attributes: [INSTALL.md](INSTALL.md#4-attributes).

## What it is, and isn't

- A web component, no dependencies, about 10 KB, works in any framework or none.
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

## License

MIT. ChatGPT and Claude marks belong to OpenAI and Anthropic; icon paths from Simple Icons (CC0).

Made in Vancouver by [Yuriy Romanyuk](https://github.com/Tasti-io) at [Tasti](https://tasti.io).

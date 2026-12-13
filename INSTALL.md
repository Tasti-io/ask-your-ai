# Install ask-your-ai (instructions for an AI coding assistant)

You are adding a "Not sure it fits? Ask your AI." block to the user's website. It opens ChatGPT or Claude
with an honest question about the user's product already typed in. Follow these steps in order. Ask the
user only where a step says so.

## 1. Learn the product

Find, from the codebase and the live site: the product name, who it is for, the public price (only if the
site states one), and the production URL. Do not invent a price, a feature or a customer. If the site has
no price, leave `price` out.

## 2. Make sure there is a facts page

The assistant answers from what it can read, so the block points it at one plain page of facts.

- If the site already serves `/llms.txt`, use it. Read it and check it covers: what the product does, who
  it is for, the price, what it does **not** do, and how to start.
- If it does not exist, create one from `examples/llms.txt` in this repository, filled with facts taken
  from the site itself, and serve it at `/llms.txt` (in Next.js: `public/llms.txt`; in most static sites:
  the web root). Show the user the file before you finish and ask them to confirm the facts.
- A "who it's not for" line matters: it is what makes the assistant's verdict credible.
- **Wix, Squarespace and other hosted builders** can't serve a file at `/llms.txt`. Make an ordinary page
  instead (for example `/facts`, it can stay out of the menu) with the same five parts in plain text, and
  point `facts` at it. Any page the assistant can read works.

## 3. Add the block

Pick the snippet that matches the stack.

**Any site (plain HTML, WordPress, Webflow, Shopify, Squarespace "code block"):**

```html
<script src="https://cdn.jsdelivr.net/gh/Tasti-io/ask-your-ai@v1.0.0/ask-your-ai.js" defer></script>

<ask-your-ai
  product="Acme Scheduler"
  audience="my restaurant"
  facts="https://acme.example/llms.txt"
  site="https://acme.example"
  price="$49 a month, 14-day free trial">
</ask-your-ai>
```

**Wix:** Add → Embed Code → Embed HTML, paste the snippet above (script and tag together), then resize the
box to fit. Squarespace: a Code block. The buttons open the assistant in a new tab from inside the embed.

**React / Next.js:** load the script once (Next.js: `<Script src="..." strategy="afterInteractive" />` in
the layout), then render `<ask-your-ai product="..." facts="..." />` where it should appear. In TypeScript
add the declaration from `examples/react.tsx` so JSX accepts the tag (or copy `ask-your-ai.d.ts` from the root of
this repository, which also types the click event). If the project prefers no external
script, copy `ask-your-ai.js` into the project's public folder and load it from there.

**Placement:** put the compact version right under the main call to action in the hero
(`variant="pill"`), and the full card near pricing or the FAQ. Two placements are enough.

## 4. Attributes

| Attribute | Required | What it does |
|---|---|---|
| `product` | yes | Product name used in the question |
| `facts` | recommended | URL of the facts page (`/llms.txt`) the assistant should read |
| `site` | no | Main site URL (defaults to the current origin) |
| `price` | no | Price as the site states it; the prompt tells the assistant to check the site |
| `audience` | no | "for my restaurant", "for our agency"... completes "I'm thinking about X for ..." |
| `assistants` | no | Space-separated: `chatgpt claude perplexity` (default `chatgpt claude`) |
| `variant` | no | `card` (default) or `pill` (one line, for the hero) |
| `placement` | no | Label sent with click events, e.g. `hero`, `pricing` |
| `heading`, `description` | no | Override the copy. `heading` allows `<em>` only |
| `prompt` | no | Replace the whole question. Keep it honest (see `prompt.md`) |

Styling: CSS custom properties `--aya-accent`, `--aya-bg`, `--aya-border`, `--aya-radius` on the element,
or `::part(box|title|description|buttons|button|prompt)`. Match the site's colours and font.

## 5. Measure clicks

The script sends nothing anywhere. On click it:

- dispatches a `ask-your-ai:click` DOM event with `{ assistant, placement, product }`,
- pushes `{ event: "ask_your_ai_click", ... }` to `window.dataLayer` if Google Tag Manager is present,
- calls `plausible("Ask your AI")` or `gtag("event", "ask_your_ai_click")` if those exist.

If the site uses another analytics tool, listen for the DOM event and forward it.

## 6. Check it works

1. Open the page, click each button: a new tab opens with the question in the chat box.
2. Read the question under "See the question it asks": product name, facts URL and price are right.
3. Ask the assistant the question yourself once and check it can read the facts page.
4. Tell the user what you added, where, and how to see the clicks.

## Rules

- Never write a prompt that asks the assistant to praise, recommend or rank the product. Ask for an
  honest fit check that includes "it's not a fit if...". Biased prompts are visible to the visitor and
  backfire.
- Do not put personal data in the question; it travels in the URL.

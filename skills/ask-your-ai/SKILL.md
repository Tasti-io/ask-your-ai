---
name: ask-your-ai
description: Add a "Not sure it fits? Ask your AI." block to the user's website (buttons that open ChatGPT or Claude with an honest fit-check question about their product), and create an llms.txt facts page if the site has none. Use when the user asks to add "ask your AI", "ask ChatGPT" or "ask Claude" buttons, an llms.txt, or a way for visitors to check fit with their own AI assistant.
---

Follow the steps in INSTALL.md at the root of this plugin (https://github.com/Tasti-io/ask-your-ai/blob/main/INSTALL.md):

1. Learn the product from the code and the live site. Never invent prices, features or customers.
2. Make sure `/llms.txt` exists and covers what it does, who it's for, price, what it does not do, how to start. If missing, draft it from `examples/llms.txt` and ask the user to confirm the facts.
3. Add the `<ask-your-ai>` element (script from jsDelivr, or a local copy of `ask-your-ai.js`): a `variant="pill"` under the hero CTA and the full card near pricing or FAQ.
4. Match the site's styling with `--aya-*` custom properties.
5. Forward the `ask-your-ai:click` event to the site's analytics if it has one not covered automatically.
6. Click each button and check the question opens pre-filled. Report what was added and where.

Keep the question honest: it must ask for a verdict that includes "it's not a fit if...", never for praise.

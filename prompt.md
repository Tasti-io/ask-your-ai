# The question

This is what the default question looks like once filled in:

> I'm thinking about Acme Scheduler for my restaurant. Read https://acme.example/llms.txt (and
> https://acme.example if you need more) and help me decide honestly whether it fits. Briefly cover what it
> does, the price ($49 a month, 14-day free trial; check the site) and what it doesn't do. Before a
> verdict, ask me 2-3 questions about my situation. Then give a clear verdict, including "it's not a fit
> if...". Use only what the site says.

## Why it is written this way

1. **It points at a source.** "Read /llms.txt" makes the assistant fetch your facts instead of guessing
   from its training data, which may be old or empty for a young product.
2. **It asks questions before the verdict.** The visitor gets an answer about *their* situation. This is
   the part a landing page cannot do.
3. **It asks for "not a fit if...".** An honest no is what makes the yes believable. It also filters out
   people who would churn in week two.
4. **It stays inside the site.** "Use only what the site says" keeps the assistant from inventing
   features or prices.
5. **It never asks for praise.** The visitor can read the question. "Tell me why X is the best" reads as
   a trick and costs you trust.

## Writing your own

Keep the five parts above. Name your real audience ("for my dental clinic", "for a 3-person agency").
If you have a clear "who it's not for", put it in `llms.txt`, not in the prompt.

Prefill links used: `https://chatgpt.com/?q=`, `https://claude.ai/new?q=`,
`https://www.perplexity.ai/search?q=`. Each service may change these; the block keeps working as a link
even if a service stops pre-filling.

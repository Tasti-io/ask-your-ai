// Next.js / React example. Load the script once (e.g. in app/layout.tsx), then use the tag anywhere.
import Script from "next/script";

// Lets TypeScript accept <ask-your-ai> in JSX. The same typing ships in ask-your-ai.d.ts at the root of the
// repository: copy that file into your project instead of this block if you want the full attribute docs.
declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "ask-your-ai": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        product: string;
        facts?: string;
        site?: string;
        price?: string;
        audience?: string;
        assistants?: string;
        variant?: "card" | "pill";
        placement?: string;
        heading?: string;
        description?: string;
        prompt?: string;
      };
    }
  }
}

export function AskYourAiScript() {
  return (
    <Script src="https://cdn.jsdelivr.net/gh/Tasti-io/ask-your-ai@v1.1.0/ask-your-ai.js" strategy="afterInteractive" />
  );
}

export function HeroAskAi() {
  return (
    <ask-your-ai
      variant="pill"
      placement="hero"
      product="Acme Scheduler"
      audience="my restaurant"
      facts="https://acme.example/llms.txt"
      price="$49 a month, 14-day free trial"
    />
  );
}

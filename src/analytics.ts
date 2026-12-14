import type { AskYourAiClickDetail } from "./types";

/** Analytics globals we call if the site already has them. Declared here, not globally, to keep the public types clean. */
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  plausible?: (event: string, options?: { props?: object }) => void;
  gtag?: (command: "event", name: string, params?: object) => void;
};

/**
 * Forwards a click to analytics the site already runs: Google Tag Manager (`dataLayer`), Plausible and GA4 (`gtag`).
 * Nothing is sent anywhere by this script itself, and a broken analytics setup never breaks the link.
 */
export function reportClick(detail: AskYourAiClickDetail): void {
  const w = window as AnalyticsWindow;
  try {
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: "ask_your_ai_click", ...detail });
  } catch {}
  try {
    if (w.plausible) w.plausible("Ask your AI", { props: detail });
  } catch {}
  try {
    if (w.gtag) w.gtag("event", "ask_your_ai_click", detail);
  } catch {}
}

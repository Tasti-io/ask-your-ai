import type { Assistant } from "./assistants";

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escapes text for HTML content and double-quoted attributes. */
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, (c) => ENTITIES[c] as string);

/** The `heading` attribute may contain `<em>` and `</em>`; every other `<` is escaped, so no other tag can render. */
export const safeHeading = (s: string): string => s.replace(/<(?!\/?em>)/g, "&lt;");

/** Inline logo, hidden from assistive tech (the button text names the assistant). */
export const logo = (a: Assistant, size: number): string =>
  a.path
    ? `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${a.fill}" aria-hidden="true" focusable="false"><path d="${a.path}"/></svg>`
    : "";

// Type definitions for ask-your-ai 1.1.0. Generated from src/types.ts by build.mjs.
// Loading the script from a CDN? Copy this file into your project; TypeScript picks it up from any included folder.
// The JSX typing needs @types/react (or skipLibCheck), because it augments the "react" module.
/**
 * Public types for ask-your-ai. This file is compiled to the root `ask-your-ai.d.ts`
 * (see build.mjs), so it is the single place the published API is described.
 */
/** Assistants the block can open. `perplexity` is opt-in through the `assistants` attribute. */
export type AssistantId = "chatgpt" | "claude" | "perplexity";
/** What the default question is built from. Mirrors the element's attributes. */
export interface PromptInput {
    /** Product name used in the question. */
    product: string;
    /** URL of the facts page (`/llms.txt`) the assistant should read. */
    facts?: string;
    /** Main site URL. The element defaults it to the current origin. */
    site?: string;
    /** Price as the site states it. The question tells the assistant to check the site. */
    price?: string;
    /** Completes "I'm thinking about X for ...", e.g. "my restaurant". */
    audience?: string;
}
/** `event.detail` of the `ask-your-ai:click` DOM event, and the payload sent to analytics hooks. */
export interface AskYourAiClickDetail {
    /** Which button was clicked. */
    assistant: AssistantId;
    /** The `placement` attribute, else the `variant`, else `"card"`. */
    placement: string;
    /** The `product` attribute, or `""` when it is not set. */
    product: string;
}
/** Attributes of `<ask-your-ai>`. All are plain strings, as in HTML. */
export interface AskYourAiAttributes {
    /** Product name used in the question. Falls back to `document.title`. */
    product: string;
    /** URL of the facts page (`/llms.txt`). Recommended. */
    facts?: string;
    /** Main site URL. Defaults to the current origin. */
    site?: string;
    /** Price as the site states it. Leave out if the site states none. */
    price?: string;
    /** "my restaurant", "our agency"... completes "I'm thinking about X for ...". */
    audience?: string;
    /** Space or comma separated: `chatgpt claude perplexity`. Default `chatgpt claude`. */
    assistants?: string;
    /** `card` (default) or `pill`, a one-line version for the hero. */
    variant?: "card" | "pill";
    /** Label sent with click events, e.g. `hero`, `pricing`. */
    placement?: string;
    /** Replaces the title. Allows `<em>` only. */
    heading?: string;
    /** Replaces the one-line description. Plain text. */
    description?: string;
    /** Replaces the whole question. Keep it honest (see prompt.md). */
    prompt?: string;
}
/** The `<ask-your-ai>` element. */
export interface AskYourAiElement extends HTMLElement {
    /** The exact question the buttons send, after defaults are applied. */
    readonly prompt: string;
}
/** `window.AskYourAi`: the same links without the element, for frameworks that render their own buttons. */
export interface AskYourAiApi {
    /** Builds the default question. */
    prompt(input: PromptInput): string;
    /** Prefill URL for one assistant, or `undefined` for an unknown id. The prompt is URL-encoded for you. */
    url(assistant: string, prompt: string): string | undefined;
    /** Every assistant id the script knows. */
    assistants: AssistantId[];
    /** Script version, e.g. `"1.1.0"`. Added in 1.1.0. */
    version: string;
}
declare global {
    interface Window {
        AskYourAi: AskYourAiApi;
    }
    interface HTMLElementTagNameMap {
        "ask-your-ai": AskYourAiElement;
    }
    interface HTMLElementEventMap {
        "ask-your-ai:click": CustomEvent<AskYourAiClickDetail>;
    }
    interface DocumentEventMap {
        "ask-your-ai:click": CustomEvent<AskYourAiClickDetail>;
    }
    interface WindowEventMap {
        "ask-your-ai:click": CustomEvent<AskYourAiClickDetail>;
    }
}
/** React props: the attributes plus everything a normal HTML element accepts. */
export type AskYourAiReactProps = import("react").DetailedHTMLProps<import("react").HTMLAttributes<HTMLElement>, HTMLElement> & AskYourAiAttributes;
declare module "react" {
    namespace JSX {
        interface IntrinsicElements {
            "ask-your-ai": AskYourAiReactProps;
        }
    }
}

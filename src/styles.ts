/**
 * Shadow DOM styles. Sites restyle the block with the `--aya-*` custom properties on the element
 * or with `::part(box|title|description|buttons|button|prompt)`, so these selectors are kept stable.
 * Buttons use the system colours `Canvas`/`CanvasText`, which follow the page's `color-scheme`.
 */
export const CSS = `
:host{display:block;font:inherit;color:inherit;--aya-accent:#14a38b;--aya-bg:rgba(20,163,139,.08);--aya-border:rgba(20,163,139,.28);--aya-radius:16px}
.box{border:1px solid var(--aya-border);background:var(--aya-bg);border-radius:var(--aya-radius);padding:18px 20px;display:flex;flex-direction:column;gap:12px}
:host([variant=pill]) .box{flex-direction:row;flex-wrap:wrap;align-items:center;padding:10px 14px;border-radius:999px;gap:10px}
.t{margin:0;font-weight:650;font-size:1.05em;line-height:1.3}
.t em{font-style:normal;color:var(--aya-accent)}
.d{margin:0;opacity:.78;font-size:.95em;line-height:1.45}
:host([variant=pill]) .d,:host([variant=pill]) details{display:none}
.b{display:flex;flex-wrap:wrap;gap:8px}
a{display:inline-flex;align-items:center;gap:8px;padding:9px 14px;border-radius:999px;border:1px solid var(--aya-border);background:Canvas;color:CanvasText;text-decoration:none;font-weight:600;font-size:.95em;line-height:1}
a:hover{border-color:var(--aya-accent)}
a:focus-visible{outline:2px solid var(--aya-accent);outline-offset:2px}
.ar{opacity:.55}
details{font-size:.88em;opacity:.8}
summary{cursor:pointer}
details p{margin:8px 0 0;line-height:1.45}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}`;

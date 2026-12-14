// Captures the README hero images from the real demo page with Playwright: the pill and card variants,
// light and dark, at 2x. Real renders only, never mock-ups. Run: npm run capture
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const PORT = 4399;
const server = spawn(process.execPath, ["scripts/serve.mjs"], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: "pipe",
});
await new Promise((resolve) => server.stdout.once("data", resolve));

const browser = await chromium.launch();
try {
  for (const theme of /** @type {const} */ (["light", "dark"])) {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 900 },
      deviceScaleFactor: 2,
      colorScheme: theme,
    });
    await page.addInitScript((t) => localStorage.setItem("aya-theme", t), theme);
    // Keep the capture offline: nothing outside localhost is requested.
    await page.route(/^https?:\/\/(?!localhost)/, (route) => route.abort());
    await page.goto(`http://localhost:${PORT}/`);
    await page.evaluate(async () => {
      await document.fonts.ready;
      for (const a of document.getAnimations()) a.finish();
    });
    await page.locator("#showcase").screenshot({ path: `docs/media/block-${theme}.png`, animations: "disabled" });
    console.log(`docs/media/block-${theme}.png`);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}

import { readFileSync } from "node:fs";
import { defineConfig } from "vitest/config";

const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };

export default defineConfig({
  define: { __VERSION__: JSON.stringify(pkg.version) },
  test: {
    environment: "happy-dom",
    environmentOptions: { happyDOM: { url: "https://shop.example/pricing" } },
    include: ["test/**/*.test.ts"],
    // Every file gets a fresh window, so each can register <ask-your-ai> from a different build.
    isolate: true,
  },
});

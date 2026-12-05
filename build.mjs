// Builds ask-your-ai.js from src/ask-your-ai.template.js: inlines the two logo paths and the version.
// Logos: OpenAI from simple-icons@13.21.0, Claude from simple-icons@16.39.0 (CC0). Run: node build.mjs
import { readFileSync, writeFileSync } from "node:fs";
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const out = readFileSync("src/ask-your-ai.template.js", "utf8")
  .replace("__VERSION__", pkg.version)
  .replace("__OPENAI_PATH__", readFileSync("src/openai.path", "utf8").trim())
  .replace("__CLAUDE_PATH__", readFileSync("src/claude.path", "utf8").trim());
writeFileSync("ask-your-ai.js", out);
console.log(`ask-your-ai.js ${pkg.version} · ${(out.length / 1024).toFixed(1)} KB`);

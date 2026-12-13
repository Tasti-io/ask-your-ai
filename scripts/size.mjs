// Size budget for the published script. Fails CI if ask-your-ai.js grows past the budget, or if the size
// stated in the README badge and on the demo page no longer matches the real gzip size.
// Run: npm run size
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const BUDGET_GZIP = 5 * 1024; // bytes. v1.0.0 was 4,596.
const js = readFileSync("ask-your-ai.js");
const gz = gzipSync(js, { level: 9 }).length;
const label = `${(Math.round((gz / 1024) * 10) / 10).toFixed(1)} KB`;

console.log(
  `ask-your-ai.js  raw ${js.length.toLocaleString("en-US")} B  gzip ${gz.toLocaleString("en-US")} B (${label})  budget ${BUDGET_GZIP.toLocaleString("en-US")} B`,
);

const problems = [];
if (gz > BUDGET_GZIP) problems.push(`gzip size ${gz} B is over the ${BUDGET_GZIP} B budget`);
/** @type {[string, string][]} */
const stated = [
  ["README.md", `gzip-${label.replace(" ", "%20")}`],
  ["index.html", `<b data-gzip>${label}</b>`],
];
for (const [file, needle] of stated) {
  if (!readFileSync(file, "utf8").includes(needle)) problems.push(`${file} should state the gzip size as "${needle}"`);
}
if (problems.length) {
  for (const p of problems) console.error(`size: ${p}`);
  process.exit(1);
}

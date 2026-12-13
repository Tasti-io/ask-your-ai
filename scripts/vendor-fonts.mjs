// Copies the three Latin variable fonts the demo page uses from @fontsource-variable (devDependencies)
// into demo/fonts/, so GitHub Pages serves them from this repository and the page makes no third-party request.
// Run after bumping a font package: npm run fonts
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const FONTS = [
  ["geist", "geist-latin-wght-normal.woff2"],
  ["geist-mono", "geist-mono-latin-wght-normal.woff2"],
  ["bricolage-grotesque", "bricolage-grotesque-latin-wght-normal.woff2"],
];

mkdirSync("demo/fonts", { recursive: true });
const notes = ["Fonts vendored by scripts/vendor-fonts.mjs. All SIL Open Font License 1.1.", ""];
for (const [pkg, file] of FONTS) {
  const dir = `node_modules/@fontsource-variable/${pkg}`;
  copyFileSync(`${dir}/files/${file}`, `demo/fonts/${file}`);
  const { version } = JSON.parse(readFileSync(`${dir}/package.json`, "utf8"));
  notes.push(`${file}  from @fontsource-variable/${pkg}@${version}`);
  notes.push("", readFileSync(`${dir}/LICENSE`, "utf8").trim(), "", "-".repeat(72), "");
}
writeFileSync("demo/fonts/LICENSE.txt", `${notes.join("\n")}\n`);
console.log(`vendored ${FONTS.length} fonts into demo/fonts`);

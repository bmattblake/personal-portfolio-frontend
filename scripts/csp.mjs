// After `astro build`: hash every inline <script> in dist/*.html and write
// dist/staticwebapp.config.json with those hashes in the CSP script-src.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

const DIST = "dist";
const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return htmlFiles(p);
    return p.endsWith(".html") ? [p] : [];
  });
}

const hashes = new Set();
for (const file of htmlFiles(DIST)) {
  for (const m of readFileSync(file, "utf8").matchAll(INLINE_SCRIPT)) {
    hashes.add(`'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`);
  }
}

const template = readFileSync("staticwebapp.config.json", "utf8");
if (!template.includes("__SCRIPT_HASHES__")) throw new Error("staticwebapp.config.json is missing __SCRIPT_HASHES__");
writeFileSync(join(DIST, "staticwebapp.config.json"), template.replace("__SCRIPT_HASHES__", [...hashes].sort().join(" ")));
console.log(`csp: ${hashes.size} inline script hash(es) written to ${DIST}/staticwebapp.config.json`);

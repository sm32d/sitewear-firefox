// Makes the source-code zip that addons.mozilla.org asks for. Usage: npm run source
// It archives the last commit, so what reviewers rebuild is exactly what is in git.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";

const dirty = execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trimEnd();
if (dirty) {
  console.error(`You have uncommitted changes:\n\n${dirty}\n`);
  console.error("The source zip is made from the last commit. Commit first, so reviewers get the same code you built.");
  process.exit(1);
}

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const manifest = JSON.parse(readFileSync("public/manifest.json", "utf8"));
if (pkg.version !== manifest.version) {
  console.error(`Version mismatch: package.json is ${pkg.version} but public/manifest.json is ${manifest.version}.`);
  process.exit(1);
}

mkdirSync("web-ext-artifacts", { recursive: true });
const out = `web-ext-artifacts/sitewear-${pkg.version}-source.zip`;
execFileSync("git", ["archive", "--format=zip", "-o", out, "HEAD"], { stdio: "inherit" });
console.log(`Wrote ${out}`);
console.log("Upload it when addons.mozilla.org asks for the source code. Build steps are in README.md.");

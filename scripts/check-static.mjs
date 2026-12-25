/*
 * Compares a served copy of `out` with the files themselves.
 * Usage: node scripts/check-static.mjs http://localhost:4180
 */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const OUT = "out";
const base = process.argv[2];
const securityHeaders = Object.entries(
  JSON.parse(await readFile("security-headers.json", "utf8")),
);

/** Pages are served without `.html`, and `index.html` as the folder itself. */
function addressOf(file) {
  if (file === "index.html") return "/";
  // Cloudflare redirects a plain `$` to its encoded form, so ask for that one.
  const parts = file
    .replace(/\.html$/, "")
    .split("/")
    .map(encodeURIComponent);
  return `/${parts.join("/")}`;
}

const get = (address) =>
  fetch(new URL(address, base), {
    redirect: "manual",
    signal: AbortSignal.timeout(10_000),
  });

const entries = await readdir(OUT, { recursive: true, withFileTypes: true });
const files = entries
  .filter((entry) => entry.isFile() && entry.name !== "_headers")
  .map((entry) => path.relative(OUT, path.join(entry.parentPath, entry.name)))
  .map((file) => file.split(path.sep).join("/"));
assert.ok(files.includes("index.html"), "The home page is missing");

for (const file of files) {
  const address = addressOf(file);
  const response = await get(address);
  assert.equal(response.status, 200, address);
  const body = Buffer.from(await response.arrayBuffer());
  assert.ok(body.equals(await readFile(path.join(OUT, file))), address);
  for (const [name, value] of securityHeaders) {
    assert.equal(response.headers.get(name), value, `${name} of ${address}`);
  }
  const cache = response.headers.get("cache-control") ?? "";
  assert.equal(
    cache.includes("immutable"),
    file.startsWith("_next/static/"),
    `Cache-Control of ${address}`,
  );
}

const image = await get("/opengraph-image");
assert.equal(image.headers.get("content-type"), "image/png");

const missing = await get("/this-page-does-not-exist");
assert.equal(missing.status, 404);
assert.match(await missing.text(), /Batu Ozogul/);
assert.equal((await get("/_headers")).status, 404, "_headers is public");

console.log(`${files.length} files are served correctly.`);

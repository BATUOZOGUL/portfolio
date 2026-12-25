/*
 * Builds the site as plain files in `out`, for a host without a Next.js server.
 * Usage: NEXT_PUBLIC_SITE_URL=https://example.com npm run build:static
 */
import { spawnSync } from "node:child_process";
import { readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT = "out";

/** The address becomes part of the pages, so a build without it would be wrong. */
function requireSiteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value || !URL.canParse(value) || new URL(value).origin !== value) {
    console.error(
      "Set NEXT_PUBLIC_SITE_URL to the address of the site, for example https://example.com (no slash at the end).",
    );
    process.exit(1);
  }
}

function build() {
  const next = path.join("node_modules", "next", "dist", "bin", "next");
  const { status } = spawnSync(process.execPath, [next, "build"], {
    stdio: "inherit",
    env: { ...process.env, BUILD_OUTPUT: "export" },
  });
  if (status !== 0) process.exit(status ?? 1);
}

/*
 * Next.js names the files it loads ahead of a click after their path, with dots:
 * `__next.projects.__PAGE__.txt`. On Windows version 16.5.3 leaves the
 * separators in, which creates folders that no page asks for.
 */
async function flattenPrefetchFiles() {
  const entries = await readdir(OUT, { recursive: true, withFileTypes: true });
  const folders = new Set();
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const parts = path.join(entry.parentPath, entry.name).split(path.sep);
    const start = parts.findIndex((part) => part.startsWith("__next."));
    if (start === -1 || start === parts.length - 1) continue;
    const target = path.join(
      ...parts.slice(0, start),
      parts.slice(start).join("."),
    );
    await rename(path.join(...parts), target);
    folders.add(path.join(...parts.slice(0, start + 1)));
  }
  for (const folder of folders) await rm(folder, { recursive: true });
}

/** Cloudflare reads response headers from this file. It does not publish it. */
async function writeHeaders() {
  const security = JSON.parse(await readFile("security-headers.json", "utf8"));
  const rules = {
    "/*": {
      ...security,
      "Strict-Transport-Security": "max-age=31536000",
    },
    // The names of these files change with their content.
    "/_next/static/*": {
      "Cache-Control": "public, max-age=31536000, immutable",
    },
    // This file has no extension that tells its type.
    "/opengraph-image": { "Content-Type": "image/png" },
  };
  const text = Object.entries(rules)
    .map(([pattern, headers]) =>
      [
        pattern,
        ...Object.entries(headers).map(
          ([name, value]) => `  ${name}: ${value}`,
        ),
      ].join("\n"),
    )
    .join("\n\n");
  await writeFile(path.join(OUT, "_headers"), `${text}\n`);
}

requireSiteUrl();
await rm(OUT, { recursive: true, force: true });
build();
await flattenPrefetchFiles();
await writeHeaders();
console.log(`The site is ready in ${OUT}.`);

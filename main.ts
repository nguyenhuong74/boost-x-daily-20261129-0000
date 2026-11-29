// main.ts — entrypoint for the make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261129-0000), Node 22, standard library only.
//
// The entry itself is four quote posts on X, each answering a different one of
// @makefunai's newest posts, all from the one public account @noctisbitcoin.
// This program does the one mechanical job the bounty asks of the repository:
// it copies POSTS.json — the list of those four posts' addresses — from the
// repository root into the output directory, where the house reads it.
//
// It takes no arguments, reads no environment secret, touches no network and
// no clock, and reads nothing outside the repository, so two runs always
// write the same bytes.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(OUTPUT_DIR, { recursive: true });

const source = join(BOT_DIR, "POSTS.json");

// Read first so a missing or malformed POSTS.json fails loudly here, with a
// clear message, instead of surfacing as a silent bad copy downstream. The
// parse is validation only: the copy below moves the file byte for byte, so
// two runs always write the same bytes.
const parsed = JSON.parse(readFileSync(source, "utf8")) as unknown;
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error(`POSTS.json in ${BOT_DIR} is not a {"posts": [...]} object.`);
  process.exit(1);
}

try {
  copyFileSync(source, join(OUTPUT_DIR, "POSTS.json"));
} catch (err) {
  console.error(
    `Could not copy POSTS.json from ${BOT_DIR} to ${OUTPUT_DIR}: ${(err as Error).message}`,
  );
  process.exit(1);
}

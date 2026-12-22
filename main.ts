// Boost-X entry carrier (boost-x-daily-20261222-2000).
//
// The entry itself lives on X: up to four quote posts answering
// make.fun's newest posts, each carrying make.fun and one of the
// entrant's play codes, each answered make.fun post liked from the
// same account. Score is 2 per repost and quote plus 1 per like,
// views breaking exact ties, counted only for gains after the entry
// is handed in. This program has one job only — ferry POSTS.json
// from the repository root into the grader's output folder, byte for
// byte, so the house reads exactly the post addresses the entrant
// handed in. It runs the same way twice and writes the same bytes
// both times.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const manifestName = 'POSTS.json';

const sourcePath = join(sourceDir, manifestName);
if (!existsSync(sourcePath)) {
  console.error(`boost-x carrier: ${manifestName} missing under ${sourceDir}`);
  process.exit(1);
}

// Guard the manifest's shape before ferrying it: the house refuses a
// list longer than four posts, and a malformed file earns nothing.
const manifest = JSON.parse(readFileSync(sourcePath, 'utf8')) as { posts?: unknown };
if (!Array.isArray(manifest.posts) || manifest.posts.length > 4) {
  console.error('boost-x carrier: POSTS.json must name at most four post addresses');
  process.exit(1);
}
const seen = new Set<string>();
for (const post of manifest.posts) {
  if (typeof post !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(post)) {
    console.error(`boost-x carrier: not an X post address: ${String(post)}`);
    process.exit(1);
  }
  // The house reads a post named twice only once; refuse the duplicate
  // here so the handed-in list is exactly the list that gets read.
  const id = post.split('/status/')[1];
  if (seen.has(id)) {
    console.error(`boost-x carrier: duplicate post address: ${post}`);
    process.exit(1);
  }
  seen.add(id);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, manifestName));
console.log(`boost-x carrier: ferried ${manifest.posts.length} post address(es)`);

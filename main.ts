// Hand-in program for a make.fun boost-posts entry.
// Node 22, standard library only: no network, no clock, no files outside
// the repository.
//
// The entry itself is the posts on X: four quote posts from @teamxspark457,
// each answering a different recent post by @makefunai. This repository
// only hands their addresses in. POSTS.json at the root is the sheet that
// names them, and all this program does is carry that sheet, byte for byte,
// into the output directory it is pointed at, and finish with exit code 0.
// Nothing the program writes is scored: make.fun reads POSTS.json from the
// repository and the posts themselves on X.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The grader mounts the repository at /bot and the output at /output and
// names both through the environment. Locally the same two variables point
// the program at a scratch folder instead. When no repository directory is
// named, fall back to the current working directory, which is the
// repository root when the program is run the way the kit describes.
const repoDir = process.env.MAKEFUN_BOT_DIR ?? process.cwd();
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// A post address is an X status link: x.com or twitter.com, a handle, then
// /status/ and the id digits only.
const POST_ADDRESS =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

function handIn(): void {
  const sheet = readFileSync(join(repoDir, "POSTS.json"), "utf8");

  // Refuse to hand in a sheet that is not the list the bounty asks for:
  // a JSON object whose "posts" member is an array of one to four post
  // addresses. Failing loudly here beats copying a malformed file into
  // the output and letting the house refuse the entry for it.
  const parsed: unknown = JSON.parse(sheet);
  if (typeof parsed !== "object" || parsed === null) {
    throw new Error('POSTS.json must hold a {"posts": [...]} object');
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
    throw new Error("POSTS.json must list between 1 and 4 posts");
  }
  for (const post of posts) {
    if (typeof post !== "string" || !POST_ADDRESS.test(post)) {
      throw new Error(`not an X post address: ${String(post)}`);
    }
  }

  mkdirSync(outputDir, { recursive: true });
  // Copy the sheet exactly as it stands, byte for byte: the house reads
  // POSTS.json from the repository, so the output copy must match it.
  writeFileSync(join(outputDir, "POSTS.json"), sheet);
}

handIn();

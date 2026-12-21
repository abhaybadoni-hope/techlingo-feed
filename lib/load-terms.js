// Loads the term data the same way the browser does, for Node scripts
// (the validator and the daily robot).
//
// The browser runs posts.js first (it defines TAGS and starts the POSTS list),
// then every file in terms/ (each one adds more terms with POSTS.push), then
// paths.js. index.html lists those files; scripts/validate.mjs checks that it
// lists all of them.

import fs from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);

export function termFiles() {
  const dir = new URL("terms/", root);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".js"))
    .sort()
    .map((name) => `terms/${name}`);
}

// Returns { TAGS, POSTS, PATHS, CAREERS, COMPARISONS, files }. Each post gets a hidden `_file`
// property saying which file it came from, for error messages.
export function loadTerms({ postsSource } = {}) {
  const files = ["posts.js", ...termFiles()];
  const sandbox = {};
  vm.createContext(sandbox);
  const seen = new Set();
  for (const file of files) {
    const source = file === "posts.js" && postsSource ? postsSource : fs.readFileSync(new URL(file, root), "utf8");
    vm.runInContext(`${source}\n;this.TAGS = TAGS; this.POSTS = POSTS;`, sandbox, { filename: file });
    for (const post of sandbox.POSTS) {
      if (!seen.has(post)) {
        Object.defineProperty(post, "_file", { value: file, enumerable: false });
        seen.add(post);
      }
    }
  }
  vm.runInContext(`${fs.readFileSync(new URL("paths.js", root), "utf8")}\n;this.PATHS = PATHS;`, sandbox, {
    filename: "paths.js",
  });
  vm.runInContext(`${fs.readFileSync(new URL("careers.js", root), "utf8")}\n;this.CAREERS = CAREERS;`, sandbox, {
    filename: "careers.js",
  });
  vm.runInContext(`${fs.readFileSync(new URL("compare.js", root), "utf8")}\n;this.COMPARISONS = COMPARISONS;`, sandbox, {
    filename: "compare.js",
  });
  return {
    TAGS: sandbox.TAGS,
    POSTS: sandbox.POSTS,
    PATHS: sandbox.PATHS,
    CAREERS: sandbox.CAREERS,
    COMPARISONS: sandbox.COMPARISONS,
    files,
  };
}

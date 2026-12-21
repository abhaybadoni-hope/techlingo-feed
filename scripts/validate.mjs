// Checks every term before it can reach the live site. Run it with:
//   node scripts/validate.mjs
// It also runs on every pull request (.github/workflows/validate.yml).
//
// Errors fail the check. Warnings are printed but don't fail it.

import fs from "node:fs";
import { loadTerms, termFiles } from "../lib/load-terms.js";

const errors = [];
const warnings = [];
const error = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);

let data;
try {
  data = loadTerms();
} catch (e) {
  console.error(`Couldn't load the term files: ${e.message}`);
  process.exit(1);
}
const { TAGS, POSTS, PATHS, CAREERS, COMPARISONS } = data;

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VIDEO = /^(?:https:\/\/(?:youtu\.be\/|www\.youtube\.com\/watch\?v=))?[A-Za-z0-9_-]{11}$/;
const DIFFICULTIES = ["beginner", "intermediate", "advanced"];
const LIST_FIELDS = ["aliases", "domains", "prereqs", "related", "confused"];
const KNOWN_FIELDS = new Set([
  "id", "term", "full", "tag", "era", "meaning", "example", "video",
  "aliases", "domains", "subdomain", "difficulty", "prereqs", "related", "confused",
  "technical", "why", "interview",
]);
const where = (p) => `${p._file}: "${p.id || p.term || "?"}"`;
const isText = (v) => typeof v === "string" && v.trim().length > 0;
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "");

// 1. Each term on its own.
const byId = new Map();
for (const p of POSTS) {
  if (!isText(p.id)) { error(`${where(p)} has no id.`); continue; }
  if (!ID.test(p.id)) error(`${where(p)} id must be lowercase words joined by dashes.`);
  if (byId.has(p.id)) error(`${where(p)} uses the same id as ${where(byId.get(p.id))}.`);
  byId.set(p.id, p);

  for (const field of ["term", "meaning", "example"]) {
    if (!isText(p[field])) error(`${where(p)} is missing ${field}.`);
  }
  if (!TAGS[p.tag]) error(`${where(p)} has unknown tag "${p.tag}".`);
  if (!["classic", "new"].includes(p.era)) error(`${where(p)} era must be "classic" or "new".`);
  if (p.full !== undefined && typeof p.full !== "string") error(`${where(p)} full must be text.`);
  if (p.video !== undefined && !VIDEO.test(p.video)) error(`${where(p)} video isn't a YouTube link or id.`);
  if (p.difficulty !== undefined && !DIFFICULTIES.includes(p.difficulty)) {
    error(`${where(p)} difficulty must be one of ${DIFFICULTIES.join(", ")}.`);
  }
  for (const field of ["subdomain", "technical", "why"]) {
    if (p[field] !== undefined && !isText(p[field])) error(`${where(p)} ${field} must be text.`);
  }
  if (p.interview !== undefined && !(isText(p.interview?.q) && isText(p.interview?.a))) {
    error(`${where(p)} interview needs both q and a.`);
  }
  for (const field of LIST_FIELDS) {
    if (p[field] === undefined) continue;
    if (!Array.isArray(p[field]) || !p[field].every(isText)) error(`${where(p)} ${field} must be a list of text.`);
  }
  for (const field of Object.keys(p)) {
    if (!KNOWN_FIELDS.has(field)) warn(`${where(p)} has an unknown field "${field}" (typo?).`);
  }
  if (p.meaning?.length > 500) warn(`${where(p)} meaning is over 500 characters.`);
  if (p.example?.length > 300) warn(`${where(p)} example is over 300 characters.`);
}

// 2. Links between terms.
for (const p of POSTS) {
  for (const field of ["prereqs", "related", "confused"]) {
    for (const ref of p[field] || []) {
      if (ref === p.id) error(`${where(p)} lists itself in ${field}.`);
      else if (!byId.has(ref)) error(`${where(p)} ${field} points to "${ref}", which doesn't exist.`);
    }
  }
  for (const d of p.domains || []) {
    if (!TAGS[d]) error(`${where(p)} domains has unknown tag "${d}".`);
    if (d === p.tag) warn(`${where(p)} repeats its main tag in domains.`);
  }
}

// 3. Prerequisites must not loop (A needs B needs A).
const state = new Map(); // id -> "visiting" | "done"
function visit(id, trail) {
  if (state.get(id) === "done") return;
  if (state.get(id) === "visiting") {
    error(`Prerequisite loop: ${[...trail.slice(trail.indexOf(id)), id].join(" -> ")}.`);
    return;
  }
  state.set(id, "visiting");
  for (const next of byId.get(id)?.prereqs || []) if (byId.has(next)) visit(next, [...trail, id]);
  state.set(id, "done");
}
for (const id of byId.keys()) visit(id, []);

// 4. Duplicates: the same name meaning the same thing twice.
const names = new Map();
for (const p of POSTS) {
  const key = `${norm(p.term)}|${norm(p.full || "")}`;
  if (names.has(key)) error(`${where(p)} duplicates ${where(names.get(key))}.`);
  names.set(key, p);
}

// 5. Learning paths.
for (const [key, path] of Object.entries(PATHS)) {
  if (!TAGS[key]) error(`paths.js: path "${key}" isn't a tag in posts.js.`);
  if (!isText(path.name)) error(`paths.js: path "${key}" has no name.`);
  const seen = new Set();
  for (const id of path.order || []) {
    if (seen.has(id)) error(`paths.js: "${id}" is listed twice in "${key}".`);
    seen.add(id);
    const p = byId.get(id);
    if (!p) error(`paths.js: "${key}" lists "${id}", which doesn't exist.`);
    else if (p.tag !== key) error(`paths.js: "${id}" is tagged "${p.tag}" but listed in the "${key}" path.`);
  }
  // A prerequisite in the same path should come earlier.
  const order = path.order || [];
  for (const id of order) {
    for (const pre of byId.get(id)?.prereqs || []) {
      if (order.includes(pre) && order.indexOf(pre) > order.indexOf(id)) {
        warn(`paths.js: in "${key}", "${id}" comes before its prerequisite "${pre}".`);
      }
    }
  }
}

// 6. Career paths: every term must exist, once per career.
for (const [key, career] of Object.entries(CAREERS)) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(key)) error(`careers.js: id "${key}" should be kebab-case.`);
  if (!isText(career.name)) error(`careers.js: "${key}" has no name.`);
  if (!isText(career.blurb)) error(`careers.js: "${key}" has no blurb.`);
  if (!Array.isArray(career.stages) || !career.stages.length) error(`careers.js: "${key}" has no stages.`);
  const order = [];
  for (const stage of career.stages || []) {
    if (!isText(stage.name)) error(`careers.js: a stage in "${key}" has no name.`);
    for (const id of stage.terms || []) {
      if (order.includes(id)) error(`careers.js: "${id}" is listed twice in "${key}".`);
      if (!byId.has(id)) error(`careers.js: "${key}" lists "${id}", which doesn't exist.`);
      order.push(id);
    }
  }
  for (const id of order) {
    for (const pre of byId.get(id)?.prereqs || []) {
      if (order.includes(pre) && order.indexOf(pre) > order.indexOf(id)) {
        warn(`careers.js: in "${key}", "${id}" comes before its prerequisite "${pre}".`);
      }
    }
  }
}

// 7. Comparisons: two existing, different terms, full rows, a pick for each.
const compareIds = new Set();
for (const c of COMPARISONS) {
  const name = `compare.js: "${c.id}"`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id || "")) error(`compare.js: id "${c.id}" should be kebab-case.`);
  if (compareIds.has(c.id)) error(`${name} is listed twice.`);
  compareIds.add(c.id);
  for (const side of ["a", "b"]) if (!byId.has(c[side])) error(`${name} compares "${c[side]}", which doesn't exist.`);
  if (c.a === c.b) error(`${name} compares a term with itself.`);
  if (!isText(c.summary)) error(`${name} has no summary.`);
  if (!Array.isArray(c.rows) || c.rows.length < 3) error(`${name} needs at least 3 rows.`);
  for (const row of c.rows || []) {
    if (!Array.isArray(row) || row.length !== 3 || !row.every(isText)) error(`${name} has a row that isn't [aspect, a, b].`);
  }
  if (!Array.isArray(c.pick) || c.pick.length !== 2 || !c.pick.every(isText)) error(`${name} needs a pick for each side.`);
}

// 8. The page must load every term file.
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
for (const file of termFiles()) {
  if (!html.includes(`src="${file}"`)) error(`index.html doesn't load ${file}.`);
}

// Report.
const tagCounts = Object.keys(TAGS)
  .map((t) => `${t} ${POSTS.filter((p) => p.tag === t).length}`)
  .join(", ");
for (const w of warnings) console.warn(`warning: ${w}`);
for (const e of errors) console.error(`error: ${e}`);
console.log(`${POSTS.length} terms (${tagCounts}); ${Object.keys(PATHS).length} paths; ${Object.keys(CAREERS).length} careers; ${COMPARISONS.length} comparisons.`);
console.log(errors.length ? `${errors.length} error(s).` : "All checks passed.");
process.exit(errors.length ? 1 : 0);

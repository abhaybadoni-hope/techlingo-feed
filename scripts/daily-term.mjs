// Adds one new term to posts.js, written by Gemini's free tier.
// Run by .github/workflows/daily-term.yml once a day; you can also run it yourself:
//   GEMINI_API_KEY=... YOUTUBE_API_KEY=... node scripts/daily-term.mjs
// YOUTUBE_API_KEY is optional: without it the post gets a "Find a video" link.
//
// It makes at most 2 requests per run (a second try only if the first pick
// was a duplicate or badly formed), so it stays well inside the free quota.

import fs from "node:fs";
import { GoogleGenAI } from "@google/genai";
import { findVideo } from "../lib/find-video.js";
import { loadTerms } from "../lib/load-terms.js";

const POSTS_FILE = new URL("../posts.js", import.meta.url);
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const MAX_TRIES = 2;

// All terms, from posts.js and terms/*.js, so duplicates are caught anywhere.
function loadPosts(postsSource) {
  const { TAGS, POSTS } = loadTerms({ postsSource });
  return { TAGS, POSTS };
}

const normalise = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "");
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function validate(post, TAGS, POSTS) {
  const problems = [];
  for (const field of ["term", "tag", "era", "meaning", "example"]) {
    if (typeof post[field] !== "string" || !post[field].trim()) problems.push(`missing ${field}`);
  }
  if (problems.length) return problems;
  if (!TAGS[post.tag]) problems.push(`unknown tag "${post.tag}"`);
  if (!["classic", "new"].includes(post.era)) problems.push(`bad era "${post.era}"`);
  if (post.term.length > 40) problems.push("term too long");
  if (post.meaning.length > 500 || post.example.length > 250) problems.push("text too long");
  const taken = new Set(POSTS.flatMap((p) => [normalise(p.term), normalise(p.full || ""), normalise(p.id)]));
  if (taken.has(normalise(post.term)) || (post.full && taken.has(normalise(post.full)))) {
    problems.push(`"${post.term}" is already in the feed`);
  }
  return problems;
}

function toCode(post, id) {
  return [
    "  {",
    `    id: ${JSON.stringify(id)},`,
    `    term: ${JSON.stringify(post.term.trim())},`,
    post.full && post.full.trim() ? `    full: ${JSON.stringify(post.full.trim())},` : null,
    `    tag: ${JSON.stringify(post.tag)},`,
    `    era: ${JSON.stringify(post.era)},`,
    `    meaning:\n      ${JSON.stringify(post.meaning.trim())},`,
    `    example:\n      ${JSON.stringify(post.example.trim())},`,
    post.video ? `    video: ${JSON.stringify(post.video)},` : null,
    "  },",
  ]
    .filter(Boolean)
    .join("\n");
}

async function main() {
  if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is not set.");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const source = fs.readFileSync(POSTS_FILE, "utf8");
  const { TAGS, POSTS } = loadPosts(source);
  const existing = POSTS.map((p) => p.term);
  const tagKeys = Object.keys(TAGS);

  const schema = {
    type: "object",
    properties: {
      term: { type: "string" },
      full: { type: "string", description: "Expanded form if the term is an acronym, otherwise empty" },
      tag: { type: "string", enum: tagKeys },
      era: { type: "string", enum: ["classic", "new"] },
      meaning: { type: "string", description: "Two or three plain sentences" },
      example: { type: "string", description: "One short, concrete example" },
    },
    required: ["term", "full", "tag", "era", "meaning", "example"],
    additionalProperties: false,
  };

  let rejected = [];
  for (let attempt = 1; attempt <= MAX_TRIES; attempt++) {
    const avoid = [...existing, ...rejected];
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Pick ONE term for today's post. It must not be any of these (or a synonym of one): ${avoid.join(", ")}.`,
      config: {
        systemInstruction: `You pick and explain terms for "Lingo", a feed that teaches a student developer the vocabulary of software, web, data and AI engineering, both long-standing ("classic") and recent ("new").

Pick a term a working engineer would actually hear at work or read in tech news. Vary topics; prefer a topic that has few posts so far. Topic keys: ${tagKeys.map((k) => `${k} = ${TAGS[k].name}`).join(", ")}.

meaning: two or three short sentences in plain words for someone who knows basic programming but not this term.
example: one short, concrete, everyday example.
era: "new" if the term became common in roughly the last eight years, otherwise "classic".`,
        responseMimeType: "application/json",
        responseJsonSchema: schema,
        maxOutputTokens: 1024,
      },
    });

    let post;
    try {
      post = JSON.parse(response.text || "");
    } catch {
      console.warn(`Attempt ${attempt}: reply was not valid JSON.`);
      continue;
    }

    const problems = validate(post, TAGS, POSTS);
    if (problems.length) {
      console.warn(`Attempt ${attempt}: rejected (${problems.join("; ")}).`);
      if (post.term) rejected.push(post.term);
      continue;
    }

    let id = slug(post.term);
    if (POSTS.some((p) => p.id === id)) id = `${id}-${Date.now()}`;

    // One YouTube search (if YOUTUBE_API_KEY is set) to pin a video to the post.
    const found = await findVideo(post);
    if (found) {
      post.video = found.video;
      console.log(`Video: ${found.videoTitle} (${found.videoChannel}) ${found.video}`);
    }

    const marker = "const POSTS = [\n";
    if (!source.includes(marker)) throw new Error("Couldn't find the POSTS list in posts.js.");
    fs.writeFileSync(POSTS_FILE, source.replace(marker, `${marker}${toCode(post, id)}\n`));

    // Make sure the file still loads before we hand it to a PR.
    loadPosts(fs.readFileSync(POSTS_FILE, "utf8"));
    console.log(`Added "${post.term}" (${post.tag}, ${post.era}).`);

    if (process.env.GITHUB_OUTPUT) {
      fs.appendFileSync(process.env.GITHUB_OUTPUT, `term=${post.term.replace(/[\r\n]/g, " ")}\n`);
    }
    return;
  }

  throw new Error(`No usable term after ${MAX_TRIES} tries. Nothing was changed.`);
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});

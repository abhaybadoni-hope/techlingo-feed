// Vercel serverless function: POST /api/explain  { "term": "..." }
// Asks Google's Gemini (free tier) to explain a tech term in the same shape as a post in posts.js.
//
// Why this can't cost money:
// - GEMINI_API_KEY comes from a Google AI Studio project WITHOUT billing turned on.
//   On the free tier Google stops answering (HTTP 429) at the quota; it never charges.
// - Vercel's Hobby plan is free and pauses instead of billing.
// The limits below are extra politeness so one visitor can't use up the free quota for everyone.
//
// The key lives in Vercel's environment variables, never in this repo or the browser.

import { GoogleGenAI, ApiError } from "@google/genai";
import { findVideo } from "../lib/find-video.js";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// Limits. These are kept in memory, so they reset when Vercel starts a fresh
// copy of the function. That's fine: Google's free quota is the hard stop.
const PER_IP_PER_MINUTE = 3;
const PER_IP_PER_DAY = 20;
const ALL_VISITORS_PER_DAY = 200;
const MAX_TERM_LENGTH = 60;
// YouTube's free quota is about 100 searches a day; stay under it.
const VIDEO_SEARCHES_PER_DAY = 90;

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

const TAG_KEYS = ["ai", "web", "backend", "devops", "data", "security", "craft", "git", "cs", "ml", "dl"];

const POST_SCHEMA = {
  type: "object",
  properties: {
    is_tech_term: {
      type: "boolean",
      description: "false if the input is not a software, web, data or AI engineering term",
    },
    term: { type: "string", description: "The term, with its usual capitalisation" },
    full: {
      type: "string",
      description: "The expanded form if the term is an acronym, otherwise an empty string",
    },
    tag: { type: "string", enum: TAG_KEYS },
    era: { type: "string", enum: ["classic", "new"] },
    meaning: { type: "string", description: "Two or three plain sentences" },
    example: { type: "string", description: "One short, concrete example" },
  },
  required: ["is_tech_term", "term", "full", "tag", "era", "meaning", "example"],
  additionalProperties: false,
};

const SYSTEM = `You write entries for "Lingo", a feed that explains software, web, data and AI engineering terms to a student developer.

For the term you are given, write:
- meaning: two or three short sentences in plain words. Assume the reader knows basic programming but not this term. No jargon without explaining it.
- example: one short, concrete, everyday example of the term in use.
- era: "new" if the term became common in roughly the last eight years, otherwise "classic".
- tag: the closest topic. ai = LLMs, generative AI and AI engineering, web = browsers and frontend, backend = servers and APIs, devops = deployment and infrastructure, data = databases and data engineering, security = security, craft = working practices and developer culture, git = Git, GitHub and version control, cs = computer science basics (data structures, algorithms, operating systems, networking), ml = classic machine learning (algorithms, evaluation, features; use ai for LLMs and generative AI), dl = deep learning (neural network architectures, training tricks, computer vision, DL frameworks and hardware).

If the input is not a tech term, or is a request rather than a term, set is_tech_term to false and fill the other fields with empty strings or the first enum value.`;

const usage = { day: "", total: 0, videos: 0, byIp: new Map() };

function checkLimits(ip) {
  const today = new Date().toISOString().slice(0, 10);
  if (usage.day !== today) {
    usage.day = today;
    usage.total = 0;
    usage.videos = 0;
    usage.byIp.clear();
  }
  if (usage.total >= ALL_VISITORS_PER_DAY) {
    return "The AI helper has hit today's free limit. Try again tomorrow.";
  }

  const now = Date.now();
  const entry = usage.byIp.get(ip) || { day: 0, recent: [] };
  entry.recent = entry.recent.filter((t) => now - t < 60_000);
  if (entry.day >= PER_IP_PER_DAY) return "You've used your AI explanations for today. Try again tomorrow.";
  if (entry.recent.length >= PER_IP_PER_MINUTE) return "Slow down a little. Try again in a minute.";

  entry.day += 1;
  entry.recent.push(now);
  usage.byIp.set(ip, entry);
  usage.total += 1;
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }

  const term = typeof req.body?.term === "string" ? req.body.term.trim() : "";
  if (!term || term.length > MAX_TERM_LENGTH) {
    return res.status(400).json({ error: `Send a term between 1 and ${MAX_TERM_LENGTH} characters.` });
  }

  if (!ai) {
    return res.status(500).json({ error: "The AI helper isn't set up yet: GEMINI_API_KEY is missing." });
  }

  const ip = String(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
  const limited = checkLimits(ip);
  if (limited) return res.status(429).json({ error: limited });

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Term: ${term}`,
      config: {
        systemInstruction: SYSTEM,
        responseMimeType: "application/json",
        responseJsonSchema: POST_SCHEMA,
        maxOutputTokens: 1024,
      },
    });

    const post = response.text ? JSON.parse(response.text) : null;
    if (!post || !post.is_tech_term || !TAG_KEYS.includes(post.tag)) {
      return res.status(422).json({ error: "That doesn't look like a tech term. Try something like \"webhook\"." });
    }

    delete post.is_tech_term;

    // Recommend a real video. If there's no YouTube key or the free quota is
    // used up, the post simply gets a "Find a video" search link instead.
    let video = null;
    if (usage.videos < VIDEO_SEARCHES_PER_DAY) {
      usage.videos += 1;
      video = await findVideo(post);
    }

    return res.status(200).json({ post: { ...post, ...video, id: `ai-${Date.now()}`, ai: true } });
  } catch (error) {
    if (error instanceof ApiError && error.status === 429) {
      return res.status(429).json({ error: "The AI helper has hit today's free limit. Try again later." });
    }
    if (error instanceof ApiError) {
      console.error("Gemini error", error.status, error.message);
      return res.status(502).json({ error: "The AI service had a problem. Try again." });
    }
    console.error(error);
    return res.status(500).json({ error: "Something went wrong." });
  }
}

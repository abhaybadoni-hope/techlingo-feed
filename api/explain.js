// Vercel serverless function: POST /api/explain  { "term": "..." }
// Asks Claude to explain a tech term in the same shape as a post in posts.js.
// The API key lives in Vercel's environment variables (ANTHROPIC_API_KEY),
// never in this repo and never in the browser.

import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the environment

const TAG_KEYS = ["ai", "web", "backend", "devops", "data", "security", "craft"];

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
- tag: the closest topic. ai = AI and machine learning, web = browsers and frontend, backend = servers and APIs, devops = deployment and infrastructure, data = databases and data engineering, security = security, craft = working practices and developer culture.

If the input is not a tech term, or is a request rather than a term, set is_tech_term to false and fill the other fields with empty strings or the first enum value.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }

  const term = typeof req.body?.term === "string" ? req.body.term.trim() : "";
  if (!term || term.length > 60) {
    return res.status(400).json({ error: "Send a term between 1 and 60 characters." });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: "The AI helper isn't set up yet: ANTHROPIC_API_KEY is missing." });
  }

  try {
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: {
        effort: "low",
        format: { type: "json_schema", schema: POST_SCHEMA },
      },
      system: SYSTEM,
      messages: [{ role: "user", content: `Term: ${term}` }],
    });

    if (response.stop_reason === "refusal") {
      return res.status(422).json({ error: "The AI couldn't explain that one. Try another term." });
    }

    const text = response.content.find((block) => block.type === "text")?.text;
    const post = text ? JSON.parse(text) : null;

    if (!post || !post.is_tech_term) {
      return res.status(422).json({ error: "That doesn't look like a tech term. Try something like \"webhook\"." });
    }

    delete post.is_tech_term;
    return res.status(200).json({ post: { ...post, id: `ai-${Date.now()}`, ai: true } });
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: "Too many requests right now. Try again in a minute." });
    }
    if (error instanceof Anthropic.AuthenticationError) {
      return res.status(500).json({ error: "The AI helper's API key is invalid." });
    }
    if (error instanceof Anthropic.APIError) {
      return res.status(502).json({ error: "The AI service had a problem. Try again." });
    }
    console.error(error);
    return res.status(500).json({ error: "Something went wrong." });
  }
}

// Learning paths: every topic in TAGS is a path.
// The lists below are the suggested reading order, by post id.
// A post that isn't listed (a new AI answer or daily term) goes at the end
// of its topic's path automatically, so nothing needs updating here.

const PATHS = {
  git: { name: "Git basics", order: ["commit", "branch", "gitignore", "pull-request", "merge-conflict", "revert", "fork"] },
  ai: {
    name: "AI engineering",
    order: ["token", "embedding", "context-window", "hallucination", "rag", "fine-tuning", "agent", "mcp", "vibe-coding"],
  },
  web: { name: "The web", order: ["spa", "hydration", "cdn"] },
  backend: { name: "Backend", order: ["api", "idempotent", "rate-limiting", "race-condition"] },
  data: { name: "Data", order: ["acid", "vector-db"] },
  devops: { name: "Shipping code", order: ["ci-cd", "container", "infra-as-code"] },
  security: { name: "Security", order: ["sql-injection", "prompt-injection"] },
  craft: { name: "Developer craft", order: ["rubber-duck", "yak-shaving", "tech-debt"] },
};

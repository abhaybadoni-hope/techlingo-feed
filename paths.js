// Learning paths: every topic in TAGS is a path.
// The lists below are the suggested reading order, by post id, from first
// steps to more advanced ideas. A post that isn't listed (a new AI answer or
// daily term) goes at the end of its topic's path automatically.

const PATHS = {
  git: {
    name: "Git basics",
    order: [
      "repository", "staging-area", "commit", "branch", "gitignore", "remote", "pull-request",
      "merge", "merge-conflict", "revert", "stash", "fork", "rebase",
    ],
  },
  ai: {
    name: "AI engineering",
    order: [
      "llm", "token", "prompt", "system-prompt", "temperature", "context-window", "hallucination",
      "transformer", "inference", "embedding", "rag", "fine-tuning", "tool-calling", "agent", "mcp", "evals",
    ],
  },
  web: {
    name: "The web",
    order: ["http", "dns", "dom", "cookie", "responsive-design", "accessibility", "cors", "spa", "ssr", "hydration", "cdn"],
  },
  backend: {
    name: "Backend",
    order: [
      "api", "json", "rest", "status-code", "authentication", "jwt", "webhook", "cache",
      "rate-limiting", "idempotent", "message-queue", "race-condition",
    ],
  },
  data: {
    name: "Data",
    order: ["sql", "primary-key", "join", "database-index", "acid", "nosql", "migration", "orm", "vector-db"],
  },
  devops: {
    name: "Shipping code",
    order: [
      "env-var", "deployment", "ci-cd", "serverless", "container", "load-balancer", "kubernetes",
      "infra-as-code", "observability", "rollback",
    ],
  },
  security: {
    name: "Security",
    order: ["https", "encryption", "hashing", "api-key", "2fa", "oauth", "sql-injection", "xss", "csrf", "prompt-injection"],
  },
  craft: {
    name: "Developer craft",
    order: [
      "rubber-duck", "linter", "unit-test", "code-review", "dry", "refactoring", "semver",
      "tech-debt", "yak-shaving", "vibe-coding",
    ],
  },
};

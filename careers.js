// Career paths: a reading list for each job, built from terms that already
// exist in posts.js and terms/*.js (by id), grouped into stages from first
// steps to job-ready. A term can appear in many careers; it's still one post,
// so marking it learned counts everywhere.
// Quant researcher and embedded engineer paths come once those topics exist.

const CAREERS = {
  "ai-engineer": {
    name: "AI engineer",
    blurb: "Builds products on top of large language models: prompts, retrieval, agents and evaluation.",
    stages: [
      { name: "Foundations", terms: ["repository", "commit", "api", "json", "http-methods", "rest", "async-await", "env-var", "api-key"] },
      { name: "How LLMs work", terms: ["machine-learning", "neural-network", "llm", "transformer", "token", "embedding", "context-window", "temperature", "top-p", "hallucination", "inference"] },
      { name: "Prompting", terms: ["prompt", "system-prompt", "zero-shot", "few-shot", "chain-of-thought", "structured-output", "context-engineering", "reasoning-model"] },
      { name: "Retrieval", terms: ["cosine-similarity", "semantic-search", "vector-db", "rag", "chunking", "hybrid-search", "reranking", "grounding"] },
      { name: "Agents", terms: ["tool-calling", "agent", "react-agent", "mcp", "agent-memory", "multi-agent", "computer-use", "human-in-the-loop"] },
      { name: "Shipping it", terms: ["evals", "llm-as-judge", "benchmark", "guardrails", "prompt-injection", "jailbreak", "prompt-caching", "ttft", "fine-tuning", "lora", "serverless", "secrets-management"] },
    ],
  },
  "ml-engineer": {
    name: "ML engineer",
    blurb: "Trains, optimises and deploys machine learning models so they work reliably in production.",
    stages: [
      { name: "Foundations", terms: ["big-o", "hash-table", "graph", "repository", "commit", "unit-test", "linux", "shell"] },
      { name: "Core ML", terms: ["machine-learning", "features-labels", "train-test-split", "supervised-learning", "unsupervised-learning", "loss-function", "linear-regression", "logistic-regression", "gradient-descent", "learning-rate", "overfitting", "regularization", "cross-validation", "data-leakage"] },
      { name: "Evaluation", terms: ["confusion-matrix", "precision-recall", "f1-score", "roc-auc", "rmse", "class-imbalance", "bias-variance"] },
      { name: "Deep learning", terms: ["neural-network", "activation-function", "backpropagation", "optimizer", "dropout", "batch-normalization", "cnn", "attention", "transformer", "transfer-learning", "pytorch", "gpu", "cuda"] },
      { name: "Production", terms: ["container", "dockerfile", "ci-cd", "inference", "quantization", "knowledge-distillation", "onnx", "api", "autoscaling", "observability", "metrics"] },
    ],
  },
  "data-scientist": {
    name: "Data scientist",
    blurb: "Turns data into answers and predictions with statistics, machine learning and clear communication.",
    stages: [
      { name: "Data basics", terms: ["sql", "primary-key", "join", "database-index", "nosql", "json"] },
      { name: "Preparing data", terms: ["machine-learning", "features-labels", "imputation", "one-hot-encoding", "feature-scaling", "feature-engineering", "feature-selection"] },
      { name: "Modelling", terms: ["supervised-learning", "linear-regression", "logistic-regression", "decision-tree", "random-forest", "boosting", "knn", "naive-bayes", "svm", "unsupervised-learning", "k-means", "pca", "tsne", "lda-topic"] },
      { name: "Judging models", terms: ["train-test-split", "data-leakage", "cross-validation", "overfitting", "bias-variance", "confusion-matrix", "class-imbalance", "precision-recall", "f1-score", "roc-auc", "rmse"] },
      { name: "Explaining results", terms: ["explainable-ai", "shap", "lime", "fairness", "llm", "prompt"] },
    ],
  },
  "data-engineer": {
    name: "Data engineer",
    blurb: "Builds the pipelines and storage that move, clean and serve data for analytics and ML.",
    stages: [
      { name: "Databases", terms: ["sql", "schema", "primary-key", "foreign-key", "join", "database-index", "normalization", "transaction", "acid", "nosql", "migration"] },
      { name: "Programming", terms: ["big-o", "hash-table", "sorting", "linux", "shell", "repository", "unit-test", "json", "serialization", "yaml"] },
      { name: "Moving data", terms: ["api", "pagination", "message-queue", "background-job", "cron-job", "idempotent", "connection-pool", "n-plus-one"] },
      { name: "Platforms", terms: ["cloud-computing", "object-storage", "container", "kubernetes", "infra-as-code", "iam", "secrets-management", "observability", "structured-logging", "vector-db"] },
    ],
  },
  "frontend-engineer": {
    name: "Frontend engineer",
    blurb: "Builds the part of the web people see and touch: fast, accessible, responsive interfaces.",
    stages: [
      { name: "The basics", terms: ["html", "css", "javascript", "dom", "http", "dns", "repository", "commit", "branch", "pull-request"] },
      { name: "Layout and design", terms: ["flexbox", "css-grid", "responsive-design", "accessibility", "tailwind"] },
      { name: "JavaScript in depth", terms: ["scope", "closure", "event-loop", "async-await", "fetch-api", "json", "local-storage", "cookie", "cors", "debounce-throttle", "typescript"] },
      { name: "Frameworks", terms: ["component", "react", "state-management", "virtual-dom", "spa", "ssr", "ssg", "hydration", "npm", "bundler"] },
      { name: "Quality and speed", terms: ["lazy-loading", "core-web-vitals", "cdn", "seo", "service-worker", "pwa", "xss", "unit-test", "linter", "code-review"] },
    ],
  },
  "backend-engineer": {
    name: "Backend engineer",
    blurb: "Builds the servers, APIs and databases behind apps, and keeps them correct, secure and fast.",
    stages: [
      { name: "Foundations", terms: ["http", "http-methods", "status-code", "json", "tcp", "dns", "sql", "repository", "commit", "pull-request", "shell"] },
      { name: "Building APIs", terms: ["api", "rest", "crud", "web-framework", "nodejs", "middleware", "mvc", "pagination", "api-versioning", "openapi", "graphql", "grpc", "webhook"] },
      { name: "Data", terms: ["primary-key", "join", "database-index", "transaction", "acid", "orm", "n-plus-one", "migration", "nosql", "cache", "redis", "connection-pool"] },
      { name: "Security", terms: ["authentication", "session", "jwt", "oauth", "rbac", "hashing", "https", "sql-injection", "csrf", "rate-limiting"] },
      { name: "Scaling and reliability", terms: ["concurrency", "race-condition", "idempotent", "message-queue", "background-job", "load-balancer", "reverse-proxy", "monolith", "microservices", "api-gateway", "observability", "unit-test"] },
    ],
  },
  "full-stack-developer": {
    name: "Full stack developer",
    blurb: "Ships whole features end to end, from the interface to the API, database and deploy.",
    stages: [
      { name: "Web basics", terms: ["html", "css", "javascript", "http", "http-methods", "json", "repository", "commit", "branch", "pull-request"] },
      { name: "Frontend", terms: ["dom", "flexbox", "responsive-design", "accessibility", "async-await", "fetch-api", "component", "react", "state-management", "typescript"] },
      { name: "Backend", terms: ["api", "rest", "nodejs", "web-framework", "middleware", "sql", "orm", "authentication", "session", "jwt", "cors", "cache"] },
      { name: "Shipping", terms: ["env-var", "secrets-management", "ci-cd", "github-actions", "deployment", "serverless", "container", "cdn", "unit-test", "observability"] },
    ],
  },
  "devops-engineer": {
    name: "DevOps engineer",
    blurb: "Automates how software is built, shipped and run, so teams release often without breaking things.",
    stages: [
      { name: "Command line", terms: ["linux", "shell", "ssh", "process", "yaml", "env-var", "repository", "commit", "branch", "merge"] },
      { name: "Networking", terms: ["ip-address", "port", "tcp", "dns", "http", "https", "subnet", "reverse-proxy"] },
      { name: "Containers", terms: ["virtual-machine", "container", "dockerfile", "docker-compose", "container-registry", "kubernetes", "pod", "helm"] },
      { name: "Shipping", terms: ["ci-cd", "github-actions", "build-artifact", "deployment", "load-balancer", "rolling-deployment", "blue-green-deployment", "canary-release", "feature-flag", "rollback", "infra-as-code", "gitops"] },
      { name: "Running it", terms: ["observability", "metrics", "structured-logging", "distributed-tracing", "health-check", "sre", "sli-slo", "incident-management", "secrets-management"] },
    ],
  },
  "cloud-architect": {
    name: "Cloud architect",
    blurb: "Designs how systems run in the cloud: cost, security, scaling and what happens when things fail.",
    stages: [
      { name: "Cloud basics", terms: ["cloud-computing", "iaas-paas-saas", "aws", "region-az", "virtual-machine", "object-storage", "serverless", "cold-start"] },
      { name: "Networking and security", terms: ["dns", "subnet", "vpc", "load-balancer", "cdn", "edge-computing", "iam", "encryption", "secrets-management"] },
      { name: "Architecture", terms: ["monolith", "microservices", "api-gateway", "message-queue", "cache", "nosql", "container", "kubernetes", "service-mesh", "autoscaling"] },
      { name: "Reliability", terms: ["high-availability", "disaster-recovery", "health-check", "sli-slo", "observability", "chaos-engineering", "infra-as-code"] },
    ],
  },
  "security-engineer": {
    name: "Security engineer",
    blurb: "Finds and fixes weaknesses in software and infrastructure before attackers do.",
    stages: [
      { name: "How systems talk", terms: ["ip-address", "port", "tcp", "dns", "http", "cookie", "cors", "linux", "shell"] },
      { name: "Crypto and identity", terms: ["hashing", "encryption", "ssh", "https", "authentication", "2fa", "session", "jwt", "oauth", "rbac", "iam"] },
      { name: "Common attacks", terms: ["sql-injection", "xss", "csrf", "rate-limiting", "api-key", "secrets-management", "race-condition"] },
      { name: "AI security", terms: ["prompt-injection", "jailbreak", "guardrails", "red-teaming", "deepfake"] },
      { name: "Defending at scale", terms: ["vpc", "observability", "structured-logging", "incident-management", "code-review", "ci-cd"] },
    ],
  },
};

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
  cs: {
    name: "CS fundamentals",
    order: [
      "variable", "scope", "closure", "compiler", "interpreter", "big-o", "space-complexity", "array",
      "binary-search", "sorting", "pointer", "recursion", "linked-list", "stack", "queue", "hash-table",
      "tree", "binary-search-tree", "heap", "trie", "graph", "bfs", "dfs", "greedy-algorithm",
      "dijkstra", "backtracking", "dynamic-programming", "big-theta", "amortized-analysis", "segment-tree", "garbage-collection", "oop",
      "encapsulation", "abstraction", "inheritance", "polymorphism", "interface", "solid", "process", "thread",
      "context-switch", "concurrency", "mutex", "semaphore", "deadlock", "virtual-memory", "paging", "schema",
      "foreign-key", "transaction", "normalization", "ip-address", "port", "tcp", "udp", "osi-model",
      "socket", "subnet", "routing",
    ],
  },
  ml: {
    name: "Machine learning",
    order: [
      "machine-learning", "features-labels", "train-test-split", "hyperparameter", "supervised-learning", "unsupervised-learning", "reinforcement-learning", "loss-function",
      "linear-regression", "logistic-regression", "gradient-descent", "learning-rate", "sgd", "optimizer", "overfitting", "underfitting",
      "bias-variance", "regularization", "cross-validation", "data-leakage", "confusion-matrix", "precision-recall", "f1-score", "roc-auc",
      "rmse", "class-imbalance", "feature-engineering", "one-hot-encoding", "feature-scaling", "imputation", "feature-selection", "knn",
      "naive-bayes", "decision-tree", "bagging", "random-forest", "boosting", "svm", "k-means", "dbscan",
      "hierarchical-clustering", "gmm", "pca", "lda-linear", "lda-topic", "tsne", "umap", "self-supervised-learning",
      "mdp", "q-learning", "exploration-exploitation", "explainable-ai", "shap", "lime", "fairness", "heuristic",
      "a-star", "minimax",
    ],
  },
  dl: {
    name: "Deep learning",
    order: [
      "neural-network", "perceptron", "weights-biases", "activation-function", "softmax",
      "forward-propagation", "backpropagation", "epoch", "dropout", "batch-normalization",
      "vanishing-gradient", "cnn", "convolution", "pooling", "receptive-field",
      "rnn", "lstm", "gru", "seq2seq", "attention",
      "self-attention", "multi-head-attention", "positional-encoding", "encoder-decoder", "autoencoder",
      "vae", "gan", "diffusion-model", "latent-space", "object-detection",
      "yolo", "iou", "nms", "map-metric", "image-segmentation",
      "stemming-lemmatization", "word2vec", "bert", "transfer-learning", "knowledge-distillation",
      "pruning", "quantization", "pytorch", "tensorflow", "jax",
      "gpu", "cuda", "onnx",
    ],
  },
  ai: {
    name: "AI engineering",
    order: [
      "llm", "token", "prompt", "system-prompt", "temperature", "context-window", "hallucination",
      "transformer", "inference", "embedding", "rag", "fine-tuning", "tool-calling", "agent",
      "mcp", "evals", "zero-shot", "few-shot", "chain-of-thought", "jailbreak", "structured-output",
      "context-engineering", "pretraining", "instruction-tuning", "rlhf", "reward-model", "dpo", "lora",
      "alignment", "synthetic-data", "scaling-laws", "mixture-of-experts", "multimodal", "vision-language-model", "open-weights",
      "small-language-model", "reasoning-model", "test-time-compute", "kv-cache", "top-p", "beam-search", "speculative-decoding",
      "flash-attention", "ttft", "prompt-caching", "local-llm", "chunking", "cosine-similarity", "semantic-search",
      "hybrid-search", "reranking", "grounding", "react-agent", "multi-agent", "agent-memory", "guardrails",
      "human-in-the-loop", "llm-as-judge", "benchmark", "computer-use", "langchain", "red-teaming", "deepfake",
      "text-to-image",
    ],
  },
  web: {
    name: "The web",
    order: [
      "http", "dns", "dom", "cookie", "responsive-design", "accessibility", "cors",
      "spa", "ssr", "hydration", "cdn", "html", "css", "javascript",
      "typescript", "flexbox", "css-grid", "tailwind", "event-loop", "async-await", "fetch-api",
      "local-storage", "debounce-throttle", "react", "component", "state-management", "virtual-dom", "ssg",
      "npm", "bundler", "lazy-loading", "core-web-vitals", "seo", "service-worker", "pwa",
      "websocket",
    ],
  },
  backend: {
    name: "Backend",
    order: [
      "api", "json", "rest", "status-code", "authentication", "jwt", "webhook",
      "cache", "rate-limiting", "idempotent", "message-queue", "race-condition", "web-framework", "http-methods",
      "crud", "pagination", "api-versioning", "openapi", "graphql", "grpc", "serialization",
      "nodejs", "middleware", "mvc", "dependency-injection", "session", "rbac", "redis",
      "connection-pool", "n-plus-one", "background-job", "cron-job", "server-sent-events", "monolith", "microservices",
      "reverse-proxy", "api-gateway",
    ],
  },
  data: {
    name: "Data",
    order: ["sql", "primary-key", "join", "database-index", "acid", "nosql", "migration", "orm", "vector-db"],
  },
  devops: {
    name: "DevOps and cloud",
    order: [
      "devops", "linux", "shell", "ssh", "yaml", "env-var", "deployment",
      "ci-cd", "serverless", "container", "load-balancer", "kubernetes", "infra-as-code", "observability",
      "rollback", "dockerfile", "docker-compose", "container-registry", "pod", "helm", "service-mesh",
      "github-actions", "build-artifact", "feature-flag", "blue-green-deployment", "canary-release", "rolling-deployment", "gitops",
      "cloud-computing", "iaas-paas-saas", "aws", "region-az", "virtual-machine", "autoscaling", "object-storage",
      "iam", "vpc", "edge-computing", "cold-start", "sre", "metrics", "structured-logging",
      "distributed-tracing", "health-check", "sli-slo", "incident-management", "high-availability", "disaster-recovery", "chaos-engineering",
      "secrets-management",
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

// Side-by-side comparisons of terms people mix up. `a` and `b` are term ids
// that already exist; each row compares one aspect, and `pick` says when to
// choose each side. Open one with a link like #compare/rest-vs-graphql.

const COMPARISONS = [
  {
    id: "rest-vs-graphql", a: "rest", b: "graphql",
    summary: "Both are ways to design an API. REST exposes many URLs for resources; GraphQL exposes one endpoint where the client asks for exactly the fields it wants.",
    rows: [
      ["Endpoints", "One URL per resource, like /users/42 and /users/42/posts", "A single endpoint, usually /graphql"],
      ["Who shapes the response", "The server decides what each endpoint returns", "The client's query decides which fields come back"],
      ["Round trips", "Related data often needs several requests", "Nested data comes back in one request"],
      ["Caching", "Plain HTTP caching works out of the box", "Needs client or persisted-query caching"],
      ["Typical risk", "Over-fetching and many small calls", "Expensive queries and N+1 database calls"],
    ],
    pick: ["Public APIs, simple CRUD, when HTTP caching matters", "Many different clients needing different shapes of the same data"],
  },
  {
    id: "container-vs-kubernetes", a: "container", b: "kubernetes",
    summary: "A container packages one app with everything it needs. Kubernetes runs and manages lots of containers across many machines.",
    rows: [
      ["What it is", "A packaged, isolated process (often built with Docker)", "An orchestrator that schedules and heals containers"],
      ["Scale", "One app on one machine", "Hundreds of containers across a cluster"],
      ["Handles failure", "No: if it crashes, something else must restart it", "Yes: restarts, reschedules and replaces pods"],
      ["Learning curve", "Low: a Dockerfile and a few commands", "High: pods, services, deployments, YAML"],
    ],
    pick: ["Packaging any app, local development, simple single-server hosting", "Running many services in production that must scale and self-heal"],
  },
  {
    id: "container-vs-vm", a: "container", b: "virtual-machine",
    summary: "Both isolate software, at different levels. A VM simulates a whole computer with its own OS; a container shares the host's kernel and isolates only the app.",
    rows: [
      ["Includes", "App and its libraries", "A full guest operating system plus the app"],
      ["Start-up", "Seconds or less", "Tens of seconds to minutes"],
      ["Size", "Megabytes", "Gigabytes"],
      ["Isolation", "Process-level, shares the kernel", "Hardware-level, stronger"],
    ],
    pick: ["Shipping apps quickly and densely, microservices, CI jobs", "Running a different OS, untrusted workloads, or legacy software"],
  },
  {
    id: "rag-vs-fine-tuning", a: "rag", b: "fine-tuning",
    summary: "Both adapt an LLM to your needs. RAG gives the model relevant documents at question time; fine-tuning changes the model's weights with extra training.",
    rows: [
      ["What changes", "The prompt: retrieved text is added to it", "The model itself"],
      ["Best for", "Facts and knowledge that change often", "Style, format, tone or a narrow skill"],
      ["Updating knowledge", "Edit the documents; takes effect immediately", "Retrain the model"],
      ["Citations", "Easy: you know which chunks were used", "Hard: knowledge is baked into weights"],
      ["Cost", "Retrieval infrastructure and longer prompts", "Training runs and hosting a custom model"],
    ],
    pick: ["Answering questions over your own, changing documents", "Teaching a consistent behaviour or format that prompting can't get"],
  },
  {
    id: "sql-vs-nosql", a: "sql", b: "nosql",
    summary: "Relational SQL databases store data in tables with a fixed schema and joins; NoSQL databases use documents, key-value pairs or other models with flexible schemas.",
    rows: [
      ["Data model", "Tables, rows and relations", "Documents, key-value, wide-column or graph"],
      ["Schema", "Defined up front and enforced", "Flexible, can vary per record"],
      ["Transactions", "Strong ACID transactions across tables", "Varies; often per document or eventual consistency"],
      ["Scaling", "Usually scale up; sharding takes effort", "Often designed to scale out across machines"],
      ["Examples", "PostgreSQL, MySQL, SQLite", "MongoDB, DynamoDB, Redis, Cassandra"],
    ],
    pick: ["Most apps by default, especially with related data and money", "Huge scale, simple access patterns, or very flexible data"],
  },
  {
    id: "oauth-vs-jwt", a: "oauth", b: "jwt",
    summary: "They solve different problems and often appear together. OAuth is a protocol for granting access; a JWT is a token format that can carry that access.",
    rows: [
      ["What it is", "An authorisation framework (a set of flows)", "A signed token format"],
      ["Answers", "How does this app get permission to act for me?", "How do I carry claims in a tamper-proof way?"],
      ["Example", "'Sign in with Google' letting an app read your calendar", "eyJhbGciOi… holding user id and expiry"],
      ["Used together?", "Yes: OAuth access tokens are often JWTs", "Yes: but JWTs are also used without OAuth"],
    ],
    pick: ["Letting users grant third-party apps access, or social login", "Stateless tokens between your own services"],
  },
  {
    id: "session-vs-jwt", a: "session", b: "jwt",
    summary: "Two ways to remember a logged-in user. Sessions keep the state on the server; JWTs put signed state in a token the client sends back.",
    rows: [
      ["Where state lives", "Server (memory, Redis or database)", "Inside the token, on the client"],
      ["Logging out everywhere", "Easy: delete the session", "Hard: token is valid until it expires"],
      ["Scaling", "Needs shared session storage", "Any server can verify the signature"],
      ["Typical transport", "HttpOnly cookie", "Authorization: Bearer header or cookie"],
    ],
    pick: ["Classic web apps where instant revocation matters", "APIs and services that need stateless verification"],
  },
  {
    id: "monolith-vs-microservices", a: "monolith", b: "microservices",
    summary: "A monolith is one deployable app; microservices split the app into many small services that talk over the network.",
    rows: [
      ["Deploys", "Everything ships together", "Each service ships on its own"],
      ["Calls between parts", "Fast in-process function calls", "Network calls that can fail or be slow"],
      ["Data", "Usually one shared database", "Each service owns its data"],
      ["Team fit", "Small teams, early products", "Many teams needing independence"],
      ["Debugging", "One stack trace, one log", "Needs tracing across services"],
    ],
    pick: ["New products and small teams (most projects)", "Large organisations with clear service boundaries and strong ops"],
  },
  {
    id: "tcp-vs-udp", a: "tcp", b: "udp",
    summary: "Both carry data between computers. TCP guarantees everything arrives in order; UDP just sends packets fast with no guarantees.",
    rows: [
      ["Connection", "Handshake first, then a connection", "No connection, just send"],
      ["Reliability", "Lost packets are resent, order is kept", "Packets may be lost, duplicated or reordered"],
      ["Speed", "More overhead and latency", "Minimal overhead"],
      ["Used by", "Web (HTTP/1, 2), email, file transfer, SSH", "Video calls, games, DNS, HTTP/3 (QUIC)"],
    ],
    pick: ["When every byte must arrive correctly", "When speed matters more than the odd lost packet"],
  },
  {
    id: "websocket-vs-sse", a: "websocket", b: "server-sent-events",
    summary: "Both keep a connection open for real-time updates. WebSockets go both ways; server-sent events only push from server to browser.",
    rows: [
      ["Direction", "Two-way", "Server to client only"],
      ["Protocol", "Upgrades to its own protocol (ws://)", "Plain HTTP text/event-stream"],
      ["Reconnects", "You handle it", "Built in (EventSource)"],
      ["Good for", "Chat, multiplayer games, collaboration", "Notifications, live feeds, streaming AI text"],
    ],
    pick: ["Both sides send messages often", "Only the server needs to push updates"],
  },
  {
    id: "process-vs-thread", a: "process", b: "thread",
    summary: "A process is a running program with its own memory; threads are lighter units of execution that share one process's memory.",
    rows: [
      ["Memory", "Separate, isolated address space", "Shared with other threads in the process"],
      ["Creation cost", "Heavier", "Lighter"],
      ["A crash", "Usually affects only that process", "Can bring down the whole process"],
      ["Communication", "Pipes, sockets, shared memory (explicit)", "Shared variables (needs locks)"],
    ],
    pick: ["Isolation and safety, or using many CPUs in Python", "Fast sharing of data within one program"],
  },
  {
    id: "stack-vs-queue", a: "stack", b: "queue",
    summary: "Both hold items in order. A stack takes the newest item out first (LIFO); a queue takes the oldest first (FIFO).",
    rows: [
      ["Order", "Last in, first out", "First in, first out"],
      ["Operations", "push, pop, peek", "enqueue, dequeue, peek"],
      ["Everyday example", "Undo history, a stack of plates", "A checkout line, a print queue"],
      ["In algorithms", "DFS, recursion, bracket matching", "BFS, scheduling, buffering"],
    ],
    pick: ["You need to backtrack or reverse", "You need fairness or processing in arrival order"],
  },
  {
    id: "array-vs-linked-list", a: "array", b: "linked-list",
    summary: "Both store sequences. An array keeps items side by side in memory; a linked list chains items together with pointers.",
    rows: [
      ["Access by index", "O(1)", "O(n): walk from the start"],
      ["Insert at the front", "O(n): shift everything", "O(1)"],
      ["Memory", "Compact and cache-friendly", "Extra pointer per item, scattered"],
      ["Size", "Fixed or resized by copying", "Grows one node at a time"],
    ],
    pick: ["Almost always, especially for reading by position", "Frequent inserts and removals in the middle with a known node"],
  },
  {
    id: "bfs-vs-dfs", a: "bfs", b: "dfs",
    summary: "Two ways to explore a graph. BFS goes level by level; DFS goes as deep as possible before backing up.",
    rows: [
      ["Uses", "A queue", "A stack or recursion"],
      ["Finds shortest path?", "Yes, in unweighted graphs", "No"],
      ["Memory", "Can be large for wide graphs", "Proportional to depth"],
      ["Good for", "Shortest hops, nearest neighbours", "Cycle detection, topological sort, mazes"],
    ],
    pick: ["Shortest path by number of steps", "Exploring every path or detecting cycles"],
  },
  {
    id: "encryption-vs-hashing", a: "encryption", b: "hashing",
    summary: "Encryption scrambles data so it can be unscrambled with a key; hashing turns data into a fixed fingerprint that can't be reversed.",
    rows: [
      ["Reversible?", "Yes, with the key", "No, one-way"],
      ["Output size", "Grows with the input", "Fixed length"],
      ["Used for", "Keeping messages and files secret", "Storing passwords, checking integrity"],
      ["Examples", "AES, RSA, TLS", "SHA-256, bcrypt, Argon2"],
    ],
    pick: ["You need the original data back later", "You only need to check a match, like passwords"],
  },
  {
    id: "cookie-vs-localstorage", a: "cookie", b: "local-storage",
    summary: "Both store data in the browser. Cookies are sent to the server with every request; localStorage stays in the browser for JavaScript to read.",
    rows: [
      ["Sent to the server", "Automatically, with every request", "Never"],
      ["Size", "About 4 KB each", "About 5 MB per site"],
      ["Readable by JavaScript", "Not if HttpOnly", "Always"],
      ["Expiry", "Set by date or session", "Until cleared"],
    ],
    pick: ["Session IDs and anything the server needs (HttpOnly, Secure)", "UI preferences and cached data that only the page uses"],
  },
  {
    id: "ssr-vs-ssg", a: "ssr", b: "ssg",
    summary: "Both send ready-made HTML. SSR builds the page on each request; SSG builds every page once, ahead of time.",
    rows: [
      ["When HTML is made", "On every request", "At build time"],
      ["Freshness", "Always current", "Current as of the last build"],
      ["Speed and cost", "Needs a server per request", "Static files from a CDN: fastest and cheapest"],
      ["Good for", "Personalised or fast-changing pages", "Blogs, docs, marketing pages"],
    ],
    pick: ["Content differs per user or changes constantly", "Content is the same for everyone and changes rarely"],
  },
  {
    id: "flexbox-vs-grid", a: "flexbox", b: "css-grid",
    summary: "Both are CSS layout systems. Flexbox lays things out along one direction; Grid lays them out in rows and columns at once.",
    rows: [
      ["Dimensions", "One: a row or a column", "Two: rows and columns"],
      ["Sizing driven by", "The content", "The grid you define"],
      ["Typical use", "Toolbars, nav bars, centering", "Page layouts, galleries, dashboards"],
    ],
    pick: ["Lining up items in a single row or column", "Placing items on a two-dimensional layout"],
  },
  {
    id: "blue-green-vs-canary", a: "blue-green-deployment", b: "canary-release",
    summary: "Both are safe release strategies. Blue-green switches all traffic to a new copy at once; canary shifts traffic to the new version gradually.",
    rows: [
      ["Traffic switch", "All at once", "A small share first, then more"],
      ["Who sees a bad release", "Everyone, until you switch back", "Only the canary group"],
      ["Infrastructure", "Two full environments", "New version alongside old, with traffic splitting"],
      ["Rollback", "Instant: flip back", "Send the canary's traffic back to the old version"],
    ],
    pick: ["Simple, fast cutover with instant rollback", "Catching problems with real traffic while limiting impact"],
  },
  {
    id: "supervised-vs-unsupervised", a: "supervised-learning", b: "unsupervised-learning",
    summary: "Supervised learning trains on examples with correct answers; unsupervised learning finds structure in data without any answers.",
    rows: [
      ["Data", "Inputs with labels", "Inputs only"],
      ["Goal", "Predict the label for new inputs", "Find groups, patterns or simpler representations"],
      ["Examples", "Spam detection, price prediction", "Customer segments, anomaly detection, PCA"],
      ["Judging success", "Compare predictions with true labels", "Harder: no right answer to check"],
    ],
    pick: ["You have labelled examples of what you want to predict", "You want to explore data or have no labels"],
  },
  {
    id: "bagging-vs-boosting", a: "bagging", b: "boosting",
    summary: "Both combine many weak models. Bagging trains them independently and averages; boosting trains them one after another, each fixing the last one's mistakes.",
    rows: [
      ["Training", "In parallel, on random samples", "In sequence, focusing on errors"],
      ["Mainly reduces", "Variance (overfitting)", "Bias (underfitting)"],
      ["Famous example", "Random forest", "XGBoost, LightGBM"],
      ["Risk", "Less accurate than tuned boosting", "Can overfit noisy data if over-trained"],
    ],
    pick: ["A robust baseline with little tuning", "Top accuracy on tabular data, with tuning"],
  },
  {
    id: "lstm-vs-gru", a: "lstm", b: "gru",
    summary: "Both are RNN cells with gates that help remember long sequences. GRU is a simpler variant with fewer gates.",
    rows: [
      ["Gates", "Three (input, forget, output) plus a cell state", "Two (update, reset), no separate cell"],
      ["Parameters", "More", "Fewer, trains faster"],
      ["Accuracy", "Often slightly better on long, complex sequences", "Similar on many tasks"],
    ],
    pick: ["Long or complex sequences when you can afford it", "Smaller data or when speed matters"],
  },
];

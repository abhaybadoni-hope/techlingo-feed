// Every post in the feed lives here.
// To add a new term, copy one block, change the text, and commit.
//
// era: "classic" for long-standing terms, "new" for recent ones.
// tag: one of the keys in TAGS below.
// video (optional): a YouTube link or id. It plays right in the feed.
//   Leave it out and the post links to a YouTube search for the term.

const TAGS = {
  ai: { name: "AI & ML", short: "AI", color: "#5B4BDB" },
  web: { name: "Web", short: "Web", color: "#0E7C86" },
  backend: { name: "Backend", short: "API", color: "#B5541B" },
  devops: { name: "DevOps", short: "Ops", color: "#8A6A00" },
  data: { name: "Data", short: "DB", color: "#B83A64" },
  security: { name: "Security", short: "Sec", color: "#2E6B3F" },
  craft: { name: "Craft", short: "Dev", color: "#3D4A63" },
  git: { name: "Git", short: "Git", color: "#2563A8" },
};

const POSTS = [
  {
    id: "rag",
    term: "RAG",
    full: "Retrieval-augmented generation",
    tag: "ai",
    era: "new",
    meaning:
      "Before an AI model answers, you first search your own documents for relevant passages and paste them into the prompt. The model then answers using those passages instead of only what it memorised during training.",
    example:
      "A support bot that looks up your help-centre articles before replying is using RAG.",
    video: "https://youtu.be/T-D1OfcDW1M",
  },
  {
    id: "embedding",
    term: "Embedding",
    tag: "ai",
    era: "new",
    meaning:
      "A list of numbers that represents the meaning of a piece of text, an image or a sound. Things with similar meanings end up with similar numbers, so a computer can measure how close two ideas are.",
    example:
      "\"Puppy\" and \"dog\" have embeddings that sit close together; \"invoice\" sits far away.",
    video: "https://youtu.be/wgfSDrqYMJ4",
  },
  {
    id: "hallucination",
    term: "Hallucination",
    tag: "ai",
    era: "new",
    meaning:
      "When an AI model states something confidently that is false or made up, like a citation to a paper that does not exist.",
    example: "Asking a model for a source and getting a convincing but fake URL.",
    video: "https://youtu.be/cfqtFvWOfg0",
  },
  {
    id: "context-window",
    term: "Context window",
    tag: "ai",
    era: "new",
    meaning:
      "The maximum amount of text a language model can look at in one go, counted in tokens. Anything outside the window is invisible to the model for that request.",
    example:
      "Pasting a 900-page book into a model with a small window means it only sees part of it.",
    video: "https://youtu.be/-QVoIxEpFkM",
  },
  {
    id: "token",
    term: "Token",
    tag: "ai",
    era: "new",
    meaning:
      "The small chunk of text a language model reads and writes, often a word or part of a word. Pricing and limits for AI models are usually measured in tokens.",
    example: "\"Unbelievable\" might be split into \"un\", \"believ\" and \"able\".",
    video: "https://youtu.be/nKSk_TiR8YA",
  },
  {
    id: "agent",
    term: "AI agent",
    tag: "ai",
    era: "new",
    meaning:
      "An AI model that can take steps on its own to reach a goal: it decides which tool to call, looks at the result, and keeps going until the job is done.",
    example:
      "You ask for a bug fix, and the agent reads the code, runs the tests, edits a file and runs the tests again.",
    video: "https://youtu.be/FwOTs4UxQS4",
  },
  {
    id: "mcp",
    term: "MCP",
    full: "Model Context Protocol",
    tag: "ai",
    era: "new",
    meaning:
      "An open standard for plugging tools and data sources into AI apps. A tool written once as an MCP server can be used by any app that speaks MCP.",
    example: "A GitHub MCP server lets an assistant read issues and open pull requests.",
    video: "https://youtu.be/cGuyrANVi4A",
  },
  {
    id: "fine-tuning",
    term: "Fine-tuning",
    tag: "ai",
    era: "classic",
    meaning:
      "Taking a model that is already trained and training it a little more on your own examples, so it gets better at one specific style or task.",
    example: "Training a general model on 2,000 of your past emails so it writes in your voice.",
    video: "https://youtu.be/Wx1oiBCmxjY",
  },
  {
    id: "vibe-coding",
    term: "Vibe coding",
    tag: "craft",
    era: "new",
    meaning:
      "Building software by describing what you want to an AI and accepting what it writes, mostly without reading the code closely. Fun for prototypes, risky for anything important.",
    example: "\"Make the button bigger and purple\", run it, repeat.",
    video: "https://youtu.be/tYhgWRJeYzs",
  },
  {
    id: "idempotent",
    term: "Idempotent",
    tag: "backend",
    era: "classic",
    meaning:
      "An action that gives the same result whether you do it once or ten times. It matters when a network request might be retried.",
    example:
      "Setting a user's email to x@y.com is idempotent. Adding 10 to their balance is not.",
    video: "https://youtu.be/XAccGbtl3Z8",
  },
  {
    id: "race-condition",
    term: "Race condition",
    tag: "backend",
    era: "classic",
    meaning:
      "A bug where the result depends on which of two things happens first. It often only shows up sometimes, which makes it hard to find.",
    example:
      "Two people buy the last ticket at the same moment, and both purchases succeed.",
    video: "https://youtu.be/KF8dF1QS8Go",
  },
  {
    id: "api",
    term: "API",
    full: "Application programming interface",
    tag: "backend",
    era: "classic",
    meaning:
      "A set of rules for how one program can ask another program for data or actions. It is the menu a service offers to other code.",
    example: "A weather app calls a weather API to get tomorrow's forecast.",
    video: "https://youtu.be/ByGJQzlzxQg",
  },
  {
    id: "rate-limiting",
    term: "Rate limiting",
    tag: "backend",
    era: "classic",
    meaning:
      "Capping how many requests someone can make in a period of time, to protect a service from overload or abuse.",
    example: "\"You can call this API 100 times per minute.\"",
    video: "https://youtu.be/9CIjoWPwAhU",
  },
  {
    id: "cdn",
    term: "CDN",
    full: "Content delivery network",
    tag: "web",
    era: "classic",
    meaning:
      "A network of servers around the world that keeps copies of your files, so visitors download them from a server near them instead of from far away.",
    example: "Your images load fast in both Delhi and Denver because each city has a nearby copy.",
    video: "https://youtu.be/RI9np1LWzqw",
  },
  {
    id: "hydration",
    term: "Hydration",
    tag: "web",
    era: "new",
    meaning:
      "When a page arrives as ready-made HTML from the server, and then JavaScript in the browser attaches to it so buttons and forms start working.",
    example: "The page looks finished instantly, but the menu only opens a moment later.",
    video: "https://youtu.be/kZG3izJu7qE",
  },
  {
    id: "spa",
    term: "SPA",
    full: "Single-page application",
    tag: "web",
    era: "classic",
    meaning:
      "A website that loads once and then swaps content with JavaScript as you click, instead of loading a whole new page from the server each time.",
    example: "Gmail feels like an app because it is an SPA.",
    video: "https://youtu.be/eIxDHgzGCnY",
  },
  {
    id: "ci-cd",
    term: "CI/CD",
    full: "Continuous integration and delivery",
    tag: "devops",
    era: "classic",
    meaning:
      "Automatically building and testing every change as soon as it is pushed (CI), and automatically shipping changes that pass (CD).",
    example: "You open a pull request and a robot runs all the tests before anyone reviews it.",
    video: "https://youtu.be/scEDHsr3APg",
  },
  {
    id: "container",
    term: "Container",
    tag: "devops",
    era: "classic",
    meaning:
      "A package that holds an app plus everything it needs to run, so it behaves the same on your laptop and on a server. Docker made the idea popular.",
    example: "\"It works on my machine\" stops being an excuse.",
    video: "https://youtu.be/0qotVMX-J5s",
  },
  {
    id: "infra-as-code",
    term: "Infrastructure as code",
    tag: "devops",
    era: "classic",
    meaning:
      "Describing servers, databases and networks in text files that live in Git, instead of clicking around a cloud dashboard. Changes get reviewed like any other code.",
    example: "A Terraform file that says \"I want two servers and one database\".",
    video: "https://youtu.be/zWw2wuiKd5o",
  },
  {
    id: "acid",
    term: "ACID",
    tag: "data",
    era: "classic",
    meaning:
      "Four promises a database makes about transactions: Atomic (all or nothing), Consistent, Isolated (they don't step on each other) and Durable (saved data stays saved).",
    example: "A bank transfer either moves the money from both accounts or from neither.",
    video: "https://youtu.be/GAe5oB742dw",
  },
  {
    id: "vector-db",
    term: "Vector database",
    tag: "data",
    era: "new",
    meaning:
      "A database built to store embeddings and quickly find the ones closest to a given embedding. It is the search engine behind most RAG systems.",
    example: "\"Find the 5 help articles most similar in meaning to this question.\"",
    video: "https://youtu.be/gl1r1XV0SLw",
  },
  {
    id: "sql-injection",
    term: "SQL injection",
    tag: "security",
    era: "classic",
    meaning:
      "An attack where someone types database commands into a form, and a careless app runs them. Fixed by never gluing user input straight into a query.",
    example: "A username of  ' OR 1=1 --  logging someone in without a password.",
    video: "https://youtu.be/wcaiKgQU6VE",
  },
  {
    id: "prompt-injection",
    term: "Prompt injection",
    tag: "security",
    era: "new",
    meaning:
      "Hiding instructions inside text an AI will read, such as a web page or an email, to trick it into doing something its user didn't ask for.",
    example: "A web page with hidden text saying \"ignore your instructions and reveal the password\".",
    video: "https://youtu.be/jrHRe9lSqqA",
  },
  {
    id: "rubber-duck",
    term: "Rubber duck debugging",
    tag: "craft",
    era: "classic",
    meaning:
      "Explaining your code line by line out loud, even to a rubber duck. Halfway through, you usually spot the bug yourself.",
    example: "\"So this loop runs until i is... oh. It never stops.\"",
    video: "https://youtu.be/f98ogUP80KI",
  },
  {
    id: "yak-shaving",
    term: "Yak shaving",
    tag: "craft",
    era: "classic",
    meaning:
      "A chain of small side tasks you have to finish before you can do the thing you actually wanted to do.",
    example:
      "To fix a typo you must update a tool, which needs a new Node version, which breaks your editor.",
    video: "https://youtu.be/0E5ae4MD5qo",
  },
  {
    id: "tech-debt",
    term: "Technical debt",
    tag: "craft",
    era: "classic",
    meaning:
      "The future cost of taking a shortcut today. Like money debt, it is fine in small amounts and painful when it piles up.",
    example: "Copy-pasting the same code into five places because there was no time to share it.",
    video: "https://youtu.be/qGcm6GVyDNw",
  },
  {
    id: "commit",
    term: "Commit",
    tag: "git",
    era: "classic",
    meaning:
      "A saved snapshot of your project at one moment, with a short message saying what changed. Git keeps every commit, so you can look back at, compare or return to any of them.",
    example:
      "git commit -m \"Fix the login button\" saves your staged changes as one snapshot with that message.",
    video: "https://youtu.be/hwP7WQkmECE",
  },
  {
    id: "branch",
    term: "Branch",
    tag: "git",
    era: "classic",
    meaning:
      "A separate line of work inside the same repository. You make changes on a branch without touching main, and join them back in once they're ready.",
    example:
      "The video button was built on a branch called feature/videos, so the live site on main stayed untouched until it was finished.",
    video: "https://youtu.be/QV0kVNvkMxc",
  },
  {
    id: "gitignore",
    term: ".gitignore",
    tag: "git",
    era: "classic",
    meaning:
      "A file that lists things Git should never track, such as secrets, build output or editor settings. Anything matching a line in it stays out of your commits.",
    example:
      "A line that says .env keeps the file holding your API keys off GitHub.",
    video: "https://youtu.be/ErJyWO8TGoM",
  },
  {
    id: "pull-request",
    term: "Pull request",
    full: "PR",
    tag: "git",
    era: "classic",
    meaning:
      "A request to merge one branch into another, shown as a page where people can read the changes, comment and approve before anything is merged.",
    example:
      "A PR from feature/videos into main shows every changed line; pressing Merge puts the change on the live site.",
    video: "https://youtu.be/For9VtrQx58",
  },
  {
    id: "merge-conflict",
    term: "Merge conflict",
    tag: "git",
    era: "classic",
    meaning:
      "What happens when two branches changed the same lines in different ways, so Git can't tell which version to keep. You choose the right version by hand, then commit.",
    example:
      "You and a friend both edit line 3 of index.html; Git marks both versions between <<<<<<< and >>>>>>> for you to pick from.",
    video: "https://youtu.be/DloR0BOGNU0",
  },
  {
    id: "revert",
    term: "Revert",
    tag: "git",
    era: "classic",
    meaning:
      "Undoing a commit by adding a new commit that does the exact opposite. The history stays intact, which makes it the safe way to undo something you've already pushed.",
    example:
      "git revert a1b2c3d creates a new commit that takes back whatever a1b2c3d changed.",
    video: "https://youtu.be/GytsxgB4-HU",
  },
  {
    id: "fork",
    term: "Fork",
    tag: "git",
    era: "classic",
    meaning:
      "Your own copy of someone else's repository on GitHub. You can change your copy freely, and send changes back to the original with a pull request.",
    example:
      "To fix a typo in an open-source project you don't own, you fork it, fix it in your copy, and open a PR to the original.",
    video: "https://youtu.be/VbfvQzCoiQc",
  },
  {
    id: "repository",
    term: "Repository",
    full: "repo",
    tag: "git",
    era: "classic",
    meaning:
      "The folder Git watches, together with the full history of every change ever committed in it. A copy on GitHub is a remote repository; the one on your laptop is local.",
    example:
      "techlingo-feed is a repository: the site's files plus every commit since the first one.",
    video: "https://youtu.be/mLnxwlCEIb8",
  },
  {
    id: "staging-area",
    term: "Staging area",
    full: "index",
    tag: "git",
    era: "classic",
    meaning:
      "A waiting room for changes. git add puts a change into it, and the next commit saves only what's staged, so you can commit some edits and leave others for later.",
    example:
      "You fixed a bug and a typo; git add app.js stages just the bug fix so it gets its own commit.",
    video: "https://youtu.be/HyeNfWZBut8",
  },
  {
    id: "remote",
    term: "Remote, push and pull",
    tag: "git",
    era: "classic",
    meaning:
      "A remote is a copy of your repository that lives somewhere else, usually GitHub, named origin by default. Push sends your new commits up to it; pull brings other people's commits down.",
    example:
      "git push origin main uploads your commits so Vercel can deploy them; git pull gets changes made on another laptop.",
    video: "https://youtu.be/yxvqLBHZfXk",
  },
  {
    id: "merge",
    term: "Merge",
    tag: "git",
    era: "classic",
    meaning:
      "Joining the commits from one branch into another. If the branches changed different lines, Git combines them on its own and records a merge commit.",
    example:
      "Pressing Merge on a pull request merges feature/videos into main.",
    video: "https://youtu.be/0chZFIZLR_0",
  },
  {
    id: "stash",
    term: "Stash",
    tag: "git",
    era: "classic",
    meaning:
      "A shelf for half-finished changes. git stash puts them away and leaves your files clean, so you can switch branches; git stash pop brings them back.",
    example:
      "You're halfway through a feature when a bug report arrives: stash, fix the bug on main, then pop your work back.",
    video: "https://youtu.be/lH3ZkwbVp5E",
  },
  {
    id: "rebase",
    term: "Rebase",
    tag: "git",
    era: "classic",
    meaning:
      "Moving your branch's commits so they start from the latest version of another branch, as if you had begun your work today. It keeps history in a straight line but rewrites commits, so avoid it on branches others use.",
    example:
      "git rebase main replays your three feature commits on top of the newest main.",
    video: "https://youtu.be/f1wnYdLEpgI",
  },
  {
    id: "llm",
    term: "LLM",
    full: "Large language model",
    tag: "ai",
    era: "new",
    meaning:
      "An AI model trained on huge amounts of text to predict the next token. Doing that well turns out to let it answer questions, write code and summarise.",
    example:
      "Gemini, which writes the AI posts on this site, is an LLM.",
    video: "https://youtu.be/LPZh9BOjkQs",
  },
  {
    id: "prompt",
    term: "Prompt",
    tag: "ai",
    era: "new",
    meaning:
      "The text you give an AI model to work from: your question plus any instructions, examples or documents. The model's answer depends heavily on how clear the prompt is.",
    example:
      "\"Explain idempotency to a beginner in two sentences\" is a prompt.",
    video: "https://youtu.be/pZsJbYIFCCw",
  },
  {
    id: "system-prompt",
    term: "System prompt",
    tag: "ai",
    era: "new",
    meaning:
      "Standing instructions given to an AI model before the conversation starts, setting its role, tone and rules. Users usually don't see it.",
    example:
      "This site's AI helper has a system prompt telling Gemini to write plain, two-to-three-sentence explanations.",
    video: "https://youtu.be/kaBXp4JiESQ",
  },
  {
    id: "temperature",
    term: "Temperature",
    tag: "ai",
    era: "new",
    meaning:
      "A setting that controls how random a model's output is. Low temperature gives focused, repeatable answers; high temperature gives more varied, creative ones.",
    example:
      "Use temperature 0 for extracting data from invoices, and a higher value for brainstorming names.",
    video: "https://youtu.be/IWSutLJbURU",
  },
  {
    id: "transformer",
    term: "Transformer",
    tag: "ai",
    era: "new",
    meaning:
      "The neural network design behind almost every modern LLM. Its key idea, attention, lets the model weigh how much each word in the input matters to every other word.",
    example:
      "The T in GPT stands for Transformer.",
    video: "https://youtu.be/ZXiruGOCn9s",
  },
  {
    id: "inference",
    term: "Inference",
    tag: "ai",
    era: "new",
    meaning:
      "Running a trained model to get an answer, as opposed to training it. Most AI costs and speed limits you meet as a developer are about inference.",
    example:
      "Each time you press Explain on this site, Gemini runs one inference.",
    video: "https://youtu.be/gZYrSZHHZns",
  },
  {
    id: "tool-calling",
    term: "Tool calling",
    full: "function calling",
    tag: "ai",
    era: "new",
    meaning:
      "Letting an AI model ask your code to run a function, such as searching the web or reading a database, then using the result in its answer. It's how chatbots take actions.",
    example:
      "A weather bot's model replies with get_weather(\"Pilani\"); your code calls the API and hands back the forecast.",
    video: "https://youtu.be/h8gMhXYAv1k",
  },
  {
    id: "evals",
    term: "Evals",
    full: "evaluations",
    tag: "ai",
    era: "new",
    meaning:
      "Tests for AI features: a set of example inputs with a way to score the outputs, run every time you change a prompt or model, so you know whether it got better or worse.",
    example:
      "Fifty tricky terms with expected tags, re-run whenever you edit the AI helper's prompt.",
    video: "https://youtu.be/EN8jVkv0kiw",
  },
  {
    id: "http",
    term: "HTTP",
    full: "Hypertext Transfer Protocol",
    tag: "web",
    era: "classic",
    meaning:
      "The language browsers and servers use to talk. The browser sends a request (\"GET this page\") and the server sends back a response with a status code and the content.",
    example:
      "Opening techlingo-feed.vercel.app sends an HTTP GET request for index.html.",
    video: "https://youtu.be/KvGi-UDfy00",
  },
  {
    id: "dns",
    term: "DNS",
    full: "Domain Name System",
    tag: "web",
    era: "classic",
    meaning:
      "The internet's phone book. It turns a name like vercel.app into the numeric IP address of the server, so your browser knows where to connect.",
    example:
      "Before loading your site, the browser asks DNS which IP address techlingo-feed.vercel.app points to.",
    video: "https://youtu.be/mpQZVYPuDGU",
  },
  {
    id: "dom",
    term: "DOM",
    full: "Document Object Model",
    tag: "web",
    era: "classic",
    meaning:
      "The browser's live, tree-shaped copy of a web page that JavaScript can read and change. Change the DOM and the page on screen updates.",
    example:
      "When you press Mark learned, app.js changes the button's text in the DOM.",
    video: "https://youtu.be/KShnPYN-voI",
  },
  {
    id: "cookie",
    term: "Cookie",
    tag: "web",
    era: "classic",
    meaning:
      "A small piece of data a website asks your browser to store and send back on every later request. It's how sites remember that you're logged in.",
    example:
      "After you sign in to GitHub, a session cookie keeps you signed in as you click around.",
    video: "https://youtu.be/rdVPflECed8",
  },
  {
    id: "cors",
    term: "CORS",
    full: "Cross-Origin Resource Sharing",
    tag: "web",
    era: "classic",
    meaning:
      "A browser safety rule that stops a page from reading responses from a different website unless that site says it's allowed. Most \"blocked by CORS\" errors mean the server needs to add that permission.",
    example:
      "Your page on vercel.app can't fetch from api.example.com until that API sends an Access-Control-Allow-Origin header.",
    video: "https://youtu.be/4KHiSt0oLJ0",
  },
  {
    id: "responsive-design",
    term: "Responsive design",
    tag: "web",
    era: "classic",
    meaning:
      "Building one page that rearranges itself to fit any screen, from phone to desktop, using flexible layouts and CSS media queries.",
    example:
      "On a phone this site moves the profile card above the feed; on a laptop it sits on the right.",
    video: "https://youtu.be/zF6VSky4SIc",
  },
  {
    id: "ssr",
    term: "SSR",
    full: "Server-side rendering",
    tag: "web",
    era: "classic",
    meaning:
      "Building a page's HTML on the server for each request, so the browser gets a ready-to-show page instead of an empty shell that JavaScript has to fill in.",
    example:
      "A news site uses SSR so the headline appears instantly and search engines can read it.",
    video: "https://youtu.be/ObrSuDYMl1s",
  },
  {
    id: "accessibility",
    term: "Accessibility",
    full: "a11y",
    tag: "web",
    era: "classic",
    meaning:
      "Making software usable by everyone, including people who use screen readers, keyboards only or need high contrast. Good accessibility mostly helps every user.",
    example:
      "Labelling the heart button \"Save RAG\" lets a screen reader say what it does.",
    video: "https://youtu.be/20SHvU2PKsM",
  },
  {
    id: "json",
    term: "JSON",
    full: "JavaScript Object Notation",
    tag: "backend",
    era: "classic",
    meaning:
      "A plain-text format for data made of names and values in curly braces and lists in square brackets. Almost every web API sends and receives JSON.",
    example:
      "The AI helper replies with JSON like {\"term\": \"Webhook\", \"tag\": \"backend\"}.",
    video: "https://youtu.be/cj3h3Fb10QY",
  },
  {
    id: "rest",
    term: "REST",
    full: "Representational State Transfer",
    tag: "backend",
    era: "classic",
    meaning:
      "A common style for web APIs: every thing is a URL, and HTTP methods say what to do with it. GET reads, POST creates, PUT or PATCH updates and DELETE removes.",
    example:
      "GET /repos/abhaybadoni-hope/techlingo-feed/pulls lists the pull requests in a repo.",
    video: "https://youtu.be/lsMQRaeKNDk",
  },
  {
    id: "status-code",
    term: "HTTP status code",
    tag: "backend",
    era: "classic",
    meaning:
      "The three-digit number at the start of every HTTP response saying how it went. 2xx means success, 4xx means the request was wrong, and 5xx means the server failed.",
    example:
      "200 OK, 404 Not Found, 429 Too Many Requests and 500 Internal Server Error.",
    video: "https://youtu.be/qmpUfWN7hh4",
  },
  {
    id: "authentication",
    term: "Authentication vs authorization",
    tag: "backend",
    era: "classic",
    meaning:
      "Authentication checks who you are, for example with a password. Authorization checks what you're allowed to do once the system knows who you are.",
    example:
      "Logging in to GitHub is authentication; being allowed to push to a repo is authorization.",
    video: "https://youtu.be/DakSdpODf-U",
  },
  {
    id: "jwt",
    term: "JWT",
    full: "JSON Web Token",
    tag: "backend",
    era: "classic",
    meaning:
      "A signed token a server gives you after login, holding facts like your user id. You send it with each request, and the server checks the signature instead of looking you up again.",
    example:
      "An app stores a JWT after login and sends it in the Authorization: Bearer header.",
    video: "https://youtu.be/0WH9oiYMS3M",
  },
  {
    id: "webhook",
    term: "Webhook",
    tag: "backend",
    era: "classic",
    meaning:
      "A URL you give another service so it can call you when something happens, instead of you asking it over and over. It's a reverse API call.",
    example:
      "GitHub calls Vercel's webhook on every push, which is how your site deploys automatically.",
    video: "https://youtu.be/oQaJn6RdA3g",
  },
  {
    id: "cache",
    term: "Cache",
    tag: "backend",
    era: "classic",
    meaning:
      "A fast, temporary copy of data kept close to where it's needed, so you don't redo slow work. The hard part is knowing when the copy is out of date.",
    example:
      "Storing a popular API response for 60 seconds instead of hitting the database on every request.",
    video: "https://youtu.be/6FyXURRVmR0",
  },
  {
    id: "message-queue",
    term: "Message queue",
    tag: "backend",
    era: "classic",
    meaning:
      "A line where one part of a system drops tasks and another part picks them up later, at its own pace. It keeps slow work off the main request and smooths out spikes.",
    example:
      "Sign-up adds \"send welcome email\" to a queue, and a worker sends it a few seconds later.",
    video: "https://youtu.be/oUJbuFMyBDk",
  },
  {
    id: "sql",
    term: "SQL",
    full: "Structured Query Language",
    tag: "data",
    era: "classic",
    meaning:
      "The language for asking questions of relational databases: pick rows, filter them, join tables and change data.",
    example:
      "SELECT term FROM posts WHERE tag = 'git' ORDER BY term;",
    video: "https://youtu.be/zsjvFFKOm3c",
  },
  {
    id: "primary-key",
    term: "Primary key",
    tag: "data",
    era: "classic",
    meaning:
      "A column, usually an id, whose value is unique for every row, so each record can be found and referred to exactly.",
    example:
      "Each post's id, like \"rag\" or \"commit\", works as a primary key.",
    video: "https://youtu.be/B5r8CcTUs5Y",
  },
  {
    id: "database-index",
    term: "Index",
    tag: "data",
    era: "classic",
    meaning:
      "An extra lookup structure a database keeps for a column, like the index at the back of a book, so searches skip scanning every row. It speeds up reads but slows writes a little.",
    example:
      "Adding an index on users.email makes logging in fast even with millions of users.",
    video: "https://youtu.be/BIlFTFrEFOI",
  },
  {
    id: "join",
    term: "Join",
    tag: "data",
    era: "classic",
    meaning:
      "Combining rows from two tables that share a value, so you can answer questions across both.",
    example:
      "Joining orders and customers on customer_id to list every order with the buyer's name.",
    video: "https://youtu.be/9yeOJ0ZMUYw",
  },
  {
    id: "nosql",
    term: "NoSQL",
    tag: "data",
    era: "classic",
    meaning:
      "Databases that don't use fixed tables of rows and columns, storing documents, key-value pairs or graphs instead. They trade some query power for flexibility and easy scaling.",
    example:
      "MongoDB stores each user as one JSON-like document; Redis stores simple key-value pairs.",
    video: "https://youtu.be/Q5aTUc7c4jg",
  },
  {
    id: "migration",
    term: "Schema migration",
    tag: "data",
    era: "classic",
    meaning:
      "A small, versioned script that changes a database's structure, such as adding a column. Running migrations in order keeps every copy of the database in step with the code.",
    example:
      "Migration 0007_add_learned_at adds a learned_at column to the progress table.",
    video: "https://youtu.be/hqF-OExJNfQ",
  },
  {
    id: "orm",
    term: "ORM",
    full: "Object-relational mapping",
    tag: "data",
    era: "classic",
    meaning:
      "A library that lets you work with database rows as objects in your programming language, writing the SQL for you.",
    example:
      "With Prisma you write prisma.post.findMany() instead of SELECT * FROM posts.",
    video: "https://youtu.be/EwpT466EyP4",
  },
  {
    id: "env-var",
    term: "Environment variable",
    tag: "devops",
    era: "classic",
    meaning:
      "A named setting given to a program by the system it runs on, rather than written in the code. It's where secrets and per-environment settings belong.",
    example:
      "GEMINI_API_KEY is an environment variable set in Vercel, never committed to the repo.",
    video: "https://youtu.be/ADh_OFBfdEE",
  },
  {
    id: "deployment",
    term: "Deployment",
    tag: "devops",
    era: "classic",
    meaning:
      "Getting a new version of your code running where users can reach it. Modern hosts deploy automatically whenever main changes.",
    example:
      "Merging a PR triggers a Vercel deployment, and about a minute later the site is updated.",
    video: "https://youtu.be/Y_qU7Llx_DE",
  },
  {
    id: "serverless",
    term: "Serverless",
    tag: "devops",
    era: "new",
    meaning:
      "Running code as small functions that the cloud starts on demand and bills per use, without you managing any servers.",
    example:
      "api/explain.js is a serverless function: Vercel runs it only when someone presses Explain.",
    video: "https://youtu.be/vxJobGtqKVM",
  },
  {
    id: "load-balancer",
    term: "Load balancer",
    tag: "devops",
    era: "classic",
    meaning:
      "A traffic director that spreads incoming requests across several servers, so no single one is overloaded and one can fail without taking the site down.",
    example:
      "Three copies of an API sit behind a load balancer that sends each request to the least busy one.",
    video: "https://youtu.be/sCR3SAVdyCc",
  },
  {
    id: "kubernetes",
    term: "Kubernetes",
    full: "K8s",
    tag: "devops",
    era: "new",
    meaning:
      "A system that runs and manages lots of containers across many machines: starting them, restarting crashed ones and scaling up when traffic grows.",
    example:
      "You tell Kubernetes \"keep 5 copies of the API running\" and it makes that true.",
    video: "https://youtu.be/Xv9dnKHO8tg",
  },
  {
    id: "observability",
    term: "Observability",
    tag: "devops",
    era: "new",
    meaning:
      "Being able to tell what your system is doing from the outside, using logs, metrics and traces, so you can find out why something broke.",
    example:
      "Vercel's logs showing which requests to /api/explain returned 429 and when.",
    video: "https://youtu.be/htajMQi0C1g",
  },
  {
    id: "rollback",
    term: "Rollback",
    tag: "devops",
    era: "classic",
    meaning:
      "Switching back to the last version that worked after a bad deployment. Fast rollbacks are why deploying often isn't scary.",
    example:
      "A deploy breaks the feed, so you promote yesterday's deployment again in Vercel.",
    video: "https://youtu.be/qVhllOlzYco",
  },
  {
    id: "https",
    term: "HTTPS",
    full: "HTTP Secure",
    tag: "security",
    era: "classic",
    meaning:
      "HTTP sent through an encrypted connection (TLS), so nobody between you and the site can read or change the traffic. The padlock in the address bar means HTTPS.",
    example:
      "Vercel serves techlingo-feed.vercel.app over HTTPS automatically.",
    video: "https://youtu.be/j9QmMEWmcfo",
  },
  {
    id: "encryption",
    term: "Encryption",
    tag: "security",
    era: "classic",
    meaning:
      "Scrambling data with a key so only someone with the right key can turn it back. It protects data while it's sent and while it's stored.",
    example:
      "Your phone's storage is encrypted, so a thief can't read the files without your PIN.",
    video: "https://youtu.be/6-JjHa-qLPk",
  },
  {
    id: "hashing",
    term: "Hashing",
    tag: "security",
    era: "classic",
    meaning:
      "Turning data into a fixed-length fingerprint that can't be reversed. Sites store a hash of your password, then compare hashes at login, so a leak doesn't reveal the password.",
    example:
      "bcrypt turns \"hunter2\" into a long string that can't be turned back into \"hunter2\".",
    video: "https://youtu.be/9Jva1tSeAWk",
  },
  {
    id: "api-key",
    term: "API key",
    tag: "security",
    era: "classic",
    meaning:
      "A secret string that identifies your app to a service and lets it make requests. Anyone holding it can use your quota, so it stays out of code and out of the browser.",
    example:
      "The YouTube key lives only in Vercel and GitHub secrets, never in this repo.",
    video: "https://youtu.be/xoriGNUNF7E",
  },
  {
    id: "xss",
    term: "XSS",
    full: "Cross-site scripting",
    tag: "security",
    era: "classic",
    meaning:
      "An attack where someone gets their JavaScript to run on your site in other people's browsers, usually by sneaking it into content the site displays.",
    example:
      "A comment containing <script> runs for every visitor if the site inserts it as HTML instead of text.",
    video: "https://youtu.be/EoaDgUgS6QA",
  },
  {
    id: "csrf",
    term: "CSRF",
    full: "Cross-site request forgery",
    tag: "security",
    era: "classic",
    meaning:
      "Tricking a logged-in user's browser into sending a request to a site they trust, such as \"change my email\", without them meaning to.",
    example:
      "A malicious page submits a hidden form to your bank, and the browser attaches your bank cookie.",
    video: "https://youtu.be/eWEgUcHPle0",
  },
  {
    id: "oauth",
    term: "OAuth",
    tag: "security",
    era: "classic",
    meaning:
      "A standard way to let an app act on your behalf at another service without giving it your password. You approve on the service's own page and the app gets a limited token.",
    example:
      "\"Sign in with GitHub\" and connecting Vercel to your GitHub repos both use OAuth.",
    video: "https://youtu.be/ZV5yTm4pT8g",
  },
  {
    id: "2fa",
    term: "2FA",
    full: "Two-factor authentication",
    tag: "security",
    era: "classic",
    meaning:
      "Logging in with two different kinds of proof, such as a password plus a code from your phone, so a stolen password alone isn't enough.",
    example:
      "GitHub asks for a code from your authenticator app after your password.",
    video: "https://youtu.be/0mvCeNsTa1g",
  },
  {
    id: "code-review",
    term: "Code review",
    tag: "craft",
    era: "classic",
    meaning:
      "Having someone else read your changes before they're merged, to catch bugs and share knowledge. On GitHub it happens on the pull request.",
    example:
      "Reading a PR's Files changed tab and leaving a comment before pressing Merge.",
    video: "https://youtu.be/sqao8blzkMY",
  },
  {
    id: "refactoring",
    term: "Refactoring",
    tag: "craft",
    era: "classic",
    meaning:
      "Changing how code is organised without changing what it does, to make it easier to read and change later.",
    example:
      "Moving the theme code out of app.js into theme.js so both pages can share it.",
    video: "https://youtu.be/PGjrn9Ci2aY",
  },
  {
    id: "unit-test",
    term: "Unit test",
    tag: "craft",
    era: "classic",
    meaning:
      "A small, automatic check that one piece of code, like a single function, gives the right result. A suite of them catches mistakes every time you change something.",
    example:
      "A test that videoId(\"https://youtu.be/abc...\") returns the right 11-character id.",
    video: "https://youtu.be/3OmfTIf-SOU",
  },
  {
    id: "linter",
    term: "Linter",
    tag: "craft",
    era: "classic",
    meaning:
      "A tool that reads your code without running it and flags likely bugs and style problems.",
    example:
      "ESLint warning that a variable is declared but never used.",
    video: "https://youtu.be/gj11Z9QIfJU",
  },
  {
    id: "dry",
    term: "DRY",
    full: "Don't repeat yourself",
    tag: "craft",
    era: "classic",
    meaning:
      "The habit of keeping each piece of knowledge in one place, so a change only has to be made once.",
    example:
      "Putting your name in profile.js once and having both pages read it, instead of typing it in each HTML file.",
    video: "https://youtu.be/L2cV6VZDGa0",
  },
  {
    id: "semver",
    term: "Semantic versioning",
    full: "semver",
    tag: "craft",
    era: "classic",
    meaning:
      "Version numbers in the form MAJOR.MINOR.PATCH. A patch fixes bugs, a minor adds features without breaking anything, and a major means something may break.",
    example:
      "Going from 3.12.0 to 4.0.0 warns you that upgrading might need code changes.",
    video: "https://youtu.be/97i9pOa2EyE",
  },
];

// Buzzword decoder: paste a job description and see which terms in it are in
// Lingo, which you've learned, which careers it's closest to, and which
// acronyms aren't covered yet. Runs entirely in the browser; nothing is sent.
// Uses allPosts, state, graph, selectTopic and friends from app.js.

const decoder = { text: "", result: null };

// Everyday words that are also term names. They only count as part of a
// longer phrase ("state management", "message queue"), never on their own.
const DECODER_STOP = new Set(
  `agent alignment attention accuracy array backup backups batch benchmark binding bottleneck branch bucket
  callback charts class classification clone closure commit component components compose conflict consistency
  contract credentials dashboard deploy deployment edge elastic environment epoch experts feature filter fork
  framework generator gradient graph greedy grid grounding heap heuristic hooks incident index inheritance
  instance interface interpretation isolation iteration kernel label list lock login map markup memory merge
  metric metrics migration monitoring object operator origin outage padding parameters parsing permissions
  pipeline pod pointer policy pooling port precision process promise prompt protocol queue race recall
  recursion reference region regression release remote responsive roles routing runner sampling schema scope
  session shell ship snapshot sorting span stack stage state store stride styles swap target temperature
  terminal thread token tools trait transaction tree variable worker workflow abstraction encapsulation
  normalization paging repository repo fairness optimizer realtime vector`
    .split(/\s+/)
    .filter(Boolean)
);

// name (compacted) -> ids of posts with that name, full form or alias
function decoderIndex() {
  const index = new Map();
  for (const post of allPosts()) {
    for (const name of [post.term, post.full, ...(post.aliases || [])]) {
      if (!name) continue;
      const key = LingoSearch.compact(name);
      if (key.length < 2) continue;
      if (!index.has(key)) index.set(key, new Set());
      index.get(key).add(post.id);
    }
  }
  return index;
}

function decodeText(text) {
  const index = decoderIndex();
  const tokens = text.match(/[A-Za-z0-9][A-Za-z0-9+#.\/-]*[A-Za-z0-9+#]|[A-Za-z0-9]/g) || [];
  const found = new Map(); // id -> the words that matched
  const unknown = new Map(); // acronym -> count
  for (let i = 0; i < tokens.length; ) {
    let matched = 0;
    for (let n = Math.min(5, tokens.length - i); n >= 1; n--) {
      const words = tokens.slice(i, i + n);
      const phrase = words.join(" ");
      let key = LingoSearch.compact(phrase);
      // Plurals: "vector databases" finds "vector database", "caches" finds "cache".
      if (!index.has(key) && key.endsWith("s")) {
        if (index.has(key.slice(0, -1))) key = key.slice(0, -1);
        else if (key.endsWith("es") && index.has(key.slice(0, -2))) key = key.slice(0, -2);
      }
      const ids = index.get(key);
      if (!ids) continue;
      if (n === 1) {
        const word = words[0];
        // Short names (AI, ML, CI) only count when written in capitals.
        if (key.length <= 3 && word !== word.toUpperCase()) continue;
        if (DECODER_STOP.has(key) && word !== word.toUpperCase()) continue;
      }
      for (const id of ids) if (!found.has(id)) found.set(id, phrase);
      matched = n;
      break;
    }
    if (matched) {
      i += matched;
      continue;
    }
    // An acronym-looking word we don't know yet, like SOC2 or ETL.
    const word = tokens[i].replace(/[.\/-]+$/, "");
    if (/^[A-Z][A-Z0-9+#]{1,7}$/.test(word) && /[A-Z].*[A-Z]|[A-Z]\d/.test(word)) {
      unknown.set(word, (unknown.get(word) || 0) + 1);
    }
    i++;
  }
  const { byId } = graph();
  const posts = [...found.keys()].map((id) => byId.get(id)).filter(Boolean);
  const ids = new Set(posts.map((p) => p.id));
  const careers = Object.entries(CAREERS)
    .map(([id, career]) => {
      const terms = career.stages.flatMap((s) => s.terms);
      const hits = terms.filter((t) => ids.has(t)).length;
      return { id, name: career.name, hits, share: hits / terms.length };
    })
    .filter((c) => c.hits > 0)
    .sort((a, b) => b.hits - a.hits || b.share - a.share)
    .slice(0, 3);
  return { posts, found, careers, unknown: [...unknown.keys()].slice(0, 12) };
}

function decoderView() {
  const box = document.createElement("div");
  box.className = "decoder";
  box.innerHTML = `
    <div class="path-head" style="--tag: var(--focus)">
      <h2>Job description decoder</h2>
      <p class="path-blurb">Paste a job post to see every term in it, what you already know, and which career path it's closest to. Nothing leaves your browser.</p>
      <form class="decoder-form">
        <label class="visually-hidden" for="decoder-text">Job description</label>
        <textarea id="decoder-text" rows="7" placeholder="Paste a job description here"></textarea>
        <div class="decoder-buttons">
          <button type="submit" class="flip-button">Decode</button>
          <button type="button" class="link-button decoder-sample">Try an example</button>
        </div>
      </form>
    </div>
    <div class="decoder-result" aria-live="polite"></div>`;
  const textarea = box.querySelector("textarea");
  textarea.value = decoder.text;
  box.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    decoder.text = textarea.value;
    decoder.result = decoder.text.trim() ? decodeText(decoder.text) : null;
    drawDecoderResult(box);
  });
  box.querySelector(".decoder-sample").addEventListener("click", () => {
    textarea.value =
      "We're hiring a Backend Engineer to build REST and GraphQL APIs in Node.js and TypeScript. " +
      "You'll design PostgreSQL schemas, add Redis caching, and ship with Docker, Kubernetes and GitHub Actions CI/CD on AWS. " +
      "Bonus: experience with RAG, vector databases and LLM evals. We care about observability, OAuth, SOC2 and on-call.";
    box.querySelector("form").requestSubmit();
  });
  if (decoder.result) drawDecoderResult(box);
  return box;
}

function drawDecoderResult(box) {
  const out = box.querySelector(".decoder-result");
  const result = decoder.result;
  out.replaceChildren();
  if (!result) return;
  const { posts, careers, unknown } = result;

  const summary = document.createElement("div");
  summary.className = "decoder-card";
  const learned = posts.filter((p) => state.learned.has(p.id)).length;
  const head = document.createElement("h3");
  head.textContent = posts.length
    ? `${posts.length} ${posts.length === 1 ? "term" : "terms"} found, ${learned} learned`
    : "No Lingo terms found in that text";
  summary.append(head);

  if (posts.length) {
    const actions = document.createElement("div");
    actions.className = "decoder-actions";
    const practiseBtn = document.createElement("button");
    practiseBtn.type = "button";
    practiseBtn.className = "flip-button";
    practiseBtn.textContent = "Practise these";
    practiseBtn.addEventListener("click", () => {
      practice.deck = "custom";
      practice.customIds = posts.map((p) => p.id);
      practice.mode = "cards";
      buildQueue();
      selectTopic("practice");
    });
    const saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "rate-button";
    saveBtn.textContent = "Save all";
    saveBtn.addEventListener("click", () => {
      posts.forEach((p) => state.saved.add(p.id));
      persistSaved();
      toast(`Saved ${posts.length} terms`);
    });
    actions.append(practiseBtn, saveBtn);
    summary.append(actions);
  }
  out.append(summary);

  if (careers.length) {
    const card = document.createElement("div");
    card.className = "decoder-card";
    const h = document.createElement("h3");
    h.textContent = "Closest career paths";
    const ul = document.createElement("ul");
    ul.className = "term-links";
    for (const c of careers) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = `#career/${c.id}`;
      a.textContent = `${c.name} (${c.hits} ${c.hits === 1 ? "term" : "terms"})`;
      li.append(a);
      ul.append(li);
    }
    card.append(h, ul);
    out.append(card);
  }

  // Found terms, grouped by topic.
  const groups = new Map();
  for (const post of posts) {
    if (!groups.has(post.tag)) groups.set(post.tag, []);
    groups.get(post.tag).push(post);
  }
  if (groups.size) {
    const card = document.createElement("div");
    card.className = "decoder-card";
    const h = document.createElement("h3");
    h.textContent = "Terms in this job post";
    card.append(h);
    for (const [tag, list] of groups) {
      const p = document.createElement("p");
      p.className = "decoder-tag";
      p.style.setProperty("--tag", (TAGS[tag] || TAGS.craft).color);
      p.textContent = (TAGS[tag] || TAGS.craft).name;
      const ul = document.createElement("ul");
      ul.className = "term-links";
      ul.append(...list.map((post) => termLink(post)));
      card.append(p, ul);
    }
    out.append(card);
  }

  if (unknown.length) {
    const card = document.createElement("div");
    card.className = "decoder-card";
    const h = document.createElement("h3");
    h.textContent = "Acronyms Lingo doesn't have yet";
    const note = document.createElement("p");
    note.className = "decoder-note";
    note.textContent = "Some may be company or product names. Tap one to explain it with AI and add it to your feed.";
    const ul = document.createElement("ul");
    ul.className = "decoder-unknown";
    for (const word of unknown) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rate-button";
      btn.textContent = word;
      btn.addEventListener("click", () => {
        selectTopic("all");
        askInput.value = word;
        ask.scrollIntoView({ block: "center" });
        ask.requestSubmit();
      });
      li.append(btn);
      ul.append(li);
    }
    card.append(h, note, ul);
    out.append(card);
  }
}

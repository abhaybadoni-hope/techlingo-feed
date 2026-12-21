// Lingo feed: renders POSTS from posts.js, with topic filters, ranked search (search.js) and saved posts.

const SAVED_KEY = "lingo.saved";
const AI_POSTS_KEY = "lingo.aiPosts";
const LEARNED_KEY = "lingo.learned";

const state = {
  topic: "all", // "all", "saved", or a key from TAGS
  query: "",
  saved: new Set(JSON.parse(localStorage.getItem(SAVED_KEY) || "[]")),
  aiPosts: JSON.parse(localStorage.getItem(AI_POSTS_KEY) || "[]"),
  learned: new Set(JSON.parse(localStorage.getItem(LEARNED_KEY) || "[]")),
};

// AI-explained posts (kept in this browser) come first, then the curated ones.
function allPosts() {
  return [...state.aiPosts, ...POSTS];
}

function persistAiPosts() {
  localStorage.setItem(AI_POSTS_KEY, JSON.stringify(state.aiPosts));
}

const feed = document.getElementById("feed");
const stories = document.getElementById("stories");
const search = document.getElementById("search");
const template = document.getElementById("post-template");

function persistSaved() {
  localStorage.setItem(SAVED_KEY, JSON.stringify([...state.saved]));
  document.getElementById("stat-saved").textContent = state.saved.size;
}

// A topic's posts in its path order. Posts not listed in paths.js (new AI
// answers, daily terms) keep their feed order and go after the listed ones.
function pathPosts(tag) {
  const order = PATHS[tag]?.order || [];
  const rank = (post) => {
    const i = order.indexOf(post.id);
    return i === -1 ? order.length : i;
  };
  return allPosts()
    .filter((post) => post.tag === tag)
    .map((post, i) => ({ post, i }))
    .sort((a, b) => rank(a.post) - rank(b.post) || a.i - b.i)
    .map(({ post }) => post);
}

// Career paths (careers.js) mix terms from many topics. Their topic key is
// "career:<id>"; "careers" is the list of all of them.
function careerId(key) {
  return typeof key === "string" && key.startsWith("career:") && CAREERS[key.slice(7)] ? key.slice(7) : null;
}

function careerPosts(id) {
  const byId = new Map(allPosts().map((p) => [p.id, p]));
  return CAREERS[id].stages.flatMap((stage) => stage.terms.map((t) => byId.get(t)).filter(Boolean));
}

// Which stage each term is in, and which terms start a stage.
function careerStages(id) {
  const stageOf = new Map();
  const starts = new Map();
  CAREERS[id].stages.forEach((stage, i) => {
    const present = stage.terms.filter((t) => allPosts().some((p) => p.id === t));
    if (present.length) starts.set(present[0], { n: i + 1, name: stage.name });
    present.forEach((t) => stageOf.set(t, stage.name));
  });
  return { stageOf, starts };
}

// Comparisons (compare.js). Topic key "compare:<id>"; "compare" lists them all.
function compareId(key) {
  return typeof key === "string" && key.startsWith("compare:") && COMPARISONS.some((c) => c.id === key.slice(8))
    ? key.slice(8)
    : null;
}

function comparisonsFor(id) {
  return COMPARISONS.filter((c) => c.a === id || c.b === id);
}

function compareTitle(c) {
  const byId = graph().byId;
  return `${byId.get(c.a)?.term || c.a} vs ${byId.get(c.b)?.term || c.b}`;
}

// The posts of a topic path or career path, in reading order.
function orderedPosts(key) {
  const career = careerId(key);
  return career ? careerPosts(career) : pathPosts(key);
}

function pathName(key) {
  const career = careerId(key);
  if (career) return CAREERS[career].name;
  return PATHS[key]?.name || (TAGS[key] || TAGS.craft).name;
}

function pathColor(key) {
  return careerId(key) ? "var(--focus)" : TAGS[key].color;
}

function pathProgress(key) {
  const posts = orderedPosts(key);
  return { done: posts.filter((p) => state.learned.has(p.id)).length, total: posts.length };
}

function persistLearned() {
  localStorage.setItem(LEARNED_KEY, JSON.stringify([...state.learned]));
  document.getElementById("stat-learned").textContent = state.learned.size;
  renderPathsCard();
  updatePathHead();
}

function selectTopic(key) {
  state.topic = key;
  // Career paths get a shareable link like #career/ai-engineer.
  const career = careerId(key);
  const compare = compareId(key);
  if (career) history.replaceState(null, "", `#career/${career}`);
  else if (compare) history.replaceState(null, "", `#compare/${compare}`);
  else if (key === "practice" || key === "decode") history.replaceState(null, "", `#${key}`);
  else if (/^#(career\/|compare\/|practice$|decode$)/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
  renderStories();
  renderFeed();
}

// Sidebar list of paths with progress. Choosing one shows that topic in order.
function renderPathsCard() {
  const list = document.getElementById("path-list");
  list.replaceChildren(
    ...[...new Set([...Object.keys(PATHS), ...Object.keys(TAGS)])]
      .filter((tag) => TAGS[tag] && pathProgress(tag).total > 0)
      .map((tag) => {
        const { done, total } = pathProgress(tag);
        const li = document.createElement("li");
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "path-link";
        btn.style.setProperty("--tag", TAGS[tag].color);
        btn.style.setProperty("--done", `${(done / total) * 100}%`);
        btn.setAttribute("aria-pressed", String(state.topic === tag));
        btn.innerHTML = `<span class="path-name"></span><span class="path-count"></span><span class="bar" aria-hidden="true"></span>`;
        btn.querySelector(".path-name").textContent = pathName(tag);
        btn.querySelector(".path-count").textContent = `${done}/${total}`;
        btn.setAttribute("aria-label", `${pathName(tag)}: ${done} of ${total} learned`);
        btn.addEventListener("click", () => {
          selectTopic(tag);
          document.getElementById("feed").scrollIntoView({
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          });
        });
        li.append(btn);
        return li;
      })
  );
  renderCareersCard();
}

function careerButton(id, className) {
  const key = `career:${id}`;
  const { done, total } = pathProgress(key);
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.style.setProperty("--tag", "var(--focus)");
  btn.style.setProperty("--done", `${total ? (done / total) * 100 : 0}%`);
  btn.setAttribute("aria-pressed", String(state.topic === key));
  btn.setAttribute("aria-label", `${CAREERS[id].name}: ${done} of ${total} learned`);
  btn.innerHTML = `<span class="path-name"></span><span class="path-count"></span><span class="bar" aria-hidden="true"></span>`;
  btn.querySelector(".path-name").textContent = CAREERS[id].name;
  btn.querySelector(".path-count").textContent = `${done}/${total}`;
  btn.addEventListener("click", () => {
    selectTopic(key);
    feed.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  return btn;
}

function renderCareersCard() {
  const list = document.getElementById("career-list");
  list.replaceChildren(
    ...Object.keys(CAREERS).map((id) => {
      const li = document.createElement("li");
      li.append(careerButton(id, "path-link"));
      return li;
    })
  );
}

// The "Careers" topic: every career path with its description and progress.
function careersIndex() {
  const box = document.createElement("div");
  box.className = "careers-index";
  box.innerHTML = `<div class="path-head" style="--tag: var(--focus)"><h2>Career paths</h2><p class="path-progress">Pick a job to see the terms it needs, in the order to learn them. Terms you mark learned count in every path.</p></div><ul class="career-cards"></ul>`;
  box.querySelector(".career-cards").append(
    ...Object.entries(CAREERS).map(([id, career]) => {
      const li = document.createElement("li");
      const btn = careerButton(id, "career-card");
      const blurb = document.createElement("span");
      blurb.className = "career-blurb";
      blurb.textContent = career.blurb;
      btn.querySelector(".path-count").after(blurb);
      li.append(btn);
      return li;
    })
  );
  return box;
}

// The strip at the top of the feed when a topic is open as a path.
function pathHead(key) {
  const head = document.createElement("div");
  head.className = "path-head";
  head.style.setProperty("--tag", pathColor(key));
  head.innerHTML = `<h2></h2><p class="path-progress"></p><span class="bar" aria-hidden="true"></span>`;
  head.querySelector("h2").textContent = pathName(key);
  const career = careerId(key);
  if (career) {
    const back = document.createElement("button");
    back.type = "button";
    back.className = "link-button path-back";
    back.textContent = "All careers";
    back.addEventListener("click", () => selectTopic("careers"));
    const blurb = document.createElement("p");
    blurb.className = "path-blurb";
    blurb.textContent = CAREERS[career].blurb;
    head.prepend(back);
    head.querySelector("h2").after(blurb);
  }
  return head;
}

function updatePathHead() {
  const head = feed.querySelector(".path-head");
  if (!head || !(TAGS[state.topic] || careerId(state.topic))) return;
  const { done, total } = pathProgress(state.topic);
  head.querySelector(".path-progress").textContent =
    done === total ? `All ${total} learned. Nice.` : `${done} of ${total} learned. Read from the top down.`;
  head.style.setProperty("--done", `${(done / total) * 100}%`);
}

function renderStories() {
  const topics = [
    { key: "all", name: "All", label: "∗", color: "var(--ink)" },
    { key: "saved", name: "Saved", label: "♥", color: "#d6264f" },
    { key: "careers", name: "Careers", label: "Job", color: "var(--focus)" },
    { key: "compare", name: "Compare", label: "vs", color: "var(--focus)" },
    { key: "practice", name: "Practice", label: "Quiz", color: "var(--focus)" },
    { key: "decode", name: "Decode a job", label: "JD", color: "var(--focus)" },
    ...Object.entries(TAGS).map(([key, t]) => ({
      key,
      name: t.name,
      label: t.short,
      color: t.color,
    })),
  ];

  stories.replaceChildren(
    ...topics.map((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "story";
      btn.style.setProperty("--ring", t.color);
      if (t.key === "all") btn.style.setProperty("--ring-text", "var(--on-ink)");
      btn.setAttribute("aria-pressed", String(
          state.topic === t.key ||
            (t.key === "careers" && Boolean(careerId(state.topic))) ||
            (t.key === "compare" && Boolean(compareId(state.topic)))
        ));
      btn.innerHTML = `<span class="story-ring" aria-hidden="true"></span><span class="story-name"></span>`;
      btn.querySelector(".story-ring").textContent = t.label;
      btn.querySelector(".story-name").textContent = t.name;
      btn.addEventListener("click", () => selectTopic(t.key));
      return btn;
    })
  );
}

function matches(post) {
  if (state.topic === "saved" && !state.saved.has(post.id)) return false;
  if (careerId(state.topic) || compareId(state.topic) || state.topic === "careers" || state.topic === "compare" || state.topic === "practice" || state.topic === "decode") return true;
  if (state.topic !== "all" && state.topic !== "saved" && post.tag !== state.topic) return false;
  return true;
}

// The top of the feed while searching: how many terms match, and every
// meaning when what you typed is an acronym used for more than one thing.
function searchHead(results) {
  const head = document.createElement("div");
  head.className = "search-head";
  const count = document.createElement("p");
  count.className = "search-count";
  count.textContent = `${results.length} ${results.length === 1 ? "term matches" : "terms match"} “${state.query}”`;
  head.append(count);
  const meanings = LingoSearch.exact(results, state.query);
  if (meanings.length > 1) {
    const box = document.createElement("div");
    box.className = "meanings";
    const label = document.createElement("p");
    const q = LingoSearch.compact(state.query);
    const word =
      [meanings[0].term, meanings[0].full, ...(meanings[0].aliases || [])].find(
        (n) => n && LingoSearch.compact(n) === q
      ) || state.query;
    label.textContent = `“${word}” can mean ${meanings.length} things:`;
    const list = document.createElement("ul");
    list.append(
      ...meanings.map((post) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = `#${post.id}`;
        a.textContent = post.full && post.full !== post.term ? `${post.term} (${post.full})` : post.term;
        const tag = TAGS[post.tag];
        if (tag) {
          const t = document.createElement("span");
          t.className = "meaning-tag";
          t.textContent = tag.name;
          a.append(" ", t);
        }
        li.append(a);
        return li;
      })
    );
    box.append(label, list);
    head.append(box);
  }
  return head;
}

// What to show when a search finds nothing: close spellings, and the AI helper.
function noResults(pool) {
  const empty = document.createElement("div");
  empty.className = "empty";
  const p = document.createElement("p");
  p.textContent = `No terms match “${state.query}”.`;
  empty.append(p);
  const close = LingoSearch.suggest(pool, state.query);
  if (close.length) {
    const p2 = document.createElement("p");
    p2.className = "did-you-mean";
    p2.append("Did you mean ");
    close.forEach((name, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "link-button";
      b.textContent = name;
      b.addEventListener("click", () => setQuery(name));
      p2.append(b, i < close.length - 2 ? ", " : i === close.length - 2 ? " or " : "?");
    });
    empty.append(p2);
  }
  const row = document.createElement("div");
  row.className = "empty-actions";
  const explain = document.createElement("button");
  explain.type = "button";
  explain.textContent = `Explain “${state.query}” with AI`;
  explain.addEventListener("click", () => {
    askInput.value = state.query.slice(0, 60);
    setQuery(""); // shows the AI box again on phones, so its progress is visible
    ask.scrollIntoView({ block: "nearest" });
    ask.requestSubmit();
  });
  const all = document.createElement("button");
  all.type = "button";
  all.textContent = "Show all terms";
  all.addEventListener("click", () => {
    state.topic = "all";
    setQuery("");
    renderStories();
  });
  row.append(explain, all);
  empty.append(row);
  return empty;
}

function setQuery(text) {
  search.value = text;
  state.query = text.trim();
  renderFeed();
}

const LEVELS = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

// Looks up terms by id, and which terms list a term as something to learn
// first. Rebuilt only when the set of posts changes.
let graphCache = { key: null };
function graph() {
  const posts = allPosts();
  const key = posts.length + ":" + (posts[0]?.id || "");
  if (graphCache.key !== key) {
    const byId = new Map(posts.map((p) => [p.id, p]));
    const leadsTo = new Map();
    for (const p of posts) {
      for (const id of p.prereqs || []) {
        if (!leadsTo.has(id)) leadsTo.set(id, []);
        leadsTo.get(id).push(p.id);
      }
    }
    graphCache = { key, byId, leadsTo };
  }
  return graphCache;
}

// The "More" panel under a post: other names, what to learn first, what it
// leads to, related and easily confused terms, and deeper notes when a term
// has them. Built only when opened, so long feeds stay fast.
function addDetails(node, post) {
  const { byId, leadsTo } = graph();
  const known = (ids) => (ids || []).filter((id) => byId.has(id) && id !== post.id);
  const rows = [
    ["Also called", post.aliases?.length ? post.aliases.join(", ") : null],
    ["Learn first", known(post.prereqs)],
    // Terms that list this one as a prerequisite, unless already listed as related.
    ["Leads to", known(leadsTo.get(post.id)).filter((id) => !(post.related || []).includes(id))],
    ["Related", known(post.related)],
    ["Often confused with", known(post.confused)],
    ["Compare", comparisonsFor(post.id).map((c) => ({ compare: c }))],
    ["Precise definition", post.technical || null],
    ["Why it matters", post.why || null],
  ].filter(([, value]) => value && value.length);
  const interview = post.interview?.q && post.interview?.a ? post.interview : null;
  if (!rows.length && !interview) return;

  const more = node.querySelector(".more");
  more.hidden = false;
  const parts = [];
  if (known(post.prereqs).length) parts.push("what to learn first");
  if (known(post.related).length || known(leadsTo.get(post.id)).length) parts.push("related terms");
  if (interview) parts.push("an interview question");
  node.querySelector(".more summary").textContent = parts.length
    ? `More: ${parts.join(", ").replace(/, ([^,]*)$/, " and $1")}`
    : `More about ${post.term}`;

  more.addEventListener("toggle", () => {
    const body = more.querySelector(".more-body");
    if (!more.open || body.childElementCount) return;
    const dl = document.createElement("dl");
    for (const [label, value] of rows) {
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      if (Array.isArray(value)) {
        const ul = document.createElement("ul");
        ul.className = "term-links";
        ul.append(...value.map((v) => (v.compare ? compareLink(v.compare) : termLink(byId.get(v)))));
        dd.append(ul);
      } else {
        dd.textContent = value;
      }
      dl.append(dt, dd);
    }
    body.append(dl);
    if (interview) {
      const box = document.createElement("div");
      box.className = "interview";
      const q = document.createElement("p");
      q.className = "interview-q";
      q.textContent = interview.q;
      const answer = document.createElement("details");
      const s = document.createElement("summary");
      s.textContent = "Show answer";
      const a = document.createElement("p");
      a.textContent = interview.a;
      answer.append(s, a);
      const h = document.createElement("p");
      h.className = "interview-label";
      h.textContent = "Interview question";
      box.append(h, q, answer);
      body.append(box);
    }
  });
}

function termLink(target) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.href = `#${target.id}`;
  a.textContent = target.term;
  if (state.learned.has(target.id)) {
    a.classList.add("is-learned");
    a.title = "You've marked this learned";
  }
  li.append(a);
  return li;
}

function compareLink(c) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.href = `#compare/${c.id}`;
  a.textContent = compareTitle(c);
  li.append(a);
  return li;
}

// "Compare": every comparison, as cards.
function compareIndex() {
  const box = document.createElement("div");
  box.className = "careers-index";
  box.innerHTML = `<div class="path-head" style="--tag: var(--focus)"><h2>Compare</h2><p class="path-progress">Terms people often mix up, side by side, with when to pick each.</p></div><ul class="career-cards"></ul>`;
  box.querySelector(".career-cards").append(
    ...COMPARISONS.map((c) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "career-card";
      btn.innerHTML = `<span class="path-name"></span><span class="career-blurb"></span>`;
      btn.querySelector(".path-name").textContent = compareTitle(c);
      btn.querySelector(".career-blurb").textContent = c.summary;
      btn.addEventListener("click", () => {
        selectTopic(`compare:${c.id}`);
        feed.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
      li.append(btn);
      return li;
    })
  );
  return box;
}

// One comparison: a table of differences, when to pick each, then both posts.
function compareView(id) {
  const c = COMPARISONS.find((x) => x.id === id);
  const { byId } = graph();
  const [a, b] = [byId.get(c.a), byId.get(c.b)];
  const box = document.createElement("div");
  box.className = "compare";
  box.innerHTML = `
    <div class="path-head" style="--tag: var(--focus)">
      <button type="button" class="link-button path-back">All comparisons</button>
      <h2></h2>
      <p class="path-blurb"></p>
    </div>
    <div class="compare-card">
      <table class="compare-table">
        <thead><tr><td></td><th scope="col"></th><th scope="col"></th></tr></thead>
        <tbody></tbody>
      </table>
      <div class="compare-picks"></div>
    </div>`;
  box.querySelector("h2").textContent = compareTitle(c);
  box.querySelector(".path-blurb").textContent = c.summary;
  box.querySelector(".path-back").addEventListener("click", () => selectTopic("compare"));
  const heads = box.querySelectorAll("thead th");
  heads[0].textContent = a.term;
  heads[1].textContent = b.term;
  box.querySelector("tbody").append(
    ...c.rows.map(([aspect, left, right]) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.textContent = aspect;
      const l = document.createElement("td");
      l.dataset.side = a.term;
      l.textContent = left;
      const r = document.createElement("td");
      r.dataset.side = b.term;
      r.textContent = right;
      tr.append(th, l, r);
      return tr;
    })
  );
  box.querySelector(".compare-picks").append(
    ...[a, b].map((post, i) => {
      const div = document.createElement("div");
      div.className = "compare-pick";
      const h = document.createElement("h3");
      h.textContent = `Pick ${post.term} for`;
      const p = document.createElement("p");
      p.textContent = c.pick[i];
      div.append(h, p);
      return div;
    })
  );
  const heading = document.createElement("h3");
  heading.className = "stage-head";
  heading.textContent = "The two terms";
  box.append(heading, renderPost(a), renderPost(b));
  return box;
}

function renderPost(post, step) {
  const node = template.content.firstElementChild.cloneNode(true);
  const tag = TAGS[post.tag] || TAGS.craft;

  node.id = post.id;
  node.style.setProperty("--tag", tag.color);
  node.querySelector(".post-tag").textContent = tag.name;

  const era = node.querySelector(".era");
  era.textContent = post.era === "new" ? "New" : "Classic";
  era.classList.toggle("is-new", post.era === "new");

  node.querySelector(".plate-term").textContent = post.term;
  node.setAttribute("aria-label", post.term);
  node.querySelector(".save").setAttribute("aria-label", `Save ${post.term}`);
  node.querySelector(".share").setAttribute("aria-label", `Copy link to ${post.term}`);
  node.querySelector(".copy-code").setAttribute("aria-label", `Copy ${post.term} for posts.js`);
  node.querySelector(".remove").setAttribute("aria-label", `Remove ${post.term}`);
  node.querySelector(".plate-full").textContent = post.full || "";
  node.querySelector(".meaning").textContent = post.meaning;
  node.querySelector(".example").textContent = post.example;

  if (LEVELS[post.difficulty]) {
    const level = node.querySelector(".level");
    level.hidden = false;
    level.textContent = LEVELS[post.difficulty];
    level.dataset.level = post.difficulty;
    level.title = LEVELS[post.difficulty];
  }
  addDetails(node, post);

  if (step) {
    const stepEl = node.querySelector(".step");
    stepEl.hidden = false;
    stepEl.textContent = `${step.n} of ${step.total}`;
  }

  const learned = node.querySelector(".learned");
  learned.setAttribute("aria-label", `Mark ${post.term} as learned`);
  const setLearned = (on) => {
    learned.setAttribute("aria-pressed", String(on));
    learned.querySelector(".learned-label").textContent = on ? "Learned" : "Mark learned";
  };
  setLearned(state.learned.has(post.id));
  learned.addEventListener("click", () => {
    const on = !state.learned.has(post.id);
    on ? state.learned.add(post.id) : state.learned.delete(post.id);
    setLearned(on);
    persistLearned();
  });

  const save = node.querySelector(".save");
  const setSaved = (on) => {
    save.setAttribute("aria-pressed", String(on));
    save.querySelector(".save-label").textContent = on ? "Saved" : "Save";
  };
  setSaved(state.saved.has(post.id));
  save.addEventListener("click", () => {
    const on = !state.saved.has(post.id);
    on ? state.saved.add(post.id) : state.saved.delete(post.id);
    setSaved(on);
    persistSaved();
    if (state.topic === "saved" && !on) renderFeed();
  });

  node.querySelector(".share").addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}#${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied");
    } catch {
      toast("Couldn't copy. The link is in the address bar.");
      location.hash = post.id;
    }
  });

  setUpVideo(node, post);

  if (post.ai) {
    node.querySelector(".ai-badge").hidden = false;

    const copyCode = node.querySelector(".copy-code");
    copyCode.hidden = false;
    copyCode.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(postAsCode(post));
        toast("Copied. Paste it into POSTS in posts.js");
      } catch {
        toast("Couldn't copy to the clipboard.");
      }
    });

    const remove = node.querySelector(".remove");
    remove.hidden = false;
    remove.addEventListener("click", () => {
      state.aiPosts = state.aiPosts.filter((p) => p.id !== post.id);
      state.saved.delete(post.id);
      state.learned.delete(post.id);
      persistLearned();
      persistAiPosts();
      persistSaved();
      updateCount();
      renderFeed();
    });
  }

  return node;
}

// Every post gets a video. A post with a `video` field (a YouTube link or id)
// plays that video right in the feed. Every other post links to a YouTube
// search for "<term> explained", so there is always something to watch.
function videoId(value) {
  if (!value) return null;
  const match = String(value).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)?([A-Za-z0-9_-]{11})(?:[?&#]|$)/);
  return match ? match[1] : null;
}

function setUpVideo(node, post) {
  const link = node.querySelector(".watch");
  const label = link.querySelector(".watch-label");
  const box = node.querySelector(".video");
  const id = videoId(post.video);

  if (!id) {
    const query = `${post.term}${post.full ? ` ${post.full}` : ""} explained`;
    link.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    link.setAttribute("aria-label", `Find a YouTube video about ${post.term} (opens YouTube)`);
    return;
  }

  label.textContent = "Watch video";
  if (post.videoTitle) link.title = `${post.videoTitle}${post.videoChannel ? ` (${post.videoChannel})` : ""}`;
  link.href = `https://www.youtube.com/watch?v=${id}`;
  link.setAttribute("aria-label", `Watch a video about ${post.term}`);
  link.setAttribute("aria-expanded", "false");
  link.addEventListener("click", (event) => {
    // Ctrl or Cmd-click still opens YouTube in a new tab.
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const open = box.hidden;
    if (open && !box.firstChild) {
      // The player only loads when asked, so the feed stays fast and
      // YouTube sees nothing until you press play.
      const frame = document.createElement("iframe");
      frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
      frame.title = `Video about ${post.term}`;
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      box.append(frame);
    }
    if (!open) box.replaceChildren();
    box.hidden = !open;
    label.textContent = open ? "Close video" : "Watch video";
    link.setAttribute("aria-expanded", String(open));
  });
}

// Turns an AI post into a block you can paste into posts.js and commit.
function postAsCode(post) {
  const id = post.term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const lines = [
    "  {",
    `    id: ${JSON.stringify(id)},`,
    `    term: ${JSON.stringify(post.term)},`,
    post.full ? `    full: ${JSON.stringify(post.full)},` : null,
    `    tag: ${JSON.stringify(post.tag)},`,
    `    era: ${JSON.stringify(post.era)},`,
    `    meaning:\n      ${JSON.stringify(post.meaning)},`,
    `    example:\n      ${JSON.stringify(post.example)},`,
    post.video ? `    video: ${JSON.stringify(post.video)},` : null,
    "  },",
  ];
  return lines.filter(Boolean).join("\n");
}

function updateCount() {
  document.getElementById("stat-posts").textContent = allPosts().length;
}

function renderFeed() {
  const career = careerId(state.topic);
  const compare = compareId(state.topic);
  document.body.classList.toggle(
    "careering",
    !state.query && (Boolean(career || compare) || ["careers", "compare", "practice", "decode"].includes(state.topic))
  );
  const special =
    state.topic === "careers"
      ? careersIndex
      : state.topic === "compare"
        ? compareIndex
        : state.topic === "practice"
          ? practiceView
          : state.topic === "decode"
            ? decoderView
          : compare
            ? compareView
            : null;
  if (special && !state.query) {
    document.body.classList.remove("searching");
    renderPathsCard();
    feed.replaceChildren(special(compare));
    announce("");
    return;
  }
  const inPath = Boolean(TAGS[state.topic] || career);
  const pool = (inPath ? orderedPosts(state.topic) : allPosts()).filter(matches);
  const visible = state.query ? LingoSearch.rank(pool, state.query) : pool;
  document.body.classList.toggle("searching", Boolean(state.query));
  renderPathsCard();

  if (visible.length === 0) {
    let empty;
    if (state.query) {
      empty = noResults(pool.length ? pool : allPosts());
    } else {
      empty = document.createElement("div");
      empty.className = "empty";
      empty.innerHTML = "<p>Nothing saved yet. Tap the heart on a post to keep it here.</p>";
    }
    feed.replaceChildren(empty);
    announce(state.query ? `No terms match ${state.query}` : "");
    return;
  }

  // Render 20 posts now and the next 20 as you scroll near the end, so the
  // feed stays fast however many terms there are.
  const order = inPath ? orderedPosts(state.topic).map((p) => p.id) : null;
  const stages = career && !state.query ? careerStages(career) : null;
  feed.replaceChildren();
  if (inPath) feed.append(pathHead(state.topic));
  if (state.query) feed.append(searchHead(visible));
  announce(state.query ? `${visible.length} ${visible.length === 1 ? "term matches" : "terms match"}` : "");
  feedPaging.make = (post) => {
    const el = inPath ? renderPost(post, { n: order.indexOf(post.id) + 1, total: order.length }) : renderPost(post);
    const start = stages?.starts.get(post.id);
    if (!start) return el;
    // A career path is split into stages; each one starts with a small heading.
    const heading = document.createElement("h3");
    heading.className = "stage-head";
    heading.textContent = `Stage ${start.n}: ${start.name}`;
    const group = document.createDocumentFragment();
    group.append(heading, el);
    return group;
  };
  feedPaging.pending = visible;
  feed.append(feedSentinel);
  renderMore();
  if (inPath) updatePathHead();
}

const PAGE_SIZE = 20;
const feedPaging = { pending: [], make: null };
const feedSentinel = document.createElement("div");
feedSentinel.className = "feed-sentinel";
feedSentinel.setAttribute("aria-hidden", "true");

function renderMore() {
  const batch = feedPaging.pending.slice(0, PAGE_SIZE);
  feedPaging.pending = feedPaging.pending.slice(PAGE_SIZE);
  feedSentinel.before(...batch.map(feedPaging.make));
  if (feedPaging.pending.length === 0) feedSentinel.remove();
  // The observer only fires when the end of the feed starts or stops being
  // near the screen, so keep going while it is still near after this batch.
  else if (feedSentinel.getBoundingClientRect().top < innerHeight + 1200) requestAnimationFrame(() => {
    if (feedSentinel.isConnected && feedSentinel.getBoundingClientRect().top < innerHeight + 1200) renderMore();
  });
}

new IntersectionObserver((entries) => {
  if (entries.some((e) => e.isIntersecting) && feedPaging.pending.length) renderMore();
}, { rootMargin: "1200px 0px" }).observe(feedSentinel);

// Bring one post on screen, rendering more of the feed (or clearing filters) if needed.
function showPost(id) {
  if (!allPosts().some((p) => p.id === id)) return;
  if (!document.getElementById(id) && !feedPaging.pending.some((p) => p.id === id)) {
    state.topic = "all";
    state.query = "";
    search.value = "";
    renderStories();
    renderFeed();
  }
  while (!document.getElementById(id) && feedPaging.pending.length) renderMore();
  document.getElementById(id)?.scrollIntoView();
}

let toastTimer;
function toast(message) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.append(el);
  }
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), 2000);
}

// Screen readers hear the result count without the focus leaving the search box.
const liveRegion = document.createElement("p");
liveRegion.className = "visually-hidden";
liveRegion.setAttribute("aria-live", "polite");
document.body.append(liveRegion);
function announce(text) {
  liveRegion.textContent = text;
}

let searchTimer;
search.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.query = search.value.trim();
    renderFeed();
  }, 120);
});

// "/" jumps to search from anywhere; Esc clears it.
document.addEventListener("keydown", (event) => {
  const typing = event.target.closest("input, textarea, select, [contenteditable]");
  if (event.key === "/" && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    search.focus();
    search.select();
  }
});
search.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && search.value) {
    event.preventDefault();
    setQuery("");
  }
});

// "Explain a term with AI" box. Talks to the serverless function in api/explain.js.
const ask = document.getElementById("ask");
const askInput = document.getElementById("ask-input");
const askButton = document.getElementById("ask-button");
const askStatus = document.getElementById("ask-status");

// Posts already in the feed whose name, full form or alias is exactly this term
// (ignoring case, spaces and punctuation), so a repeat never costs an AI call.
function findExisting(term) {
  const key = LingoSearch.compact(term);
  if (!key) return [];
  return allPosts().filter((post) =>
    [post.term, post.full, ...(post.aliases || [])].some(
      (name) => name && LingoSearch.compact(name) === key
    )
  );
}

function highlightPost(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
  el.classList.remove("flash");
  void el.offsetWidth; // restart the animation if it is already showing
  el.classList.add("flash");
  clearTimeout(el.flashTimer);
  el.flashTimer = setTimeout(() => el.classList.remove("flash"), 1800);
}

ask.addEventListener("submit", async (event) => {
  event.preventDefault();
  const term = askInput.value.trim();
  if (!term) return;

  const existing = findExisting(term);
  if (existing.length > 1) {
    // Ambiguous acronym (like LDA): show every meaning instead of asking the AI.
    askInput.value = "";
    askStatus.textContent = `“${term}” is already in your feed with ${existing.length} meanings.`;
    state.topic = "all";
    renderStories();
    setQuery(term);
    search.scrollIntoView({ block: "nearest" });
    return;
  }
  if (existing.length === 1) {
    askInput.value = "";
    askStatus.textContent = `“${existing[0].term}” is already in your feed. Here it is.`;
    showPost(existing[0].id);
    highlightPost(existing[0].id);
    return;
  }

  askButton.disabled = true;
  askStatus.textContent = `Writing a post about “${term}”…`;

  try {
    const res = await fetch("/api/explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ term }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        data.error ||
          (res.status === 404 || res.status === 405
            ? "The AI helper only runs on the Vercel site."
            : "The AI helper didn't answer. Try again.")
      );
    }

    // The AI may answer with a name we already have (e.g. "k8s" -> "Kubernetes").
    const duplicate = findExisting(data.post.term)[0];
    if (duplicate) {
      askInput.value = "";
      askStatus.textContent = `“${duplicate.term}” is already in your feed. Here it is.`;
      showPost(duplicate.id);
      highlightPost(duplicate.id);
      return;
    }

    state.aiPosts.unshift(data.post);
    persistAiPosts();
    updateCount();
    askInput.value = "";
    askStatus.textContent = "Added to the top of your feed.";
    state.topic = "all";
    state.query = "";
    search.value = "";
    renderStories();
    renderFeed();
    feed.firstElementChild?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  } catch (error) {
    askStatus.textContent =
      location.protocol === "file:"
        ? "The AI helper only runs on the Vercel site, not when you open the file directly."
        : error.message;
  } finally {
    askButton.disabled = false;
  }
});

// Sidebar profile card, filled from profile.js.
function renderProfileCard() {
  document.getElementById("profile-name").textContent = PROFILE.name;
  document.querySelector(".profile .avatar").textContent = PROFILE.name.charAt(0);
  document.querySelector(".profile .handle").textContent = `@${PROFILE.handle}`;
  document.querySelector(".profile .bio").textContent = PROFILE.headline;
  const links = document.querySelector(".profile .links");
  links.replaceChildren(
    ...[{ label: "About me and my projects", url: "about.html" }, ...PROFILE.links].map((link) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = link.url;
      a.textContent = link.label;
      li.append(a);
      return li;
    })
  );
}
renderProfileCard();

updateCount();
persistSaved();
document.getElementById("stat-learned").textContent = state.learned.size;
renderStories();
renderFeed();

// #some-term shows that post; #career/<id> and #compare/<id> open those views.
function route() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (/^(career\/|compare\/|practice$|decode$)/.test(hash)) {
    state.query = "";
    search.value = "";
  }
  if (hash.startsWith("career/") && CAREERS[hash.slice(7)]) selectTopic(`career:${hash.slice(7)}`);
  else if (hash === "practice" || hash === "decode") selectTopic(hash);
  else if (hash.startsWith("compare/") && compareId(`compare:${hash.slice(8)}`)) selectTopic(`compare:${hash.slice(8)}`);
  else if (hash) showPost(hash);
}
route();
window.addEventListener("hashchange", route);

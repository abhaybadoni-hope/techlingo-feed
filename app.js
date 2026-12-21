// Lingo feed: renders POSTS from posts.js, with topic filters, search and saved posts.

const SAVED_KEY = "lingo.saved";

const state = {
  topic: "all", // "all", "saved", or a key from TAGS
  query: "",
  saved: new Set(JSON.parse(localStorage.getItem(SAVED_KEY) || "[]")),
};

const feed = document.getElementById("feed");
const stories = document.getElementById("stories");
const search = document.getElementById("search");
const template = document.getElementById("post-template");

function persistSaved() {
  localStorage.setItem(SAVED_KEY, JSON.stringify([...state.saved]));
  document.getElementById("stat-saved").textContent = state.saved.size;
}

function renderStories() {
  const topics = [
    { key: "all", name: "All", label: "∗", color: "#18202f" },
    { key: "saved", name: "Saved", label: "♥", color: "#d6264f" },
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
      btn.setAttribute("aria-pressed", String(state.topic === t.key));
      btn.innerHTML = `<span class="story-ring" aria-hidden="true"></span><span class="story-name"></span>`;
      btn.querySelector(".story-ring").textContent = t.label;
      btn.querySelector(".story-name").textContent = t.name;
      btn.addEventListener("click", () => {
        state.topic = t.key;
        renderStories();
        renderFeed();
      });
      return btn;
    })
  );
}

function matches(post) {
  if (state.topic === "saved" && !state.saved.has(post.id)) return false;
  if (state.topic !== "all" && state.topic !== "saved" && post.tag !== state.topic) return false;
  if (!state.query) return true;
  const haystack = [post.term, post.full, post.meaning, post.example, TAGS[post.tag].name]
    .join(" ")
    .toLowerCase();
  return haystack.includes(state.query);
}

function renderPost(post) {
  const node = template.content.firstElementChild.cloneNode(true);
  const tag = TAGS[post.tag];

  node.id = post.id;
  node.style.setProperty("--tag", tag.color);
  node.querySelector(".post-tag").textContent = tag.name;

  const era = node.querySelector(".era");
  era.textContent = post.era === "new" ? "New" : "Classic";
  era.classList.toggle("is-new", post.era === "new");

  const plate = node.querySelector(".plate");
  plate.dataset.initial = post.term.charAt(0);
  node.querySelector(".plate-term").textContent = post.term;
  node.querySelector(".plate-full").textContent = post.full || "";
  node.querySelector(".meaning").textContent = post.meaning;
  node.querySelector(".example").textContent = post.example;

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

  return node;
}

function renderFeed() {
  const visible = POSTS.filter(matches);

  if (visible.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    if (state.topic === "saved" && !state.query) {
      empty.innerHTML = "<p>Nothing saved yet. Tap the heart on a post to keep it here.</p>";
    } else {
      empty.innerHTML = "<p>No terms match that search.</p><button type='button'>Show all terms</button>";
      empty.querySelector("button").addEventListener("click", () => {
        state.topic = "all";
        state.query = "";
        search.value = "";
        renderStories();
        renderFeed();
      });
    }
    feed.replaceChildren(empty);
    return;
  }

  feed.replaceChildren(...visible.map(renderPost));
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

search.addEventListener("input", () => {
  state.query = search.value.trim().toLowerCase();
  renderFeed();
});

document.getElementById("stat-posts").textContent = POSTS.length;
persistSaved();
renderStories();
renderFeed();

if (location.hash) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

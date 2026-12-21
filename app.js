// Lingo feed: renders POSTS from posts.js, with topic filters, search and saved posts.

const SAVED_KEY = "lingo.saved";
const AI_POSTS_KEY = "lingo.aiPosts";

const state = {
  topic: "all", // "all", "saved", or a key from TAGS
  query: "",
  saved: new Set(JSON.parse(localStorage.getItem(SAVED_KEY) || "[]")),
  aiPosts: JSON.parse(localStorage.getItem(AI_POSTS_KEY) || "[]"),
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

function renderStories() {
  const topics = [
    { key: "all", name: "All", label: "∗", color: "var(--ink)" },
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
      if (t.key === "all") btn.style.setProperty("--ring-text", "var(--on-ink)");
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
  const haystack = [post.term, post.full, post.meaning, post.example, (TAGS[post.tag] || TAGS.craft).name]
    .join(" ")
    .toLowerCase();
  return haystack.includes(state.query);
}

function renderPost(post) {
  const node = template.content.firstElementChild.cloneNode(true);
  const tag = TAGS[post.tag] || TAGS.craft;

  node.id = post.id;
  node.style.setProperty("--tag", tag.color);
  node.querySelector(".post-tag").textContent = tag.name;

  const era = node.querySelector(".era");
  era.textContent = post.era === "new" ? "New" : "Classic";
  era.classList.toggle("is-new", post.era === "new");

  const plate = node.querySelector(".plate");
  plate.dataset.initial = post.term.charAt(0);
  node.querySelector(".plate-term").textContent = post.term;
  node.setAttribute("aria-label", post.term);
  node.querySelector(".save").setAttribute("aria-label", `Save ${post.term}`);
  node.querySelector(".share").setAttribute("aria-label", `Copy link to ${post.term}`);
  node.querySelector(".copy-code").setAttribute("aria-label", `Copy ${post.term} for posts.js`);
  node.querySelector(".remove").setAttribute("aria-label", `Remove ${post.term}`);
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
  const visible = allPosts().filter(matches);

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

// "Explain a term with AI" box. Talks to the serverless function in api/explain.js.
const ask = document.getElementById("ask");
const askInput = document.getElementById("ask-input");
const askButton = document.getElementById("ask-button");
const askStatus = document.getElementById("ask-status");

ask.addEventListener("submit", async (event) => {
  event.preventDefault();
  const term = askInput.value.trim();
  if (!term) return;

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
renderStories();
renderFeed();

if (location.hash) {
  document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

// Practice: flashcards (term -> meaning) and interview mode (question ->
// answer), with simple spaced repetition. Each card sits in a box from 0 to
// 5; "Knew it" moves it up a box and pushes its next review further out,
// "Didn't know" sends it back to box 0. Progress is kept in this browser.
// Uses allPosts, state, persistLearned, toast and the other helpers from app.js.

const CARDS_KEY = "lingo.cards";
const REVIEW_DAYS = [0, 1, 3, 7, 16, 35];
const SESSION_SIZE = 15;
const LEARNED_BOX = 3; // a flashcard this far along counts as learned

const practice = {
  mode: "cards", // "cards" or "interview"
  deck: "all", // "all", "saved", "custom" (from the decoder), a topic key, or "career:<id>"
  customIds: [],
  queue: [],
  index: 0,
  flipped: false,
  tally: { again: 0, unsure: 0, knew: 0 },
  cards: JSON.parse(localStorage.getItem(CARDS_KEY) || "{}"),
};

function persistCards() {
  localStorage.setItem(CARDS_KEY, JSON.stringify(practice.cards));
}

const cardKey = (post) => `${practice.mode}:${post.id}`;

function deckPosts() {
  let posts;
  if (practice.deck === "saved") posts = allPosts().filter((p) => state.saved.has(p.id));
  else if (practice.deck === "custom") posts = allPosts().filter((p) => practice.customIds.includes(p.id));
  else if (careerId(practice.deck) || TAGS[practice.deck]) posts = orderedPosts(practice.deck);
  else posts = allPosts();
  return practice.mode === "interview" ? posts.filter((p) => p.interview?.q && p.interview?.a) : posts;
}

function deckStats(posts) {
  const now = Date.now();
  let due = 0;
  let fresh = 0;
  let strong = 0;
  for (const post of posts) {
    const card = practice.cards[cardKey(post)];
    if (!card) fresh++;
    else {
      if (card.due <= now) due++;
      if (card.box >= LEARNED_BOX) strong++;
    }
  }
  return { due, fresh, strong, total: posts.length };
}

// Cards that are due come first (most overdue first), then new ones in
// reading order, up to one session's worth.
function buildQueue() {
  const now = Date.now();
  const posts = deckPosts();
  const due = posts
    .filter((p) => practice.cards[cardKey(p)]?.due <= now)
    .sort((a, b) => practice.cards[cardKey(a)].due - practice.cards[cardKey(b)].due);
  let fresh = posts.filter((p) => !practice.cards[cardKey(p)]);
  // Paths and careers keep their reading order; everything else is shuffled.
  if (practice.deck === "all" || practice.deck === "saved" || practice.deck === "custom") {
    fresh = fresh.map((p) => [Math.random(), p]).sort((x, y) => x[0] - y[0]).map(([, p]) => p);
  }
  practice.queue = [...due, ...fresh].slice(0, SESSION_SIZE);
  practice.index = 0;
  practice.flipped = false;
  practice.tally = { again: 0, unsure: 0, knew: 0 };
}

function rate(post, rating) {
  const key = cardKey(post);
  const card = practice.cards[key] || { box: 0, due: 0 };
  if (rating === "again") card.box = 0;
  if (rating === "knew") card.box = Math.min(card.box + 1, REVIEW_DAYS.length - 1);
  card.due = Date.now() + REVIEW_DAYS[card.box] * 86400000;
  practice.cards[key] = card;
  persistCards();
  practice.tally[rating]++;

  // Missed cards come back once more later in the same session.
  if (rating === "again" && practice.queue.indexOf(post, practice.index + 1) === -1) {
    practice.queue.splice(Math.min(practice.index + 4, practice.queue.length), 0, post);
  }
  if (practice.mode === "cards" && card.box >= LEARNED_BOX && !state.learned.has(post.id)) {
    state.learned.add(post.id);
    persistLearned();
    toast(`${post.term} marked learned`);
  }
  practice.index++;
  practice.flipped = false;
  drawPractice();
}

function deckOptions() {
  const groups = [
    ["", [["all", "All terms"], ["saved", "Saved terms"], ...(practice.customIds.length ? [["custom", "Terms from your job post"]] : [])]],
    ["Topics", Object.keys(TAGS).filter((t) => pathPosts(t).length).map((t) => [t, pathName(t)])],
    ["Careers", Object.entries(CAREERS).map(([id, c]) => [`career:${id}`, c.name])],
  ];
  return groups
    .map(([label, items]) => {
      const options = items.map(([value, name]) => `<option value="${value}">${name}</option>`).join("");
      return label ? `<optgroup label="${label}">${options}</optgroup>` : options;
    })
    .join("");
}

function practiceView() {
  const box = document.createElement("div");
  box.className = "practice";
  box.innerHTML = `
    <div class="path-head practice-head" style="--tag: var(--focus)">
      <h2>Practice</h2>
      <p class="path-blurb">Test yourself, then say how it went. Cards you miss come back sooner; ones you know wait longer.</p>
      <div class="practice-controls">
        <div class="mode-switch" role="radiogroup" aria-label="Practice mode">
          <button type="button" role="radio" data-mode="cards">Flashcards</button>
          <button type="button" role="radio" data-mode="interview">Interview questions</button>
        </div>
        <label class="deck-pick">From <select id="practice-deck">${deckOptions()}</select></label>
      </div>
      <p class="practice-stats" aria-live="polite"></p>
    </div>
    <div class="practice-stage"></div>`;
  const select = box.querySelector("#practice-deck");
  select.value = practice.deck;
  select.addEventListener("change", () => {
    practice.deck = select.value;
    buildQueue();
    drawPractice();
  });
  box.querySelectorAll("[data-mode]").forEach((btn) =>
    btn.addEventListener("click", () => {
      practice.mode = btn.dataset.mode;
      buildQueue();
      drawPractice();
    })
  );
  if (!practice.queue.length || practice.index >= practice.queue.length) buildQueue();
  requestAnimationFrame(drawPractice);
  return box;
}

function drawPractice() {
  const root = feed.querySelector(".practice");
  if (!root) return;
  root.querySelectorAll("[data-mode]").forEach((btn) =>
    btn.setAttribute("aria-checked", String(btn.dataset.mode === practice.mode))
  );
  const { due, fresh, strong, total } = deckStats(deckPosts());
  root.querySelector(".practice-stats").textContent = total
    ? `${total} cards: ${due} due, ${fresh} new, ${strong} well known.`
    : "";

  const stage = root.querySelector(".practice-stage");
  const post = practice.queue[practice.index];
  if (!post) {
    stage.replaceChildren(practiceDone(total));
    return;
  }

  const card = document.createElement("article");
  card.className = "flashcard";
  card.style.setProperty("--tag", (TAGS[post.tag] || TAGS.craft).color);
  const progress = `Card ${practice.index + 1} of ${practice.queue.length}`;
  const interview = practice.mode === "interview";
  card.innerHTML = `
    <p class="flashcard-meta"><span class="flashcard-count"></span><span class="flashcard-tag"></span></p>
    <h3 class="flashcard-front"></h3>
    <p class="flashcard-full"></p>
    <div class="flashcard-back" hidden></div>
    <div class="flashcard-actions"></div>`;
  card.querySelector(".flashcard-count").textContent = progress;
  card.querySelector(".flashcard-tag").textContent = (TAGS[post.tag] || TAGS.craft).name;
  const front = card.querySelector(".flashcard-front");
  front.textContent = interview ? post.interview.q : post.term;
  front.classList.toggle("is-question", interview);
  const full = card.querySelector(".flashcard-full");
  if (interview) full.textContent = `About: ${post.term}`;
  else if (post.full) full.textContent = post.full;
  else full.remove();

  const back = card.querySelector(".flashcard-back");
  if (interview) {
    const answer = document.createElement("p");
    answer.textContent = post.interview.a;
    back.append(answer);
  } else {
    const meaning = document.createElement("p");
    meaning.textContent = post.meaning;
    const example = document.createElement("p");
    example.className = "flashcard-example";
    example.textContent = post.example;
    back.append(meaning, example);
  }
  const open = document.createElement("a");
  open.href = `#${post.id}`;
  open.className = "flashcard-open";
  open.textContent = "Open the full post";
  back.append(open);

  const actions = card.querySelector(".flashcard-actions");
  if (!practice.flipped) {
    const show = document.createElement("button");
    show.type = "button";
    show.className = "flip-button";
    show.innerHTML = `Show answer <kbd>Space</kbd>`;
    show.addEventListener("click", () => {
      practice.flipped = true;
      drawPractice();
    });
    actions.append(show);
  } else {
    back.hidden = false;
    for (const [rating, label, key] of [
      ["again", "Didn't know", "1"],
      ["unsure", "Unsure", "2"],
      ["knew", "Knew it", "3"],
    ]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `rate-button rate-${rating}`;
      btn.innerHTML = `<span></span> <kbd>${key}</kbd>`;
      btn.querySelector("span").textContent = label;
      btn.addEventListener("click", () => rate(post, rating));
      actions.append(btn);
    }
  }
  stage.replaceChildren(card);
  (actions.querySelector("button") || card).focus({ preventScroll: true });
  // Keep the buttons on screen on small phones once the answer is showing.
  if (practice.flipped) actions.scrollIntoView({ block: "nearest" });
}

function practiceDone(total) {
  const done = document.createElement("div");
  done.className = "flashcard practice-done";
  const { again, unsure, knew } = practice.tally;
  const reviewed = again + unsure + knew;
  const text = document.createElement("p");
  if (!total) {
    text.textContent =
      practice.deck === "saved"
        ? "No saved terms yet. Tap the heart on posts you want to practise."
        : "No cards here for this mode. Try another deck.";
  } else if (!reviewed) {
    text.textContent = "Nothing is due right now. Come back later, or pick another deck.";
  } else {
    text.textContent = `Session done: ${knew} known, ${unsure} unsure, ${again} to review again.`;
  }
  done.append(text);
  if (total) {
    const more = document.createElement("button");
    more.type = "button";
    more.className = "flip-button";
    more.textContent = "Practise more";
    more.addEventListener("click", () => {
      // Pull in more cards even if they aren't due yet.
      const posts = deckPosts().sort(
        (a, b) => (practice.cards[cardKey(a)]?.due || 0) - (practice.cards[cardKey(b)]?.due || 0)
      );
      practice.queue = posts.slice(0, SESSION_SIZE);
      practice.index = 0;
      practice.flipped = false;
      practice.tally = { again: 0, unsure: 0, knew: 0 };
      drawPractice();
    });
    done.append(more);
  }
  return done;
}

// Space flips the card; 1, 2 and 3 rate it.
document.addEventListener("keydown", (event) => {
  if (state.topic !== "practice" || state.query) return;
  if (event.target.closest("input, textarea, select, [contenteditable]") || event.ctrlKey || event.metaKey || event.altKey) return;
  const post = practice.queue[practice.index];
  if (!post) return;
  if (!practice.flipped && (event.key === " " || event.key === "Enter")) {
    if (event.key === "Enter" && event.target.closest("button, a")) return;
    event.preventDefault();
    practice.flipped = true;
    drawPractice();
  } else if (practice.flipped && ["1", "2", "3"].includes(event.key)) {
    event.preventDefault();
    rate(post, ["again", "unsure", "knew"][Number(event.key) - 1]);
  }
});

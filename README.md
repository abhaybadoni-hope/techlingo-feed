# Lingo

A scrolling, Instagram-style feed of software, web and AI engineering terms, old and new, each explained in plain words.

It's both my portfolio piece and my personal study tool for keeping up with tech lingo.

**Live site:** https://techlingo-feed.vercel.app

It is hosted on Vercel: every merge into `main` updates the live site, and every pull request gets its own preview link.

## Run it

No install needed. Open `index.html` in a browser (double-click it).

## Add a new term

1. Open `posts.js`.
2. Copy one `{ ... },` block inside `POSTS`, paste it, and change the text.
3. Refresh the page to check it.
4. Check it: `node scripts/validate.mjs` (needs Node 18+). It catches typos in ids, links to terms that don't exist, and duplicates.
5. Commit: `git add posts.js` then `git commit -m "Add post: <term>"`.

Bigger batches of terms can go in their own file in `terms/` (for example `terms/cloud.js`). Each file just calls `POSTS.push({ ... }, { ... });`. Add a `<script src="terms/cloud.js"></script>` line to `index.html` after `posts.js`; the checker tells you if you forget.

### Fields a term can have

Required: `id` (lowercase-with-dashes, never change it once live), `term`, `tag`, `era` (`classic` or `new`), `meaning`, `example`.

Optional:

- `full` – what an acronym stands for
- `video` – a YouTube link or id
- `aliases` – other names and acronyms people search for, like `["PR", "merge request"]`
- `difficulty` – `beginner`, `intermediate` or `advanced`
- `prereqs` – ids of terms to learn first
- `related` – ids of terms that go well with this one
- `confused` – ids of terms people often mix it up with
- `domains` – extra topics it belongs to, besides `tag`
- `subdomain`, `technical` (a precise definition), `why` (why it matters), `interview` (`{ q: "...", a: "..." }`)

The checker runs on every pull request ("Check terms" in the Actions tab).

## Search

Type in the search box, or press `/` anywhere to jump to it (Esc clears it). Search looks at each term's name, what its acronym stands for, and its `aliases`, so "k8s" finds Kubernetes and "merge request" finds Pull request. Exact matches come first, then partial ones, then terms that only mention it in their explanation.

- If an acronym means more than one thing, the results start with a list of every meaning.
- If nothing matches, you get close spellings ("kubernets" → Kubernetes) and a button to explain the word with AI.

The ranking lives in `search.js`.

## More about a term

Each post has a **More** panel under the example. It lists other names for the term, what to learn first, what it leads to, related terms and terms people mix it up with. Every name is a link to that term's post. A ✓ marks terms you've already learned. When a term has `technical`, `why` or `interview` filled in, those show there too, with the interview answer hidden until you tap **Show answer**.

The dots in a post's top corner show difficulty: one for beginner, two for intermediate, three for advanced.

## Learning paths

Every topic is also a learning path. Tap a topic circle (or a path in the sidebar on desktop) and its terms show in a suggested order, numbered "1 of 7", "2 of 7" and so on, with a progress bar on top. Press **Mark learned** on a post once you've got it. Your progress is kept in this browser.

- The order lives in `paths.js`. Each topic has a list of post ids; edit it to reorder a path.

### Career paths

The **Careers** circle (and the sidebar on wide screens) lists job roadmaps such as AI engineer or Backend engineer. Each one reuses existing terms from every topic, grouped into stages, so marking a term learned counts in every path that includes it. Share one with a link like `#career/ai-engineer`.

- Careers live in `careers.js`: an id, a name, a one-line blurb and stages of term ids.
- The validator checks that every listed term exists, appears once per career, and comes after its prerequisites.

### Compare

The **Compare** circle lists pairs people mix up (REST vs GraphQL, RAG vs fine-tuning, TCP vs UDP and more). Each comparison shows a table of differences, when to pick each, and both posts. A term's **More** panel links to any comparison it's in. Share one with a link like `#compare/rest-vs-graphql`.

- Comparisons live in `compare.js`: two existing term ids, a summary, rows of `[aspect, a, b]` and a pick for each side.

### Practice

The **Practice** circle quizzes you with flashcards (term, then its meaning) or interview questions (question, then the answer). Pick any deck: all terms, saved terms, a topic or a career. After each card, say **Didn't know**, **Unsure** or **Knew it** (or press 1, 2, 3; Space shows the answer). Cards you know come back after longer gaps (1, 3, 7, 16, 35 days); missed ones come back in the same session. A flashcard you've known three times is marked learned automatically. Progress is stored in this browser under `lingo.cards`.

### Decode a job

The **Decode a job** circle takes a pasted job description and lists every Lingo term in it (by name, full form or alias, including plurals), grouped by topic, with how many you've learned and the three closest career paths. **Practise these** turns the found terms into a flashcard deck; **Save all** saves them. Acronyms Lingo doesn't know yet are listed with a one-tap **Explain with AI**. Everything runs in the browser; the text is never sent anywhere. Everyday words that are also term names (state, commit, release) only count as part of a longer phrase or when written in capitals.
- A term that isn't listed there (a new AI answer or a daily term) joins the end of its topic's path automatically.

## Videos

Every post has a video button.

- If the post has a `video` field, **Watch video** plays it right in the feed. You can paste any YouTube link (`https://youtu.be/...`, `https://www.youtube.com/watch?v=...`) or just the 11-character id. The player uses `youtube-nocookie.com` and only loads when you press the button.
- If it doesn't, **Find a video** opens a YouTube search for "<term> explained".
- When you look up a new term with the AI helper, or the daily robot adds one, `lib/find-video.js` asks YouTube for the best explainer and pins it, so new terms come with a real video too.

### Free YouTube key (for automatic videos)

Automatic videos use the YouTube Data API. It is free: each lookup uses 100 of the 10,000 free daily units, so about 100 lookups a day, and the site stops at 90. Without a key, or once the quota is used up, new terms just get the **Find a video** link. Nothing breaks and nothing is charged.

1. Go to the Google Cloud console with the same Google account as your Gemini key, and pick the same project.
2. Turn on **YouTube Data API v3** (APIs & Services → Library).
3. Create an API key (APIs & Services → Credentials → Create credentials → API key). Restrict it to YouTube Data API v3. **Do not add billing.**
4. Add it as `YOUTUBE_API_KEY` in Vercel (Settings → Environment Variables), then redeploy.
5. Add the same key as a GitHub Actions secret named `YOUTUBE_API_KEY`, so the daily robot can use it.

To pin a good video to a term: find it on YouTube, click **Share**, copy the link, and add `video: "<link>",` to that term's block in `posts.js`.

## Files

- `index.html` – page structure
- `style.css` – look and layout
- `app.js` – feed (loads 20 posts at a time as you scroll), topic filters, search and saved posts
- `search.js` – ranks search results, finds acronyms with more than one meaning and close spellings
- `posts.js` – the terms (and the list of topics, `TAGS`)
- `terms/` – more terms, one file per batch (`cs.js` computer science basics, `ml.js` machine learning, `dl.js` deep learning, `genai.js` generative AI and LLM engineering, `webdev.js` frontend and backend, `devops.js` DevOps and cloud)
- `scripts/validate.mjs`, `lib/load-terms.js` – the term checker
- `paths.js` – path names and the suggested order of terms in each path
- `careers.js` – career paths: stages of existing term ids for each job
- `compare.js` – side-by-side comparisons of two terms
- `practice.js` – flashcards and interview practice with spaced repetition
- `decoder.js` – the job description decoder
- `profile.js` – your name, bio, links and projects (used by the feed sidebar and `about.html`)
- `about.html`, `about.js` – the About / portfolio page
- `theme.js` – the light/dark toggle shared by both pages
- `lib/find-video.js` – finds a YouTube explainer for a new term (used by the AI helper and the daily robot)

## AI helper

The "Explain a term with AI" box sends the term to `api/explain.js`, a Vercel serverless function that asks Google's Gemini (free tier) to write a post in the same shape as the ones in `posts.js`. New posts are kept in your browser and marked "AI draft". If one is good, click **Copy for posts.js**, paste it into `POSTS`, and commit it.

The function needs a `GEMINI_API_KEY` environment variable in the Vercel project settings, from a Google AI Studio project **without billing turned on**, so it can never cost money: at the free quota Google just says "try later". The function also limits each visitor to 3 requests a minute and 20 a day, with 200 a day in total. The key never goes in this repo or the browser. The helper only works on the Vercel site, not when you open `index.html` directly.

## Daily term

Every day at 9:00 AM India time, the **Daily term** GitHub Action (`.github/workflows/daily-term.yml`) runs `scripts/daily-term.mjs`. The script asks Gemini's free tier for one new term that isn't in the feed yet, checks the answer, adds it to the top of `posts.js`, and opens a pull request. Nothing goes live until you merge it. If the previous daily PR is still open, the job skips that day, so PRs don't pile up.

You need a `GEMINI_API_KEY` repository secret (Settings → Secrets and variables → Actions). Actions also has to be allowed to open pull requests (Settings → Actions → General → Workflow permissions). To run it now, go to Actions → Daily term → **Run workflow**.

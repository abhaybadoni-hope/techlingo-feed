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
4. Commit: `git add posts.js` then `git commit -m "Add post: <term>"`.

## Videos

Every post has a video button.

- If the post has a `video` field, **Watch video** plays it right in the feed. You can paste any YouTube link (`https://youtu.be/...`, `https://www.youtube.com/watch?v=...`) or just the 11-character id. The player uses `youtube-nocookie.com` and only loads when you press the button.
- If it doesn't, **Find a video** opens a YouTube search for "<term> explained". New posts from the AI helper and the daily robot get this automatically.

To pin a good video to a term: find it on YouTube, click **Share**, copy the link, and add `video: "<link>",` to that term's block in `posts.js`.

## Files

- `index.html` – page structure
- `style.css` – look and layout
- `app.js` – feed, topic filters, search and saved posts
- `posts.js` – all the terms
- `profile.js` – your name, bio, links and projects (used by the feed sidebar and `about.html`)
- `about.html`, `about.js` – the About / portfolio page
- `theme.js` – the light/dark toggle shared by both pages

## AI helper

The "Explain a term with AI" box sends the term to `api/explain.js`, a Vercel serverless function that asks Google's Gemini (free tier) to write a post in the same shape as the ones in `posts.js`. New posts are kept in your browser and marked "AI draft". If one is good, click **Copy for posts.js**, paste it into `POSTS`, and commit it.

The function needs a `GEMINI_API_KEY` environment variable in the Vercel project settings, from a Google AI Studio project **without billing turned on**, so it can never cost money: at the free quota Google just says "try later". The function also limits each visitor to 3 requests a minute and 20 a day, with 200 a day in total. The key never goes in this repo or the browser. The helper only works on the Vercel site, not when you open `index.html` directly.

## Daily term

Every day at 9:00 AM India time, the **Daily term** GitHub Action (`.github/workflows/daily-term.yml`) runs `scripts/daily-term.mjs`. The script asks Gemini's free tier for one new term that isn't in the feed yet, checks the answer, adds it to the top of `posts.js`, and opens a pull request. Nothing goes live until you merge it. If the previous daily PR is still open, the job skips that day, so PRs don't pile up.

You need a `GEMINI_API_KEY` repository secret (Settings → Secrets and variables → Actions). Actions also has to be allowed to open pull requests (Settings → Actions → General → Workflow permissions). To run it now, go to Actions → Daily term → **Run workflow**.

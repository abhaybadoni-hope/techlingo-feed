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

## Files

- `index.html` – page structure
- `style.css` – look and layout
- `app.js` – feed, topic filters, search and saved posts
- `posts.js` – all the terms

## AI helper

The "Explain a term with AI" box sends the term to `api/explain.js`, a Vercel serverless function that asks Claude to write a post in the same shape as the ones in `posts.js`. New posts are kept in your browser and marked "AI draft". If one is good, click **Copy for posts.js**, paste it into `POSTS`, and commit it.

The function needs an `ANTHROPIC_API_KEY` environment variable set in the Vercel project settings. The key never goes in this repo or the browser. The helper only works on the Vercel site, not when you open `index.html` directly.

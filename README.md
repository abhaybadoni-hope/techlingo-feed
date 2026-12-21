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

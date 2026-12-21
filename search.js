// Search for the feed: ranks terms by how well they match what you typed.
// Works on names (term, full form, aliases) first, then on the explanation text.
// Loaded by index.html before app.js. It defines one global, LingoSearch.

const LingoSearch = (() => {
  // "CI/CD", "ci-cd" and "cicd" should all find the same thing.
  const fold = (text) =>
    String(text || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const compact = (text) => fold(text).replace(/[^a-z0-9+#]/g, "");
  const words = (text) => fold(text).split(/[^a-z0-9+#]+/).filter(Boolean);

  const names = (post) => [post.term, post.full, ...(post.aliases || [])].filter(Boolean);

  function textWords(post) {
    const tag = (typeof TAGS !== "undefined" && TAGS[post.tag]) || null;
    return words(
      [post.meaning, post.example, post.technical, post.why, post.subdomain, tag && tag.name].join(" ")
    );
  }

  // A word in the text counts if it starts with the search word. Very short
  // search words ("pr", "ai") must match a whole word, so "pr" doesn't find "prompt".
  const wordHit = (token, list) =>
    list.some((w) => (token.length <= 2 ? w === token : w.startsWith(token)));

  // 100 exact name, 80 name starts with it, 60 every word starts a word of a
  // name, 40 inside a name, 10 found in the text, 0 no match.
  function score(post, query) {
    const qc = compact(query);
    const qw = words(query);
    if (!qc) return 0;
    let best = 0;
    for (const name of names(post)) {
      const nc = compact(name);
      if (nc === qc) return 100;
      if (qc.length > 2 && nc.startsWith(qc)) best = Math.max(best, 80);
      else if (qw.length && qw.every((t) => wordHit(t, words(name)))) best = Math.max(best, 60);
      else if (qc.length >= 3 && nc.includes(qc)) best = Math.max(best, 40);
    }
    if (best) return best;
    const all = [...textWords(post), ...names(post).flatMap(words)];
    return qw.length && qw.every((t) => wordHit(t, all)) ? 10 : 0;
  }

  // Matching posts, best first. Ties keep the order they came in.
  function rank(posts, query) {
    return posts
      .map((post, i) => ({ post, i, s: score(post, query) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s || a.i - b.i)
      .map((r) => r.post);
  }

  // Posts whose name or acronym is exactly what was typed. Two or more means
  // the word is ambiguous (like "LDA"), so the feed lists each meaning.
  const exact = (posts, query) => posts.filter((post) => score(post, query) === 100);

  function distance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  // Close spellings for a search that found nothing ("kubernets" -> Kubernetes).
  // Gives back the name that was close, which may be an alias ("dockr" -> Docker).
  function suggest(posts, query, limit = 3) {
    const qc = compact(query);
    if (qc.length < 3) return [];
    const allowed = qc.length < 6 ? 1 : 2;
    const seen = new Set();
    return posts
      .flatMap((post) => names(post).map((name) => ({ name, d: distance(qc, compact(name)) })))
      .filter((r) => r.d <= allowed)
      .sort((a, b) => a.d - b.d)
      .filter((r) => !seen.has(compact(r.name)) && seen.add(compact(r.name)))
      .slice(0, limit)
      .map((r) => r.name);
  }

  return { score, rank, exact, suggest, compact };
})();

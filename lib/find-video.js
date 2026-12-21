// Finds one YouTube video that explains a term, using the YouTube Data API.
//
// Free: the key comes from a Google Cloud project with the "YouTube Data API v3"
// turned on and NO billing. Each search uses 100 of the 10,000 free daily units,
// so about 100 searches a day. Past that, or with no key, this returns null and
// the site shows a "Find a video" search link instead. It never costs money.

const TOPIC_HINT = {
  ai: "AI",
  web: "web development",
  backend: "backend",
  devops: "DevOps",
  data: "database",
  security: "cybersecurity",
  craft: "programming",
};

export async function findVideo({ term, full, tag }, apiKey = process.env.YOUTUBE_API_KEY) {
  if (!apiKey || !term) return null;

  // The topic word keeps "Hydration" on web pages and away from drinking water.
  const query = [term, full, TOPIC_HINT[tag], "explained"].filter(Boolean).join(" ");
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.search = new URLSearchParams({
    part: "snippet",
    type: "video",
    maxResults: "5",
    q: query,
    videoEmbeddable: "true",
    safeSearch: "strict",
    relevanceLanguage: "en",
    key: apiKey,
  });

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) {
      console.warn(`YouTube search failed with ${res.status}; using a search link instead.`);
      return null;
    }
    const data = await res.json();
    const hit = (data.items || []).find((item) => /^[A-Za-z0-9_-]{11}$/.test(item?.id?.videoId || ""));
    if (!hit) return null;
    return {
      video: `https://youtu.be/${hit.id.videoId}`,
      videoTitle: decodeEntities(hit.snippet?.title || ""),
      videoChannel: hit.snippet?.channelTitle || "",
    };
  } catch (error) {
    console.warn("YouTube search error; using a search link instead.", error.message);
    return null;
  }
}

// YouTube returns titles with HTML entities such as &#39; and &amp;.
function decodeEntities(text) {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

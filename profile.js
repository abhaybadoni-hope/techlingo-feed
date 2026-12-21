// Everything about you that the site shows: the sidebar card on the feed
// and the About page. Edit this one file to update your portfolio.

const PROFILE = {
  name: "YabhaDaboni",
  handle: "abhaybadoni-hope",
  headline: "Physics + ECE at BITS Pilani. Code a line while listening to Kodaline.",
  bio: [
    "Just building stuff every day.",
    "Lingo is where I keep the tech words I pick up along the way, explained simply enough that I actually remember them.",
  ],
  links: [{ label: "GitHub", url: "https://github.com/abhaybadoni-hope" }],

  // color: any tag colour from posts.js works well (TAGS.ai.color etc.), or a hex value.
  projects: [
    {
      name: "Lingo",
      description:
        "This site. An Instagram-style feed of tech terms, with an AI explainer on Gemini's free tier and a GitHub Action that proposes a new term every day.",
      tags: ["JavaScript", "Vercel", "GitHub Actions", "Gemini API"],
      color: "#5B4BDB",
      code: "https://github.com/abhaybadoni-hope/techlingo-feed",
      live: "https://techlingo-feed.vercel.app",
    },
  ],
};

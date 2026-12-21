// Everything about you that the site shows: the sidebar card on the feed
// and the About page. Edit this one file to update your portfolio.

const PROFILE = {
  name: "Abhay Badoni",
  handle: "abhaybadoni-hope",
  headline: "Student engineer learning in public",
  bio: [
    "I collect the words people in software throw around, and write each one down until I can explain it simply.",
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

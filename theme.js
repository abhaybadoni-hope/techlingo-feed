// Light / dark theme toggle, shared by every page.
// The starting theme is set by the small inline script in each page's <head>.
(function () {
  const toggle = document.getElementById("theme-toggle");
  if (!toggle) return;

  function show() {
    const dark = document.documentElement.dataset.theme === "dark";
    toggle.setAttribute("aria-pressed", String(dark));
    toggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }

  toggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("lingo.theme", next);
    show();
  });

  // Follow the system setting until you pick a theme yourself.
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (event) => {
    if (localStorage.getItem("lingo.theme")) return;
    document.documentElement.dataset.theme = event.matches ? "dark" : "light";
    show();
  });

  show();
})();

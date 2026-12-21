// Fills about.html from PROFILE in profile.js.

document.title = `${PROFILE.name} — Lingo`;
document.getElementById("about-initial").textContent = PROFILE.name.charAt(0);
document.getElementById("about-name").textContent = PROFILE.name;
document.getElementById("about-headline").textContent = PROFILE.headline;

document.getElementById("about-bio").replaceChildren(
  ...PROFILE.bio.map((paragraph) => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    return p;
  })
);

document.getElementById("about-links").replaceChildren(
  ...PROFILE.links.map((link) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = link.url;
    a.textContent = link.label;
    if (link.url.startsWith("http")) a.rel = "me noopener";
    li.append(a);
    return li;
  })
);

const template = document.getElementById("project-template");
document.getElementById("project-list").replaceChildren(
  ...PROFILE.projects.map((project) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.style.setProperty("--tag", project.color || "var(--ink)");
    node.querySelector(".project-name").textContent = project.name;
    node.querySelector(".project-desc").textContent = project.description;

    node.querySelector(".project-tags").replaceChildren(
      ...(project.tags || []).map((tag) => {
        const li = document.createElement("li");
        li.textContent = tag;
        return li;
      })
    );

    const links = node.querySelector(".project-links");
    for (const [label, url] of [["Live site", project.live], ["Code", project.code]]) {
      if (!url) continue;
      const a = document.createElement("a");
      a.href = url;
      a.textContent = label;
      a.setAttribute("aria-label", `${label} for ${project.name}`);
      links.append(a);
    }
    if (!links.childElementCount) links.remove();
    return node;
  })
);

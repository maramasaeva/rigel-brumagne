// Shared by the main page (index.html) and the music page (music.html):
// fills in the name, the description (main page only) and the social links.
(() => {
  const site = window.SITE;
  const body = document.body;

  // Old links such as /#/margins now live on the photography page.
  if (body.dataset.page === "home" && /^#\/\S/.test(location.hash)) {
    location.replace("photography.html" + location.hash);
    return;
  }

  const name = document.querySelector(".name a");
  if (name) name.textContent = site.name;

  const description = document.querySelector(".description");
  if (description) description.innerHTML = site.description;

  const links = document.querySelector(".links");
  if (links) {
    for (const link of site.links) {
      const external = !link.href.startsWith("mailto:");
      const a = document.createElement("a");
      a.href = link.href;
      a.textContent = link.label;
      if (external) {
        a.target = "_blank";
        a.rel = "noopener";
      }
      links.append(a);
    }
  }

  const label = body.dataset.title;
  document.title = label ? `${label} — ${site.name}` : site.name;
})();

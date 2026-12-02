(() => {
  const site = window.SITE;
  const side = document.querySelector(".side");
  const stream = document.querySelector(".stream");

  const el = (tag, attrs = {}, children = []) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value == null) continue;
      if (key === "class") node.className = value;
      else if (key === "html") node.innerHTML = value;
      else if (key === "text") node.textContent = value;
      else node.setAttribute(key, value);
    }
    for (const child of [].concat(children)) if (child) node.append(child);
    return node;
  };

  // ---- Left column -------------------------------------------------------

  const nameLink = side.querySelector(".name a");
  nameLink.textContent = site.name;

  const menu = side.querySelector(".menu");
  menu.append(el("a", { href: "#/", class: "overview-link", text: site.overview.title }));
  for (const album of site.albums) {
    menu.append(el("a", { href: `#/${album.slug}`, text: album.title }));
  }

  const links = side.querySelector(".links");
  for (const link of site.links) {
    const external = !link.href.startsWith("mailto:");
    links.append(
      el("a", {
        href: link.href,
        text: link.label,
        target: external ? "_blank" : null,
        rel: external ? "noopener" : null,
      })
    );
  }

  // ---- Blocks ------------------------------------------------------------

  const markPortrait = (image, wrapper) => {
    const check = () => {
      if (image.naturalHeight > image.naturalWidth) wrapper.classList.add("portrait");
    };
    if (image.complete) check();
    else image.addEventListener("load", check, { once: true });
  };

  const photo = (src, alt) => el("img", { src, alt: alt || "", loading: "lazy", decoding: "async" });

  // Clicking a photo shows it large over a slightly darkened page; click or Esc closes it.
  const lightbox = (() => {
    const image = el("img", { alt: "" });
    const box = el("div", { class: "lightbox", role: "dialog", "aria-modal": "true", "aria-label": "Photo" }, image);
    let opener = null;

    const close = () => {
      box.classList.remove("open");
      document.removeEventListener("keydown", onKey);
      if (opener) opener.focus({ preventScroll: true });
    };
    const onKey = (event) => {
      if (event.key === "Escape") close();
    };

    box.addEventListener("click", close);
    box.addEventListener("wheel", (event) => event.preventDefault(), { passive: false });
    box.addEventListener("touchmove", (event) => event.preventDefault(), { passive: false });
    document.body.append(box);

    return (src, alt, from) => {
      opener = from;
      image.src = src;
      image.alt = alt || "";
      box.classList.add("open");
      document.addEventListener("keydown", onKey);
    };
  })();

  // Captions live in the notes column, beside the image, not inside the image column.
  const captionNote = (block) =>
    el("div", { class: "note cap caption reveal" }, block.link ? el("a", { href: block.link, text: block.caption }) : block.caption);

  const slideshow = (block, wrapper) => {
    let index = 0;
    const image = photo(block.srcs[0], block.alt);
    const count = el("div", { class: "slideshow-count" });
    const button = el("button", { type: "button", class: "slideshow", "aria-label": "Next photo" }, image);

    const show = (next) => {
      index = (next + block.srcs.length) % block.srcs.length;
      image.src = block.srcs[index];
      count.textContent = `${index + 1} / ${block.srcs.length}`;
      wrapper.classList.remove("portrait");
      markPortrait(image, wrapper);
    };

    const isLeft = (event) => {
      const box = button.getBoundingClientRect();
      return event.clientX - box.left < box.width / 3;
    };

    button.addEventListener("mousemove", (event) => button.classList.toggle("at-left", isLeft(event)));
    button.addEventListener("click", (event) => show(event.detail && isLeft(event) ? index - 1 : index + 1));
    button.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") show(index + 1);
      else if (event.key === "ArrowLeft") show(index - 1);
      else return;
      event.preventDefault();
    });

    for (const src of block.srcs.slice(1)) new Image().src = src;
    show(0);
    markPortrait(image, wrapper);

    return [button, count];
  };

  const requestForm = (album) => {
    const status = el("p", { class: "request-status", role: "status" });
    const form = el("form", { class: "request", novalidate: "" }, [
      el("label", {}, ["Name", el("input", { name: "name", type: "text", required: "", autocomplete: "name" })]),
      el("label", {}, ["E-mail", el("input", { name: "email", type: "email", required: "", autocomplete: "email" })]),
      el("label", {}, [
        "Message (optional)",
        el("textarea", { name: "message" }),
      ]),
      el("input", { class: "hp", name: "_honey", type: "text", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" }),
      el("button", { type: "submit", text: "Send request" }),
      status,
    ]);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      if (!data.name.trim() || !data.email.trim() || !form.elements.email.checkValidity()) {
        status.textContent = "Please fill in your name and a valid e-mail address.";
        return;
      }

      const button = form.querySelector("button");
      button.disabled = true;
      status.textContent = "Sending…";

      try {
        const response = await fetch(`https://formsubmit.co/ajax/${site.email}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            _subject: `Access request: ${album.title}`,
            _template: "table",
            _replyto: data.email,
            _honey: data._honey,
            album: album.title,
            name: data.name,
            email: data.email,
            message: data.message,
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || String(result.success) !== "true") throw new Error(result.message || "failed");
        form.reset();
        status.textContent = "Thank you. Your request has been sent, and you'll hear back by e-mail.";
      } catch {
        status.textContent = "";
        status.append(
          "Something went wrong. You can also write directly to ",
          el("a", { href: `mailto:${site.email}?subject=${encodeURIComponent(`Access request: ${album.title}`)}`, text: site.email }),
          "."
        );
      } finally {
        button.disabled = false;
      }
    });

    return form;
  };

  // Returns the nodes for one block. Text blocks are held back in ctx.pending and
  // shown in the notes column beside the next image (same grid row).
  const renderBlock = (block, ctx, page) => {
    const visual = ["photo", "slideshow", "video", "embed"].includes(block.type);
    const inRow = (node, row) => {
      node.style.setProperty("--row", row);
      return node;
    };

    if (block.type === "heading") {
      return [inRow(el("h2", { class: "block heading reveal", text: block.text }), ++ctx.row)];
    }

    if (block.type === "text") {
      ctx.pending.push(el("div", { class: "note lead reveal", html: block.html }));
      return [];
    }

    if (block.type === "request") {
      return [inRow(el("div", { class: "block reveal" }, requestForm(page)), ++ctx.row)];
    }

    if (!visual) return [];

    const row = ++ctx.row;
    const variant = ctx.visual++ % 6;
    const classes = ["block", "visual", `v${variant}`, "reveal"];
    if (block.size) classes.push(`size-${block.size}`);
    const wrapper = inRow(el("figure", { class: classes.join(" ") }), row);

    if (block.type === "photo") {
      const image = photo(block.src, block.alt);
      markPortrait(image, wrapper);
      const zoom = el(
        "button",
        { type: "button", class: "zoom", "aria-label": `View larger${block.alt ? ": " + block.alt : ""}` },
        image
      );
      zoom.addEventListener("click", () => lightbox(block.src, block.alt, zoom));
      wrapper.append(zoom);
    } else if (block.type === "slideshow") {
      wrapper.append(...slideshow(block, wrapper));
    } else if (block.type === "video") {
      wrapper.append(el("video", { src: block.src, poster: block.poster, controls: "", playsinline: "", preload: "metadata" }));
    } else if (block.type === "embed") {
      wrapper.classList.add("embed");
      wrapper.append(el("div", { html: block.html }));
    }

    const lead = ctx.pending.splice(0).map((node) => inRow(node, row));
    const nodes = [...lead, wrapper];
    if (block.caption) nodes.push(inRow(captionNote(block), row));
    return nodes;
  };

  // ---- Pages -------------------------------------------------------------

  const observer =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              entry.target.classList.add("in");
              observer.unobserve(entry.target);
            }
          },
          { rootMargin: "0px 0px -8% 0px" }
        )
      : null;

  const render = () => {
    const slug = location.hash.replace(/^#\/?/, "");
    const album = site.albums.find((a) => a.slug === slug);
    const page = album || site.overview;

    stream.replaceChildren();
    stream.dataset.page = album ? album.slug : "overview";
    const ctx = { visual: 0, row: 0, pending: [] };
    const add = (node) => {
      stream.append(node);
      if (observer) observer.observe(node);
      else node.classList.add("in");
    };
    for (const block of page.blocks) renderBlock(block, ctx, page).forEach(add);
    // Text with no image after it still gets a row of its own.
    for (const node of ctx.pending) {
      node.style.setProperty("--row", ++ctx.row);
      add(node);
    }

    for (const link of menu.querySelectorAll("a")) {
      const target = link.getAttribute("href").replace(/^#\/?/, "");
      if (target === (album ? album.slug : "")) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }

    document.title = album ? `${album.title} — ${site.name}` : site.name;
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  window.addEventListener("hashchange", render);
  render();
})();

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

  // ---- Kelp in the background ------------------------------------------

  const growKelp = () => {
    const backdrop = document.querySelector(".backdrop");
    const svgNS = "http://www.w3.org/2000/svg";
    let seed = 11;
    const rand = (min, max) => {
      seed = (seed * 16807) % 2147483647;
      return min + ((seed - 1) / 2147483646) * (max - min);
    };
    const svg = (tag, attrs) => {
      const node = document.createElementNS(svgNS, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
      return node;
    };

    // Shared texture: streaky noise, stretched vertically, used to eat into each strand's opacity.
    const defs = svg("svg", { width: 0, height: 0, "aria-hidden": "true", style: "position:absolute" });
    const filter = svg("filter", { id: "kelp-texture", x: "-20%", y: "-5%", width: "140%", height: "110%" });
    filter.append(
      svg("feTurbulence", { type: "fractalNoise", baseFrequency: "0.18 0.006", numOctaves: 3, seed: 4, result: "noise" }),
      svg("feColorMatrix", { in: "noise", type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -1.3 0 0 0 1.35", result: "grain" }),
      svg("feComposite", { in: "SourceGraphic", in2: "grain", operator: "in" })
    );
    const shine = svg("linearGradient", { id: "kelp-silver", x1: 0, y1: 1, x2: 0.3, y2: 0 });
    shine.append(
      svg("stop", { offset: "0", "stop-color": "#eef4f6" }),
      svg("stop", { offset: "0.55", "stop-color": "#fbfdfd" }),
      svg("stop", { offset: "1", "stop-color": "#ffffff" })
    );
    defs.append(filter, shine);
    backdrop.append(defs);

    const strand = () => {
      const phase = rand(0, Math.PI * 2);
      const waves = rand(1.2, 2.4);
      const centre = (t) => 50 + 9 * Math.sin(t * Math.PI * waves + phase);
      const half = (t) => 4.2 * (1 - t) + 1.1;
      const steps = 48;
      const left = [];
      const right = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const y = 1000 - t * 1000;
        left.push(`${(centre(t) - half(t)).toFixed(1)} ${y.toFixed(1)}`);
        right.unshift(`${(centre(t) + half(t)).toFixed(1)} ${y.toFixed(1)}`);
      }
      let d = `M${left.join("L")}L${right.join("L")}Z`;

      let side = rand(0, 1) < 0.5 ? -1 : 1;
      for (let t = rand(0.1, 0.18); t < 0.97; t += rand(0.07, 0.11)) {
        const x = centre(t);
        const y = 1000 - t * 1000;
        const reach = rand(20, 36) * (1 - t * 0.35);
        const rise = rand(80, 140);
        const width = rand(6, 11);
        const tipX = x + side * reach;
        const tipY = y - rise;
        d +=
          `M${x.toFixed(1)} ${y.toFixed(1)}` +
          `Q${(x + side * (reach * 0.2 + width)).toFixed(1)} ${(y - rise * 0.35).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}` +
          `Q${(x + side * reach * 0.25).toFixed(1)} ${(y - rise * 0.55).toFixed(1)} ${x.toFixed(1)} ${(y - 4).toFixed(1)}Z`;
        d += `M${(x + side * 3.5 + 2.4).toFixed(1)} ${(y - 5).toFixed(1)}a2.4 3.2 0 1 0 -4.8 0a2.4 3.2 0 1 0 4.8 0Z`;
        side *= -1;
      }
      return d;
    };

    const layer = document.createElement("div");
    layer.setAttribute("aria-hidden", "true");
    const count = 9;
    for (let i = 0; i < count; i++) {
      const wrapper = document.createElement("div");
      wrapper.className = "kelp";
      const height = rand(72, 118);
      wrapper.style.left = `${((i + rand(0.1, 0.9)) / count) * 100 - 4}%`;
      wrapper.style.height = `${height}vh`;
      wrapper.style.width = `${rand(120, 190)}px`;
      wrapper.style.opacity = rand(0.55, 0.85).toFixed(2);
      wrapper.style.setProperty("--duration", `${rand(14, 26).toFixed(1)}s`);
      wrapper.style.setProperty("--delay", `${-rand(0, 26).toFixed(1)}s`);
      wrapper.style.setProperty("--sway", `${rand(0.8, 1.8).toFixed(2)}deg`);
      wrapper.style.setProperty("--bend", `${rand(1, 2.6).toFixed(2)}deg`);

      const art = svg("svg", { viewBox: "0 0 100 1000", preserveAspectRatio: "none" });
      art.append(
        svg("path", {
          d: strand(),
          fill: "url(#kelp-silver)",
          stroke: "#ffffff",
          "stroke-width": 0.6,
          "stroke-opacity": 0.8,
          filter: "url(#kelp-texture)",
        })
      );
      wrapper.append(art);
      layer.append(wrapper);
    }
    backdrop.append(layer);
  };

  growKelp();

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

  const withLink = (block, content) =>
    block.link ? el("a", { href: block.link, "aria-label": block.caption || block.alt || null }, content) : content;

  const caption = (block) => {
    if (!block.caption) return null;
    return el("div", { class: "caption" }, block.link ? el("a", { href: block.link, text: block.caption }) : block.caption);
  };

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

    const footer = el("div", { class: "caption-row" }, [count, caption(block)]);
    return [button, footer];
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

  const renderBlock = (block, counters, page) => {
    const visual = ["photo", "slideshow", "video", "embed"].includes(block.type);

    if (block.type === "heading") return el("h2", { class: "block heading reveal", text: block.text });

    if (block.type === "text") {
      const variant = counters.text++ % 3;
      return el("div", { class: `block text t${variant} reveal`, html: block.html });
    }

    if (block.type === "request") return el("div", { class: "block reveal" }, requestForm(page));

    if (!visual) return null;

    const variant = counters.visual++ % 6;
    const classes = ["block", "visual", `v${variant}`, "reveal"];
    if (block.size) classes.push(`size-${block.size}`);
    const wrapper = el("figure", { class: classes.join(" ") });

    if (block.type === "photo") {
      const image = photo(block.src, block.alt);
      markPortrait(image, wrapper);
      wrapper.append(withLink(block, image));
      wrapper.append(caption(block) || "");
    } else if (block.type === "slideshow") {
      wrapper.append(...slideshow(block, wrapper));
    } else if (block.type === "video") {
      wrapper.append(el("video", { src: block.src, poster: block.poster, controls: "", playsinline: "", preload: "metadata" }));
      wrapper.append(caption(block) || "");
    } else if (block.type === "embed") {
      wrapper.classList.add("embed");
      wrapper.append(el("div", { html: block.html }));
      wrapper.append(caption(block) || "");
    }
    return wrapper;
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
    const counters = { visual: 0, text: 0 };
    for (const block of page.blocks) {
      const node = renderBlock(block, counters, page);
      if (!node) continue;
      stream.append(node);
      if (observer) observer.observe(node);
      else node.classList.add("in");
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

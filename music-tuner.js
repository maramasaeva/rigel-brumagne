// Tuning panel for the music page: move / resize / fade the background trace,
// and move / resize the album covers.
//  - shown on localhost, or on any address when the URL ends in ?tune
//  - choose what to drag with the "Drag on the page" options, or use the sliders
//  - your settings are remembered in this browser (localStorage)
//  - "Copy values" gives CSS to send to Claude, who then makes them permanent
(() => {
  const local = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  if (!local && !new URLSearchParams(location.search).has("tune")) return;

  const trace = document.querySelector(".trace");
  const albums = document.querySelector(".albums");
  if (!trace || !albums) return;
  const figures = [...albums.querySelectorAll(".album")];

  const round = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

  // ---- State -------------------------------------------------------------

  const computed = getComputedStyle(trace);
  const num = (name) => parseFloat(computed.getPropertyValue(name));
  const defaults = {
    trace: { zoom: num("--trace-zoom"), x: num("--trace-x"), y: num("--trace-y"), opacity: num("--trace-opacity") },
    title: parseFloat(getComputedStyle(albums).getPropertyValue("--album-title-size")) || 1.35,
  };

  const KEY = "music-tuner";
  const fresh = () => ({ trace: { ...defaults.trace }, title: defaults.title, albums: figures.map(() => null) });
  let state = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) {
      state = {
        trace: { ...state.trace, ...saved.trace },
        title: saved.title ?? state.title,
        albums: figures.map((_, i) => (saved.albums || [])[i] || null),
      };
    }
  } catch (e) {}
  const persist = () => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  };

  const apply = () => {
    const t = state.trace;
    trace.style.setProperty("--trace-zoom", t.zoom);
    trace.style.setProperty("--trace-x", `${t.x}px`);
    trace.style.setProperty("--trace-y", `${t.y}px`);
    trace.style.setProperty("--trace-opacity", t.opacity);
    albums.style.setProperty("--album-title-size", `${state.title}rem`);
    figures.forEach((figure, i) => {
      const p = state.albums[i];
      if (p) {
        figure.style.setProperty("--album-t", `${p.x}cqw ${p.y}px`);
        if (p.w) figure.style.setProperty("--album-w", `${p.w}cqw`);
        else figure.style.removeProperty("--album-w");
      } else {
        figure.style.removeProperty("--album-t");
        figure.style.removeProperty("--album-w");
      }
    });
  };

  // Resize handle in the bottom-right corner of each cover.
  figures.forEach((figure) => {
    const image = figure.querySelector("img");
    const wrap = document.createElement("div");
    wrap.className = "tuner-wrap";
    image.replaceWith(wrap);
    wrap.append(image, Object.assign(document.createElement("span"), { className: "tuner-handle", title: "Drag to resize" }));
  });

  // ---- Panel -------------------------------------------------------------

  const style = document.createElement("style");
  style.textContent = `
    .tuner { position: fixed; right: 12px; bottom: 12px; z-index: 1000; width: 250px; max-height: calc(100vh - 24px);
      overflow: auto; padding: 10px 12px; font: 12px/1.35 system-ui, sans-serif; color: #111;
      background: rgba(255,255,255,0.94); border: 1px solid #888; box-shadow: 0 2px 10px rgba(0,0,0,0.2); }
    .tuner * { font: inherit; }
    .tuner-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
    .tuner.collapsed .tuner-body { display: none; }
    .tuner fieldset { margin: 0 0 8px; padding: 4px 8px 6px; border: 1px solid #bbb; }
    .tuner fieldset label { display: block; }
    .tuner-group { margin: 8px 0 2px; font-weight: 700; }
    .tuner-row { display: grid; grid-template-columns: 54px 1fr 46px; align-items: center; gap: 6px; }
    .tuner-row input { width: 100%; margin: 0; }
    .tuner-row output { text-align: right; font-variant-numeric: tabular-nums; }
    .tuner-buttons { display: flex; gap: 6px; margin-top: 10px; }
    .tuner-buttons button { flex: 1; padding: 4px 0; cursor: pointer; }
    .tuner textarea { display: none; width: 100%; height: 110px; margin-top: 8px; }
    .tuner textarea.show { display: block; }
    .tuner-wrap { position: relative; }
    .tuner-handle { display: none; position: absolute; right: -6px; bottom: -6px; width: 14px; height: 14px;
      background: #fff; border: 2px solid #1d2b53; cursor: nwse-resize; }
    body.tuning-albums .album { cursor: move; outline: 1px dashed #1d2b53; outline-offset: 3px; }
    body.tuning-albums .tuner-handle { display: block; }
    body.tuning-trace { cursor: move; }
    body.tuning-trace, body.tuning-albums { user-select: none; -webkit-user-select: none; }
  `;
  document.head.append(style);

  const field = (path, label, min, max, step) => `
    <label class="tuner-row">${label}
      <input type="range" data-path="${path}" min="${min}" max="${max}" step="${step}">
      <output></output>
    </label>`;

  const panel = document.createElement("aside");
  panel.className = "tuner";
  panel.innerHTML = `
    <div class="tuner-head"><strong>Tuner</strong><button type="button" data-act="collapse">–</button></div>
    <div class="tuner-body">
      <fieldset>
        <legend>Drag on the page</legend>
        <label><input type="radio" name="tuner-mode" value="off" checked> off</label>
        <label><input type="radio" name="tuner-mode" value="trace"> move the trace</label>
        <label><input type="radio" name="tuner-mode" value="albums"> move / resize albums</label>
      </fieldset>
      <div class="tuner-group">Trace</div>
      ${field("trace.zoom", "size", 0.3, 4, 0.01)}
      ${field("trace.x", "x", -2000, 2000, 1)}
      ${field("trace.y", "y", -2000, 2000, 1)}
      ${field("trace.opacity", "opacity", 0, 1, 0.01)}
      <div class="tuner-group">Albums</div>
      ${field("title", "titles", 0.8, 3, 0.05)}
      <div class="tuner-buttons">
        <button type="button" data-act="copy">Copy values</button>
        <button type="button" data-act="reset">Reset</button>
      </div>
      <textarea readonly></textarea>
    </div>`;
  document.body.append(panel);

  const read = (path) => path.split(".").reduce((o, k) => o[k], state);
  const write = (path, value) => {
    const keys = path.split(".");
    const last = keys.pop();
    keys.reduce((o, k) => o[k], state)[last] = value;
  };

  const inputs = [...panel.querySelectorAll("input[type=range]")];
  const sync = () => {
    for (const input of inputs) {
      const value = read(input.dataset.path);
      input.value = value;
      input.nextElementSibling.textContent = value;
    }
  };

  panel.addEventListener("input", (event) => {
    const input = event.target;
    if (input.type === "range") {
      write(input.dataset.path, parseFloat(input.value));
      apply();
      sync();
      persist();
    } else if (input.name === "tuner-mode") {
      mode = input.value;
      document.body.classList.toggle("tuning-trace", mode === "trace");
      document.body.classList.toggle("tuning-albums", mode === "albums");
    }
  });

  const textarea = panel.querySelector("textarea");
  const values = () => {
    const t = state.trace;
    const lines = [
      `.trace { --trace-zoom: ${t.zoom}; --trace-x: ${t.x}px; --trace-y: ${t.y}px; --trace-opacity: ${t.opacity}; }`,
      `.albums { --album-title-size: ${state.title}rem; }`,
    ];
    state.albums.forEach((p, i) => {
      if (!p) return;
      lines.push(`.album-cell:nth-child(${i + 1}) .album { --album-t: ${p.x}cqw ${p.y}px;${p.w ? ` --album-w: ${p.w}cqw;` : ""} }`);
    });
    return lines.join("\n");
  };

  panel.addEventListener("click", async (event) => {
    const act = event.target.dataset.act;
    if (act === "collapse") {
      panel.classList.toggle("collapsed");
    } else if (act === "copy") {
      textarea.value = values();
      textarea.classList.add("show");
      textarea.select();
      try {
        await navigator.clipboard.writeText(textarea.value);
        event.target.textContent = "Copied";
      } catch (e) {
        event.target.textContent = "Select + copy";
      }
      setTimeout(() => (event.target.textContent = "Copy values"), 1800);
    } else if (act === "reset") {
      state = fresh();
      try { localStorage.removeItem(KEY); } catch (e) {}
      textarea.classList.remove("show");
      apply();
      sync();
    }
  });

  // ---- Dragging ----------------------------------------------------------

  let mode = "off";
  let drag = null;

  document.addEventListener("pointerdown", (event) => {
    if (mode === "off" || event.button !== 0 || panel.contains(event.target)) return;
    if (mode === "trace") {
      drag = { kind: "trace", sx: event.clientX, sy: event.clientY, x: state.trace.x, y: state.trace.y };
    } else {
      const figure = event.target.closest(".album");
      if (!figure) return;
      const i = figures.indexOf(figure);
      const unit = albums.clientWidth / 100; // one cqw in px
      const p = (state.albums[i] ||= { x: 0, y: 0, w: null });
      drag = {
        kind: event.target.closest(".tuner-handle") ? "resize" : "move",
        i, unit, sx: event.clientX, sy: event.clientY, x: p.x, y: p.y,
        w: p.w ?? round(figure.offsetWidth / unit),
      };
    }
    event.preventDefault();
  });

  window.addEventListener("pointermove", (event) => {
    if (!drag) return;
    const dx = event.clientX - drag.sx;
    const dy = event.clientY - drag.sy;
    if (drag.kind === "trace") {
      state.trace.x = Math.round(drag.x + dx);
      state.trace.y = Math.round(drag.y + dy);
    } else {
      const p = state.albums[drag.i];
      if (drag.kind === "move") {
        p.x = round(drag.x + dx / drag.unit);
        p.y = Math.round(drag.y + dy);
      } else {
        p.w = Math.max(10, round(drag.w + dx / drag.unit));
      }
    }
    apply();
    sync();
  });

  window.addEventListener("pointerup", () => {
    if (!drag) return;
    drag = null;
    persist();
  });

  // While dragging, links (the name, social links) should not be followed.
  document.addEventListener(
    "click",
    (event) => {
      if (mode === "off" || panel.contains(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
    },
    true
  );

  apply();
  sync();
})();

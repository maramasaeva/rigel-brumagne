// Localhost only: drag the photos where you want them.
//  - tick "edit placement", then drag a photo to move it, drag its corner to resize
//  - positions are remembered per page in this browser (localStorage)
//  - "copy JSON" puts all saved placements on the clipboard to send to Claude
(() => {
  if (!["localhost", "127.0.0.1", ""].includes(location.hostname)) return;
  const stream = document.querySelector(".stream");
  if (!stream) return;

  const KEY = "image-tuner";
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} };

  let editing = false;
  const slug = () => location.hash.replace(/^#\/?/, "") || "overview";
  const figures = () => [...stream.querySelectorAll("figure.visual")];
  const colWidth = () => parseFloat(getComputedStyle(stream).gridTemplateColumns) || stream.clientWidth;

  const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

  // Placement of figure i on this page: { x: % of column, y: px, w: % of column }
  const apply = (fig, p) => {
    if (!p) return;
    fig.style.translate = `${p.x || 0}% ${p.y || 0}px`;
    if (p.w) fig.style.width = `${p.w}%`;
  };

  const place = () => {
    const page = saved[slug()] || {};
    figures().forEach((fig, i) => {
      apply(fig, page[i]);
      if (!fig.querySelector(".tuner-handle")) addHandle(fig, i);
      fig.classList.toggle("tuner-edit", editing);
    });
  };

  const current = (fig, i) => {
    const page = (saved[slug()] ||= {});
    return (page[i] ||= { x: 0, y: 0, w: round((fig.offsetWidth / colWidth()) * 100) });
  };

  const addHandle = (fig, i) => {
    const handle = document.createElement("div");
    handle.className = "tuner-handle";
    fig.append(handle);

    fig.addEventListener("pointerdown", (event) => {
      if (!editing || event.button !== 0) return;
      event.preventDefault();
      const resizing = event.target === handle;
      const p = current(fig, i);
      const start = { x: event.clientX, y: event.clientY, px: p.x, py: p.y, pw: p.w };
      const col = colWidth();
      fig.setPointerCapture(event.pointerId);
      fig.classList.add("tuner-active");

      const move = (e) => {
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (resizing) p.w = Math.max(10, round(start.pw + (dx / col) * 100));
        else { p.x = round(start.px + (dx / col) * 100); p.y = Math.round(start.py + dy); }
        apply(fig, p);
        readout.textContent = `photo ${i + 1}: x ${p.x}%  y ${p.y}px  w ${p.w}%`;
      };
      const up = () => {
        fig.removeEventListener("pointermove", move);
        fig.removeEventListener("pointerup", up);
        fig.classList.remove("tuner-active");
        persist();
      };
      fig.addEventListener("pointermove", move);
      fig.addEventListener("pointerup", up);
    });
  };

  // While editing, clicks must not follow links or advance slideshows.
  stream.addEventListener("click", (event) => {
    if (!editing) return;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  stream.addEventListener("dragstart", (event) => { if (editing) event.preventDefault(); });

  const style = document.createElement("style");
  style.textContent = `
    figure.visual.tuner-edit { outline: 1px dashed #d6336c; cursor: move; touch-action: none; user-select: none; }
    figure.visual.tuner-edit.tuner-active { outline-style: solid; z-index: 5; }
    figure.visual.tuner-edit * { pointer-events: none; }
    figure.visual.tuner-edit .tuner-handle { pointer-events: auto; }
    .tuner-handle { display: none; position: absolute; right: 0; bottom: 0; width: 18px; height: 18px;
      background: #d6336c; cursor: nwse-resize; z-index: 6; }
    figure.visual.tuner-edit .tuner-handle { display: block; }
  `;
  document.head.append(style);

  const panel = document.createElement("div");
  panel.style.cssText =
    "position:fixed;right:12px;bottom:12px;z-index:9999;width:250px;padding:10px 12px;" +
    "background:rgba(255,255,255,.94);border:1px solid #36393d;font:14px/1.35 sans-serif;color:#000";
  panel.innerHTML = "<b>image tuner</b> (localhost only)";

  const toggleRow = document.createElement("label");
  toggleRow.style.cssText = "display:block;margin-top:8px;cursor:pointer";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.addEventListener("change", () => { editing = box.checked; place(); });
  toggleRow.append(box, " edit placement (drag = move, corner = resize)");

  const readout = document.createElement("div");
  readout.style.cssText = "margin-top:6px;min-height:1.3em;font-family:monospace;font-size:12px";

  const buttons = document.createElement("div");
  buttons.style.cssText = "margin-top:8px;display:flex;gap:6px;flex-wrap:wrap";
  const mk = (text, fn) => {
    const b = document.createElement("button");
    b.textContent = text; b.onclick = fn; b.style.cssText = "font:inherit;cursor:pointer";
    buttons.append(b); return b;
  };
  mk("reset page", () => {
    delete saved[slug()]; persist();
    figures().forEach((fig) => { fig.style.translate = ""; fig.style.width = ""; });
    readout.textContent = "page reset";
  });
  const copy = mk("copy JSON", () => {
    const json = JSON.stringify(saved, null, 1);
    navigator.clipboard?.writeText(json);
    console.log(json);
    copy.textContent = "copied";
    setTimeout(() => (copy.textContent = "copy JSON"), 1200);
  });
  mk("hide", () => panel.remove());

  panel.append(toggleRow, readout, buttons);
  document.body.append(panel);

  // The site re-renders its blocks on every page change; re-apply after that.
  new MutationObserver(() => place()).observe(stream, { childList: true });
  place();
})();

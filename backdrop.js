// Background: white fading into light grey fog, with three glowing kelp stalks.
// The middle one is a loose bundle of stipes that fan out, cross and branch.
(() => {
  const WHITE = "#ffffff";
  const GREY_1 = "#f2f2f3";
  const GREY_2 = "#e7e8ea";
  const GREY_3 = "#dcdde0";

  const W = 1600;
  const H = 1000;
  const BOTTOM = H + 40;
  const TOP = -60;

  const animate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hex = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  const mix = (a, b, t) => {
    const [r1, g1, b1] = hex(a);
    const [r2, g2, b2] = hex(b);
    const c = (x, y) => Math.round(x + (y - x) * t);
    return `rgb(${c(r1, r2)},${c(g1, g2)},${c(b1, b2)})`;
  };

  const random = (seed) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /** Closed outline around a centre line, tapering from `wStart` to `wEnd`. */
  const ribbon = (points, wStart, wEnd) => {
    const left = [];
    const right = [];
    const n = points.length;
    for (let i = 0; i < n; i++) {
      const [x, y] = points[i];
      const [px, py] = points[Math.max(0, i - 1)];
      const [nx, ny] = points[Math.min(n - 1, i + 1)];
      const len = Math.hypot(nx - px, ny - py) || 1;
      const half = (wStart + (wEnd - wStart) * (i / (n - 1))) / 2;
      const ox = (-(ny - py) / len) * half;
      const oy = ((nx - px) / len) * half;
      left.push(`${(x + ox).toFixed(1)},${(y + oy).toFixed(1)}`);
      right.unshift(`${(x - ox).toFixed(1)},${(y - oy).toFixed(1)}`);
    }
    return `M${left.join(" L")} L${right.join(" L")} Z`;
  };

  const stalkPath = (cx, wBottom, wTop, bow) => {
    const points = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      points.push([cx + bow * Math.sin(Math.PI * t), BOTTOM - (BOTTOM - TOP) * t]);
    }
    return ribbon(points, wBottom, wTop);
  };

  // rank: -1 (left edge) to 1 (right edge); shade: 0 at the back (greyer) to 1 in front (whitest);
  // end: stops growing at that fraction of the height. Offshoot droop: 0 keeps rising, ~1 arcs over.
  const bundle = {
    seed: 12,
    cx: 740,
    lean: -50,
    bow: -18,
    envelope: [
      [0, 16],
      [0.25, 38],
      [0.6, 66],
      [1, 104],
    ],
    wander: 28,
    stipes: [
      { rank: -1, width: 13, shade: 0.35 },
      { rank: -0.6, width: 10, shade: 0.75 },
      { rank: -0.2, width: 17, shade: 1 },
      { rank: 0.1, width: 8, shade: 0.5, end: 0.82 },
      { rank: 0.45, width: 13, shade: 0.9 },
      { rank: 0.8, width: 9, shade: 0.4 },
      { rank: 1, width: 11, shade: 0.65 },
    ],
    offshoots: [
      { stipe: 1, at: 0.42, side: -1, length: 280, reach: 130, droop: 0.55, width: 7, shade: 0.8 },
      { stipe: 5, at: 0.58, side: 1, length: 230, reach: 105, droop: 0.7, width: 6, shade: 0.45 },
    ],
  };

  const envelopeAt = (envelope, t) => {
    for (let i = 1; i < envelope.length; i++) {
      const [t0, v0] = envelope[i - 1];
      const [t1, v1] = envelope[i];
      if (t <= t1) return v0 + (v1 - v0) * ((t - t0) / (t1 - t0 || 1));
    }
    return envelope[envelope.length - 1][1];
  };

  const buildBundle = (spec) => {
    const rand = random(spec.seed);
    const widest = Math.max(...spec.envelope.map(([, v]) => v));
    const centre = (t) => spec.cx + spec.lean * t + spec.bow * Math.sin(Math.PI * t);
    const yAt = (t) => BOTTOM - (BOTTOM - TOP) * t;
    const noise = spec.stipes.map(() =>
      [0, 1, 2].map((k) => ({ f: 0.5 + rand() * 1.4 + k * 0.9, p: rand() * Math.PI * 2, a: 1 / (k + 1) }))
    );

    const offsetAt = (i, t) => {
      const spread = envelopeAt(spec.envelope, t);
      const drift = noise[i].reduce((sum, n) => sum + n.a * Math.sin(t * Math.PI * 2 * n.f + n.p), 0) / 1.8;
      return spec.stipes[i].rank * spread + drift * spec.wander * (0.2 + 0.8 * (spread / widest));
    };

    const stipes = spec.stipes.map((s, i) => {
      const end = s.end ?? 1;
      const points = [];
      for (let j = 0; j <= 70; j++) {
        const t = (end * j) / 70;
        points.push([centre(t) + offsetAt(i, t), yAt(t)]);
      }
      return { d: ribbon(points, s.width, s.end ? 1.5 : s.width * 0.65), shade: s.shade };
    });

    for (const o of spec.offshoots) {
      const sx = centre(o.at) + offsetAt(o.stipe, o.at);
      const sy = yAt(o.at);
      const points = [];
      for (let j = 0; j <= 36; j++) {
        const u = j / 36;
        points.push([sx + o.side * o.reach * Math.sin((u * Math.PI) / 2), sy - o.length * (u - o.droop * u * u)]);
      }
      stipes.push({ d: ribbon(points, o.width, 1.2), shade: o.shade });
    }

    return stipes.sort((a, b) => a.shade - b.shade);
  };

  const ease = 'calcMode="spline" keyTimes="0;0.5;1" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" repeatCount="indefinite"';
  const sway = (x, deg, dur, offset) =>
    animate
      ? `<animateTransform attributeName="transform" type="rotate" values="${-deg} ${x} ${BOTTOM};${deg} ${x} ${BOTTOM};${-deg} ${x} ${BOTTOM}" dur="${dur}s" begin="${-offset}s" ${ease}/>`
      : "";
  const drift = animate
    ? `<animateTransform attributeName="transform" type="translate" values="0 0;70 -20;0 0" dur="44s" ${ease}/>`
    : "";

  const stipes = buildBundle(bundle);
  const glowing = stipes
    .map((s) => `<path d="${s.d}" fill="${WHITE}" stroke="${WHITE}" stroke-width="7" stroke-linejoin="round"/>`)
    .join("");
  const shaded = stipes
    .map(
      (s) =>
        `<path d="${s.d}" fill="${mix(GREY_2, WHITE, s.shade)}" stroke="${mix(GREY_3, GREY_1, s.shade)}" stroke-width="0.8" stroke-opacity="0.6" stroke-linejoin="round"/>`
    )
    .join("");

  document.querySelector(".backdrop").innerHTML = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
      <defs>
        <linearGradient id="fog-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${WHITE}"/>
          <stop offset="0.45" stop-color="${GREY_1}"/>
          <stop offset="1" stop-color="${GREY_3}"/>
        </linearGradient>
        <filter id="fog-haze" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="120"/></filter>
        <filter id="fog-glow" x="-50%" y="-5%" width="200%" height="110%"><feGaussianBlur stdDeviation="14"/></filter>
        <filter id="fog-far" x="-50%" y="-5%" width="200%" height="110%"><feGaussianBlur stdDeviation="4"/></filter>
      </defs>

      <rect width="${W}" height="${H}" fill="url(#fog-bg)"/>
      <g filter="url(#fog-haze)">
        <ellipse cx="400" cy="160" rx="620" ry="260" fill="${WHITE}"/>
        <ellipse cx="1200" cy="520" rx="560" ry="200" fill="${WHITE}" opacity="0.9"/>
        <ellipse cx="700" cy="900" rx="700" ry="220" fill="${GREY_2}"/>
        ${drift}
      </g>

      <g opacity="0.6" filter="url(#fog-far)">
        <path d="${stalkPath(130, 22, 15, 14)}" fill="${WHITE}" filter="url(#fog-glow)" opacity="0.8"/>
        <path d="${stalkPath(130, 16, 11, 14)}" fill="${mix(WHITE, GREY_2, 0.35)}"/>
        ${sway(130, 0.6, 28, 15)}
      </g>

      <g>
        <g filter="url(#fog-glow)" opacity="0.9">${glowing}</g>
        ${shaded}
        ${sway(bundle.cx, 0.9, 20, 7)}
      </g>

      <g>
        <path d="${stalkPath(1180, 34, 24, 22)}" fill="${WHITE}" filter="url(#fog-glow)" opacity="0.9"/>
        <path d="${stalkPath(1180, 26, 18, 22)}" fill="${WHITE}"/>
        ${sway(1180, 0.9, 24, 3)}
      </g>
    </svg>`;
})();

"""Generate assets/accents.svg: a few tiny dark marks scattered over the background."""
import random
from pathlib import Path

random.seed(7)
W, H = 1600, 1000
colours = ["#1d2b53", "#36393d"]
marks = []

for _ in range(34):
    x, y = random.uniform(20, W - 20), random.uniform(20, H - 20)
    c = random.choice(colours)
    kind = random.random()
    if kind < 0.5:
        marks.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{random.uniform(1, 2.4):.1f}" fill="{c}"/>')
    elif kind < 0.8:
        length, angle = random.uniform(5, 13), random.uniform(0, 180)
        marks.append(
            f'<line x1="{x:.0f}" y1="{y:.0f}" x2="{x + length:.0f}" y2="{y:.0f}" stroke="{c}" '
            f'stroke-width="1.2" stroke-linecap="round" transform="rotate({angle:.0f} {x:.0f} {y:.0f})"/>'
        )
    else:
        s = random.uniform(2.5, 4)
        marks.append(
            f'<path d="M{x - s:.1f} {y:.1f}h{2 * s:.1f}M{x:.1f} {y - s:.1f}v{2 * s:.1f}" '
            f'stroke="{c}" stroke-width="1.1" stroke-linecap="round"/>'
        )

svg = (
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">'
    f'<g opacity="0.75">{"".join(marks)}</g></svg>\n'
)
out = Path(__file__).resolve().parent.parent / "assets" / "accents.svg"
out.parent.mkdir(exist_ok=True)
out.write_text(svg)
print(f"wrote {out}")

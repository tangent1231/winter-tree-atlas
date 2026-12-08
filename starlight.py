"""Draw a gold Christmas tree with Python. Run: python3 starlight.py"""
import json
from math import cos, exp, pi, sin, sqrt
from pathlib import Path
from random import Random

WIDTH, HEIGHT = 500, 510
CENTER, TIP, TREE_HEIGHT = 250, 54, 362
GOLD = ("#bc7d3c", "#dda651", "#ffd18a", "#ffe6b1", "#fff5d8")


def spiral(t, phase=0):
    """Project a helix on a gently flared cone onto the picture plane."""
    angle = t * 2 * pi * 5.1 + phase
    radius = 151 * t ** 1.10
    depth = sin(angle)
    return CENTER + radius * cos(angle), TIP + TREE_HEIGHT * t + radius * .15 * depth, depth


def dot(x, y, radius, fill, opacity):
    return (f'<circle cx="{x:.2f}" cy="{y:.2f}" r="{radius:.2f}" '
            f'fill="{fill}" opacity="{opacity:.2f}"/>')


def glint(x, y, size, tilt=0):
    return (f'<use href="#sl-glint" transform="translate({x:.2f} {y:.2f}) '
            f'rotate({tilt:.1f}) scale({size:.2f})"/>')


def make_tree():
    rng = Random(2512)
    layers = ['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 510" role="img" aria-labelledby="sl-title" class="starlight-art">
<title id="sl-title">星塵繞成的金色聖誕樹</title>
<defs>
  <radialGradient id="sl-glow"><stop stop-color="#fff9d9" stop-opacity=".9"/><stop offset=".14" stop-color="#ffe2a3" stop-opacity=".64"/><stop offset=".40" stop-color="#f3a53c" stop-opacity=".22"/><stop offset="1" stop-color="#d48820" stop-opacity="0"/></radialGradient>
  <radialGradient id="sl-floor"><stop stop-color="#ffe4a4" stop-opacity=".49"/><stop offset=".19" stop-color="#f4c27a" stop-opacity=".22"/><stop offset=".58" stop-color="#c8964c" stop-opacity=".09"/><stop offset="1" stop-color="#d3a45c" stop-opacity="0"/></radialGradient>
  <g id="sl-glint"><circle r="1.4" fill="url(#sl-glow)"/><path fill="#fff5cd" d="M0-1Q.06-.1.65 0Q.07.05 0 1Q-.05.07-.65 0Q-.06-.04 0-1Z"/></g>
</defs>
<style>
@keyframes sl-twinkle {0%,100%{opacity:.38}50%{opacity:1}}
.starlight-art .sl-lights{animation:sl-twinkle 3s ease-in-out infinite}
.starlight-art.paused .sl-lights,.paused .starlight-art .sl-lights{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){.starlight-art .sl-lights{animation:none}}
</style>
<ellipse cx="250" cy="445" rx="171" ry="24" fill="url(#sl-floor)"/>''']
    for _ in range(250):
        x, dy = rng.gauss(250, 70), rng.gauss(0, 7)
        if 60 < x < 440:
            layers.append(dot(x, 445 + dy, rng.uniform(.2, .9), rng.choice(GOLD), rng.uniform(.16, .6)))
    for _ in range(180):
        x, y = rng.uniform(24, 476), rng.uniform(20, 439)
        layers.append(dot(x, y, rng.uniform(.24, .82), rng.choice(GOLD), rng.uniform(.12, .48)))

    # A veil of finer grains gives the ribbons depth without a solid silhouette.
    for _ in range(2300):
        t = sqrt(rng.random())
        angle = rng.uniform(0, 2*pi)
        radius = 147 * t ** 1.1 * (1 - .32 * rng.random() ** 2)
        x = CENTER + radius*cos(angle)
        y = TIP + TREE_HEIGHT*t + radius*.15*sin(angle)
        layers.append(dot(x, y, rng.uniform(.24,.78), rng.choice(GOLD), rng.uniform(.10,.52)))

    # The fine strands converge and part like loosely spun metallic thread.
    for strand in range(17):
        offset = (strand - 8) * .034
        points = []
        for i in range(431):
            t = i/430
            x, y, depth = spiral(t, offset + .08*sin(18*t + strand*.33))
            y += t*2.2*sin(t*23 + strand)
            points.append(f'{x:.1f},{y:.1f}')
        layers.append(f'<polyline points="{" ".join(points)}" fill="none" stroke="{GOLD[strand%4]}" stroke-width="{.32+strand%3*.1:.2f}" opacity=".40"/>')

    lights = [[] for _ in range(7)]
    for _ in range(2250):
        t = rng.random() ** .76
        x, y, depth = spiral(t, rng.gauss(0,.11))
        y += rng.gauss(0,1.1 + 3.1*t)
        lum = (depth + 1)/2
        r = rng.uniform(.24, 1.15) * (.65+.55*lum)
        color = GOLD[min(4, int(1+2.1*lum+rng.random()*1.45))]
        opacity = rng.uniform(.38,.9)
        target = rng.choice(lights) if r > .75 else layers
        target.append(dot(x, y, r, color, opacity))
        if rng.random() < .027:
            target.append(dot(x, y, rng.uniform(3,7), 'url(#sl-glow)', .84))
    for i in range(44):
        t = .08 + .92*(i+rng.random())/44
        x, y, depth = spiral(t,rng.gauss(0,.13))
        lights[i%7].append(glint(x, y+rng.uniform(-2,2), rng.uniform(2.3,6.7), rng.uniform(-18,18)))
    layers.append(dot(250, 46, 35, 'url(#sl-glow)', .92))
    layers.append(glint(250, 46, 18))
    lights[2].append(glint(250, 46, 10, 45))
    for i, group in enumerate(lights):
        layers.append(f'<g class="sl-lights" style="animation-duration:{2.7+i*.21:.2f}s;animation-delay:-{i*.68:.2f}s">')
        layers.extend(group)
        layers.append('</g>')
    layers.append('</svg>')
    return '\n'.join(layers)



def make_cloud():
    """Each light stores xyz, luminous radius, sprite type and twinkle phase."""
    rng = Random(2512)
    lights = []

    def light(x, y, z, size, kind):
        lights.append([round(x, 2), round(y, 2), round(z, 2),
                       round(size, 2), kind, round(rng.uniform(0, 2 * pi), 2)])

    # Needles spray out from tiered boughs. Gaps let the far side show through.
    for tier in range(1, 18):
        t = tier / 17
        count = int(7 + 14*t)
        for branch in range(count):
            angle = 2*pi*(branch/count + tier*.382) + rng.uniform(-.035,.035)
            length = (11 + 130*t**1.12) * rng.uniform(.89, 1.07)
            for _ in range(int(9 + 10*t)):
                u = rng.random()**.62
                a = angle + rng.gauss(0, .09) + .07*u
                radius = length*u
                y = 72+322*t+(23*t+8)*u-9*u**4+rng.gauss(0,1.9)
                light(radius*cos(a), y, radius*sin(a), rng.uniform(.45,1.12), 0)
    # Braided strands wrap around the foliage, with occasional diamond glints.
    for i in range(2700):
        t = rng.random()**.78
        strand = i%3-1
        a = t*2*pi*4.6 + .095*strand + rng.gauss(0,.041)
        radius = (4+147*t**1.15) + rng.gauss(0,1.1)
        y = 61+346*t+2.1*strand+rng.gauss(0,1.35)
        kind = 3 if i%57 == 0 else 2 if i%9 == 0 else 1
        light(radius*cos(a), y, radius*sin(a), rng.uniform(.65,1.55), kind)
    return lights


if __name__ == '__main__':
    Path(__file__).with_name('starlight.svg').write_text(make_tree(), encoding='utf-8')
    model = json.dumps(make_cloud(), separators=(',', ':'))
    Path(__file__).with_name('starlight-model.js').write_text(
        f'const starlightPoints = {model};\n', encoding='utf-8')

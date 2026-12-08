// Cut-and-fold construction. Each strip has a projecting ridge and a recessed valley.
function makePaperTree() {
  const faces = [];
  const tau = Math.PI * 2;
  const polar = (radius, angle, y) => [radius * Math.cos(angle), y, radius * Math.sin(angle)];
  const face = (v, fill) => faces.push({v, fill});
  const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
  function ring(y, radius, sides, phase) {
    return Array.from({length: sides}, (_, i) => polar(radius, phase + tau * i / sides, y));
  }
  function frustum(y1, r1, y2, r2, sides, palette, phase = 0) {
    const top = ring(y1, r1, sides, phase);
    const bottom = ring(y2, r2, sides, phase);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      face([top[i], top[j], bottom[j], bottom[i]], palette[i % palette.length]);
    }
    face(top, palette[0]);
    face(bottom, palette[1]);
  }

  // A pressed-paper pedestal, creased along each of its broad faces.
  const brass = ['#c39255', '#e5be7b', '#b18452', '#d6a869', '#b78a55', '#dfb578', '#b38856', '#c59962'];
  const kraft = ['#9b6946', '#b98356', '#a8734b', '#d29d6d', '#a57652', '#c49062', '#ad7850', '#c79666'];
  frustum(178, 26, 185, 35, 8, brass, .15);
  frustum(185, 35, 189, 35, 8, kraft, .15);
  frustum(147, 32, 178, 24, 8, kraft, .15);
  frustum(144, 34, 149, 33, 8, brass, .15);
  frustum(110, 8, 145, 9, 8, kraft, .15);

  const paper = [
    ['#46726b', '#2c5957', '#6a9480', '#244e4b', '#8ba591'],
    ['#4f7e71', '#37665e', '#78a18c', '#2b554d', '#98b19b'],
    ['#5e8a78', '#406c5f', '#8aac92', '#335d52', '#acc1a4'],
    ['#729681', '#527c6b', '#9aba9c', '#406957', '#c0cfb0'],
    ['#88a68a', '#648772', '#acc5a4', '#4a7261', '#c8d3ae']
  ];
  const layers = [
    // crown, hem height, radial extent, number of folded points
    [-20, 117, 137, 8], [-53, 69, 114, 8], [-87, 23, 90, 7],
    [-119, -24, 68, 7], [-154, -74, 46, 6]
  ];
  layers.forEach(([topY, bottomY, radius, count], tier) => {
    const phase = .19 + (tier % 2) * .32;
    const apex = [0, topY, 0];
    const center = [0, bottomY - 12, 0];
    const [mid, dark, light, under, edge] = paper[tier];
    for (let i = 0; i < count; i++) {
      const a = phase + tau * i / count;
      const b = a + tau / count;
      const valley = polar(radius * .60, a, bottomY - radius * .13);
      const point = polar(radius, (a + b) / 2, bottomY + radius * .115);
      const nextValley = polar(radius * .60, b, bottomY - radius * .13);
      // The lower panel kicks outward along a transverse reverse fold.
      const crease = polar(radius * .515, (a + b) / 2, topY + (bottomY - topY) * .71);
      const leftCrease = mix(apex, valley, .69);
      const rightCrease = mix(apex, nextValley, .69);
      face([apex, leftCrease, crease], light);
      face([apex, crease, rightCrease], mid);
      face([leftCrease, valley, point], mid);
      face([leftCrease, point, crease], light);
      face([crease, point, rightCrease], mid);
      face([rightCrease, point, nextValley], dark);
      // Turned edge exposes a thin band of pale paper stock.
      const pointUnder = [point[0], point[1] + .85, point[2]];
      const vUnder = [valley[0], valley[1] + .85, valley[2]];
      const nUnder = [nextValley[0], nextValley[1] + .85, nextValley[2]];
      face([valley, point, pointUnder, vUnder], edge);
      face([point, nextValley, nUnder, pointUnder], edge);
      face([vUnder, pointUnder, center], under);
      face([pointUnder, nUnder, center], under);
    }
  });

  // A brass paper star made from two puffed, faceted five-point shells.
  const starY = -173;
  const starR = 23;
  const turn = -.18;
  const vertex = (x, y, z) => [
    x * Math.cos(turn) + z * Math.sin(turn), y,
    z * Math.cos(turn) - x * Math.sin(turn)
  ];
  const outline = Array.from({length: 10}, (_, i) => {
    const angle = i * Math.PI / 5 - Math.PI / 2;
    const r = i % 2 === 0 ? starR : starR * .43;
    return vertex(Math.cos(angle) * r, starY + Math.sin(angle) * r, 0);
  });
  for (const sign of [-1, 1]) {
    const hub = vertex(0, starY, sign * 8.5);
    for (let i = 0; i < 10; i++) {
      const tone = sign === 1 ? ['#e9be70', '#bd894b'] : ['#d9a459', '#f3ce88'];
      face([hub, outline[i], outline[(i + 1) % 10]], tone[i % 2]);
    }
  }
  frustum(-161, 1.8, -148, 2, 6, brass);
  return faces;
}

// A gingerbread centrepiece, assembled from six-point biscuits and royal icing.
function makeGingerbreadTree() {
  const polygons = [];
  const tau = Math.PI * 2;
  const polar = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];
  const lerp = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
  const add = (v, fill) => polygons.push({v, fill});
  const mul = (p, s, y) => [p[0] * s, y, p[2] * s];
  function shade(hex, f) {
    return '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f)).toString(16).padStart(2, '0')).join('');
  }
  // Only the visible cap is needed on a candy pressed into icing.
  function dragee(center, r, color) {
    const cap = [center[0], center[1] - r * .95, center[2]];
    const rings = [0, .68].map(h => Array.from({length: 6}, (_, i) => {
      const p = polar(r * (h ? .70 : 1), -r * h, i * tau / 6);
      return p.map((n, k) => n + center[k]);
    }));
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      const light = Math.cos(tau * i / 6 + .6);
      add([rings[0][i], rings[0][j], rings[1][j], rings[1][i]], shade(color, .83 + light * .15));
      add([rings[1][i], rings[1][j], cap], shade(color, 1.09 + light * .09));
    }
  }
  function plug(y, height, radius) {
    for (let i = 0; i < 12; i++) {
      const a = i * tau / 12, b = (i + 1) * tau / 12;
      add([polar(radius, y, a), polar(radius, y, b), polar(radius * .86, y + height, b), polar(radius * .86, y + height, a)], shade('#be7844', .86 + .14 * Math.cos(a)));
    }
  }
  const colors = ['#c72b3b', '#f9ce67', '#439c85', '#f6abb8', '#c72b3b', '#78b6a1'];
  for (let level = 0; level < 9; level++) {
    const y = 160 - level * 38;
    const radius = 136 - level * 12.7;
    const phase = .25 + level * .30;
    const thickness = 16 - level * .68;
    plug(y + thickness - 1, level ? 40 - thickness : 30 - thickness, radius * .33);
    const corners = Array.from({length: 12}, (_, i) => polar(radius * (i % 2 ? .61 : 1), y, phase + i * tau / 12));
    // Chamfer the tips for a baked, slightly rounded star silhouette.
    const rim = corners.flatMap((p, i) => [
      lerp(p, corners[(i + 11) % 12], .076), lerp(p, corners[(i + 1) % 12], .076)
    ]);
    for (let i = 0; i < rim.length; i++) {
      const p = rim[i], q = rim[(i + 1) % rim.length];
      const sideLight = .9 + .12 * Math.cos(Math.atan2(p[2], p[0]) + .6);
      const ringPoint = (v, s, h) => mul(v, s, y + h);
      function band(s1, h1, s2, h2, color) {
        add([ringPoint(p,s1,h1), ringPoint(q,s1,h1), ringPoint(q,s2,h2), ringPoint(p,s2,h2)], color);
      }
      add([[0, y, 0], ringPoint(p,.68,0), ringPoint(q,.68,0)], '#cc8346');
      band(.68, 0, .86, 0, '#cf894b');
      band(.86, 0, .91, -1.8, '#fff1d5');
      band(.91, -1.8, .947, .2, '#eac9a7');
      band(.947, .2, .99, 1.3, '#d79857');
      band(.99, 1.3, 1, 4, shade('#c1844d',sideLight));
      band(1, 4, .994, thickness - 2.5, shade('#a96032',sideLight));
      band(.994, thickness - 2.5, .968, thickness, shade('#90522c',sideLight));
      add([ringPoint(p,.968,thickness), ringPoint(q,.968,thickness), [0,y+thickness,0]], '#86502d');
    }
    for (let arm = 0; arm < 6; arm++) {
      const a = phase + arm * tau / 6;
      const size = 2.8 + radius * .028;
      dragee(polar(radius * .79, y - .7, a), size, colors[(arm + level) % colors.length]);
      // Small icing pearls frame each larger candy.
      for (const side of [-1, 1])
        dragee(polar(radius * .67, y - .2, a + .105 * side), size * .38, '#fff0d5');
    }
  }
  // A standing peppermint sweet; twisted red stripes wrap over both faces.
  plug(-174, 32, 3.1);
  const sweetRadius = 19, cy = -181, n = 30;
  const sweet = (r, a, z) => [r * Math.cos(a), cy + r * Math.sin(a), z];
  for (let i = 0; i < n; i++) {
    const a = i * tau / n, b = (i + 1) * tau / n;
    const color = i % 5 < 2 ? '#c9364f' : '#fff1d9';
    add([sweet(sweetRadius,a,3), sweet(sweetRadius,b,3), sweet(sweetRadius,b,-3), sweet(sweetRadius,a,-3)], shade(color,.88));
    for (const side of [-1, 1]) {
      const c = sweet(sweetRadius * .52, a + .47, 4.5 * side);
      const d = sweet(sweetRadius * .52, b + .47, 4.5 * side);
      add([sweet(sweetRadius,a,3 * side), sweet(sweetRadius,b,3 * side), d,c], color);
      add([c,d,[0,cy,5 * side]], color);
    }
  }
  return polygons;
}

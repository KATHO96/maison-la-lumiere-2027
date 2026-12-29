/* 112 petites ampoules, toujours les mêmes, qui forment 2026, 3, 2, 1, 2027 puis la couronne du logo. */
window.Chiffres = (() => {
  const N = 112, T = CARTE.temps, PI = Math.PI;
  const arc = (x, y, rx, ry, a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * PI; return [x + rx * Math.cos(t), y + ry * Math.sin(t)]; });
  const D = {                                       // tracé des chiffres dans une case 1 × 1,55
    0: arc(.5, .775, .46, .74, -.5, 1.5, 70),
    1: [[.24, .34], [.6, .05], [.6, 1.5]],
    2: [...arc(.5, .47, .44, .43, 1.06, 2.14), [.04, 1.5], [.97, 1.5]],
    3: [...arc(.47, .42, .41, .38, 1.12, 2.46), ...arc(.47, 1.13, .47, .39, 1.54, 2.9)],
    6: [[.84, .08], [.6, .2], [.38, .4], [.19, .65], [.08, .9], ...arc(.5, 1.07, .45, .44, 1, 2.93, 50)],
    7: [[.03, .06], [.97, .06], [.36, 1.5]]
  };
  function echantillon(p, n, decale = 0) {          // n points régulièrement espacés le long du tracé
    const s = [0]; for (let i = 1; i < p.length; i++) s[i] = s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    const r = [], ferme = Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < .02; let j = 1;
    for (let i = 0; i < n; i++) {
      const d = s.at(-1) * i / (ferme ? n : n - 1); while (j < p.length - 1 && s[j] < d) j++;
      const k = (d - s[j - 1]) / (s[j] - s[j - 1]), dx = p[j][0] - p[j - 1][0], dy = p[j][1] - p[j - 1][1], l = Math.hypot(dx, dy);
      r.push([p[j - 1][0] + dx * k - dy / l * decale, p[j - 1][1] + dy * k + dx / l * decale]);
    } return r;
  }
  const boite = id => document.getElementById(id).getBoundingClientRect();
  const nombre = (id, txt) => {
    const b = boite(id), e = Math.min(b.width / 4.9, b.height / 1.6), x0 = b.left + b.width / 2 - 2.42 * e, y0 = b.top + b.height / 2 - .775 * e;
    return [...txt].flatMap((c, i) => echantillon(D[c], N / 4).map(p => [x0 + (p[0] + i * 1.28) * e, y0 + p[1] * e, e * .05]));
  };
  const seul = (id, c) => {
    const b = boite(id), e = Math.min(b.height / 1.6, b.width / 2) * 1.12, x0 = b.left + b.width / 2 - e / 2, y0 = b.top + b.height / 2 - .775 * e;
    return [-.055, .055].flatMap(d => echantillon(D[c], N / 2, d)).map(p => [x0 + p[0] * e, y0 + p[1] * e, e * .028]);
  };
  const h = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  let E = [];
  function placer() {                               // à refaire quand l'écran change de taille
    const g = document.getElementById('c6'), b = boite('c6'), R = g.offsetWidth / 2, cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const ronde = Array.from({ length: N }, (_, i) => { const a = i * 2 / N * 2 * PI, r = R + (i < N / 2 ? 11 : 23), f = i < N / 2 ? 0 : 2 * PI / N; return [cx + r * Math.cos(a + f), cy + r * Math.sin(a + f), Math.max(2, R * .017)]; });
    E = [
      { a: T.lumiere + .45, d: 2, p: nombre('c3', '2026') },
      { a: T.passage - .45, d: .9, p: nombre('c4', '2026') },
      { a: T.trois - .32, d: .3, p: seul('c4', '3') }, { a: T.deux - .3, d: .28, p: seul('c4', '2') }, { a: T.un - .3, d: .28, p: seul('c4', '1') },
      { a: T.annee - .42, d: .4, p: nombre('c4', '2027') },
      { a: T.voeux - .5, d: .9, p: nombre('c5', '2027') },
      { a: T.signature - .15, d: 1.3, p: ronde }
    ];
  }
  const doux = u => u < .5 ? 4 * u * u * u : 1 - (2 - 2 * u) ** 3 / 2, borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  function eclat(i, t, tau) {                       // 0 = éteinte, 1 = allumée, > 1 = éclair
    const vie = .86 + .14 * Math.sin(tau * 3 + i * 2.4), ordre = h(i + 50);
    if (t < T.passage + .5) return vie;
    if (t < T.trois - .1) { const u = t - (T.passage + .5 + ordre * 2.05); return u < 0 ? vie : u < .12 ? 1.5 : 0; }
    if (t < T.annee) { const u = (t - T.trois + 1) % 1; return t < T.trois || u > .66 ? 0 : 1.5 - u * .7; }
    const u = t - T.annee - Math.abs(i - N / 2) / N * .5; if (u < 0) return 0;
    if (t > T.signature + 1.2) return .62 + .6 * Math.max(0, Math.sin(tau * 2.4 - (i % (N / 2)) * 8 * PI / N * 2)) ** 3;
    return vie + .8 * Math.exp(-u * 2.5);
  }
  function dessiner(c, t, tau, src, halo) {
    if (t < E[0].a) return;
    for (let i = 0; i < N; i++) {
      let k = 0; const ret = h(i) * .35; while (k < E.length - 1 && t >= E[k + 1].a) k++;
      const e = E[k], q = e.p[i], u = borne((t - e.a - ret * e.d) / (e.d * .65)), m = doux(u);
      if (k === 0 && u <= 0) continue;
      const a = k ? E[k - 1].p[i] : [src.x, src.y, 1], dx = q[0] - a[0], dy = q[1] - a[1], v = Math.sin(u * PI) * (k ? .1 : .34) * (h(i + 9) - .5) * 2;
      const x = a[0] + dx * m - dy * v, y = a[1] + dy * m + dx * v, r = a[2] + (q[2] - a[2]) * m, l = eclat(i, t, tau);
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      if (l < 1) { c.fillStyle = '#13294f'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = .8; c.strokeStyle = '#6d86b3'; c.stroke(); c.fillStyle = '#b9cbea'; c.fillRect(x - r * .45, y - r * .5, r * .4, r * .4); }
      if (l > 0) {
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = borne(l * .62); const R = r * (4.2 + l * 1.2); c.drawImage(halo, x - R, y - R, 2 * R, 2 * R);
        c.globalAlpha = borne(l); c.fillStyle = l > 1.1 ? '#fffbe8' : '#ffe6a3'; c.beginPath(); c.arc(x, y, r * .92, 0, 7); c.fill();
      }
    }
  }
  return { placer, dessiner };
})();

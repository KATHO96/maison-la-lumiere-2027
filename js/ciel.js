/* Poussière d'or, rayons, feux d'artifice et confettis. Tout est calculé à partir du temps :
   on peut donc mettre en pause, passer ou revenir sans rien dérégler. */
window.Ciel = (() => {
  const T = CARTE.temps, h = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
  function halo(coul) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); coul.forEach(([p, v]) => g.addColorStop(p, v)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; }
  const haloOr = halo([[0, 'rgba(255,236,178,1)'], [.14, 'rgba(255,205,92,.72)'], [.4, 'rgba(253,165,20,.2)'], [1, 'rgba(253,140,0,0)']]);
  // rayons doux
  const rayons = document.createElement('canvas'); rayons.width = rayons.height = 512;
  { const x = rayons.getContext('2d'); x.translate(256, 256);
    for (let i = 0; i < 46; i++) { const a = h(i, 3) * 7, l = .012 + h(i, 4) * .05, r = 150 + h(i, 5) * 106, g = x.createRadialGradient(0, 0, 20, 0, 0, r); g.addColorStop(0, 'rgba(255,210,110,.26)'); g.addColorStop(1, 'rgba(255,190,60,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, r, a - l, a + l); x.fill(); } }

  function poussiere(c, W, H, tau, n, force) {
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const p = h(i, 1), x = ((h(i, 2) * W + Math.sin(tau * .22 + i) * 26 + tau * (h(i, 6) - .5) * 9) % W + W) % W, y = H - ((h(i, 7) * H + tau * (5 + p * 12)) % H), r = 1.6 + p * p * 7;
      c.globalAlpha = (.18 + .5 * p) * (.5 + .5 * Math.sin(tau * (.6 + p) + i * 9)) * force; c.drawImage(haloOr, x - r, y - r, r * 2, r * 2);
    }
  }
  function rayonner(c, x, y, r, tau, a) {
    if (a <= 0) return; c.globalCompositeOperation = 'lighter'; c.globalAlpha = a;
    for (const s of [1, -1]) { c.save(); c.translate(x, y); c.rotate(tau * .05 * s + s); c.drawImage(rayons, -r, -r, 2 * r, 2 * r); c.restore(); }
  }
  // éclats qui jaillissent quand l'ampoule s'allume
  function etincelles(c, t, x, y, n, R) {
    const u = t - T.lumiere; if (u < 0 || u > 2.4) return; c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const a = h(i, 11) * 6.283, v = (.25 + h(i, 12)) * R, d = v * (1 - Math.exp(-u * 2.4)), r = (2 + h(i, 13) * 5) * (1 - u / 2.4); c.globalAlpha = Math.max(0, (1 - u / 2.4)) * (.6 + .4 * Math.sin(u * 22 + i)); const X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d + u * u * 26; c.drawImage(haloOr, X - r * 2, Y - r * 2, r * 4, r * 4); }
  }
  // [instant, x, y, taille] : x et y en fraction d'écran
  const F = [[0, .5, .3, 1.25], [.35, .2, .2, .8], [.7, .82, .24, .9], [1.15, .33, .13, .8], [1.4, .7, .5, .75], [1.75, .12, .42, .7], [2.2, .6, .14, 1], [2.7, .88, .4, .7], [3.1, .2, .16, .8], [4.4, .85, .14, .7], [6.3, .13, .2, .7], [8.4, .88, .2, .6], [11.2, .14, .14, .6], [14.6, .84, .14, .65]];
  const teinte = ['255,196,48', '255,226,150', '255,168,24', '255,248,226'];
  function feux(c, t, W, H, n) {
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; const S = Math.min(W * 1.25, H * .85, 860);
    F.forEach(([d, fx, fy, s], k) => {
      const u = t - T.annee - d; if (u < 0 || u > 2.1) return; const vie = 1 - u / 2.1, x = fx * W, y = fy * H;
      if (u < .3) { const r = S * .34 * s; c.globalAlpha = (1 - u / .3) * .7; c.drawImage(haloOr, x - r, y - r, 2 * r, 2 * r); }
      const pos = (i, v) => { const a = i / n * 6.283 * 2 + k, vit = S * .36 * s * (i % 2 ? 1 : .62) * (.86 + h(i, k) * .28), e = vit * (1 - Math.exp(-2.6 * v)); return [x + Math.cos(a) * e, y + Math.sin(a) * e + 46 * v * v]; };
      for (let i = 0; i < n; i++) {
        if (vie < .45 && h(i, k + Math.floor(t * 14)) < .45) continue;     // scintillement en fin de course
        const [x1, y1] = pos(i, u), [x0, y0] = pos(i, Math.max(0, u - .14));
        c.globalAlpha = Math.min(1, vie * 1.5); c.lineWidth = 1 + 1.5 * vie * s; c.strokeStyle = `rgb(${teinte[(i + k) % 4]})`;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      }
    });
  }
  const papier = ['#fdb801', '#ffffff', '#ffd35c', '#4f86dd', '#fdb801'];
  function confettis(c, t, W, H, n) {
    const u0 = t - T.voeux + .6; if (u0 < 0 || u0 > 13) return; c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < n; i++) {
      const u = u0 - h(i, 21) * 3.6; if (u < 0) continue; const y = -20 + u * (H * .13 + h(i, 22) * H * .1); if (y > H + 20) continue;
      const x = h(i, 23) * W + Math.sin(u * 1.5 + i) * 24, s = 4 + h(i, 24) * 5;
      c.save(); c.translate(x, y); c.rotate(u * (h(i, 25) - .5) * 5 + i); c.scale(1, Math.cos(u * (3 + h(i, 26) * 4))); c.globalAlpha = .85; c.fillStyle = papier[i % 5]; c.fillRect(-s / 2, -s * .8, s, s * 1.6); c.restore();
    }
  }
  return { haloOr, poussiere, rayonner, etincelles, feux, confettis };
})();

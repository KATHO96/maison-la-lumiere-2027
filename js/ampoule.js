/* Grande ampoule. Le verre et la douille sont une image de synthèse 3D (images/ampoule-3d.webp) ;
   le filament est calculé ici en vraie 3D, il tourne donc derrière le verre quand l'ampoule se balance. */
window.Ampoule = (() => {
  const L = 520, H = 880, HAUT = 20;               // taille de l'image, haut de la douille
  const img = new Image(); let chaude = null;
  img.onload = () => {                             // copie teintée : reflets dorés sur le verre et le laiton
    chaude = document.createElement('canvas'); chaude.width = L; chaude.height = H;
    const c = chaude.getContext('2d');
    c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(255,150,35,.62)'; c.fillRect(0, 0, L, H);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(img, 0, 0);
  };
  img.src = 'images/ampoule-3d.webp';

  // Filament « cage » : huit boucles entre deux couronnes, tenues par une tige centrale
  const fil = [], bras = [[[0, 0, -.9], [0, 0, -1.98]]];
  for (let i = 0; i <= 16; i++) {
    const a = i / 16 * Math.PI * 1.86, bas = i % 2;
    fil.push([Math.cos(a) * (bas ? .36 : .22), Math.sin(a) * (bas ? .36 : .22), bas ? -1.96 : -1.14]);
    bras.push([[0, 0, bas ? -1.98 : -1.02], fil[i]]);
  }
  const proj = (p, s, c) => {                      // même caméra que l'image de synthèse
    const x = p[0] * c - p[1] * s, y = p[0] * s + p[1] * c, k = 2078 / (10.6 + y);
    return [L / 2 + x * k, H / 2 - (p[2] + .58) * k];
  };
  const trace = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  const melange = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));

  /* o : {x, y (haut de la douille au repos), h (hauteur), angle, tour, I (intensité 0..1.3), alpha} ; renvoie le centre du verre */
  function dessiner(c, o, halo) {
    if (!img.naturalWidth || o.alpha <= 0) return null;
    const e = o.h / (H - HAUT), I = o.I, fil3 = o.y + 60;
    c.save(); c.globalAlpha = o.alpha;
    c.translate(o.x, -60); c.rotate(o.angle);
    // câble textile
    c.lineWidth = 4.5; c.strokeStyle = '#0a1326'; c.beginPath(); c.moveTo(0, -80); c.lineTo(0, fil3 + 3); c.stroke();
    c.lineWidth = 1.2; c.strokeStyle = `rgba(${150 + 90 * Math.min(I, 1)},${165},${200 - 90 * Math.min(I, 1)},.55)`; c.beginPath(); c.moveTo(-1.2, -80); c.lineTo(-1.2, fil3); c.stroke();
    c.translate(-L / 2 * e, fil3 - HAUT * e); c.scale(e, e);
    const s = Math.sin(o.tour), k = Math.cos(o.tour), P = fil.map(p => proj(p, s, k));
    c.lineCap = c.lineJoin = 'round';
    if (I > .01) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.alpha * Math.min(1, I * .8); c.drawImage(halo, L / 2 - 330, 640 - 330, 660, 660); c.globalCompositeOperation = 'source-over'; c.globalAlpha = o.alpha; }
    c.lineWidth = 2; c.strokeStyle = '#8c93a6'; bras.forEach(b => trace(c, b.map(p => proj(p, s, k))));
    const f = Math.min(I, 1), t = f < .3 ? melange([176, 160, 140], [255, 84, 10], f / .3) : melange([255, 84, 10], [255, 240, 196], (f - .3) / .7);
    c.lineWidth = 3.4; c.strokeStyle = `rgb(${t})`; trace(c, P);
    c.drawImage(img, 0, 0, L, H);
    if (I > .01) {
      c.globalCompositeOperation = 'lighter';
      if (chaude) { c.globalAlpha = o.alpha * Math.min(1, I); c.drawImage(chaude, 0, 0); }
      c.strokeStyle = `rgb(${t})`;
      for (const [w, a] of [[26, .10], [14, .2], [7, .45], [3, 1]]) { c.lineWidth = w; c.globalAlpha = o.alpha * a * Math.min(1, I); trace(c, P); }
      c.globalAlpha = o.alpha * Math.min(1, I * I * .85); c.drawImage(halo, L / 2 - 420, 640 - 420, 840, 840);
    }
    c.restore();
    const d = fil3 + (640 - HAUT) * e;
    return { x: o.x - Math.sin(o.angle) * d, y: -60 + Math.cos(o.angle) * d, r: 195 * e };
  }
  return { dessiner, image: img };
})();

/* Musique et bruit d'interrupteur. La musique se télécharge en arrière-plan : l'animation
   n'attend jamais, et si la connexion est lente la musique rejoint l'image au bon moment. */
window.Son = (() => {
  const a = new Audio(), MUET = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
  let url = null, charge = false, voulu = false, position = () => 0, ctx = null;
  a.preload = 'auto';
  const jouer = () => { const p = a.play(); if (p) p.catch(() => {}); };
  function brancher() {
    if (!url || charge) return; charge = true; a.src = url;
    a.addEventListener('loadedmetadata', () => { a.currentTime = Math.min(position(), a.duration - .1 || 0); }, { once: true });
    if (voulu) jouer(); else a.load();
  }
  function precharger() {
    fetch(CARTE.musique).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { url = URL.createObjectURL(b); }).catch(() => { url = CARTE.musique; }).then(brancher);
  }
  function clic() {                                  // deux petits chocs, comme un interrupteur mural
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
      const n = ctx.sampleRate * .09 | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), r = ctx.sampleRate;
      for (let i = 0; i < n; i++) { const t = i / r, t2 = t - .034; d[i] = ((Math.random() * 2 - 1) * .5 + Math.sin(t * 13800)) * Math.exp(-t * 520) * .5 + (t2 > 0 ? ((Math.random() * 2 - 1) * .5 + Math.sin(t2 * 7900) + .8 * Math.sin(t2 * 1500)) * Math.exp(-t2 * 260) * .6 : 0); }
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = a.muted ? 0 : .7; s.connect(g).connect(ctx.destination); s.start();
    } catch (e) { /* pas de son : la carte continue */ }
  }
  function note(f, d = .5) {                         // note douce, pour les petits jeux
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); if (a.muted) return;
      const t = ctx.currentTime; [[1, .22], [2, .07], [3, .02]].forEach(([k, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + d); });
    } catch (e) { /* jeu sans son */ }
  }
  return {
    precharger, clic, note,
    /* À appeler pendant le toucher : les téléphones n'autorisent le son qu'à ce moment. */
    demarrer(pos) { position = pos; voulu = true; if (charge) { a.currentTime = 0; } else a.src = MUET; jouer(); },
    aller(t) { if (charge && a.duration) { if (t < a.duration) { a.currentTime = t; if (voulu) jouer(); } else a.pause(); } },
    pause() { voulu = false; a.pause(); },
    reprendre() { voulu = true; if (!a.ended) jouer(); },
    couper(m) { a.muted = m; },
    temps: () => charge && !a.paused && !a.seeking && a.readyState > 2 ? a.currentTime : null
  };
})();

/* Chef d'orchestre : une seule horloge (t, en secondes depuis l'allumage) pilote images, textes et musique. */
(() => {
  const $ = i => document.getElementById(i), T = CARTE.temps, corps = document.body, toile = $('toile'), c = toile.getContext('2d');
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W, H, dpr, qualite = 1, t = -1, tau = 0, pause = false, fini = false, avant = 0, lent = 0, images = 0;
  let px = 0, vise = 0, boite = { y: 100, h: 300, x: 0 };

  corps.classList.toggle('avec-jeu', CARTE.extensions.length > 0);

  /* --- Prénom : ?nom=Jacques (ou ?prenom=Jacques) --- */
  const q = new URLSearchParams(location.search);
  const nom = (q.get('nom') || q.get('prenom') || '').replace(/[<>{}\\\u0000-\u001f\u202a-\u202e]/g, '').trim().slice(0, 30);
  if (nom) { $('bonjour').textContent = 'Bonjour ' + nom + ' !'; $('annonce').textContent = 'MAISON LA LUMIÈRE a préparé une surprise spécialement pour vous.'; }

  /* --- Textes découpés mot par mot --- */
  document.querySelectorAll('.pages h2,.pages p').forEach(p => {
    let i = 0; const lire = p.previousElementSibling ? 9 : 0;
    const couper = n => [...n.childNodes].forEach(k => {
      if (k.nodeType !== 3) return couper(k);
      const f = document.createDocumentFragment();
      k.textContent.split(/( )/).forEach(m => { if (m === ' ' || !m) return f.append(m); if (/^[!?]$/.test(m)) { f.lastElementChild.append('\u00a0' + m); f.lastChild !== f.lastElementChild && f.lastChild.remove(); return; } const s = document.createElement('span'); s.className = 'm'; s.style.setProperty('--i', lire + i++); s.textContent = m; f.append(s); });
      k.replaceWith(f);
    }); couper(p);
  });
  const minutes = [...document.querySelectorAll('[data-t]')].map(e => { const [a, b] = e.dataset.t.split('-').map(Number); return { e, a, b: b || Infinity }; });
  const sauts = [T.merci, T.passage, T.annee, T.voeux, T.signature];

  function mesurer() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2) * qualite;
    toile.width = W * dpr; toile.height = H * dpr;
    const paysage = H < 480 && W > H, zone = paysage ? H * .94 : $('s1').querySelector('.invite').offsetTop - 14;
    const h = Math.min(zone * .8, W * 1.05, 470); boite = { x: paysage ? W * .25 : W / 2, y: zone - h - 6, h };
    Chiffres.placer(); fond();
  }

  /* --- Intensité du filament : il hésite, rougit, puis s'embrase --- */
  const I = [[0, 0], [.22, 0], [.3, .2], [.42, .05], [.68, .06], [.76, .34], [.9, .1], [1.05, .42], [1.2, .16], [1.4, .55], [1.5, .3], [1.64, .7], [1.76, .42], [1.9, .6], [2, 1.35], [2.5, 1.05], [3, 1]];
  function filament(t) { if (t <= 0) return 0; for (let i = 1; i < I.length; i++) if (t < I[i][0]) { const [a, x] = I[i - 1], [b, y] = I[i]; return x + (y - x) * (t - a) / (b - a); } return 1; }
  const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), rampe = (t, a, b) => borne((t - a) / (b - a));
  function ambiance(t) {                             // lumière dorée sur tout l'écran
    if (t < 0) return 0; if (t < T.lumiere) return filament(t) * .22;
    const eclair = calme ? 0 : .75 * Math.exp(-(t - T.lumiere) * 1.7);
    if (t < T.passage) return Math.min(.95, .4 + eclair) - .1 * rampe(t, 3.4, 5);
    if (t < T.annee) return .2 * (1 - rampe(t, T.passage + .4, T.trois - .3));
    return Math.min(.95, .2 + (calme ? 0 : .8 * Math.exp(-(t - T.annee) * 1.9)) + .22 * rampe(t, T.signature, T.signature + 1.2));
  }

  function dessiner() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    const n = qualite < 1 ? .55 : 1, S = Math.max(W, H);
    Ciel.poussiere(c, W, H, tau, 46 * n | 0, t < 0 ? .8 : 1);
    // grande ampoule : au repos, puis elle remonte dans son câble
    const monte = rampe(t, T.lumiere + 1.1, T.merci + .3), e = monte * monte * (3 - 2 * monte), balance = calme ? 0 : 1;
    px += (vise - px) * .05;
    const coup = t >= 0 ? .055 * Math.exp(-t * 1.1) * Math.sin(t * 5) : 0;
    const angle = balance * (.034 * Math.sin(tau * 1.25) + .008 * Math.sin(tau * 2.1 + 1)) + coup, tour = .5 + balance * .55 * Math.sin(tau * .62) + px * .6;
    const lum = filament(t);
    let src = { x: boite.x, y: boite.y + boite.h * .7 };
    if (e < 1) {
      const dy = -e * (boite.y + boite.h + 90);
      if (t > 1.9) Ciel.rayonner(c, boite.x, src.y + dy, S * .62, tau, .8 * rampe(t, 1.9, 2.2) * (1 - e));
      const p = Ampoule.dessiner(c, { x: boite.x, y: boite.y + dy, h: boite.h, angle, tour, I: lum, alpha: 1 }, Ciel.haloOr);
      if (p && monte <= 0) src = p;
      if (t >= 0) Ciel.etincelles(c, t, src.x, src.y + dy, 80 * n | 0, S * .5);
    }
    if (t > T.annee) { Ciel.feux(c, t, W, H, 64 * n | 0); Ciel.confettis(c, t, W, H, 90 * n | 0); }
    if (t > T.signature) { const g = $('c6').getBoundingClientRect(); Ciel.rayonner(c, g.left + g.width / 2, g.top + g.height / 2, Math.min(S * .7, 620), tau, .85 * rampe(t, T.signature + .3, T.signature + 1.4)); }
    if (t >= 0) Chiffres.dessiner(c, t, tau, src, Ciel.haloOr);
    fond(); $('lueur').style.opacity = ambiance(t).toFixed(3);
  }
  function fond() {                                  // la lueur part de l'ampoule, puis du chiffre
     $('lueur').style.setProperty('--ly', (t < T.merci ? (boite.y + boite.h * .7) / H * 100 : 30) + '%'); }

  function textes() {
    minutes.forEach(m => m.e.classList.toggle('vu', t >= m.a && t < m.b));
    $('s1').classList.toggle('vu', t < 0);
    corps.classList.toggle('allume', t >= T.lumiere); corps.classList.toggle('joue', t >= 0 && t < T.signature); corps.classList.toggle('fin', t >= T.signature);
    $('avance').style.transform = `scaleX(${borne(t / T.signature)})`;
    $('aide').style.visibility = t >= T.merci && t < T.signature ? 'visible' : 'hidden';
    if (!fini && t >= T.fin) { fini = true; terminer(); }
  }

  function image(m) {
    const dt = Math.min(.1, (m - avant) / 1000 || 0); avant = m;
    if (!pause) { tau += dt; if (t >= 0) { t += dt; const s = Son.temps(); if (s !== null) { const ecart = s - t; t += Math.abs(ecart) > .4 ? ecart : ecart * .06; } } }
    textes(); dessiner();
    // téléphone modeste : on allège le dessin plutôt que de saccader
    if (!pause && dt < .1) { lent += dt; if (++images === 50) { if (lent / images > .03 && qualite === 1) { qualite = .7; mesurer(); } images = lent = 0; } }
    requestAnimationFrame(image);
  }

  /* --- Commandes --- */
  function allumer() {
    if (t >= 0) return; t = 0; fini = false; pause = false;
    Son.clic(); Son.demarrer(() => Math.max(0, t)); if (navigator.vibrate) navigator.vibrate(14);
  }
  function aller(x) { t = x; pause = false; Son.aller(x); }
  $('ampoule').onclick = allumer;
  $('passer').onclick = () => aller(sauts.find(s => s > t + .3) ?? T.signature);
  $('revoir').onclick = () => { Son.pause(); t = -1; fini = false; $('s6').scrollTop = 0; };
  $('son').onclick = () => { const on = $('son').getAttribute('aria-pressed') !== 'true'; $('son').setAttribute('aria-pressed', on); $('son').setAttribute('aria-label', on ? 'Couper la musique' : 'Remettre la musique'); Son.couper(!on); };

  // Maintenir l'écran = pause, comme pour un statut WhatsApp
  let attente; const arreter = () => { if (t >= 0 && t < T.signature && !pause) { pause = true; Son.pause(); } }, reprendre = () => { clearTimeout(attente); if (pause) { pause = false; Son.reprendre(); } };
  addEventListener('pointerdown', e => { if (!e.target.closest('button,a')) attente = setTimeout(arreter, 180); });
  addEventListener('pointerup', reprendre); addEventListener('pointercancel', reprendre);
  addEventListener('contextmenu', e => { if (t >= 0 && t < T.signature) e.preventDefault(); });
  addEventListener('keydown', e => { if (e.code === 'Space' && !e.target.closest('button,a') && !e.repeat) { e.preventDefault(); pause ? reprendre() : arreter(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (t >= 0) { pause = true; Son.pause(); } } else reprendre(); });
  addEventListener('pointermove', e => { vise = (e.clientX / W - .5) * 2; });
  addEventListener('resize', mesurer);

  /* --- WhatsApp et partage (sans le prénom : le proche reçoit la version générale) --- */
  const adresse = location.origin + location.pathname, texte = CARTE.messagePartage;
  $('whatsapp').href = `https://wa.me/${CARTE.whatsapp}?text=${encodeURIComponent(CARTE.messageContact)}`;
  $('partager').href = `https://wa.me/?text=${encodeURIComponent(texte + '\n' + adresse)}`;
  $('partager').onclick = e => {
    if (!navigator.share) return; e.preventDefault();
    navigator.share({ title: 'Bonne année 2027', text: texte, url: adresse }).catch(x => { if (x.name !== 'AbortError') open($('partager').href, '_blank', 'noopener'); });
  };

  /* --- Fin de la carte : point d'entrée des futures extensions --- */
  let modules = null;
  async function terminer() {
    const api = { nom, zone: $('extension'), config: CARTE, revoir: () => $('revoir').click() };
    dispatchEvent(new CustomEvent('carte:fin', { detail: api }));
    try { modules = modules || await Promise.all(CARTE.extensions.map(f => import(new URL(f, document.baseURI)))); modules.forEach(m => m.demarrer(api)); } catch (e) { console.warn('Extension non chargée', e); }
  }

  window.Carte = { aller, figer(x) { t = x; pause = true; }, get t() { return t; } };   // pratique pour les essais
  mesurer(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(mesurer);
  if (document.readyState === 'complete') Son.precharger(); else addEventListener('load', () => { mesurer(); Son.precharger(); });
  // les photos de produits ne se chargent qu'après l'ampoule : ouverture plus rapide
  addEventListener('load', () => document.querySelectorAll('[data-src]').forEach(i => { i.src = i.dataset.src; }));
  requestAnimationFrame(image);
})();

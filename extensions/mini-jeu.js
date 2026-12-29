/* Quatre petits jeux notés sur 25, une note globale sur 100, puis un code au nom du client à envoyer au patron.
   Réglages (numéro du patron, textes, date limite) : bloc « jeu » de js/config.js.
   Chargés seulement quand la carte est terminée. Pour tout retirer : extensions: [] dans js/config.js. */
import courant from './jeux/courant.js';
import memoire from './jeux/memoire.js';
import reflexes from './jeux/reflexes.js';
import quiz from './jeux/quiz.js';
import { ampoule } from './jeux/ampoule.js';
import { creer } from './jeux/code.js';
const JEUX = [courant, memoire, reflexes, quiz], MAX = 25 * JEUX.length, R = CARTE.jeu, CLE = 'lumiere-2027-jeux' + (R.essai ? '-essai' : '');
const VOEUX = [                                       // la récompense : un vœu tiré au hasard
  'Que votre maison ne manque jamais de lumière, ni de rires.',
  'Que chaque porte que vous ouvrez en 2027 donne sur une bonne nouvelle.',
  'Que vos projets s’allument l’un après l’autre, comme ces ampoules.',
  'Que la paix et la santé éclairent chacune de vos journées.',
  'Que votre énergie de 2027 éclaire tous ceux que vous aimez.'
];
const MENTIONS = [[90, 'Excellent'], [75, 'Très bien'], [60, 'Bien'], [0, 'Assez bien']];
const $ = s => ecran.querySelector(s);
let ecran, api, jeu = null, arreter = null, debut = 0, suite = 0, fete = 0, dernier = -1;

/* Points et code restent sur le téléphone du client : { points: {courant: 22, …}, code, nom, note } */
let memo = { points: {} };
try { const m = JSON.parse(localStorage.getItem(CLE)); if (m && m.points) memo = m; } catch (e) { /* navigation privée */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(memo)); } catch (e) { /* rien */ } };
const faits = () => JEUX.filter(j => j.id in memo.points), total = () => Math.round(faits().reduce((s, j) => s + memo.points[j.id], 0) * 100 / MAX);
const mention = n => MENTIONS.find(m => n >= m[0])[1], complet = () => faits().length === JEUX.length;
const termine = () => R.fin && Date.now() > Date.parse(R.fin + 'T23:59:59+02:00');   // heure de Bunia ; après : jeux sans cadeau

export function demarrer(carte) {
  api = carte;
  if (!ecran) construire();
  const z = api.zone; z.hidden = false;
  z.innerHTML = '<button class="b" type="button"></button>'; z.firstChild.textContent = termine() ? 'Quatre petits jeux pour vous amuser' : R.bouton;
  z.firstChild.onclick = () => { ecran.hidden = false; menu(); };
}

function construire() {
  const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('mini-jeu.css', import.meta.url); document.head.append(css);
  ecran = document.createElement('div'); ecran.id = 'jeu'; ecran.hidden = true;
  ecran.setAttribute('role', 'dialog'); ecran.setAttribute('aria-modal', 'true'); ecran.setAttribute('aria-label', 'Petits jeux');
  ecran.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <button class="fermer" type="button" aria-label="Revenir à la carte"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
    <div class="menu">
      <h2>À vous de jouer !</h2>
      <p class="consigne"></p>
      ${JEUX.map((j, i) => `<button class="choix" type="button" data-i="${i}">${ampoule}<span><b>${j.titre}</b>${j.genre}</span><strong></strong></button>`).join('')}
      <button class="b plein bilan" type="button"></button>
    </div>
    <div class="partie" hidden>
      <h2></h2><p class="consigne"></p><p class="etat" aria-live="polite"></p><div class="plateau"></div>
      <button class="b autres" type="button">Choisir un autre jeu</button>
    </div>
    <div class="gain" hidden>
      <h2 class="bravo"></h2><p class="score"></p><p class="points"></p>
      <div class="voeu"><p>Votre vœu lumineux pour 2027</p><p class="lot"></p></div>
      <button class="b plein suivant" type="button"></button>
      <div class="deux"><button class="b encore" type="button">Rejouer</button><button class="b autres" type="button">Voir les jeux</button></div>
    </div>
    <form class="resultat" hidden>
      <h2>Votre résultat</h2>
      <p class="note"><b></b><span></span></p>
      <p class="message"></p>
      <label for="jeu-nom">Votre prénom et votre nom<input id="jeu-nom" maxlength="30" autocomplete="name" required></label>
      <button class="b plein creer" type="submit">Créer mon code</button>
      <div class="ticket"><p class="porteur"></p><p class="code"></p><p class="regles"></p></div>
      <a class="b plein envoyer" target="_blank" rel="noopener">Envoyer mes points au PDG</a>
      <button class="b autres" type="button">Voir les jeux</button>
      <button class="b zero" type="button">Mode essai : tout remettre à zéro</button>
    </form>`;
  document.body.append(ecran);
  $('.fermer').onclick = fermer;
  ecran.querySelectorAll('.autres').forEach(b => { b.onclick = menu; });
  ecran.querySelectorAll('.choix').forEach(b => { b.onclick = () => lancer(JEUX[b.dataset.i]); });
  $('.encore').onclick = () => lancer(jeu); $('.bilan').onclick = resultat;
  $('.suivant').onclick = () => { const j = JEUX.find(j => !(j.id in memo.points)); j ? lancer(j) : resultat(); };
  $('.zero').onclick = () => { memo = { points: {} }; garder(); menu(); };
  $('.resultat').onsubmit = e => {
    e.preventDefault(); const nom = $('#jeu-nom').value.replace(/\s+/g, ' ').trim(); if (!nom || memo.code || !complet() || termine()) return;
    memo.nom = nom; memo.note = total(); memo.detail = JEUX.map(j => [j.titre, memo.points[j.id]]); memo.code = creer(nom, memo.note); garder(); resultat(); feter();
  };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !ecran.hidden) fermer(); });
}
function montrer(nom) {                               // un seul écran à la fois
  if (arreter) arreter(); arreter = null; clearTimeout(suite); fete = 0;
  for (const n of ['menu', 'partie', 'gain', 'resultat']) $('.' + n).hidden = n !== nom; ecran.scrollTop = 0;
}
function fermer() { montrer('menu'); ecran.hidden = true; api.zone.firstChild.focus({ preventScroll: true }); }
function menu() {
  montrer('menu'); const n = faits().length;
  $('.menu .consigne').textContent = memo.code ? 'Votre code est créé. Vous pouvez rejouer pour le plaisir.' : n ? `${total()} points sur 100. Seule votre meilleure partie compte.` : 'Chaque jeu vaut 25 points. ' + (termine() ? 'Combien en aurez-vous sur 100 ?' : 'Terminez les quatre, puis envoyez vos points au PDG.');
  ecran.querySelectorAll('.choix').forEach(b => { const j = JEUX[b.dataset.i], ok = j.id in memo.points; b.classList.toggle('on', ok); b.lastChild.textContent = ok ? `${memo.points[j.id]}/25` : ''; });
  $('.bilan').hidden = !(memo.code || complet()); $('.bilan').textContent = memo.code ? 'Voir mon code' : 'Voir mon résultat';
  $('.choix').focus({ preventScroll: true });
}
function lancer(j) {
  montrer('partie'); jeu = j; $('.partie h2').textContent = j.titre; $('.partie .consigne').textContent = j.consigne;
  const zone = $('.partie').querySelector('.plateau,.quiz'); zone.textContent = ''; zone.className = 'plateau'; debut = performance.now();
  arreter = j.lancer(zone, { etat: t => { $('.etat').textContent = t; }, gagner: points => {
    const s = Math.max(1, Math.round((performance.now() - debut) / 1000)); clearTimeout(suite); suite = setTimeout(() => gagner(s, points), 1300);
  } });
}

/* --- Fin d'un jeu : points et vœu --- */
function gagner(s, points) {
  montrer('gain'); if (!memo.code) { memo.points[jeu.id] = Math.max(points, memo.points[jeu.id] || 0); garder(); }
  let i; do i = Math.floor(Math.random() * VOEUX.length); while (i === dernier); dernier = i;
  const duree = s < 60 ? `${s} seconde${s > 1 ? 's' : ''}` : `${Math.floor(s / 60)} min ${s % 60} s`, reste = JEUX.length - faits().length;
  $('.bravo').textContent = (points >= 15 ? 'Bravo' : 'Bien essayé') + (api.nom ? ` ${api.nom} !` : ' !');
  $('.score').textContent = jeu.reussite(duree, points); $('.points').textContent = `${points} points sur 25`;
  $('.lot').textContent = VOEUX[i];
  $('.suivant').textContent = memo.code ? 'Voir mon code' : reste ? `Jeu suivant (encore ${reste})` : 'Voir mon résultat';
  if (points >= 15) feter();
}

/* --- Résultat global, code et envoi --- */
function resultat() {
  montrer('resultat'); const fait = !!memo.code, note = fait ? memo.note : total(), clos = termine();
  $('.note b').textContent = `${note}/100`; $('.note span').textContent = mention(note);
  $('.message').textContent = clos ? 'La période des cadeaux est terminée. Merci d’avoir joué avec nous !' : fait ? R.invitation : 'Écrivez votre nom pour créer votre code. Votre note sera alors définitive.';
  $('.resultat label').hidden = $('.creer').hidden = fait || clos; $('.ticket').hidden = !fait; $('.envoyer').hidden = !fait || clos; $('.zero').hidden = !R.essai;
  if (!fait) { if (!$('#jeu-nom').value) $('#jeu-nom').value = api.nom; return; }
  const fin = R.fin && new Date(R.fin + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  $('.porteur').textContent = memo.nom; $('.code').textContent = memo.code;
  $('.regles').textContent = [R.essai && 'Code d’essai, sans valeur.', R.conditions, fin && `À envoyer jusqu’au ${fin} inclus.`].filter(Boolean).join(' ');
  $('.envoyer').href = `https://wa.me/${R.whatsapp}?text=${encodeURIComponent(`${R.essai ? '[ESSAI] ' : ''}Bonjour, voici mon résultat aux jeux 2027 de MAISON LA LUMIÈRE, pour l’appréciation du PDG.\n\nNom : ${memo.nom}\nNote : ${note}/100 (${mention(note)})\n${memo.detail.map(([t, p]) => `- ${t} : ${p}/25`).join('\n')}\n\nCode : ${memo.code}`)}`;
}
function feter() {                                    // mêmes feux d'artifice que la carte
  const t = $('canvas'), c = t.getContext('2d'), t0 = performance.now(), n = fete = t0;
  const W = t.width = innerWidth, H = t.height = innerHeight;
  const image = m => { const u = (m - t0) / 1000; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H); if (fete !== n || u > 11) return; Ciel.feux(c, CARTE.temps.annee + u, W, H, 48); Ciel.confettis(c, CARTE.temps.voeux + u - .4, W, H, 60); requestAnimationFrame(image); };
  requestAnimationFrame(image);
}

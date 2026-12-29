/* Jeu 2, mémoire : les ampoules s'allument l'une après l'autre, on refait la même suite.
   Points : 25, moins 4 par erreur (10 au minimum). */
import { ampoule } from './ampoule.js';
const BUT = 5;                                        // longueur de la dernière suite
const LAMPES = [['dorée', '#fdb801', 392], ['blanche', '#ffffff', 494], ['rouge', '#ff5a4d', 587], ['bleue', '#5aa2ff', 784]];
const alea = n => Math.floor(Math.random() * n);

export default {
  id: 'memoire', titre: 'Suivez la lumière', genre: 'Mémoire',
  consigne: 'Regardez les ampoules s’allumer, puis touchez-les dans le même ordre.',
  reussite: () => `Vous avez retenu ${BUT} lumières à la suite.`,
  lancer(zone, { etat, gagner }) {
    zone.classList.add('lampes');
    const suite = [alea(4), alea(4)], attentes = new Set(); let rang = 0, erreurs = 0, ecoute = false;
    const apres = (f, ms) => { const t = setTimeout(() => { attentes.delete(t); f(); }, ms); attentes.add(t); };
    const lampes = LAMPES.map(([nom, couleur], i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lampe'; b.innerHTML = ampoule; b.style.setProperty('--l', couleur); b.setAttribute('aria-label', 'Ampoule ' + nom);
      b.onclick = () => toucher(i); zone.append(b); return b;
    });
    function briller(i, ms) { lampes[i].classList.add('on'); Son.note(LAMPES[i][2], ms / 1000 + .15); apres(() => lampes[i].classList.remove('on'), ms); }
    function montrer() {
      ecoute = false; rang = 0; etat(`Regardez bien : ${suite.length} lumières`);
      suite.forEach((l, k) => apres(() => briller(l, 430), 700 + k * 680));
      apres(() => { ecoute = true; etat(`À vous : 0 sur ${suite.length}`); }, 700 + suite.length * 680);
    }
    function toucher(i) {
      if (!ecoute) return;
      if (i !== suite[rang]) {                        // erreur : on remontre la même suite, sans pénalité
        ecoute = false; erreurs++; Son.note(150, .35); lampes[i].classList.add('rate'); apres(() => lampes[i].classList.remove('rate'), 380); etat('Pas tout à fait. On la regarde encore une fois.'); return apres(montrer, 1300);
      }
      briller(i, 240); rang++; etat(`À vous : ${rang} sur ${suite.length}`); if (rang < suite.length) return;
      ecoute = false;
      if (suite.length === BUT) { etat('Suite complète !'); apres(() => lampes.forEach(l => l.classList.add('on')), 330); zone.classList.add('gagne'); return gagner(Math.max(10, 25 - 4 * erreurs)); }
      let n; do n = alea(4); while (n === suite.at(-1) && n === suite.at(-2)); suite.push(n); etat('Bien vu !'); apres(montrer, 700);
    }
    montrer();
    return () => { ecoute = false; attentes.forEach(clearTimeout); };
  }
};

/* Jeu 3, réflexes : toucher les ampoules pendant qu'elles sont allumées.
   Points : 25, moins 1 par ampoule qui s'éteint avant d'être touchée (10 au minimum). */
import { ampoule } from './ampoule.js';
const BUT = 12;

export default {
  id: 'reflexes', titre: 'Attrapez les lumières', genre: 'Réflexes',
  consigne: `Touchez les ampoules pendant qu’elles sont allumées. Attrapez-en ${BUT}.`,
  reussite: d => `Vous avez attrapé ${BUT} lumières en ${d}.`,
  lancer(zone, { etat, gagner }) {
    zone.classList.add('lampes', 'neuf'); let pris = 0, ratees = 0, actif = -1, minuterie = 0, fini = false;
    const lampes = Array.from({ length: 9 }, (_, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'lampe'; b.innerHTML = ampoule; b.setAttribute('aria-label', 'Ampoule ' + (i + 1));
      // pointerdown : réponse immédiate au doigt ; click : clavier
      b.onpointerdown = () => toucher(i); b.onclick = e => { if (!e.detail) toucher(i); }; zone.append(b); return b;
    });
    function suivante() {
      if (fini) return; if (actif >= 0 && lampes[actif].classList.contains('on')) { ratees++; lampes[actif].classList.remove('on'); }
      let n; do n = Math.floor(Math.random() * 9); while (n === actif); actif = n; lampes[n].classList.add('on');
      minuterie = setTimeout(suivante, 1150 - pris * 35);   // un peu plus vite à chaque prise
    }
    function toucher(i) {
      if (fini || i !== actif) return; clearTimeout(minuterie); lampes[i].classList.remove('on'); pris++; Son.note(392 * 2 ** ([0, 2, 4, 7, 9, 12][pris % 6] / 12), .3);
      etat(`${pris} lumière${pris > 1 ? 's' : ''} sur ${BUT}`);
      if (pris === BUT) { fini = true; lampes.forEach(l => l.classList.add('on')); zone.classList.add('gagne'); return gagner(Math.max(10, 25 - ratees)); }
      minuterie = setTimeout(suivante, 170);
    }
    etat(`0 lumière sur ${BUT}`); minuterie = setTimeout(suivante, 700);
    return () => { fini = true; clearTimeout(minuterie); };
  }
};

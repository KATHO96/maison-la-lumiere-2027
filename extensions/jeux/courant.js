/* Jeu 1, logique : tourner les câbles pour relier l'interrupteur à toutes les ampoules.
   Points : 25 jusqu'à 40 secondes, puis 1 de moins toutes les 5 secondes (10 au minimum). */
const COTE = 4, DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // haut, droite, bas, gauche = bits 1, 2, 4, 8
const alea = n => Math.floor(Math.random() * n), tourner = (b, k) => ((b << (k % 4)) | (b >> (4 - k % 4))) & 15;
let p, outils, debut = 0, cases = [], source = 0, joue = false;

export default {
  id: 'courant', titre: 'Ramenez le courant', genre: 'Logique',
  consigne: 'Touchez les câbles pour les tourner. Reliez l’interrupteur à toutes les ampoules.',
  reussite: d => `Vous avez ramené le courant en ${d}.`,
  lancer(zone, o) { p = zone; outils = o; nouvelle(); return () => { joue = false; }; }
};

/* --- Plateau : un arbre de câbles tiré au hasard, donc toujours une solution --- */
function nouvelle() {
  const N = COTE * COTE; let bits;
  do {
    bits = Array(N).fill(0); source = [5, 6, 9, 10][alea(4)]; const pris = new Set([source]);
    while (pris.size < N) {
      const a = [...pris][alea(pris.size)], d = alea(4), x = a % COTE + DIR[d][0], y = Math.floor(a / COTE) + DIR[d][1], b = y * COTE + x;
      if (x < 0 || y < 0 || x >= COTE || y >= COTE || pris.has(b) || [1, 2, 4, 8].filter(k => bits[a] & k).length > 2) continue;
      bits[a] |= 1 << d; bits[b] |= 1 << (d + 2) % 4; pris.add(b);
    }
    cases = bits.map((b, i) => ({ b, k: i === source ? 0 : alea(4), feuille: i !== source && [1, 2, 4, 8].includes(b) }));
  } while (cases.filter((c, i) => tourner(c.b, c.k) !== c.b).length < 9 || cases.filter(c => c.feuille).length > 7 || alimenter().allumees > 1);
  p.textContent = ''; p.className = 'plateau';
  cases.forEach((c, i) => {
    const e = c.e = document.createElement('button'); e.type = 'button'; e.className = i === source ? 'case source' : 'case';
    const fils = DIR.map((d, n) => c.b & 1 << n ? `<path d="M50 50L${50 + d[0] * 51} ${50 + d[1] * 51}"/>` : '').join('');
    e.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="fil"><g class="gaine">${fils}</g><g class="ame">${fils}</g></g>${
      i === source ? '<rect class="boitier" x="25" y="22" width="50" height="56" rx="8"/><rect class="touche" x="36" y="32" width="28" height="36" rx="4"/><path class="trait" d="M50 38v9"/>'
      : c.feuille ? '<circle class="halo" cx="50" cy="46" r="40"/><path class="verre" d="M50 16a25 25 0 0 0-15 45c4 3 5 6 5 10h20c0-4 1-7 5-10a25 25 0 0 0-15-45Z"/><path class="filament" d="M42 60l-3-16 7 6 4-7 4 7 7-6-3 16"/><path class="culot" d="M41 76h18M43 82h14"/>' : '<circle class="noeud" cx="50" cy="50" r="7"/>'}</svg>`;
    e.disabled = i === source; e.onclick = () => { if (!joue) return; c.k++; Son.clic(); peindre(); };
    p.append(e);
  });
  debut = performance.now(); joue = true; peindre();
}

function alimenter() {                                // propage le courant depuis l'interrupteur
  const vu = new Set([source]), file = [source];
  while (file.length) {
    const i = file.pop(), x = i % COTE, y = Math.floor(i / COTE), m = tourner(cases[i].b, cases[i].k);
    DIR.forEach(([dx, dy], d) => { const X = x + dx, Y = y + dy, j = Y * COTE + X; if (!(m & 1 << d) || X < 0 || Y < 0 || X >= COTE || Y >= COTE || vu.has(j)) return; if (tourner(cases[j].b, cases[j].k) & 1 << (d + 2) % 4) { vu.add(j); file.push(j); } });
  }
  return { vu, allumees: cases.filter((c, i) => c.feuille && vu.has(i)).length };
}
function peindre() {
  const { vu, allumees } = alimenter(), total = cases.filter(c => c.feuille).length;
  cases.forEach((c, i) => {
    c.e.classList.toggle('on', vu.has(i)); c.e.querySelector('.fil').style.transform = `rotate(${c.k * 90}deg)`;
    c.e.setAttribute('aria-label', i === source ? 'Interrupteur' : (c.feuille ? 'Ampoule ' : 'Câble ') + (vu.has(i) ? 'sous tension' : 'sans courant') + ', ligne ' + (Math.floor(i / COTE) + 1) + ', colonne ' + (i % COTE + 1));
  });
  outils.etat(`${allumees} ampoule${allumees > 1 ? 's' : ''} allumée${allumees > 1 ? 's' : ''} sur ${total}`);
  if (joue && allumees === total) { joue = false; p.classList.add('fini', 'gagne'); outils.gagner(Math.min(25, Math.max(10, 25 - Math.ceil(((performance.now() - debut) / 1000 - 40) / 5)))); }
}

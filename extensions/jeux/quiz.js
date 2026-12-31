/* Jeu 4, culture : cinq questions tirées au hasard. La première réponse de chaque ligne est la bonne ;
   l'ordre est mélangé à l'affichage. Ajoutez vos questions en suivant le même modèle. */
const QUESTIONS = [
  ['À lumière égale, quelle ampoule consomme le moins ?', ['L’ampoule LED', 'L’ampoule halogène', 'L’ampoule à filament']],
  ['Que faut-il couper avant de changer une ampoule ?', ['Le courant', 'L’eau', 'La radio']],
  ['Que fait un disjoncteur en cas de surcharge ?', ['Il coupe le courant', 'Il augmente la lumière', 'Il recharge la batterie']],
  ['De quelle couleur est le fil de terre ?', ['Vert et jaune', 'Rouge', 'Bleu']],
  ['Quelle unité mesure la lumière d’une ampoule ?', ['Le lumen', 'Le litre', 'Le kilomètre']],
  ['Peut-on toucher une prise avec les mains mouillées ?', ['Non, jamais', 'Oui, si elle est neuve', 'Oui, très vite']],
  ['Trop d’appareils sur une même multiprise, quel est le risque ?', ['Une surchauffe et un incendie', 'Une facture moins chère', 'Aucun risque']],
  ['Quel oiseau voit-on dans notre logo ?', ['La grue couronnée', 'Le perroquet', 'L’aigle']],
  ['Où se trouve MAISON LA LUMIÈRE à Bunia ?', ['Bâtiment Logotetis, en face de l’ancien SOFICOM', 'Au bord du lac Albert', 'À l’intérieur de l’aéroport']],
  ['Quel est notre slogan ?', ['Éclairez votre quotidien', 'Toujours plus vite', 'Le monde en couleurs']]
];
const PAR_PARTIE = 5, melanger = t => { const r = [...t]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

export default {
  id: 'quiz', titre: 'Le quiz lumière', genre: 'Culture',
  consigne: 'Cinq questions sur la lumière, la sécurité et notre maison.',
  reussite: (d, p) => `Vous avez ${p / 5} bonne${p > 5 ? 's' : ''} réponse${p > 5 ? 's' : ''} sur ${PAR_PARTIE}.`,
  lancer(zone, { etat, gagner }) {
    zone.className = 'quiz'; const serie = melanger(QUESTIONS).slice(0, PAR_PARTIE); let n = 0, justes = 0, attente = 0;
    function poser() {
      const [q, r] = serie[n]; etat(`Question ${n + 1} sur ${PAR_PARTIE}`); zone.textContent = '';
      const p = document.createElement('p'); p.className = 'question'; p.textContent = q; zone.append(p);
      const boutons = melanger(r).map(texte => { const b = document.createElement('button'); b.type = 'button'; b.className = 'b reponse'; b.textContent = texte; b.onclick = () => repondre(b, texte === r[0]); zone.append(b); return b; });
      function repondre(choisi, bon) {
        boutons.forEach(b => { b.disabled = true; if (b.textContent === r[0]) b.classList.add('juste'); }); if (!bon) choisi.classList.add('faux');
        if (bon) { justes++; Son.note(784, .4); } else Son.note(150, .35);
        etat(bon ? 'Bonne réponse !' : 'La bonne réponse est en jaune.');
        n++; if (n === PAR_PARTIE) return gagner(justes * 5); attente = setTimeout(poser, bon ? 1100 : 2300);
      }
    }
    poser(); return () => clearTimeout(attente);
  }
};

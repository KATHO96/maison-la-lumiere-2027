/* ===== RÉGLAGES DE LA CARTE =====
   Tout ce qui change souvent est ici. Les textes sont dans index.html. */
window.CARTE = {
  whatsapp: '243823246839',                       // sans « + » ni espaces
  messageContact: 'Bonjour MAISON LA LUMIÈRE, merci pour vos vœux ! Je vous souhaite aussi une bonne année 2027.',
  messagePartage: 'MAISON LA LUMIÈRE vous souhaite une bonne et heureuse année 2027 ! 💡\nTouchez l’ampoule pour découvrir la surprise :',
  musique: 'son/musique.mp3',

  /* Moments clés, en secondes après l'allumage. La musique est composée sur ces
     repères : si vous les changez, les images ne tomberont plus sur les notes. */
  temps: { lumiere: 2, merci: 4, passage: 18, trois: 21, deux: 22, un: 23, annee: 24, voeux: 27, signature: 42, fin: 45 },

  /* Modules chargés une fois la carte terminée. Exemple futur :
     extensions: ['extensions/mini-jeu.js']   (voir extensions/LISEZ-MOI.txt) */
  extensions: []
};

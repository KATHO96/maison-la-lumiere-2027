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

  /* Quatre petits jeux proposés à la fin. Pour les retirer : extensions: [] */
  extensions: ['extensions/mini-jeu.js'],
  jeu: {
    essai: false,                                 // true = « Code d'essai, sans valeur ». Mettre false pour les clients.
    bouton: 'Jouer et tenter un cadeau surprise',
    whatsapp: '243823246839',                     // numéro qui reçoit les points (le PDG)
    invitation: 'Envoyez vos points au PDG. Il les appréciera et décidera à qui offrir un cadeau surprise.',
    conditions: 'Un seul envoi par client. Le cadeau n’est pas automatique.',
    fin: '2027-01-02'                             // dernier jour inclus, heure de Bunia ; ensuite les jeux restent, sans cadeau
  }
};

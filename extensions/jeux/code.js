/* Code du client : NOM-NOTE-XXXCCCC. XXX est tiré au hasard, CCCC est un contrôle calculé sur le reste.
   Il permet de repérer un nom ou une note modifiés à la main. Il ne résiste pas à un informaticien :
   le calcul est visible dans cette page publique. Une vraie garantie demande un serveur (PHP/MySQL). */
const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', SEL = 'maison-la-lumiere-bunia-2027';
export const nomCourt = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12) || 'CLIENT';
function controle(t) { let h = 2166136261; for (const c of SEL + t + SEL) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); h ^= h >>> 13; } h >>>= 0; let r = ''; for (let i = 0; i < 4; i++) { r += A[h % 32]; h = Math.floor(h / 32); } return r; }
export function creer(nom, note) { const x = Array.from(crypto.getRandomValues(new Uint8Array(3)), v => A[v % 32]).join(''), d = `${nomCourt(nom)}-${note}-${x}`; return d + controle(d); }
export function verifier(texte) {                     // accepte le code seul ou tout le message WhatsApp
  const m = texte.toUpperCase().match(/(?:^|[^A-Z0-9])([A-Z0-9]{1,12})-(\d{1,3})-([A-Z2-9]{3})([A-Z2-9]{4})(?![A-Z0-9])/); if (!m) return null;
  return { code: `${m[1]}-${m[2]}-${m[3]}${m[4]}`, nom: m[1], note: +m[2], bon: controle(`${m[1]}-${m[2]}-${m[3]}`) === m[4] };
}

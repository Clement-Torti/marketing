// Compte publicitaire de Brumelle. Tous les totaux se déduisent des termes de recherche : une seule source, aucun écart possible.
import { sansAccent } from './base.js';

export const SITE = 'www.brumelle.exemple', AVANT = '27 avr. – 10 mai 2027', TEST = '11 – 24 mai 2027';
export const TYPES = { large: 'Requête large', expr: 'Expression exacte', exact: 'Mot clé exact' };
export const montrer = m => ({ large: m.t, expr: `"${m.t}"`, exact: `[${m.t}]` })[m.type];
// « infusion glacée », "infusion glacée" ou [infusion glacée] : le signe donne le type de correspondance
export function lireMot(l) {
  const s = l.trim().replace(/\s+/g, ' '); if (!s) return null;
  const e = s.match(/^\[(.+)\]$/), g = s.match(/^["“”«]\s*(.+?)\s*["“”»]$/), t = (e || g || [0, s])[1].replace(/["“”«»[\]]/g, '').trim().toLowerCase();
  return t ? { t, type: e ? 'exact' : g ? 'expr' : 'large', etat: 'actif' } : null;
}
export const lireMots = txt => String(txt || '').split(/[\n,;]/).map(lireMot).filter(Boolean);
const mots = s => sansAccent(s).split(' ');
// Un mot clé à exclure ne tient pas compte des pluriels ni des synonymes
export const bloque = (x, terme) => x.type === 'exact' ? sansAccent(x.t) === sansAccent(terme) : x.type === 'expr' ? ` ${sansAccent(terme)} `.includes(` ${sansAccent(x.t)} `) : mots(x.t).every(m => mots(terme).includes(m));
export const somme = l => l.reduce((s, x) => ({ imp: s.imp + x.imp, cl: s.cl + x.cl, co: s.co + x.co, cv: s.cv + x.cv }), { imp: 0, cl: 0, co: 0, cv: 0 });
// Tout ce qui promet un effet sur le corps ou l'humeur (règle de la séance m8s6)
export const SANTE = /dig[eè]r|digest|sommeil|insomni|dorm|endor|stress|d[eé]tox|toxin|maigr|minceur|ventre plat|soulag|soign|gu[eé]ri|apais|relax|z[eé]nitude|s[eé]r[eé]nit|bien[- ]?[eê]tre|sant[eé]|ballonn|immunit|rem[eè]de|m[eé]dica|[eé]nergi|nuits? (r[eé]parat|paisible)/i;
export const annonceTexte = a => [...a.titres, ...a.descs].join(' ');

const terme = (t, m, imp, cl, co, cv) => ({ t, m, imp, cl, co, cv });
const mot = (t, type, etat = 'actif') => ({ t, type, etat });
const base = { objectif: 'Ventes', partenaires: false, display: false, zone: 'fr', autre: '', langues: ['Français'], strategie: 'Maximiser les conversions', exclus: [] };
const marque = (imp, cl, co, cv) => ({ ...base, id: 'marque', nom: 'Marque Brumelle', budget: 2, etat: 'actif', motscles: [mot('brumelle', 'expr')], termes: [terme('brumelle infusions', 'brumelle', Math.round(imp * .7), Math.round(cl * .75), Math.round(co * 75) / 100, cv - 2), terme('brumelle tisane avis', 'brumelle', imp - Math.round(imp * .7), cl - Math.round(cl * .75), co - Math.round(co * 75) / 100, 2)],
  annonce: { url: SITE, chemin: ['', ''], titres: ['Brumelle, site officiel', 'Infusions préparées en Alsace', 'Trois mélanges de plantes'], descs: ['Choisissez votre infusion et commandez en ligne.', 'Atelier près de Strasbourg. Livraison 4,90 €.'] } });
const noel = () => ({ ...base, id: 'noel', nom: 'Coffrets de Noël', budget: 8, etat: 'veille', motscles: [mot('coffret infusion cadeau', 'expr')], termes: [], annonce: { url: SITE + '/coffrets', chemin: ['', ''], titres: ['Coffret infusions à offrir', 'Trois boîtes, un ruban', 'Préparé en Alsace'], descs: ['Un cadeau simple et bien présenté.', 'Commandez avant le 15 décembre.'] } });
const nuit = plus => ({ ...base, id: 'nuit', nom: 'Nuit calme', budget: 6, etat: 'actif', annonce: { url: SITE + '/nuit-calme', chemin: ['nuit-calme', ''], titres: ['Infusion Nuit calme', 'Tilleul, camomille, oranger', 'Pour la fin de soirée'], descs: ['Un goût rond et floral, à boire quand la maison est calme.', 'Boîte de 20 sachets. Préparée près de Strasbourg.'] }, ...plus });

export const neuf = () => ({ etape: 'objectif', objectif: '', type: '', nom: '', strategie: 'Maximiser les conversions', partenaires: true, display: true, zone: 'monde', autre: '', langues: ['Français'], groupe: 'Groupe d’annonces 1', mots: '', url: '', chemin: ['', ''], titres: ['', '', ''], descs: ['', ''], budget: '' });
const compte = plus => ({ periode: AVANT, campagnes: [], brouillon: null, tri: null, coches: [], vue: { page: 'campagnes', camp: '' }, ...plus });

// Avant le test de mai
export const depart = () => compte({ campagnes: [marque(400, 90, 13.5, 8), nuit({ nom: 'Nuit calme, avril', etat: 'veille', motscles: [mot('infusion du soir', 'expr')], termes: [terme('infusion du soir', 'infusion du soir', 1080, 55, 33, 2)] }), noel()] });

// Après deux semaines de test
export const resultats = () => compte({
  periode: TEST, campagnes: [
    { ...base, id: 'verveine', nom: 'Verveine-menthe glacée', budget: 10, etat: 'actif', motscles: [mot('verveine menthe', 'expr'), mot('infusion glacée', 'expr'), mot('infusion été', 'large')],
      termes: [terme('infusion verveine menthe', 'verveine menthe', 480, 52, 28.6, 2), terme('infusion glacée recette', 'infusion glacée', 760, 41, 22.55, 1), terme('infusion glacée en sachets', 'infusion glacée', 520, 38, 20.9, 2), terme('acheter verveine menthe sachets', 'verveine menthe', 210, 34, 18.7, 3), terme('machine à thé glacé', 'infusion été', 690, 25, 16.25, 0), terme('tisane pour maigrir', 'infusion été', 640, 22, 14.3, 0), terme('tisane bébé coliques', 'infusion été', 310, 12, 7.8, 0), terme('fleur hibiscus à planter', 'infusion été', 290, 9, 5.85, 0)],
      annonce: { url: SITE + '/verveine-menthe', chemin: ['verveine-menthe', ''], titres: ['Verveine-menthe glacée', 'Infusion prête en 5 minutes', 'Préparée près de Strasbourg'], descs: ['Quatre sachets pour un litre : la menthe d’abord, puis la verveine citronnée.', 'La boîte de 20 sachets à 5,90 €. Livraison 4,90 €.'] } },
    nuit({ motscles: [mot('infusion du soir', 'expr'), mot('tilleul camomille', 'expr'), mot('infusion camomille', 'large')],
      termes: [terme('infusion du soir', 'infusion du soir', 900, 48, 26.4, 2), terme('tilleul camomille sachets', 'tilleul camomille', 540, 30, 16.5, 2), terme('shampoing camomille', 'infusion camomille', 460, 21, 14.7, 0), terme('semer de la camomille', 'infusion camomille', 380, 17, 11.9, 0), terme('médicament pour dormir', 'infusion camomille', 320, 14, 8.5, 0)] }),
    marque(420, 96, 14.4, 9), noel()] });

// Le brouillon de Karim : pressé, trop large, et une promesse interdite
export const brouillonKarim = () => { const S = depart(); S.brouillon = { ...neuf(), etape: 'encheres', objectif: 'Ventes', type: 'Rechercher', nom: 'Nuit calme, mai', mots: 'infusion\ninsomnie\ntisane pour dormir', url: SITE, titres: ['Dormez enfin !', 'Le remède naturel du soir', 'Infusion Nuit calme'], descs: ['Fini le stress : une tasse et vous dormez comme un bébé.', 'Boîte de 20 sachets. Préparée près de Strasbourg.'], budget: '60' }; return S; };

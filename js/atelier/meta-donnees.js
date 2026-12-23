// Compte publicitaire de Brumelle sur les réseaux sociaux : campagnes, ensembles, publicités et médiathèque
export { SANTE } from './googleads-donnees.js';
export const SITE = 'www.brumelle.exemple';
export const OBJ = [
  ['Notoriété', 'Présentez vos publicités aux personnes les plus susceptibles de s’en souvenir.', 'Portée, impressions, mémorisation'],
  ['Trafic', 'Redirigez les internautes vers une destination, comme votre site web ou votre profil.', 'Clics sur un lien, vues de page'],
  ['Interactions', 'Obtenez plus de messages, de vues de vidéo, de « J’aime » ou de commentaires.', 'Messages, vues de vidéo, réactions'],
  ['Prospects', 'Collectez les coordonnées de personnes intéressées par votre activité.', 'Formulaires, appels, inscriptions'],
  ['Promotion de l’application', 'Trouvez de nouvelles personnes pour installer votre application.', 'Installations'],
  ['Ventes', 'Trouvez des personnes susceptibles d’acheter votre produit ou service.', 'Achats, ventes du catalogue']];
export const RES = { Ventes: 'Achats sur le site web', Interactions: 'Interactions avec la publication', Trafic: 'Clics sur un lien', Notoriété: 'Personnes touchées', Prospects: 'Prospects', 'Promotion de l’application': 'Installations' };
export const LIEUX = ['France', 'Strasbourg', 'Grand Est', 'Belgique', 'Suisse', 'Allemagne', 'Espagne', 'Monde entier'];
export const INTERETS = ['Cuisine', 'Boissons', 'Infusion', 'Thé', 'Recettes', 'Produits du terroir', 'Jardinage', 'Décoration intérieure', 'Pique-nique', 'Cadeaux', 'Régime', 'Perte de poids', 'Sommeil', 'Médecine douce', 'Jeux vidéo', 'Football'];
export const SANTE_INT = ['Régime', 'Perte de poids', 'Sommeil', 'Médecine douce'];
export const PLATEFORMES = ['Facebook', 'Instagram', 'Audience Network', 'Messenger'];
export const CTA = ['En savoir plus', 'Acheter', 'S’inscrire', 'Nous contacter'];

const fond = (c, x) => `<svg viewBox="0 0 90 112" preserveAspectRatio="xMidYMid slice"><rect width="90" height="112" fill="${c}"/>${x}</svg>`;
const feuille = (x, y, r, c = '#4f8a4c') => `<path d="M0 0C7-9 7-17 0-23C-7-17-7-9 0 0Z" fill="${c}" transform="translate(${x} ${y}) rotate(${r})"/>`;
export const MEDIAS = {
  reel: { nom: 'reel-recette-glacee.mp4', type: 'Vidéo', info: '0:15, vertical', svg: fond('#f7d9a8', `<rect y="80" width="90" height="32" fill="#d98a4b"/><path d="M27 48h36l-4 48H31z" fill="#fff" opacity=".75"/><path d="M29 64h32l-3 30H32z" fill="#c9d66b"/><rect x="37" y="58" width="11" height="11" rx="2" fill="#fff" opacity=".9" transform="rotate(12 42 63)"/><path d="M62 8h20v22L58 38l-4-8z" fill="#5a8f88"/><path d="M56 34q-9 8-9 30" stroke="#c9d66b" stroke-width="4" fill="none"/>${feuille(40, 82, -25)}${feuille(50, 84, 28)}`) },
  carafe: { nom: 'photo-carafe-terrasse.jpg', type: 'Image', info: '1080 × 1350', svg: fond('#cfe3ea', `<rect y="74" width="90" height="38" fill="#f4efe3"/><path d="M34 24h22l-3 14q13 12 11 34q-1 20-19 20t-19-20q-2-22 11-34z" fill="#fff" opacity=".8"/><path d="M28 58h34q3 32-17 32t-17-32z" fill="#dcd873"/>${feuille(40, 80, -20)}${feuille(49, 76, 30)}<circle cx="72" cy="91" r="8" fill="#f2c230"/><circle cx="72" cy="91" r="5" fill="#f9e08a"/>`) },
  vosges: { nom: 'photo-tisane-des-vosges.jpg', type: 'Image', info: '1080 × 1350', svg: fond('#dfe6cf', `<path d="M0 58L22 34l18 18 20-28 30 36v52H0z" fill="#6f9468"/><rect y="78" width="90" height="34" fill="#b98056"/><path d="M26 66h34v14q0 13-17 13T26 80z" fill="#fffaf0"/><path d="M60 70q11 0 9 8t-11 6" stroke="#fffaf0" stroke-width="4" fill="none"/><ellipse cx="43" cy="67" rx="16" ry="3" fill="#b5672b"/><path d="M36 58q-4-6 0-11M47 58q-4-6 0-11" stroke="#fff" stroke-width="2" fill="none"/>`) },
  nuit: { nom: 'photo-nuit-calme.jpg', type: 'Image', info: '1080 × 1350', svg: fond('#2b3466', `<circle cx="66" cy="24" r="10" fill="#f6e3a1"/><rect y="82" width="90" height="30" fill="#4b3a52"/><path d="M28 64h32v14q0 13-16 13T28 78z" fill="#f3ecdf"/><ellipse cx="44" cy="65" rx="15" ry="3" fill="#d9a441"/>`) }
};

export const pubVide = () => ({ nom: '', format: 'unique', media: '', texte: '', titre: '', cta: 'En savoir plus', url: '', actif: true, stats: null });
export const ensVide = () => ({ nom: '', budget: '20', mode: 'quotidien', debut: '2027-05-11', fin: '', lieux: ['France'], age: 18, interets: [], auto: true, plateformes: [...PLATEFORMES], actif: true });
const st = (imp, couv, cl, dep, res) => ({ imp, couv, cl, dep, res });
const compte = plus => ({ aujourdhui: '2027-05-10', periode: '1 avril 2027 – 30 avril 2027', vue: { niveau: 'campagnes', camp: '', ens: '', ecran: '' }, coches: [], tri: null, edit: null, n: 1,
  campagnes: [{ id: 'avril', nom: 'Nuit calme, avril', objectif: 'Interactions', actif: false }],
  ensembles: [{ ...ensVide(), id: 'avril-e', camp: 'avril', nom: 'France, tout le monde', budget: 3, debut: '2027-04-12', fin: '2027-04-21', actif: true }],
  pubs: [{ ...pubVide(), id: 'avril-p', ens: 'avril-e', nom: 'Photo tasse du soir', media: 'nuit', texte: 'Tilleul, camomille, oranger. Et vous, votre moment préféré ?', titre: 'Nuit calme', url: SITE, stats: st(9200, 6100, 38, 30, 412) }], ...plus });

const TEXTE = 'Quatre sachets, un litre d’eau, cinq minutes. La menthe d’abord, puis la verveine citronnée.';
const ete = (id, nom, media, plus = {}, s = null) => [{ ...ensVide(), id: id + '-e', camp: 'ete', nom, budget: 5, debut: '2027-05-11', fin: '2027-05-24', interets: ['Cuisine', 'Boissons'], auto: false, plateformes: ['Instagram'], ...plus }, { ...pubVide(), id: id + '-p', ens: id + '-e', nom: nom.replace('France, cuisine, ', ''), media, texte: TEXTE, titre: 'Verveine-menthe glacée', cta: 'Acheter', url: SITE + '/verveine-menthe', stats: s }];
const avec = (camp, paires, plus) => { const S = compte(plus); S.campagnes.unshift(camp); S.ensembles.unshift(...paires.map(p => p[0])); S.pubs.unshift(...paires.map(p => p[1])); return S; };
const CAMP = { id: 'ete', nom: 'Verveine-menthe glacée, mai', objectif: 'Ventes', actif: true };

export const depart = () => compte();
// Le reel est publié : il reste à préparer la photo
export const reelPret = () => avec(CAMP, [ete('reel', 'France, cuisine, reel', 'reel')]);
// Le dernier jour du test
export const resultats = () => avec(CAMP, [ete('reel', 'France, cuisine, reel', 'reel', {}, st(21000, 14000, 290, 70, 4)), ete('photo', 'France, cuisine, photo', 'carafe', {}, st(14000, 8750, 170, 70, 1))], { aujourdhui: '2027-05-24', periode: '11 mai 2027 – 24 mai 2027' });
// Trois audiences pour un même produit, à départager seule
export const audiences = () => {
  const v = (id, nom, interets, s) => { const [e, p] = ete(id, nom, 'vosges', { interets, debut: '2027-06-01', fin: '2027-06-14', budget: 4 }, s); return [{ ...e, camp: 'vosges' }, { ...p, nom: 'Photo tisane des Vosges', texte: 'Une infusion à partager en fin de repas.', titre: 'Tisane des Vosges', url: SITE + '/tisane-des-vosges' }]; };
  return avec({ id: 'vosges', nom: 'Tisane des Vosges, juin', objectif: 'Ventes', actif: true }, [v('jardin', 'France, jardinage', ['Jardinage'], st(19500, 9750, 310, 56, 1)), v('terroir', 'France, produits du terroir', ['Produits du terroir'], st(11200, 8000, 142, 56, 4)), v('deco', 'France, décoration', ['Décoration intérieure'], st(16800, 10500, 265, 56, 0))], { aujourdhui: '2027-06-14', periode: '1 juin 2027 – 14 juin 2027' });
};
// Le brouillon de Karim pour la fête des Mères : mauvais objectif, zone et audience trop larges, promesse interdite
export const brouillonKarim = () => {
  const S = compte({ aujourdhui: '2027-05-25' });
  S.edit = { neuf: true, niveau: 'camp', camp: { nom: 'Fête des Mères', objectif: 'Interactions', actif: true }, ens: { ...ensVide(), nom: 'Tout le monde', budget: '40', debut: '2027-05-26', fin: '', lieux: ['Monde entier'], interets: ['Médecine douce', 'Cadeaux'] }, pub: { ...pubVide(), nom: 'Photo Vosges', media: 'vosges', texte: 'Offrez-lui la tisane qui efface la fatigue et le stress !', titre: 'Tisane des Vosges', url: SITE } };
  S.vue.ecran = 'edit'; return S;
};

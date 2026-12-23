// Données de Brumelle pour Power BI. Totaux mensuels du site : ceux de la séance m8s12 ; clients professionnels : m4s4 (premier trimestre).
export const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai'];
export const CANAUX = ['E-mail', 'Moteur de recherche', 'Réseaux sociaux', 'Accès direct'];
export const PRODUITS = ['Verveine-menthe', 'Tisane des Vosges', 'Nuit calme'];
const PRIX = [5.9, 5.9, 6.9];
// Une commande = deux signes : une lettre pour le couple canal et produit, un chiffre pour les boîtes. Un texte par mois.
const COMMANDES = [
  'b5e5g3f4h1d4d2f5k3f5h1j2f5c5b4c2f2c1h2f2c3k2c2b2l2i3h2e4k5d1c4a2f2e5f3l3b2b6k4e3k4d5k2l3e3c4c3c3k2f3c2c4i1a4e2f2a4e2f3f3d2e3k4e4c4e3d4k2f1b5c5f4j4f4l4e3f4g1l2k1j3h3l5d4f2h2e2d3c4f2a6i2b5d3l3k4c3f3i2c4c2b6e4e4c3f2a4f2b5c3e3b4l3e5h3d4j4d4f4k2f5l3b2d1e2g3d1g1d3e2e4i3f5e2b5f2j2c3l5b1l1b2h2e4c4j2i3l4f5j1c5c5e5d2e2e1c5a5d3i2l1f3f3b5a6j1g3d2b5b3k1j5h3h2h2j3e1i3e4c5c4b4a3c3k1e2e5b2e3e4g2d5i3g2l2e2c3d2a2e3b2e2a1i1l2a4k2l3f5b4f4a6l4j4k2k1j2e2k5d3k4g2f4l4i2f3l4f6b1f3',
  'k5f4d2f2a4e2l1j5l3e2e2e5a4h1a1d4d3b4e3e5c1a4c4a3f5c2b3k3h2f4h2d3j4j4f3e3f5g2e4l2k1b6a1i1l2c5d4i1b5c6i1g3h2f4d4e3e4l4c3h1e6k4l3b3d4f4k3j4h1f2d5g4e2j5d2i2h2l4c4e5j3h2j3e2k4f4d6f2j2c3e3f2a6d3e4a4f1c6f3b4l3f2d3k2d1f3b2c2f2e1b4i2g2e3e2e4e3d1e1i3f3a2c5e3c3b2k3f4l3j4f1l1b4e2f4d5b1e4f3f1c3c5c4g1g1a4c4i1a3b7f1e4g2e6d3f5l3k3b5b2c3c4h1d3d1b3k1l1b4d6h3c1e3l3c1b3f3k1k4f3i2e4l3g3j5f3i2i2b5l4c3l4f4k2k2k4f2j1',
  'a3b4l4f3k3b5g4g2c4f5d5e5f1c2j4c2j3k4f5i2d5c4h1f4d4e4b5j4a2j4b6f1a5k5c2d5h3d5e2c2i2f1f3f1e3c2a5a4k2c1j3h2f5k3j3a4g4a1f2g1b3e4c1c3a5k2j3h1e1c2f2d4c2i1b2f1e3e4e3i1b3l1d4l4e4k3l1e5b5l2c2e5k2g3b2h3d4h2d5d4d4f2l3d4h2f4b4b3e4k1j5f3f2j4e4e2a2e5a5f4d1e2d4e4i2g2l2d4j3g1l2d2d2b4f2f5e2a5c1a4i3f5a2g1f3l5e5e4j3b3j3k5i1l3l1d5k2h3k3l3f1f3e4f2e5c4i3k3l2g2d2e5e4e4e3l3c5d2h1i3c3a4d6b6d2f3b4',
  'h2f1c1l4d2j5f3j5g2e4k1d5e4i3d4d4f1a6k4b5h3k4e2j2i1i2e4l3d4d4e2d5j2f1l2f2c1k4k4b6h3c4e3e3i1a5f1e2c1e3l4k4j3f1g1h1g2l1c4b5d3f4d2e4a5b6c1a2d4e2g2d4i2k1b5l1j4e5e2e2e1a5f3f1b4c3d1c3f4i1d4h2c1k5g2a5b3c5a5b4g3d4b5a4a5j3d2j2e3g3k3a5l4l2e4a1l1j3a2f3d2e5f1k3a2d4b4d5a4c2f2e3l1d4f1d4d2k5g1g3g2d3f3k4f3e5g3l1a6a3f3h3c2b6c2d1e1f1e5f1c2a6l2i2h2j5j5b5f4d4l4d3j5f5j5d4',
  'd4f4d2g3c4c5d3e4d4a1d5b1b3e3l6i3f5e4d4e3c2f1b2f5d3f2f4j4g2a1j1e3g2d3i1d2k3j2e4c6a5f4a1b2a2f5a1d2g3g3b1a5e3l4d5d4k4k4b3d3a3f3c5f1g1j4j2f2e3l1e1j4a5d3k2a6j5b4e4a3g2e1b2d2e4l4l4a4d5a3a1l4g1k3k3d3k5h2a1d3i3h1d3d3d3d4f4f4c3e2c6a6a2e3f1a4g2c1a2h1j3d5j4a2i2f3a3b5a1a4d4h3c5b2d3c2a4k4a1f4f2f4d4j4a1e4g2l2j3d4i4k2a5l5d3j4a4a4k2f2b4l3b3h3a4l2e4a3a2d2c6d2f3l3c5a2e2c4e5a4e5a5e3h3a3l4c5a2e3e1b4f2d4c3a4k2j3f2d4i3l5j2a3a3b5d2f4c5d2d4'
];
const VISITES = [[1150, 3900, 2300, 1850], [1000, 3800, 2250, 1750], [950, 3650, 2200, 1700], [900, 3400, 2100, 1600], [1350, 3400, 2050, 1600]];
const PROS = `Épicerie Lutz;Strasbourg;France;Épicerie;1180;1240
Hôtel du Parc;Strasbourg;France;Hôtel;940;860
Bio Neudorf;Strasbourg;France;Épicerie;1050;1310
Hôtel Les Tilleuls;Colmar;France;Hôtel;1620;1430
Café des Tanneurs;Colmar;France;Café;380;420
Les Paniers d’Ici;Mulhouse;France;Épicerie;760;790
Hôtel de la Doller;Mulhouse;France;Hôtel;1900;1140
La Bonne Heure;Nancy;France;Café;240;96
Au Fil du Thé;Metz;France;Boutique;680;730
Gîtes du Hohneck;Munster;France;Hôtel;520;545
Épicerie Volta;Dijon;France;Épicerie;430;470
Maison Garance;Lyon;France;Boutique;890;1015
Spa des Trois Lacs;Annecy;France;Hôtel;0;640
Le Comptoir Vert;Besançon;France;Épicerie;310;285
Casa Verde;Barcelone;Espagne;Boutique;1720;2690
Té y Más;Valence;Espagne;Boutique;1980;2410
Herboristería Sol;Séville;Espagne;Boutique;1540;2275
La Hoja;Madrid;Espagne;Boutique;870;1120
Hotel Mirador;Gérone;Espagne;Hôtel;640;610
El Rincón del Té;Saragosse;Espagne;Boutique;350;524
Balneario Azul;Alicante;Espagne;Hôtel;0;300
Tienda Lola;Bilbao;Espagne;Épicerie;500;600`;

let n = 3000;
export const FAITS = {
  ventes: COMMANDES.flatMap((t, m) => t.match(/../g).map(x => { const k = x.charCodeAt(0) - 97, p = k % 3, b = +x[1]; return { commande: `WEB-${++n}`, mois: MOIS[m], canal: CANAUX[Math.floor(k / 3)], produit: PRODUITS[p], boites: b, montant: Math.round(b * PRIX[p] * 100) / 100 }; })),
  visites: VISITES.flatMap((l, m) => l.map((v, c) => ({ mois: MOIS[m], canal: CANAUX[c], visites: v }))),
  pros: PROS.split('\n').map(l => { const [client, ville, pays, type, avant, cette] = l.split(';'); return { client, ville, pays, type, avant: +avant, cette: +cette }; })
};

// g : texte, nombre ou mesure (déjà calculée dans le modèle) ; dans : tables de faits où le champ existe
export const CHAMPS = {
  mois: { t: 'Calendrier', n: 'Mois', g: 'texte', dans: ['ventes', 'visites'], ordre: MOIS },
  canal: { t: 'Canaux', n: 'Canal', g: 'texte', dans: ['ventes', 'visites'] },
  produit: { t: 'Produits', n: 'Produit', g: 'texte', dans: ['ventes'] },
  boites: { t: 'Ventes du site', n: 'Boîtes', g: 'nombre', dans: ['ventes'] },
  commandes: { t: 'Ventes du site', n: 'Commandes', g: 'mesure', dans: ['ventes'] },
  montant: { t: 'Ventes du site', n: 'Montant', g: 'nombre', u: '€', dans: ['ventes'] },
  commande: { t: 'Ventes du site', n: 'N° de commande', g: 'texte', dans: ['ventes'] },
  conversion: { t: 'Ventes du site', n: 'Taux de conversion', g: 'mesure', u: '%', dans: ['ventes', 'visites'] },
  visites: { t: 'Visites du site', n: 'Visites', g: 'nombre', dans: ['visites'] },
  client: { t: 'Clients pros', n: 'Client', g: 'texte', dans: ['pros'] },
  pays: { t: 'Clients pros', n: 'Pays', g: 'texte', dans: ['pros'] },
  type: { t: 'Clients pros', n: 'Type', g: 'texte', dans: ['pros'] },
  cette: { t: 'Clients pros', n: 'Ventes HT cette année', g: 'nombre', u: '€', dans: ['pros'] },
  avant: { t: 'Clients pros', n: 'Ventes HT l’an dernier', g: 'nombre', u: '€', dans: ['pros'] },
  ville: { t: 'Clients pros', n: 'Ville', g: 'texte', dans: ['pros'] }
};
export const TABLES = [...new Set(Object.values(CHAMPS).map(c => c.t))];

const c = (p, f, agg) => ({ p, f, ...(agg ? { agg } : {}) });
export const visuel = (id, type, x, y, w, h, champs, plus = {}) => ({ id, type, x, y, w, h, champs, titre: null, titreOn: true, etiq: false, legende: true, axeX: true, axeY: true, tri: null, couleur: '', filtres: [], choix: [], ...plus });
const filtre = f => ({ f, vals: [] });

export function depart(plus = {}) {
  const rapport = {
    nom: 'Ventes Brumelle', filtres: [],
    pages: [
      { id: 'p1', nom: 'Vue d’ensemble', filtres: [filtre('canal'), filtre('produit')], visuels: [
        visuel('k1', 'carte', 1.5, 2, 18.5, 21, [c('val', 'montant', 'somme')], { titre: 'Chiffre d’affaires' }),
        visuel('k2', 'carte', 21, 2, 18.5, 21, [c('val', 'commandes')], { titre: 'Commandes' }),
        visuel('k3', 'carte', 40.5, 2, 18.5, 21, [c('val', 'montant', 'moyenne')], { titre: 'Panier moyen' }),
        visuel('k4', 'carte', 60, 2, 18.5, 21, [c('val', 'conversion')], { titre: 'Taux de conversion' }),
        visuel('s1', 'segment', 79.5, 2, 19, 45, [c('axe', 'mois')], { titre: 'Mois' }),
        visuel('g1', 'courbe', 1.5, 26, 77, 34, [c('axe', 'mois'), c('val', 'commandes')], { titre: 'Commandes par mois', etiq: true }),
        visuel('g2', 'barres', 1.5, 63, 58, 35, [c('axe', 'canal'), c('val', 'commandes')], { titre: 'Commandes par canal', etiq: true }),
        visuel('g3', 'colonnes', 60.5, 63, 38, 35, [c('axe', 'produit'), c('val', 'montant', 'somme')], { titre: 'Chiffre d’affaires par produit', etiq: true })
      ] },
      { id: 'p2', nom: 'Canaux et produits', filtres: [filtre('produit')], visuels: [
        visuel('t1', 'table', 1.5, 2, 62, 46, [c('col', 'canal'), { ...c('col', 'visites', 'somme'), nom: 'Visites' }, c('col', 'commandes'), c('col', 'conversion'), { ...c('col', 'montant', 'moyenne'), nom: 'Panier moyen' }], { titre: 'Les canaux en détail' }),
        visuel('s2', 'segment', 65, 2, 33.5, 46, [c('axe', 'mois')], { titre: 'Mois' }),
        visuel('g4', 'barres', 1.5, 51, 48, 47, [c('axe', 'canal'), c('val', 'commandes')], { titre: 'Commandes par canal', etiq: true }),
        visuel('g5', 'barres', 50.5, 51, 48, 47, [c('axe', 'produit'), c('val', 'commandes')], { titre: 'Commandes par produit', etiq: true })
      ] },
      { id: 'p3', nom: 'Clients pros', filtres: [filtre('type')], visuels: [
        visuel('k5', 'carte', 1.5, 2, 24, 23, [c('val', 'cette', 'somme')], { titre: 'Ventes HT, 1er trimestre' }),
        visuel('k6', 'carte', 1.5, 28, 24, 23, [c('val', 'avant', 'somme')], { titre: 'Même trimestre, l’an dernier' }),
        visuel('s3', 'segment', 1.5, 54, 24, 44, [c('axe', 'pays')], { titre: 'Pays' }),
        visuel('g6', 'colonnes', 26.5, 2, 72, 43, [c('axe', 'type'), { ...c('val', 'cette', 'somme'), nom: 'Cette année' }, { ...c('val', 'avant', 'somme'), nom: 'L’an dernier' }], { titre: 'Ventes par type de client', etiq: true }),
        visuel('t2', 'table', 26.5, 48, 72, 50, [c('col', 'client'), c('col', 'pays'), { ...c('col', 'avant', 'somme'), nom: 'Ventes HT l’an dernier' }, { ...c('col', 'cette', 'somme'), nom: 'Ventes HT cette année' }], { titre: 'Détail par client' })
      ] }
    ]
  };
  return { vue: 'espace', mode: 'lecture', page: 'p1', sel: null, croise: null, survol: null, focus: null, panFiltres: false, panComm: false, favori: false, enregistre: true, partages: [], commentaires: [], suite: 10, rapport, sauve: structuredClone(rapport), ...plus };
}

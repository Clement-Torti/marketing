// SAP : données de base, calculs et règles de gestion (aucun affichage ici)
import { copie } from './base.js';

export const r2 = x => Math.round(x * 100 + (x < 0 ? -1e-6 : 1e-6)) / 100;
export const nombre = (x, d = 2) => (x ?? 0).toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/[\u202f\u00a0]/g, ' ');

// ----- Dates : AAAA-MM-JJ en mémoire, JJ.MM.AAAA à l'écran -----
const D = s => new Date(s + 'T12:00:00Z'), iso = d => d.toISOString().slice(0, 10);
export const plus = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
export const jours = (a, b) => Math.round((D(b) - D(a)) / 864e5);
export const dateSap = s => s ? s.split('-').reverse().join('.') : '';
export function lireDate(t, jour) {
  const m = String(t).trim().match(/^(\d{1,2})[./\- ]?(\d{1,2})(?:[./\- ]?(\d{4}|\d{2}))?$/); if (!m) return null;
  const a = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : jour.slice(0, 4), s = `${a}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  const d = D(s); return isNaN(d) || iso(d) !== s ? null : s;
}
const ouvre = s => ![0, 6].includes(D(s).getUTCDay());
export const plusOuvres = (s, n) => { while (n > 0) { s = plus(s, 1); if (ouvre(s)) n--; } return s; };

// ----- Listes de valeurs (aide à la saisie) -----
export const TYPES = { OF: 'Offre', CDCL: 'Cmde standard', CR: 'Demande d’avoir' };
export const PAIEMENT = { Z000: 'Payable immédiatement', Z030: '30 jours date de facture', Z045: '45 jours date de facture', Z060: '60 jours date de facture' };
export const DELAI = { Z000: 0, Z030: 30, Z045: 45, Z060: 60 };
export const INCOTERMS = { EXW: 'À l’usine', FCA: 'Franco transporteur', DAP: 'Rendu au lieu de destination', DDP: 'Rendu droits acquittés' };
export const MOTIFS = { 101: 'Mauvaise qualité', 102: 'Endommagé pendant le transport', 103: 'Écart de quantité', 104: 'Prix incorrect', Z01: 'Geste commercial' };
export const REFUS = { '03': 'Trop cher', W2: 'Annulation requise par le client' };
export const BLOC_LIV = { '01': 'Attente du client', '02': 'Données à vérifier', Z1: 'Remise à valider (C. Muller)' };
export const BLOC_FACT = { '01': 'N° de TVA à vérifier', '02': 'Litige en cours', '08': 'Vérifier avoir' };
export const TAXE = { 0: 'Exonéré, livraison intracommunautaire', 1: 'Soumis aux taxes' };
export const RELANCE = { A: 'Litige en cours', B: 'Paiement promis' };
export const UNITES = { BTE: 'Boîte', CAR: 'Carton de 10 boîtes' };

// ----- Données de base de Brumelle -----
const cli = (id, nom, rue, cp, ville, plus = {}) => ({ id, nom, rue, cp, ville, pays: 'FR', tel: '03 53 01 20 ' + id.slice(-2), contacts: [], paiement: 'Z030', incoterm: 'DAP', lieu: ville, tva: '', vies: null, route: { nom: 'FR0001', jours: [2, 4], transit: 2 }, livrer: [], ...plus });
const ES = (transit = 3) => ({ nom: 'ES0001', jours: [4], transit });
export const CLIENTS = [
  cli('1001', 'Épicerie Lutz', '18 rue du Marais-Vert', '67000', 'Strasbourg', { contacts: [['N. Lutz', 'n.lutz@epicerie-lutz.exemple'], ['Comptabilité', 'compta@epicerie-lutz.exemple']] }),
  cli('1002', 'Hôtel du Parc', '4 allée des Platanes', '67200', 'Strasbourg', { contacts: [['M. Klein', 'direction@hotel-du-parc.exemple'], ['Comptabilité', 'compta@hotel-du-parc.exemple']] }),
  cli('1003', 'Bio Neudorf', '3 place du Marché', '67100', 'Strasbourg', { contacts: [['Sophie Adam', 's.adam@bio-neudorf.exemple']], livrer: [{ id: '1003', nom: 'Bio Neudorf, siège', rue: '3 place du Marché', cp: '67100', ville: 'Strasbourg' }, { id: '1013', nom: 'Bio Neudorf, dépôt', rue: '14 rue des Tonneliers', cp: '67400', ville: 'Illkirch' }] }),
  cli('1004', 'Hôtel Les Tilleuls', '9 quai de la Lauch', '68000', 'Colmar', { contacts: [['M. Vidal', 'direction@les-tilleuls.exemple']] }),
  cli('1005', 'Le Comptoir d’Obernai', '8 rue des Pèlerins', '67210', 'Obernai', { contacts: [['Accueil', 'contact@comptoir-obernai.exemple']], livrer: [{ id: '1005', nom: 'Le Comptoir d’Obernai', rue: '8 rue des Pèlerins', cp: '67210', ville: 'Obernai' }, { id: '1015', nom: 'Le Comptoir d’Obernai, dépôt', rue: '22 route de Boersch', cp: '67210', ville: 'Obernai' }] }),
  cli('1009', 'Lutz Literie', '2 rue de la Moder', '67500', 'Haguenau', { contacts: [['Accueil', 'accueil@lutz-literie.exemple']] }),
  cli('2001', 'Casa Verde', 'calle del Tilo 12', '08012', 'Barcelone', { pays: 'ES', contacts: [['Lucia', 'lucia@casa-verde.exemple']], tva: 'ESB00001234', vies: { ok: true, date: '2027-01-12' }, route: ES() }),
  cli('2002', 'Té y Más', 'calle del Mar 8', '46003', 'Valence', { pays: 'ES', contacts: [['Andrés', 'andres@te-y-mas.exemple']], tva: 'ESB00005678', vies: { ok: true, date: '2027-02-17' }, route: ES(4), lieu: 'Paterna', livrer: [{ id: '2002', nom: 'Té y Más, boutique', rue: 'calle del Mar 8', cp: '46003', ville: 'Valence' }, { id: '2012', nom: 'Té y Más, entrepôt', rue: 'calle de los Naranjos 27', cp: '46980', ville: 'Paterna' }] }),
  cli('2003', 'Herboristería Sol', 'calle de la Luz 5', '41001', 'Séville', { pays: 'ES', contacts: [['Carmen', 'carmen@herboristeria-sol.exemple']], tva: 'B00009012', vies: { ok: false, date: '2027-02-17' }, route: ES() })
];
const art = (id, nom, prix, libre, plus = {}) => ({ id, nom, prix, libre, controle: 0, bloque: 0, engages: [], receptions: [], ...plus });
export const ARTICLES = [
  art('TIS-VOS', 'Tisane des Vosges, boîte de 20 sachets', 4.5, 320, { engages: [{ date: '2027-02-11', q: 60, t: 'Commandes clients' }] }),
  art('VER-MEN', 'Verveine-menthe, boîte de 20 sachets', 4, 260, { controle: 24, engages: [{ date: '2027-02-11', q: 40, t: 'Commandes clients' }] }),
  art('NUI-CAL', 'Nuit calme, boîte de 20 sachets', 5.2, 410, { bloque: 6, engages: [{ date: '2027-02-16', q: 80, t: 'Commandes clients' }] })
];

const V0 = { offre: 20000000, commande: 0, livraison: 80000000, demande: 60000000 };
// Numéro lisible de la maison : DEV-301, CMD-1204, BL-1204, FA-2027-038, AV-2027-006
export const maison = d => { const n = +d.n; return { offre: () => 'DEV-' + (n - V0.offre), commande: () => 'CMD-' + n, demande: () => 'Demande ' + n, livraison: () => 'BL-' + (n - V0.livraison), facture: () => `FA-20${d.n.slice(2, 4)}-${d.n.slice(5)}`, avoir: () => `AV-20${d.n.slice(2, 4)}-${d.n.slice(5)}` }[d.cat](); };

// État initial. On passe seulement ce qui change : clients, articles (fusionnés par id), documents, accords, date du jour…
export function donnees({ jour = '2027-02-01', clients = [], articles = [], docs = [], paiements = [], accords = [], fichiers = [], suites = {}, vue = {}, favoris } = {}) {
  const fusion = (base, sur) => [...copie(base).map(x => ({ ...x, ...sur.find(y => y.id === x.id) })), ...sur.filter(y => !base.some(x => x.id === y.id)).map(y => ({ ...(y.prix ? art(y.id, y.nom, y.prix, y.libre || 0) : cli(y.id, y.nom, y.rue || '', y.cp || '', y.ville || '')), ...y }))];
  const S = { jour, clients: fusion(CLIENTS, clients), articles: fusion(ARTICLES, articles), docs: [], paiements: copie(paiements), accords, fichiers, favoris: favoris || ['VA01', 'VA03', 'VA21', 'VL01N', 'VF01', 'MMBE', 'BP', 'FBL5N'], mem: {}, suites: { offre: 301, commande: 1204, demande: 6, livraison: 9001, facture: 90270041, avoir: 91270006, article: 4900012001, ...suites }, vue: { page: 'easy', ...vue } };
  for (const d of docs) S.docs.push(completer(S, d));
  return S;
}
// Un document livré avec les données peut être très court : le reste vient de la fiche client et du tarif
export function completer(S, d) {
  const c = S.clients.find(x => x.id === d.client), vente = ['offre', 'commande', 'demande'].includes(d.cat);
  const o = { ...copie(d), n: String(d.n), pj: d.pj || [], note: d.note || '' };
  o.postes = (d.postes || []).map((p, i) => ({ p: (i + 1) * 10, u: 'BTE', remise: 0, refus: '', prix: S.articles.find(a => a.id === p.art)?.prix, ...p }));
  o.livre ??= c.livrer[0]?.id || c.id;
  if (vente) Object.assign(o, { type: { offre: 'OF', commande: 'CDCL', demande: 'CR' }[d.cat], refClient: '', dateCde: o.cree, souhait: '', validite: '', paiement: c.paiement, incoterm: c.incoterm, lieu: c.lieu, motif: '', blocLiv: '', blocFact: '', taxe: taxeDe(c), contact: c.contacts[0]?.[1] || '', port: null, ref: '', cree: S.jour, ...o });
  // Commande déjà enregistrée : ses quantités sont confirmées à la date demandée, sauf indication contraire
  if (d.cat === 'commande' && o.souhait) o.postes.forEach(p => { p.ech ??= [{ depart: o.souhait, liv: o.souhait, q: p.q * coef(p.u) }]; });
  if (d.cat === 'livraison') o.postes.forEach(p => { p.preleve ??= o.sm ? p.q : ''; });
  if (d.cat === 'facture' || d.cat === 'avoir') Object.assign(o, { taxe: taxeDe(c), port: 0, paiement: c.paiement, refClient: '', texte: '', relance: '', ...o, echeance: o.echeance || plus(o.date, DELAI[o.paiement || c.paiement]) });
  return o;
}
export const taxeDe = c => c.pays !== 'FR' && c.vies?.ok ? '0' : '1';
export const doc = (S, n) => S.docs.find(d => d.n === String(n).trim());
export const client = (S, id) => S.clients.find(c => c.id === id);
export const article = (S, id) => S.articles.find(a => a.id === id);
export const lieuLiv = (S, d) => { const c = client(S, d.client); return c?.livrer.find(x => x.id === d.livre) || c; };
export const coef = u => u === 'CAR' ? 10 : 1;
export const boites = p => (+p.q || 0) * coef(p.u);

// ----- Calcul du prix : brut, remise, port, TVA -----
export function calcul(S, d) {
  if (d.montant != null) return { lignes: [], brut: d.montant, remise: 0, produits: d.montant, port: 0, ht: d.montant, tva: 0, ttc: d.montant };
  const actifs = d.postes.filter(p => p.art && !p.refus);
  const lignes = d.postes.map(p => { const brut = r2(boites(p) * (p.prix || 0)), remise = r2(brut * (p.remise || 0) / 100); return { p, brut, remise, net: p.refus ? 0 : r2(brut - remise) }; });
  const produits = r2(lignes.reduce((t, l) => t + l.net, 0)), nb = actifs.reduce((t, p) => t + boites(p), 0);
  const port = d.port ?? (['offre', 'commande'].includes(d.cat) && nb && nb < 50 ? 12 : 0), ht = r2(produits + port), tva = d.taxe === '0' ? 0 : r2(ht * 0.055);
  return { lignes, nb, produits, port, ht, tva, ttc: r2(ht + tva), remise: r2(lignes.reduce((t, l) => t + (l.p.refus ? 0 : l.remise), 0)), brut: r2(lignes.reduce((t, l) => t + (l.p.refus ? 0 : l.brut), 0)) };
}
export const signe = d => d.cat === 'avoir' ? -1 : 1;

// ----- Stock et disponibilité -----
const livree = (S, d) => S.docs.some(x => x.cat === 'livraison' && x.cmd === d.n && x.sm);
export const ouvertes = (S, a, sauf) => S.docs.filter(d => d.cat === 'commande' && d.n !== sauf && !livree(S, d)).flatMap(d => d.postes.filter(p => p.art === a && !p.refus && p.q).map(p => ({ date: p.ech?.[0]?.depart || d.souhait || S.jour, q: boites(p), t: `Cde client ${d.n}` })));
export const engage = (S, a, sauf) => [...article(S, a).engages, ...ouvertes(S, a, sauf)];
export const dispo = (S, a, date, sauf) => { const x = article(S, a); return x.libre + x.receptions.filter(r => r.date < date).reduce((t, r) => t + r.q, 0) - engage(S, a, sauf).reduce((t, r) => t + r.q, 0); };
// Cherche le départ qui respecte la date souhaitée, sinon le premier qui permet de tout livrer
export function planifier(S, d, p) {
  const c = client(S, d.client), q = boites(p), departs = [];
  for (let i = 1, j = S.jour; i < 90; i++) { j = plus(j, 1); if (c.route.jours.includes(D(j).getUTCDay())) departs.push({ depart: j, liv: plusOuvres(j, c.route.transit) }); }
  const aTemps = departs.filter(x => x.liv <= d.souhait), bon = aTemps.filter(x => dispo(S, p.art, x.depart, d.n) >= q).pop();
  if (bon) return { ok: true, ech: [{ ...bon, q }] };
  const dernier = aTemps.at(-1), part = dernier ? Math.min(q, Math.max(0, dispo(S, p.art, dernier.depart, d.n))) : 0;
  const complet = departs.find(x => x.liv > d.souhait && dispo(S, p.art, x.depart, d.n) >= q);
  return { ok: false, unique: { date: d.souhait, ...(part ? dernier : {}), q: part }, complet: complet && { ...complet, q } };
}

// ----- Flux de documents -----
const parent = (S, d) => d.cat === 'livraison' ? doc(S, d.cmd) : d.ref ? doc(S, d.ref) : null;
export function flux(S, d) {
  let r = d; for (let p; (p = parent(S, r));) r = p;
  const liste = []; const suivre = (x, n) => { liste.push({ d: x, n }); if (x.cat === 'livraison' && x.sm) liste.push({ n: n + 1, t: 'Sortie marchandises', num: x.smDoc || '4900011' + x.n.slice(-3), date: x.smDate || x.date, st: 'Terminé' }); if (['facture', 'avoir'].includes(x.cat)) liste.push({ n: n + 1, t: 'Pièce comptable', num: x.n, date: x.date, st: 'Non soldé' }); S.docs.filter(y => parent(S, y) === x).forEach(y => suivre(y, n + 1)); };
  suivre(r, 0); return liste;
}
export const statut = (S, d) => {
  const suite = S.docs.filter(x => parent(S, x) === d);
  if (d.cat === 'offre') return suite.length ? 'Terminé' : 'Ouvert';
  if (d.cat === 'commande') return d.postes.length && d.postes.every(p => p.refus) || livree(S, d) ? 'Terminé' : suite.length ? 'En cours' : 'Ouvert';
  if (d.cat === 'livraison') return d.sm ? suite.length ? 'Terminé' : 'En cours' : 'Ouvert';
  if (d.cat === 'demande') return suite.length ? 'Terminé' : 'Ouvert';
  return 'Terminé';
};
export const NOMS = { offre: 'Offre', commande: 'Cmde standard', demande: 'Demande d’avoir', livraison: 'Livraison sortante', facture: 'Facture', avoir: 'Avoir' };

// ----- Données manquantes : [libellé, page, onglet, champ] -----
export function manques(S, d) {
  const m = [];
  if (d.cat === 'commande' && !d.refClient) m.push(['Réf. client', 'synth', null, 'refClient']);
  if (d.cat === 'offre' && !d.validite) m.push(['Fin de validité', 'synth', null, 'validite']);
  if (d.cat === 'commande' && !d.souhait) m.push(['Date livr. souhaitée', 'synth', 'ventes', 'souhait']);
  if (d.cat === 'demande' && !d.motif) m.push(['Motif de commande', 'synth', 'ventes', 'motif']);
  if (!d.postes.length) m.push(['Article', 'synth', 'postes', 'p.0.art']);
  d.postes.forEach((p, i) => { if (!(+p.q > 0)) m.push([`Poste ${p.p} : quantité d’ordre`, 'synth', 'postes', `p.${i}.q`]); });
  return m;
}
export const accord = (S, d) => { const t = Math.max(0, ...d.postes.map(p => +p.remise || 0)); return !t || d.cat === 'demande' || S.accords.some(a => a.client === d.client && a.taux >= t); };

// ----- Postes ouverts d'un compte -----
export function postesCompte(S, id) {
  const l = S.docs.filter(d => ['facture', 'avoir'].includes(d.cat) && (!id || d.client === id)).map(d => ({ d, n: d.n, client: d.client, type: d.cat === 'avoir' ? 'DG' : 'DR', date: d.date, ech: d.cat === 'avoir' ? d.date : d.echeance, montant: signe(d) * calcul(S, d).ttc, texte: d.texte, relance: d.relance, solde: !!d.solde, ref: maison(d) }));
  const z = S.paiements.filter(p => !id || p.client === id).map(p => ({ n: p.n, client: p.client, type: 'DZ', date: p.date, ech: p.date, montant: -p.montant, texte: p.texte || '', relance: '', ref: p.ref ? maison(doc(S, p.ref)) : '' }));
  return [...l, ...z].sort((a, b) => a.client.localeCompare(b.client) || a.date.localeCompare(b.date));
}

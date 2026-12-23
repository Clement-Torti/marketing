// SAP S/4HANA (thème Quartz Light), sur le modèle de SAP GUI ouvert depuis la barre de lancement Fiori
import { racine, copie, sansAccent } from './base.js';
import * as M from './sap-donnees.js';
import { ecrans } from './sap-ecrans.js';
import { tutoriels, missions, depart } from './sap-tutos.js';

// Transactions disponibles : nom affiché, famille d'écran, catégorie, mode
export const TCODES = {
  VA21: ['Créer offre', 'vente', 'offre', 'creer'], VA22: ['Modifier offre', 'vente', 'offre', 'modifier'], VA23: ['Afficher offre', 'vente', 'offre', 'afficher'], VA25: ['Liste des offres', 'liste', 'offre'],
  VA01: ['Créer commande client', 'vente', 'commande', 'creer'], VA02: ['Modifier commande client', 'vente', 'commande', 'modifier'], VA03: ['Afficher commande client', 'vente', 'commande', 'afficher'], VA05: ['Liste des commandes clients', 'liste', 'commande'], 'V.02': ['Commandes incomplètes', 'liste', 'incomplet'],
  VL01N: ['Créer livraison sortante avec réf. à la cde client', 'liv', null, 'creer'], VL02N: ['Modifier livraison sortante', 'liv', null, 'modifier'], VL03N: ['Afficher livraison sortante', 'liv', null, 'afficher'],
  VF01: ['Créer document de facturation', 'fact', null, 'creer'], VF02: ['Modifier document de facturation', 'fact', null, 'modifier'], VF03: ['Afficher document de facturation', 'fact', null, 'afficher'],
  MMBE: ['Synthèse des stocks', 'stock'], CO09: ['Synthèse de disponibilité', 'dispo'], BP: ['Gestion du partenaire', 'bp'], XD03: ['Afficher client', 'bp'], FBL5N: ['Postes individuels clients', 'comptes']
};
const DATES = ['souhait', 'validite', 'dateCde', 'date', 'date2', 'jusque'], NOMBRES = ['q', 'remise', 'port', 'preleve', 'montant'], CODES = ['art', 'u', 'type', 'paiement', 'incoterm', 'motif', 'blocLiv', 'blocFact', 'refus', 'nType', 'relance'];
const LISTES = { paiement: M.PAIEMENT, incoterm: M.INCOTERMS, motif: M.MOTIFS, blocLiv: M.BLOC_LIV, blocFact: M.BLOC_FACT, refus: M.REFUS, u: M.UNITES, relance: M.RELANCE };

async function monter(el, S, { change }) {
  const app = await racine(el, 'sap'), V = S.vue;
  Object.assign(V, { i: V.i || {}, raw: {}, hist: V.hist || [], ouverts: V.ouverts || ['fav', 'log', 'adv', 'ven'], sel: 0, msg: null, pop: null });
  const E = ecrans(S, V, TCODES, LISTES);
  const dire = (t, x) => { V.msg = [t, x]; return false; };

  // ----- Saisie : tout est gardé tel quel, puis contrôlé à la touche Entrée -----
  function poser(p, brut) {
    const cle = p.split('.').pop(), t = String(brut).trim(), d = V.d;
    let v = brut;
    if (DATES.includes(cle)) { v = t ? M.lireDate(t, S.jour) : ''; if (v === null) return `Saisissez la date au format JJ.MM.AAAA : « ${t} » n’est pas une date.`; }
    else if (NOMBRES.includes(cle)) { v = t === '' ? '' : +t.replace(/[\s%€]/g, '').replace(',', '.'); if (Number.isNaN(v) || v < 0) return `Saisissez une valeur numérique : « ${t} » est incorrect.`; }
    else if (CODES.includes(cle)) v = t.toUpperCase(); else if (typeof brut === 'string' && cle !== 'note') v = t;
    if (LISTES[cle] && v && !(v in LISTES[cle])) return `Entrée ${v} inexistante : utilisez l’aide à la saisie (F4).`;
    if (p === 'c.remise') { cibles().forEach(x => { x.remise = v || 0; }); return; }
    if (p === 'c.port') { d.port = v === '' ? 0 : v; return; }
    if (p === 'c.nType' || p === 'c.montant') { V[p.slice(2)] = v; return; }
    if (p.startsWith('p.')) {
      const i = +p.split('.')[1]; if (v === '' && !d.postes[i]) return;
      const l = d.postes[i] ||= { p: 0, art: '', q: '', u: 'BTE', remise: 0, refus: '' };
      if (cle === 'art') { if (!v) { l.art = ''; return; } const a = M.article(S, v); if (!a) return `L’article ${v} n’existe pas ou n’est pas activé. Utilisez l’aide à la saisie (F4).`; if (l.art !== v) Object.assign(l, { art: v, prix: a.prix, ech: null }); return; }
      if (['q', 'u'].includes(cle) && l[cle] !== v) l.ech = null;
      l[cle] = v; return;
    }
    if (p.startsWith('i.')) { V.i[cle] = v; return; }
    if (p.startsWith('x.')) { V.pop[cle] = v; return; }
    if (p.startsWith('r.')) { V.r[p.split('.')[1]][cle] = v; return; }
    if (p.startsWith('k.')) { V.kcompte[cle] = v; return; }
    if (p === 'client') {
      const c = M.client(S, v); if (!v) return; if (!c) return `Le client ${v} n’existe pas pour l’organisation commerciale BR01. Utilisez l’aide à la saisie (F4).`;
      if (d.client !== v) { Object.assign(d, { client: v, livre: c.livrer[0]?.id || c.id, paiement: c.paiement, incoterm: c.incoterm, lieu: c.lieu, taxe: M.taxeDe(c), contact: c.contacts[0]?.[1] || '' }); d.postes.forEach(l => { l.ech = null; }); V.choixLivre = c.livrer.length > 1; }
      return;
    }
    if (p === 'livre') { const c = M.client(S, d.client); if (v && v !== c?.id && !c?.livrer.some(x => x.id === v)) return `Le réceptionnaire ${v} n’est pas défini pour le donneur d’ordre ${d.client || ''}.`; }
    if (p === 'souhait' && v) { if (v < S.jour) return `La date de livraison ${M.dateSap(v)} est dans le passé.`; if (d.souhait !== v) d.postes.forEach(l => { l.ech = null; }); }
    if (p === 'contact') { const c = M.client(S, d.client); if (v && !c?.contacts.some(x => x[1] === v)) return `${v} n’est pas un interlocuteur du client. Utilisez l’aide à la saisie (F4).`; }
    d[p] = v;
  }
  const cibles = () => V.page === 'poste' ? [V.d.postes[V.sel]].filter(Boolean) : V.d.postes;
  function valider() {
    for (const [p, v] of Object.entries(V.raw)) { const e = poser(p, v); if (e) { V.foc = p; V.faux = p; return dire('E', e); } delete V.raw[p]; }
    V.faux = '';
    const d = V.d; if (!d || V.mode === 'afficher' || !['synth', 'entete', 'poste'].includes(V.page)) return true;
    d.postes = d.postes.filter(l => l && (l.art || l.q)); d.postes.forEach((l, i) => { l.p = (i + 1) * 10; });
    const sans = d.postes.findIndex(l => !l.art); if (sans >= 0) { V.foc = `p.${sans}.art`; return dire('E', 'Saisissez un article pour chaque poste.'); }
    if (V.nType) { const t = V.nType, m = V.montant; V.nType = V.montant = ''; if (t === 'K007') cibles().forEach(x => { x.remise = m || 0; }); else if (t === 'HD00' && V.page === 'entete') d.port = m || 0; else if (t === 'PR00') return dire('E', 'Condition PR00 : le prix vient du tarif, la saisie manuelle n’est pas autorisée.'); else return dire('E', `Type de condition ${t} non autorisé ici. Utilisez K007 (remise client)${V.page === 'entete' ? ' ou HD00 (fret)' : ''}.`); }
    if (!M.accord(S, d)) dire('W', 'Remise sans accord enregistré de C. Muller : à la sauvegarde, le document sera bloqué pour la livraison.');
    if (V.choixLivre) { V.choixLivre = false; V.pop = { t: 'livre' }; return false; }
    if (d.cat === 'commande' && d.client && d.souhait) for (const l of d.postes) if (!l.ech && +l.q > 0 && !l.refus) { const r = M.planifier(S, d, l); if (r.ok) l.ech = r.ech; else { V.pop = { t: 'dispo', i: d.postes.indexOf(l), ...r }; return false; } }
    return true;
  }

  // ----- Navigation -----
  const neuf = cat => ({ cat, type: { offre: 'OF', commande: 'CDCL', demande: 'CR' }[cat], n: '', client: '', livre: '', refClient: '', dateCde: S.jour, souhait: '', validite: '', paiement: '', incoterm: '', lieu: '', motif: '', blocLiv: '', blocFact: cat === 'demande' ? '08' : '', taxe: '1', contact: '', port: null, note: '', pj: [], ref: '', cree: S.jour, postes: [] });
  const vider = () => { V.d = V.r = V.kcompte = null; V.raw = {}; V.faux = V.foc = ''; V.sel = 0; V.pop = null; V.nType = V.montant = ''; V.avant = ''; };
  function lancer(code) {
    const [nom, fam, cat, mode] = TCODES[code]; vider();
    Object.assign(V, { tc: code, fam, cat, mode, page: { vente: 'init', liv: 'init', fact: 'init', bp: 'bp' }[fam] || fam, onglet: '', res: null });
    V.hist = [code, ...V.hist.filter(x => x !== code)].slice(0, 6);
    V.i = { type: '', doc: S.mem[cat || fam] || '', cmd: S.mem.commande || '', date: fam === 'vente' ? '' : S.jour, date2: '', art: fam === 'vente' ? '' : S.mem.art || '', client: fam === 'comptes' ? S.mem.client || '' : '', quoi: 'ouverts', ...(fam === 'fact' ? { doc: S.mem.livraison || '', num: S.mem.facture || '' } : {}) };
    if (fam === 'bp') { V.i.nom = ''; V.i.num = ''; if (code === 'XD03') dire('I', 'La transaction XD03 est remplacée par BP dans S/4HANA. Vous êtes dirigée vers BP.'); }
    if (V.cat === 'incomplet') A.executer();
    return nom;
  }
  function commande(t) {
    t = t.trim().toUpperCase(); if (!t) return A.suite();
    const nu = t.replace(/^\/[NO]/, ''), force = nu !== t;
    if (t === '/N') return modifie() ? quitter('easy') : aller('easy');
    if (['/NEND', '/NEX', '/I'].includes(t)) return dire('I', 'La fermeture de session n’est pas simulée. Utilisez le bouton Quitter au-dessus de l’écran.');
    if (!TCODES[nu]) return dire('E', `La transaction ${nu} n’existe pas ou n’est pas disponible dans la simulation.`);
    if (!force && !['easy', 'flp'].includes(V.page)) return dire('E', `Code ${nu} non reconnu depuis cet écran. Saisissez /n${nu} pour quitter la transaction et en ouvrir une autre.`);
    if (modifie()) return quitter(nu);
    lancer(nu);
  }
  const modifie = () => ['synth', 'entete', 'poste', 'liv', 'fact', 'comptedet'].includes(V.page) && V.mode !== 'afficher' && V.d && (Object.keys(V.raw).length > 0 || JSON.stringify({ ...V.d }) !== V.avant);
  const figer = () => { V.avant = JSON.stringify({ ...V.d }); };
  const quitter = vers => { V.pop = { t: 'quitter', vers }; };
  function aller(vers) { if (TCODES[vers]) return lancer(vers); vider(); V.page = vers; V.tc = ''; }
  const retour = () => {
    if (V.pop) return A.fermer();
    if (V.page === 'flux') { V.page = V.dou || 'easy'; return; }
    if (['entete', 'poste'].includes(V.page)) { if (V.mode === 'afficher') V.raw = {}; else if (!valider() && !V.pop) return; V.page = 'synth'; V.onglet = 'postes'; return; }
    if (V.page === 'selref') { V.page = 'init'; return; }
    if (V.page === 'comptedet') { if (modifie()) return quitter('comptesliste'); V.page = 'comptesliste'; V.d = null; return; }
    if (['listeres', 'stockres', 'dispores', 'comptesliste'].includes(V.page)) { if (V.cat === 'incomplet') return aller('easy'); V.page = V.fam; V.raw = {}; return; }
    if (['synth', 'liv', 'fact'].includes(V.page)) { if (modifie()) return quitter('init'); const n = V.d?.n; lancer(V.tc); if (n && V.mode !== 'creer') V.i[V.fam === 'fact' ? 'num' : 'doc'] = n; return; }
    if (V.page === 'flp') return;
    aller(V.page === 'easy' ? 'flp' : 'easy');
  };
  const ouvrirVente = (n, mode) => { const d = M.doc(S, n); V.d = copie(d); V.mode = mode; V.page = 'synth'; V.onglet = 'postes'; V.sel = 0; V.pop = null; S.mem[d.cat] = d.n; figer(); };
  const afficher = d => { const c = { offre: 'VA23', commande: 'VA03', demande: 'VA03', livraison: 'VL03N', facture: 'VF03', avoir: 'VF03' }[d.cat]; lancer(c); if (V.fam === 'vente') ouvrirVente(d.n, 'afficher'); else { V.d = copie(d); V.page = V.fam; V.onglet = V.fam === 'liv' ? 'postes' : ''; V.mode = 'afficher'; figer(); } };

  function copierRef(src, choix) {
    const cat = V.i.type === 'CR' ? 'demande' : V.cat, d = neuf(cat);
    for (const k of ['client', 'livre', 'taxe', 'port']) d[k] = src[k];
    const c = M.client(S, src.client);
    Object.assign(d, { ref: src.n, paiement: src.paiement || c.paiement, incoterm: src.incoterm || c.incoterm, lieu: src.lieu || c.lieu, contact: src.contact || c.contacts[0]?.[1] || '', souhait: src.souhait && src.souhait >= S.jour ? src.souhait : '', refClient: cat === 'demande' ? src.refClient : '' });
    d.postes = copie(src.postes).filter((l, i) => !l.refus && (!choix || choix[i].ok)).map((l, i) => ({ ...l, p: (i + 1) * 10, q: choix ? choix.filter(x => x.ok)[i].q : l.q, ech: null, preleve: undefined }));
    V.d = d; V.page = 'synth'; V.onglet = cat === 'demande' ? 'ventes' : 'postes'; V.pop = null; V.avant = '';
    dire('S', `${M.NOMS[src.cat]} ${src.n} copiée. Contrôlez les données, puis sauvegardez.`.replace('Avoir', 'L’avoir'));
    valider();
  }
  const chercherRef = () => {
    if (!valider()) return null; const n = V.pop.n, d = M.doc(S, n), o = V.pop.onglet;
    if (!n) { dire('E', 'Saisissez le numéro du document de référence.'); return null; }
    if (!d || (o === 'facture' ? d.cat !== 'facture' : d.cat !== o)) { dire('E', `${M.NOMS[o]} ${n} : document inexistant.`); return null; }
    if (d.cat === 'offre' && V.i.type === 'CDCL' && M.statut(S, d) === 'Terminé') { dire('E', `Ce document a servi intégralement de référence : l’offre ${n} a déjà une commande.`); return null; }
    if (d.cat === 'offre' && d.validite && d.validite < S.jour) { dire('E', `La validité de l’offre ${n} a expiré le ${M.dateSap(d.validite)}.`); return null; }
    if (d.montant != null) { dire('E', `Facture ${n} : reprise de l’ancien système, sans postes à copier.`); return null; }
    return d;
  };

  // ----- Sauvegarde -----
  const suivant = k => { const base = { offre: 20000000, demande: 60000000 }[k] || 0; return String(base + S.suites[k]++); };
  function sauverVente(force) {
    if (!valider()) { if (V.pop) V.pop.apres = 'sauver'; return; }
    const d = V.d; if (V.mode === 'afficher') return dire('I', 'Mode affichage : aucune modification à sauvegarder.');
    if (!d.client) { V.foc = 'client'; return dire('E', 'Saisissez un donneur d’ordre.'); }
    const m = M.manques(S, d); if (m.length && !force) { V.pop = { t: 'incomplet' }; return; }
    const cree = !d.n; if (cree) d.n = suivant(d.cat);
    d.incomplet = m.length > 0; if (d.blocLiv === 'Z1' && M.accord(S, d)) d.blocLiv = '';
    if (!M.accord(S, d)) d.blocLiv = 'Z1';
    const i = S.docs.findIndex(x => x.n === d.n); if (i < 0) S.docs.push(copie(d)); else S.docs[i] = copie(d);
    S.mem[d.cat] = d.n; if (d.cat === 'demande') S.mem.livraison = d.n;
    const tc = V.tc, nom = M.TYPES[d.type]; lancer(tc); V.i.doc = d.n;
    dire(d.blocLiv === 'Z1' ? 'W' : 'S', `${nom} ${d.n} a été sauvegardée${m.length ? ' (document incomplet)' : ''}${d.blocLiv === 'Z1' ? ', bloquée : remise à valider par C. Muller' : ''}`);
  }
  function creerLiv() {
    const d = M.doc(S, V.i.cmd), date = V.i.date;
    if (!V.i.cmd) { V.foc = 'i.cmd'; return dire('E', 'Saisissez une commande client.'); }
    if (!d || d.cat !== 'commande') return dire('E', `La commande ${V.i.cmd} n’existe pas.`);
    if (d.incomplet) return dire('E', `La commande ${d.n} est incomplète : complétez-la dans VA02.`);
    if (d.blocLiv) return dire('E', `Commande ${d.n} bloquée pour la livraison : ${M.BLOC_LIV[d.blocLiv]}.`);
    const deja = S.docs.filter(x => x.cat === 'livraison' && x.cmd === d.n);
    const postes = d.postes.filter(l => !l.refus).map(l => { const ech = (l.ech || [{ depart: d.souhait, q: M.boites(l) }]), q = ech.filter(e => e.depart <= date).reduce((t, e) => t + e.q, 0) - deja.reduce((t, x) => t + (x.postes.find(y => y.p === l.p)?.q || 0), 0); return { p: l.p, art: l.art, q, u: 'BTE', preleve: '' }; }).filter(l => l.q > 0);
    if (!postes.length) { const prem = d.postes.flatMap(l => l.ech || []).map(e => e.depart).sort()[0]; return deja.length ? dire('E', `La commande ${d.n} est déjà entièrement livrée : livraison ${deja[0].n}.`) : dire('E', `Aucune échéance à livrer pour la commande ${d.n} jusqu’au ${M.dateSap(date)}${prem ? ` : départ prévu le ${M.dateSap(prem)}` : ''}.`); }
    V.d = { cat: 'livraison', n: '', cmd: d.n, client: d.client, livre: d.livre, date, sm: false, pj: [], note: '', postes }; V.page = 'liv'; V.onglet = 'postes'; V.avant = '';
  }
  function sauverLiv(sm) {
    if (!valider()) return; const d = V.d;
    if (V.mode === 'afficher' || d.sm) return dire('I', d.sm ? `La sortie de marchandises de la livraison ${d.n} est déjà enregistrée.` : 'Mode affichage : aucune modification à sauvegarder.');
    if (sm) {
      const x = d.postes.find(l => l.preleve !== l.q); if (x) { V.onglet = 'prelev'; V.foc = `p.${d.postes.indexOf(x)}.preleve`; return dire('E', `Poste ${x.p} : la quantité prélevée (${x.preleve || 0}) doit être égale à la quantité livrée (${x.q}).`); }
      const y = d.postes.find(l => M.article(S, l.art).libre < l.q); if (y) return dire('E', `Déficit de stock à utilisation libre : ${y.q - M.article(S, y.art).libre} BTE, article ${y.art}, division BR01, magasin 0001.`);
    }
    if (!d.n) { const b = String(80000000 + +d.cmd); d.n = M.doc(S, b) ? String(80000000 + S.suites.livraison++) : b; }
    if (sm) { d.sm = true; d.smDate = S.jour; d.smDoc = String(S.suites.article++); d.postes.forEach(l => { M.article(S, l.art).libre -= l.q; }); }
    const i = S.docs.findIndex(x => x.n === d.n); if (i < 0) S.docs.push(copie(d)); else S.docs[i] = copie(d);
    S.mem.livraison = S.mem.liv = d.n; lancer(V.tc); V.i.doc = d.n;
    dire('S', sm ? `Livraison ${d.n} : sortie de marchandises enregistrée, document article ${d.smDoc}` : `Livraison ${d.n} a été sauvegardée`);
  }
  function preparerFact() {
    const n = String(V.i.doc || '').trim(), d = M.doc(S, n), non = c => { V.journal = c; dire('E', 'Aucun document de facturation généré. Consultez le journal.'); return null; };
    V.journal = ''; if (!n) { V.foc = 'i.doc'; dire('E', 'Saisissez le document à facturer : livraison ou demande d’avoir.'); return null; }
    if (!d) return non(`Le document ${n} n’existe pas.`);
    if (S.docs.some(x => x.ref === n && ['facture', 'avoir'].includes(x.cat))) return non(`Le document ${n} a déjà été facturé.`);
    if (d.cat === 'demande') {
      if (d.incomplet) return non(`La demande d’avoir ${n} est incomplète.`);
      if (d.blocFact) return non(`Le document ${n} est bloqué pour la facturation : ${M.BLOC_FACT[d.blocFact]}. Retirez le blocage dans VA02 après accord.`);
      return { cat: 'avoir', n: '', ref: n, client: d.client, livre: d.livre, date: S.jour, taxe: d.taxe, port: M.calcul(S, d).port, paiement: d.paiement, incoterm: d.incoterm, lieu: d.lieu, refClient: d.refClient, texte: '', relance: '', pj: [], note: '', postes: copie(d.postes.filter(l => !l.refus)) };
    }
    if (d.cat !== 'livraison') return non(`Le document ${n} n’est pas facturable directement : facturez la livraison.`);
    if (!d.sm) return non(`Livraison ${n} : la sortie de marchandises n’est pas enregistrée.`);
    const c = M.doc(S, d.cmd); if (c.blocFact) return non(`La commande ${c.n} est bloquée pour la facturation : ${M.BLOC_FACT[c.blocFact]}.`);
    return { cat: 'facture', n: '', ref: n, client: d.client, livre: d.livre, date: S.jour, taxe: c.taxe, port: M.calcul(S, c).port, paiement: c.paiement, incoterm: c.incoterm, lieu: c.lieu, refClient: c.refClient, texte: '', relance: '', pj: [], note: '', postes: d.postes.map(l => { const o = c.postes.find(x => x.p === l.p); return { ...o, q: l.q, u: 'BTE', preleve: undefined, ech: undefined }; }) };
  }
  function sauverFact() {
    if (V.mode !== 'creer') return dire('I', 'Facture déjà comptabilisée : on ne la modifie pas. Pour corriger, créez une demande d’avoir (VA01).');
    if (V.page === 'init') { if (!valider()) return; const x = preparerFact(); if (!x) return; V.d = x; }
    const d = V.d; d.n = suivant(d.cat); d.echeance = M.plus(d.date, M.DELAI[d.paiement]); if (d.cat === 'avoir') d.echeance = d.date;
    S.docs.push(copie(d)); S.mem.facture = S.mem.fact = d.n; S.mem.client = d.client; lancer('VF01'); V.i.doc = '';
    dire('S', `${d.cat === 'avoir' ? 'Avoir' : 'Facture'} (${d.cat === 'avoir' ? 'G2' : 'F2'}) : le document ${d.n} a été sauvegardé`);
  }

  // ----- Actions des boutons -----
  const NON = () => dire('I', 'Non disponible dans la simulation.');
  const A = {
    non: NON,
    home: () => modifie() ? quitter('flp') : aller('flp'),
    lancer: v => { if (TCODES[v]) lancer(v); else if (v === 'easy') aller('easy'); else NON(); },
    ok: () => { const c = V.cmd || ''; V.cmd = ''; commande(c); },
    hist: () => { V.pop = V.pop?.t === 'hist' ? null : { t: 'hist' }; }, plus: () => { V.pop = V.pop?.t === 'plus' ? null : { t: 'plus' }; },
    noeud: v => { V.ouverts = V.ouverts.includes(v) ? V.ouverts.filter(x => x !== v) : [...V.ouverts, v]; },
    favoris: () => { if (!V.noeud) return dire('W', 'Sélectionnez d’abord une transaction dans le menu.'); if (S.favoris.includes(V.noeud)) return dire('I', `${V.noeud} est déjà dans vos favoris.`); S.favoris.push(V.noeud); if (!V.ouverts.includes('fav')) V.ouverts.push('fav'); dire('S', `Transaction ${V.noeud} ajoutée aux favoris`); },
    supfav: () => { if (!S.favoris.includes(V.noeud)) return dire('W', 'Sélectionnez d’abord un favori.'); S.favoris.splice(S.favoris.indexOf(V.noeud), 1); dire('S', `Favori ${V.noeud} supprimé`); },
    retour, terminer: () => modifie() ? quitter('easy') : aller('easy'), annuler: retour,
    onglet: v => { if (V.mode !== 'afficher' && !valider()) { if (!V.pop) return; } V.onglet = v; },
    fermer: () => { V.pop = V.pop?.mem || null; }, aidemenu: () => { V.pop = { t: 'aide' }; },
    suite: () => {
      const p = V.page, i = V.i;
      if (p === 'flp' || p === 'easy') { if (V.noeud && TCODES[V.noeud]) lancer(V.noeud); return; }
      if (!valider()) return;
      if (p === 'init' && V.fam === 'vente') {
        if (V.mode === 'creer') { if (!i.type) { V.foc = 'i.type'; return dire('E', `Saisissez un type ${V.cat === 'offre' ? 'd’offre' : 'de commande client'}.`); } if (!(V.cat === 'offre' ? ['OF'] : ['CDCL', 'CR']).includes(i.type)) { V.foc = 'i.type'; return dire('E', `Le type de document de vente ${i.type} n’est pas défini pour cette transaction.`); } V.d = neuf(i.type === 'CR' ? 'demande' : V.cat); V.page = 'synth'; V.onglet = i.type === 'CR' ? 'ventes' : 'postes'; V.foc = 'client'; figer(); return; }
        if (!i.doc) { V.foc = 'i.doc'; return dire('E', 'Saisissez un numéro de document.'); }
        const d = M.doc(S, i.doc), bon = V.cat === 'offre' ? ['offre'] : ['commande', 'demande']; if (!d || !bon.includes(d.cat)) return dire('E', `Document de vente ${i.doc} inexistant dans cette transaction.`);
        return ouvrirVente(d.n, V.mode);
      }
      if (p === 'init' && V.fam === 'liv') { if (V.mode === 'creer') return creerLiv(); const d = M.doc(S, i.doc); if (d?.cat !== 'livraison') return dire('E', `La livraison ${i.doc} n’existe pas.`); V.d = copie(d); V.page = 'liv'; V.onglet = 'postes'; S.mem.livraison = d.n; figer(); return; }
      if (p === 'init' && V.fam === 'fact') { if (V.mode === 'creer') { const x = preparerFact(); if (x) { V.d = x; V.page = 'fact'; V.avant = ''; } return; } const d = M.doc(S, i.num); if (!['facture', 'avoir'].includes(d?.cat)) return dire('E', `Le document de facturation ${i.num} n’existe pas.`); V.d = copie(d); V.page = 'fact'; S.mem.facture = d.n; figer(); return; }
      if (p === 'bp') return A.cherchebp();
      if (['stock', 'dispo', 'liste', 'comptes'].includes(p)) return A.executer();
      if (p === 'selref') return A.copiersel();
    },
    executer: () => {
      if (!valider()) return; const i = V.i;
      if (['stock', 'dispo'].includes(V.fam)) { i.art = String(i.art).toUpperCase(); if (!M.article(S, i.art)) { V.foc = 'i.art'; return dire('E', i.art ? `L’article ${i.art} n’existe pas. Utilisez l’aide à la saisie (F4).` : 'Saisissez un article.'); } S.mem.art = i.art; V.page = V.fam + 'res'; return; }
      if (i.client && !M.client(S, i.client)) { V.foc = 'i.client'; return dire('E', `Le client ${i.client} n’existe pas.`); }
      if (V.fam === 'comptes') { V.page = 'comptesliste'; const n = E.lignesComptes().length; S.mem.client = i.client; return dire(n ? 'S' : 'I', n ? `${n} poste${n > 1 ? 's' : ''} affiché${n > 1 ? 's' : ''}` : 'Aucun poste sélectionné'); }
      V.page = 'listeres'; V.tri = null; const n = E.lignesListe().length; dire(n ? 'S' : 'I', n ? `${n} poste${n > 1 ? 's' : ''} sélectionné${n > 1 ? 's' : ''}` : 'Aucun document ne correspond aux critères');
    },
    cherchebp: () => {
      if (!valider()) return; const { nom, num } = V.i;
      if (num) { if (!M.client(S, num)) return dire('E', `Le partenaire ${num} n’existe pas.`); V.res = [num]; return A.bp(num); }
      if (!nom) return dire('E', 'Saisissez un nom ou un numéro de partenaire.');
      const m = sansAccent(nom.replace(/\*/g, '')); V.res = S.clients.filter(c => sansAccent(c.nom + ' ' + c.ville).includes(m)).map(c => c.id); dire(V.res.length ? 'S' : 'I', V.res.length ? `${V.res.length} partenaire${V.res.length > 1 ? 's' : ''} trouvé${V.res.length > 1 ? 's' : ''}` : 'Aucun partenaire trouvé');
    },
    bp: v => { V.i.fiche = v; S.mem.client = v; V.onglet ||= 'adresse'; }, rolebp: v => { V.onglet = v; },
    fiche: () => { if (!V.d?.client) return dire('E', 'Saisissez d’abord un donneur d’ordre.'); if (modifie()) return dire('W', 'Sauvegardez d’abord le document, puis ouvrez la fiche client.'); const c = V.d.client; lancer('BP'); V.res = [c]; A.bp(c); },
    reference: () => { if (!valider()) return; if (V.page === 'init') { if (!V.i.type) { V.foc = 'i.type'; return dire('E', 'Saisissez d’abord le type de document.'); } if (!(V.cat === 'offre' ? ['OF'] : ['CDCL', 'CR']).includes(V.i.type)) return A.suite(); } V.pop = { t: 'ref', onglet: V.i.type === 'CR' ? 'facture' : 'offre', n: '' }; },
    ongletref: v => { V.pop.onglet = v; V.pop.n = ''; V.raw = {}; },
    copier: () => { const d = chercherRef(); if (d) copierRef(d); },
    selpostes: () => { const d = chercherRef(); if (d) { V.src = d.n; V.r = d.postes.map(l => ({ ok: true, q: l.q })); V.page = 'selref'; V.pop = null; } },
    copiersel: () => { if (!valider()) return; const src = M.doc(S, V.src); if (!V.r.some(x => x.ok)) return dire('E', 'Sélectionnez au moins un poste.'); const trop = V.r.findIndex((x, i) => x.ok && x.q > src.postes[i].q); if (trop >= 0) return dire('E', `Poste ${src.postes[trop].p} : la quantité dépasse celle du document de référence (${src.postes[trop].q}).`); copierRef(src, V.r); },
    entete: v => { if (V.mode !== 'afficher' && !valider()) return; if (!V.d.client) return dire('E', 'Saisissez d’abord un donneur d’ordre.'); V.page = 'entete'; V.onglet = v || 'ventes'; },
    poste: v => { if (V.mode !== 'afficher' && !valider()) return; if (!V.d.postes[V.sel]) return dire('E', 'Sélectionnez d’abord un poste.'); V.page = 'poste'; V.onglet = v || 'ventesa'; },
    voisin: v => { if (V.mode !== 'afficher' && !valider()) return; V.sel = Math.min(Math.max(V.sel + +v, 0), V.d.postes.length - 1); },
    supprimer: () => { if (!valider()) return; const l = V.d.postes[V.sel]; if (!l) return dire('E', 'Sélectionnez d’abord un poste.'); if (V.d.n && S.docs.some(x => x.cmd === V.d.n || x.ref === V.d.n)) return dire('E', `Poste ${l.p} : suppression impossible, un document suivant existe. Saisissez un motif de refus.`); V.d.postes.splice(V.sel, 1); V.d.postes.forEach((x, i) => { x.p = (i + 1) * 10; }); V.sel = 0; dire('S', `Poste ${l.p} supprimé`); },
    echeances: () => A.poste('echeances'), conditions: () => A.poste('conditions'),
    copref: () => { if (!valider()) return; if (V.fam === 'vente') return A.reference(); },
    dispo: v => { const { i, unique, complet, apres } = V.pop, l = V.d.postes[i]; if (v === 'unique') { if (!unique.q) return dire('W', 'Rien n’est disponible à cette date. Choisissez la livraison complète.'); l.ech = [{ depart: unique.depart, liv: unique.liv, q: unique.q }]; } else if (v === 'complet') l.ech = [{ depart: complet.depart, liv: complet.liv, q: complet.q }]; else l.ech = [...(unique.q ? [{ depart: unique.depart, liv: unique.liv, q: unique.q }] : []), { depart: complet.depart, liv: complet.liv, q: complet.q - unique.q }]; V.pop = null; if (valider() && apres) sauverVente(); else if (V.pop) V.pop.apres = apres; },
    livre: v => { V.d.livre = v; const l = M.lieuLiv(S, V.d); if (V.d.incoterm === 'DAP') V.d.lieu = l.ville; const a = V.pop.apres; V.pop = null; if (valider() && a) sauverVente(); },
    protocole: () => { if (V.mode !== 'afficher' && !valider()) return; const m = M.manques(S, V.d); if (!m.length) { V.pop = null; return dire('S', 'Le document est complet'); } V.pop = { t: 'protocole' }; },
    completer: v => { const m = M.manques(S, V.d)[+v || 0]; V.pop = null; V.page = 'synth'; if (m[2]) V.onglet = m[2]; V.foc = m[3]; },
    sauver: v => { if (V.fam === 'vente' && ['synth', 'entete', 'poste'].includes(V.page)) return sauverVente(v === 'force'); if (V.page === 'liv') return sauverLiv(); if (V.fam === 'fact') return sauverFact(); if (V.page === 'comptedet') { if (!valider()) return; const d = M.doc(S, V.kcompte.n); d.relance = V.kcompte.relance; d.texte = V.kcompte.texte; V.page = 'comptesliste'; V.d = null; return dire('S', 'Les modifications ont été sauvegardées'); } dire('I', 'Aucune donnée à sauvegarder sur cet écran.'); },
    sm: () => sauverLiv(true),
    prelever: () => { V.d.postes.forEach(l => { l.preleve = l.q; }); V.raw = {}; V.onglet = 'prelev'; },
    modifier: () => { if (V.fam === 'vente') { V.mode = 'modifier'; V.tc = V.cat === 'offre' ? 'VA22' : 'VA02'; figer(); } else if (V.fam === 'liv') { V.mode = 'modifier'; V.tc = 'VL02N'; } else NON(); },
    flux: () => { let d = V.d; if (['listeres', 'comptesliste'].includes(V.page)) d = V.choix && M.doc(S, V.choix); else if (V.page === 'init') d = M.doc(S, V.i[V.fam === 'fact' && V.mode !== 'creer' ? 'num' : V.fam === 'liv' && V.mode === 'creer' ? 'cmd' : 'doc']); if (!d?.n) return dire('E', 'Sauvegardez ou sélectionnez d’abord un document.'); V.dou = V.page; V.fluxDe = d.n; V.page = 'flux'; V.choix = d.n; },
    affdoc: v => { const d = M.doc(S, v || V.choix); if (!d) return dire('E', 'Sélectionnez un document dans la liste.'); afficher(d); },
    tri: v => { V.tri = V.tri?.[0] === v ? [v, -V.tri[1]] : [v, 1]; },
    imprimer: () => { const d = V.d?.n ? V.d : V.page === 'fact' ? V.d : null; if (!d) return dire('E', 'Sauvegardez d’abord le document : l’aperçu se fait sur un document enregistré.'); V.pop = { t: 'apercu' }; },
    gos: () => { V.pop = { t: 'gos' }; }, joindre: v => { if (V.d.pj.includes(v)) return dire('I', 'Cette pièce est déjà jointe.'); V.d.pj.push(v); const x = V.d.n && M.doc(S, V.d.n); if (x && !x.pj.includes(v)) { x.pj.push(v); if (V.avant) { const a = JSON.parse(V.avant); a.pj = [...x.pj]; V.avant = JSON.stringify(a); } } dire('S', `Pièce jointe créée : ${v}`); },
    journal: () => { V.pop = { t: 'journal' }; }, statuts: () => { V.dou = V.page; A.entete('statut'); },
    detcompte: v => { const n = v || V.choix, d = M.doc(S, n); if (!d) return dire('W', 'Sélectionnez une facture ou un avoir.'); V.kcompte = { n: d.n, relance: d.relance || '', texte: d.texte || '' }; V.d = V.kcompte; V.mode = 'modifier'; V.page = 'comptedet'; figer(); },
    f4: v => { V.pop = { t: 'f4', champ: v, mem: V.pop?.t === 'ref' ? V.pop : null }; },
    prendre: v => { const p = V.pop.champ, mem = V.pop.mem; V.pop = mem || null; if (p === 'cmd') { V.cmd = v; return; } V.raw[p] = v; V.foc = p; if (!mem) { const e = poser(p, v); delete V.raw[p]; if (e) return dire('E', e); if (p === 'client') valider(); } },
    oui: () => { const v = V.pop.vers; V.pop = null; A.sauver(); if (!V.pop && V.msg?.[0] !== 'E' && v !== 'init' && v !== 'comptesliste') aller(v); },
    nonq: () => { const v = V.pop.vers, tc = V.tc; V.pop = null; V.raw = {}; if (v === 'init') lancer(tc); else if (v === 'comptesliste') { V.page = v; V.d = null; } else aller(v); }
  };

  // ----- Affichage -----
  function peindre() {
    const defile = app.querySelector('.corps')?.scrollTop || 0, meme = V.vu === V.page + V.onglet;
    const actif = app.getRootNode().activeElement?.dataset?.f;
    app.innerHTML = E.tout(); V.vu = V.page + V.onglet;
    const corps = app.querySelector('.corps'); if (meme && corps) corps.scrollTop = defile;
    const z = V.pop && !['plus', 'hist'].includes(V.pop.t) ? app.querySelector('.pop') : app, par = f => f && [...z.querySelectorAll('[data-f]')].find(x => x.dataset.f === f);
    const f = par(V.foc) || (meme && par(actif)) || (V.pop && z.querySelector('input,textarea') || V.pop && z.querySelector('.fort')) || z.querySelector('.corps input:not([type=checkbox]):not([type=radio])') || app.querySelector('.corps');
    V.foc = ''; f?.focus({ preventScroll: true }); if (f?.matches('.corps input') && !meme) f.scrollIntoView({ block: 'nearest' });
    change();
  }
  const agir = (a, v) => { V.msg = null; const garde = ['ok', 'hist', 'plus', 'home', 'lancer'].includes(a); if (V.pop?.t === 'plus' || V.pop?.t === 'hist') if (!['plus', 'hist'].includes(a)) V.pop = null; if (!garde) V.cmd = ''; (A[a] || NON)(v); peindre(); };

  app.addEventListener('click', ev => {
    const l = ev.target.closest('[data-choix]'), b = ev.target.closest('[data-a]');
    if (l && !(b && l.contains(b))) { l.parentElement.querySelectorAll('.pris').forEach(x => x.classList.remove('pris')); l.classList.add('pris'); if (l.dataset.quoi) V[l.dataset.quoi] = l.dataset.quoi === 'sel' ? +l.dataset.choix : l.dataset.choix; }
    if (b) return agir(b.dataset.a, b.dataset.v);
    if (['plus', 'hist'].includes(V.pop?.t) && !ev.target.closest('.menu')) { V.pop = null; peindre(); }
  });
  app.addEventListener('dblclick', ev => { const l = ev.target.closest('[data-dbl]'); if (l && !(ev.target.matches('input:not([readonly])'))) agir(l.dataset.dbl, l.dataset.choix); });
  app.addEventListener('input', ev => {
    const t = ev.target, f = t.dataset.f; if (!f) return;
    if (f === 'cmd') { V.cmd = t.value; return; }
    if (f === 'filtre') { V.pop.filtre = t.value; const m = sansAccent(t.value); app.querySelectorAll('.pop tbody tr').forEach(r => { r.hidden = !sansAccent(r.textContent).includes(m); }); return; }
    V.raw[f] = t.type === 'checkbox' ? t.checked : t.value;
  });
  app.addEventListener('change', ev => { const t = ev.target, f = t.dataset.f; if (f && t.matches('select,[type=radio],[type=checkbox]')) V.raw[f] = t.type === 'checkbox' ? t.checked : t.value; });
  const touche = ev => {
    const k = ev.key, t = ev.target, stop = () => { ev.preventDefault(); ev.stopPropagation(); };
    if ((ev.ctrlKey || ev.metaKey) && k.toLowerCase() === 's') { stop(); return agir('sauver'); }
    if (k === 'F1') { stop(); const f = t.dataset?.f; V.pop = { t: 'aide', champ: f }; return peindre(); }
    if (k === 'F3') { stop(); return agir(ev.shiftKey ? 'terminer' : 'retour'); }
    if (k === 'F4') { stop(); const f = t.dataset?.f; return f && E.aide(f) ? agir('f4', f) : agir('non'); }
    if (k === 'F8') { stop(); return agir(['stock', 'dispo', 'liste', 'comptes'].includes(V.page) ? 'executer' : 'suite'); }
    if (k === 'F12' || k === 'Escape') { stop(); return agir(V.pop ? 'fermer' : 'annuler'); }
    if (k !== 'Enter' || t.matches('textarea,button,a')) return;
    stop();
    if (t.dataset?.f === 'cmd') return agir('ok');
    if (V.pop) { const b = app.querySelector('.pop .pris[data-dbl]') || app.querySelector('.pop .fort'); if (V.pop.t === 'f4') { const r = [...app.querySelectorAll('.pop tbody tr')].filter(x => !x.hidden), c = r.find(x => x.classList.contains('pris')) || (r.length === 1 && r[0]); if (c) agir('prendre', c.dataset.choix); return; } if (b) return b.dataset.a ? agir(b.dataset.a, b.dataset.v) : agir(b.dataset.dbl, b.dataset.choix); return; }
    if (t.matches('[data-dbl]')) return agir(t.dataset.dbl, t.dataset.choix);
    agir('suite');
  };
  app.addEventListener('keydown', touche);
  // Après un clic dans la bulle du guide, le focus n'est plus dans SAP : les raccourcis doivent marcher quand même
  const dehors = ev => { if (el.isConnected && (document.activeElement === document.body || !document.activeElement) && (/^F(3|4|8|12)$/.test(ev.key) || (ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 's')) touche(ev); };
  addEventListener('keydown', dehors);
  if (V.tc) { const i = V.i, n = V.ouvrir; lancer(V.tc); Object.assign(V.i, i); if (n) A.affdoc(n); }
  peindre();
  return { etat: () => S, detruire() { removeEventListener('keydown', dehors); } };
}
export default { id: 'sap', nom: 'SAP', donnees: depart, monter, tutoriels, missions };

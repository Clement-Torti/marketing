// HubSpot simulé : description des objets, filtres et base de départ. Aucune fonction dans l'état : il doit rester clonable.
import { sansAccent as sa } from './base.js';

// ----- Dates -----
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MOISL = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const dateFr = d => { if (!d) return '--'; const [a, m, j] = d.slice(0, 10).split('-'); return `${+j} ${MOIS[m - 1]} ${a}`; };
export const quand = d => d ? dateFr(d) + (d.length > 10 ? ` à ${d.slice(11, 16)}` : '') : '--';
export const moisFr = d => `${MOISL[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`.replace(/^./, c => c.toUpperCase());
export const plus = (d, n) => { const x = new Date(d.slice(0, 10) + 'T12:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
export const ouvres = (d, n) => { let x = d.slice(0, 10); while (n) { x = plus(x, 1); if (![0, 6].includes(new Date(x + 'T12:00Z').getUTCDay())) n--; } return x; };
export const argent = n => Number(n || 0).toLocaleString('fr-FR', { minimumFractionDigits: Number.isInteger(+n) ? 0 : 2, maximumFractionDigits: 2 }) + ' €';

// ----- Objets du CRM -----
export const MOI = 'Moi', EQUIPE = [MOI, 'Claire Muller', 'Karim Haddad', 'Inès Roth'];
const L = (k, n, o, x = {}) => ({ k, n, t: 'liste', o, ...x }), T = (k, n, x = {}) => ({ k, n, t: 'texte', ...x }), N = (k, n, x = {}) => ({ k, n, t: 'nombre', ...x }), D = (k, n, x = {}) => ({ k, n, t: 'date', ...x });
export const CYCLE = ['Abonné', 'Lead', 'Lead qualifié par le marketing', 'Lead qualifié par l’équipe commerciale', 'Opportunité', 'Client', 'Autre'];
export const TYPES = ['Épicerie', 'Salon de thé', 'Hôtel', 'Boutique', 'Particulier'];
export const PAYS = ['France', 'Espagne', 'Autre'], OUI = ['Oui', 'Non'];
export const vue = (id, nom, x = {}) => ({ id, nom, type: 'tableau', groupes: [], rapides: {}, tri: null, cols: null, partage: 'Tout le monde', ...x });

export const objetsStandard = () => ({
  contacts: {
    nom: 'Contacts', un: 'contact', titre: ['prenom', 'nom'], sous: 'email',
    props: [T('email', 'E-mail', { t: 'email' }), T('prenom', 'Prénom'), T('nom', 'Nom'), T('fonction', 'Intitulé du poste'), T('tel', 'Numéro de téléphone', { t: 'tel' }), L('type', 'Type de client', TYPES), T('ville', 'Ville'), T('cp', 'Code postal'), L('pays', 'Pays/Région', PAYS), L('langue', 'Langue préférée', ['Français', 'Espagnol']), L('proprio', 'Propriétaire du contact', EQUIPE), L('phase', 'Phase du cycle de vie', CYCLE), L('statut', 'Statut du lead', ['Nouveau', 'Ouvert', 'En cours', 'Tentative de contact', 'Connecté', 'Non qualifié']), L('canal', 'Canal préféré', ['E-mail', 'Téléphone', 'Visite']), L('origine', 'Origine du contact', ['Recommandation d’une cliente', 'Formulaire du site', 'Prospection de Karim', 'Salon']), L('opposition', 'Opposition e-mail', OUI), N('commandes', 'Nombre de commandes'), N('mois', 'Dernier achat (mois)'), { k: '_entreprises', n: 'Entreprise principale', t: 'assoc', objet: 'entreprises' }, D('cree', 'Date de création', { auto: 1 }), D('activite', 'Date de la dernière activité', { auto: 1 })],
    cles: ['email', 'tel', 'proprio', 'phase', 'statut', 'type', 'ville', 'cp', 'pays', 'langue', 'canal', 'origine', 'opposition', 'commandes', 'mois', 'cree'],
    cols: ['email', 'tel', 'type', 'ville', 'pays', 'proprio', 'phase', 'activite'], rapides: ['proprio', 'cree', 'activite', 'statut'],
    creation: ['email', 'prenom', 'nom', 'fonction', 'tel', 'type', 'ville', 'pays', 'langue', 'proprio', 'phase', 'origine', 'canal'], defaut: { proprio: MOI, phase: 'Lead', opposition: 'Non' },
    fusion: ['email', 'prenom', 'nom'], relies: ['entreprises', 'transactions', 'tickets'],
    vues: [vue('v1', 'Tous les contacts', { fixe: 1 }), vue('v2', 'Mes contacts', { rapides: { proprio: [MOI] } }), vue('v3', 'Contacts non attribués', { groupes: [[{ p: 'proprio', op: 'inconnu' }]] })]
  },
  entreprises: {
    nom: 'Entreprises', un: 'entreprise', fem: 1, titre: ['nom'], sous: 'domaine',
    props: [T('nom', 'Nom de l’entreprise'), T('domaine', 'Nom de domaine de l’entreprise'), L('type', 'Type de client', TYPES), T('tel', 'Numéro de téléphone', { t: 'tel' }), T('rue', 'Adresse'), T('ville', 'Ville'), T('cp', 'Code postal'), L('pays', 'Pays/Région', PAYS), L('proprio', 'Propriétaire de l’entreprise', EQUIPE), L('phase', 'Phase du cycle de vie', CYCLE), D('cree', 'Date de création', { auto: 1 }), D('activite', 'Date de la dernière activité', { auto: 1 })],
    cles: ['domaine', 'tel', 'type', 'rue', 'ville', 'cp', 'pays', 'proprio', 'phase', 'cree'], cols: ['type', 'tel', 'ville', 'pays', 'proprio', 'activite'], rapides: ['proprio', 'cree', 'activite', 'type'],
    creation: ['domaine', 'nom', 'proprio', 'type', 'tel', 'rue', 'cp', 'ville', 'pays'], defaut: { proprio: MOI }, fusion: ['domaine', 'nom'], relies: ['contacts', 'transactions', 'tickets'],
    vues: [vue('v1', 'Toutes les entreprises', { fixe: 1 }), vue('v2', 'Mes entreprises', { rapides: { proprio: [MOI] } })]
  },
  transactions: {
    nom: 'Transactions', un: 'transaction', fem: 1, titre: ['nom'], sous: 'montant', etapes: 'phase', pipeline: 'Pipeline de vente',
    phases: [{ n: 'Demande reçue', p: 20 }, { n: 'Échantillons envoyés', p: 40 }, { n: 'Devis envoyé', p: 60 }, { n: 'Négociation', p: 80 }, { n: 'Fermé gagné', p: 100, fin: 'gagne' }, { n: 'Fermé perdu', p: 0, fin: 'perdu' }],
    props: [T('nom', 'Nom de la transaction'), L('phase', 'Phase de la transaction', []), N('montant', 'Montant', { eur: 1 }), D('fermeture', 'Date de fermeture'), L('proprio', 'Propriétaire de la transaction', EQUIPE), T('raison', 'Raison de l’échec de la transaction'), { k: '_entreprises', n: 'Entreprise principale', t: 'assoc', objet: 'entreprises' }, D('cree', 'Date de création', { auto: 1 }), D('activite', 'Date de la dernière activité', { auto: 1 })],
    cles: ['montant', 'fermeture', 'phase', 'proprio', 'raison', 'cree'], cols: ['phase', 'fermeture', 'proprio', 'montant', '_entreprises'], rapides: ['proprio', 'cree', 'activite', 'fermeture'],
    creation: ['nom', 'phase', 'montant', 'fermeture', 'proprio'], defaut: { proprio: MOI, phase: 'Demande reçue' }, fusion: ['nom', 'montant'], relies: ['contacts', 'entreprises', 'tickets'],
    vues: [vue('v1', 'Toutes les transactions', { type: 'board', fixe: 1 }), vue('v2', 'Mes transactions', { rapides: { proprio: [MOI] } })]
  },
  tickets: {
    nom: 'Tickets', un: 'ticket', titre: ['nom'], sous: 'phase', etapes: 'phase', pipeline: 'Pipeline de support',
    phases: [{ n: 'Nouveau' }, { n: 'En attente de contact' }, { n: 'En attente d’une réponse de notre part' }, { n: 'Fermé', fin: 'gagne' }],
    props: [T('nom', 'Nom du ticket'), L('phase', 'Statut du ticket', []), L('priorite', 'Priorité', ['Faible', 'Moyenne', 'Élevée']), L('source', 'Source', ['Chat', 'E-mail', 'Formulaire', 'Téléphone']), T('desc', 'Description du ticket'), L('proprio', 'Propriétaire du ticket', EQUIPE), D('cree', 'Date de création', { auto: 1 }), D('activite', 'Date de la dernière activité', { auto: 1 })],
    cles: ['desc', 'phase', 'priorite', 'source', 'proprio', 'cree'], cols: ['phase', 'priorite', 'source', 'proprio', 'cree'], rapides: ['proprio', 'cree', 'activite', 'priorite'],
    creation: ['nom', 'phase', 'desc', 'source', 'proprio', 'priorite'], defaut: { proprio: MOI, phase: 'Nouveau' }, fusion: ['nom'], relies: ['contacts', 'entreprises', 'transactions'],
    vues: [vue('v1', 'Tous les tickets', { fixe: 1 }), vue('v2', 'Mes tickets ouverts', { rapides: { proprio: [MOI] }, groupes: [[{ p: 'phase', op: 'hors', v: ['Fermé'] }]] })]
  }
});

// Construit un état complet à partir de n'importe quelle base. fiches : { contacts: [{ id, p: { propriété: valeur }, a: { entreprises: ['e1'] } }] }
export function creerBase({ objets, fiches = {}, activites = [], taches = [], segments = [], ouvrir = { page: 'index', objet: 'contacts' }, aujourdhui = '2027-04-19' } = {}) {
  const O = { ...objetsStandard(), ...objets };
  for (const o of Object.values(O)) { const e = o.etapes && o.props.find(p => p.k === o.etapes); if (e) e.o = o.phases.map(x => x.n); }
  const F = {}; for (const k in O) F[k] = (fiches[k] || []).map(f => ({ id: f.id, p: { cree: '2026-11-03', ...f.p }, a: { ...f.a } }));
  // Une association se lit des deux côtés
  for (const k in F) for (const f of F[k]) for (const v in f.a) for (const i of f.a[v]) { const g = F[v]?.find(x => x.id === i); if (g && !(g.a[k] ||= []).includes(f.id)) g.a[k].push(f.id); }
  return { aujourdhui, objets: O, fiches: F, activites: activites.map((x, i) => ({ id: 'a' + i, de: MOI, ...x })), taches: taches.map((x, i) => ({ id: 't' + i, type: 'À faire', prio: 'Aucune', file: 'Aucune', a: MOI, notes: '', faite: false, ...x })), segments, cours: {}, ecran: { ...ouvrir }, suite: 100 };
}

// ----- Lecture d'une valeur -----
export const fiche = (S, o, id) => S.fiches[o]?.find(f => f.id === id);
export const nomFiche = (S, o, f) => f ? S.objets[o].titre.map(k => f.p[k]).filter(Boolean).join(' ') || f.p.email || `(${S.objets[o].un} sans nom)` : '';
export const prop = (S, o, k) => S.objets[o].props.find(p => p.k === k);
export function valeur(S, o, f, k) {
  if (k === 'activite') { const d = S.activites.filter(a => a.sur[o]?.includes(f.id)).map(a => a.date).sort(); return d.at(-1) || f.p.activite || ''; }
  if (k[0] === '_') { const v = k.slice(1); return nomFiche(S, v, fiche(S, v, f.a[v]?.[0])); }
  return f.p[k] ?? '';
}
const nb = v => parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));

// ----- Filtres : des groupes reliés par OU, des critères reliés par ET -----
export const OPS = {
  liste: [['parmi', 'est l’un des'], ['hors', 'n’est aucun des'], ['connu', 'est connu'], ['inconnu', 'est inconnu']],
  texte: [['egal', 'est égal à l’un des'], ['pasegal', 'n’est pas égal à l’un des'], ['contient', 'contient l’un des'], ['pascontient', 'ne contient pas l’un des'], ['debut', 'commence par l’un des'], ['connu', 'est connu'], ['inconnu', 'est inconnu']],
  nombre: [['egal', 'est égal à'], ['pasegal', 'n’est pas égal à'], ['sup', 'est supérieur à'], ['supegal', 'est supérieur ou égal à'], ['inf', 'est inférieur à'], ['infegal', 'est inférieur ou égal à'], ['entre', 'est entre'], ['connu', 'est connu'], ['inconnu', 'est inconnu']],
  date: [['est', 'est'], ['apres', 'est après'], ['avant', 'est avant'], ['entre', 'est entre'], ['connu', 'est connu'], ['inconnu', 'est inconnu']]
};
OPS.email = OPS.tel = OPS.assoc = OPS.texte;
export const PERIODES = [['jour', 'Aujourd’hui'], ['semaine', 'Cette semaine'], ['mois', 'Ce mois-ci'], ['7', 'Les 7 derniers jours'], ['30', 'Les 30 derniers jours'], ['annee', 'Cette année']];
const lundi = d => plus(d, -((new Date(d + 'T12:00Z').getUTCDay() + 6) % 7));
function dansPeriode(d, per, auj) {
  if (!d) return false; d = d.slice(0, 10);
  if (per === 'jour') return d === auj; if (per === 'semaine') return d >= lundi(auj) && d <= plus(lundi(auj), 6);
  if (per === 'mois') return d.slice(0, 7) === auj.slice(0, 7); if (per === 'annee') return d.slice(0, 4) === auj.slice(0, 4);
  return d <= auj && d >= plus(auj, -per);
}
export const complet = f => ['connu', 'inconnu'].includes(f.op) || (Array.isArray(f.v) ? f.v.length > 0 : f.op === 'entre' ? f.v !== '' && !!f.v2 : f.v !== '' && f.v != null);
export function garde(S, o, f, c) {
  if (!complet(c)) return true;
  const v = valeur(S, o, f, c.p), t = prop(S, o, c.p)?.t, vide = v === '' || v == null;
  if (c.op === 'connu') return !vide; if (c.op === 'inconnu') return vide;
  if (vide) return false;
  if (t === 'liste') return c.v.some(x => sa(x) === sa(v)) === (c.op === 'parmi');
  if (t === 'nombre') { const a = nb(v), b = nb(c.v); return { egal: a === b, pasegal: a !== b, sup: a > b, supegal: a >= b, inf: a < b, infegal: a <= b, entre: a >= b && a <= nb(c.v2) }[c.op]; }
  if (t === 'date') { const d = v.slice(0, 10); return { est: d === c.v, apres: d > c.v, avant: d < c.v, entre: d >= c.v && d <= c.v2 }[c.op]; }
  const l = String(c.v).split(';').map(sa).filter(Boolean), a = sa(v);
  return { egal: l.includes(a), pasegal: !l.includes(a), contient: l.some(x => a.includes(x)), pascontient: !l.some(x => a.includes(x)), debut: l.some(x => a.startsWith(x)) }[c.op];
}
export const parGroupes = (S, o, l, groupes) => { const g = groupes.map(x => x.filter(complet)).filter(x => x.length); return g.length ? l.filter(f => g.some(x => x.every(c => garde(S, o, f, c)))) : l; };
export function trouver(S, o, { groupes = [], rapides = {}, q = '', tri = null } = {}) {
  let l = parGroupes(S, o, S.fiches[o], groupes);
  for (const k in rapides) { const t = prop(S, o, k)?.t, r = rapides[k]; if (!r?.length) continue; l = l.filter(f => { const v = valeur(S, o, f, k); return t === 'date' ? dansPeriode(v, r[0], S.aujourdhui) : r.includes(v === '' ? '(vide)' : v); }); }
  if (q.trim()) { const m = sa(q).split(' '); l = l.filter(f => { const x = sa(nomFiche(S, o, f) + ' ' + Object.values(f.p).join(' ')); return m.every(z => x.includes(z)); }); }
  if (tri) {
    const n = prop(S, o, tri.p)?.t === 'nombre', v = f => tri.p === '_nom' ? sa(nomFiche(S, o, f)) : n ? nb(valeur(S, o, f, tri.p)) : sa(valeur(S, o, f, tri.p)), vide = x => x === '' || Number.isNaN(x);
    l = [...l].sort((a, b) => { const x = v(a), y = v(b); return vide(x) - vide(y) || (x < y ? -1 : x > y ? 1 : 0) * (tri.sens === 'desc' ? -1 : 1); });
  }
  return l;
}
export const enPhrase = (S, o, c) => {
  const p = prop(S, o, c.p), op = OPS[p.t].find(x => x[0] === c.op)?.[1], v = x => p.t === 'date' ? dateFr(x) : x;
  return [p.n, op, ['connu', 'inconnu'].includes(c.op) ? '' : Array.isArray(c.v) ? c.v.join(' ou ') || '…' : c.op === 'entre' ? `${v(c.v) || '…'} et ${v(c.v2) || '…'}` : v(c.v) || '…'];
};
export const membres = (S, s) => s.type === 'Actif' ? parGroupes(S, s.objet, S.fiches[s.objet], s.groupes).map(f => f.id) : s.ids.filter(i => fiche(S, s.objet, i));

// ----- La base de Brumelle, avril 2027 -----
const C = (id, prenom, nom, fonction, email, e, p = {}, a = {}) => ({ id, p: { prenom, nom, fonction, email, pays: 'France', langue: 'Français', proprio: 'Karim Haddad', phase: 'Client', statut: 'Connecté', opposition: 'Non', canal: 'E-mail', ...p }, a: { ...(e ? { entreprises: [e] } : {}), ...a } });
const E = (id, nom, domaine, type, ville, cp, p = {}) => ({ id, p: { nom, domaine: domaine + '.exemple', type, ville, cp, pays: 'France', proprio: 'Karim Haddad', phase: 'Client', ...p } });
const ESP = { pays: 'Espagne', langue: 'Espagnol' };
export const brumelle = (plusDe = {}) => {
  const b = {
    fiches: {
      entreprises: [E('e1', 'Épicerie Lutz', 'epicerie-lutz', 'Épicerie', 'Strasbourg', '67000', { tel: '03 53 01 20 11', proprio: MOI }), E('e2', 'Hôtel du Parc', 'hotel-parc', 'Hôtel', 'Strasbourg', '67000', { tel: '03 53 01 20 34' }), E('e3', 'Bio Neudorf', 'bio-neudorf', 'Épicerie', 'Strasbourg', '67100', { tel: '03 53 01 20 52', proprio: MOI }), E('e4', 'Hôtel Les Tilleuls', 'les-tilleuls', 'Hôtel', 'Colmar', '68000', { tel: '03 53 01 31 07' }), E('e5', 'Casa Verde', 'casaverde', 'Boutique', 'Barcelone', '08004', { pays: 'Espagne', proprio: MOI }), E('e6', 'Té y Más', 'teymas', 'Salon de thé', 'Valence', '46001', { pays: 'Espagne' }), E('e7', 'Herboristería Sol', 'herbosol', 'Boutique', 'Séville', '41002', { pays: 'Espagne' }), E('e8', 'Hôtel Le Cerf', 'hotel-lecerf', 'Hôtel', 'Obernai', '67210', { phase: 'Opportunité', tel: '03 53 01 44 10' }), E('e9', 'Auberge du Lac', 'aubergedulac', 'Hôtel', 'Gérardmer', '88400'), E('e10', 'La Tetera', 'latetera', 'Boutique', 'Barcelone', '08004', { pays: 'Espagne', phase: 'Opportunité' })],
      contacts: [
        C('c1', 'Catherine', 'Lutz', 'Gérante', 'c.lutz@epicerie-lutz.exemple', 'e1', { tel: '06 39 98 11 20', type: 'Épicerie', ville: 'Strasbourg', cp: '67000', proprio: MOI, origine: 'Salon', canal: 'Téléphone', commandes: 14, mois: 1 }),
        C('c2', 'Philippe', 'Klein', 'Directeur', 'contact@hotel-parc.exemple', 'e2', { tel: '06 39 98 11 34', type: 'Hôtel', ville: 'Strasbourg', cp: '67000', origine: 'Prospection de Karim', canal: 'Téléphone', commandes: 11, mois: 1 }),
        C('c3', 'Hélène', 'Schmitt', 'Responsable des achats', 'h.schmitt@bio-neudorf.exemple', 'e3', { tel: '06 39 98 11 52', type: 'Épicerie', ville: 'Strasbourg', cp: '67100', proprio: MOI, origine: 'Salon', commandes: 12, mois: 2 }),
        C('c4', 'Bernard', 'Vidal', 'Directeur', 'b.vidal@les-tilleuls.exemple', 'e4', { tel: '06 39 98 12 07', type: 'Hôtel', ville: 'Colmar', cp: '68000', origine: 'Prospection de Karim', commandes: 9, mois: 2 }),
        C('c5', 'Lucia', 'Ferrer', 'Gérante', 'lucia@casaverde.exemple', 'e5', { ...ESP, tel: '', type: 'Boutique', ville: 'Barcelone', cp: '08004', proprio: MOI, origine: 'Salon', commandes: 10, mois: 1 }),
        C('c6', 'Andrés', 'Molina', 'Gérant', 'andres@teymas.exemple', 'e6', { ...ESP, type: 'Salon de thé', ville: 'Valence', cp: '46001', origine: 'Prospection de Karim', commandes: 7, mois: 3 }),
        C('c7', 'Carmen', 'Ortega', 'Gérante', 'carmen@herbosol.exemple', 'e7', { ...ESP, type: 'Boutique', ville: 'Séville', cp: '41002', origine: 'Formulaire du site', commandes: 6, mois: 5 }),
        C('c8', 'Pierre', 'Barth', 'Directeur', 'p.barth@hotel-lecerf.exemple', 'e8', { tel: '06 39 98 13 10', type: 'Hôtel', ville: 'Obernai', cp: '67210', phase: 'Opportunité', statut: 'En cours', canal: 'Téléphone', origine: 'Prospection de Karim', commandes: 0, mois: '' }),
        C('c9', 'Robert', 'Fischer', 'Directeur', 'r.fischer@aubergedulac.exemple', 'e9', { tel: '06 39 98 13 44', type: 'Hôtel', ville: 'Gérardmer', cp: '88400', canal: 'Téléphone', origine: 'Salon', commandes: 5, mois: 7 }),
        C('c10', 'Louise', 'Petit', '', 'l.petit@courrier.exemple', '', { type: 'Particulier', ville: 'Nancy', cp: '54000', proprio: '', origine: 'Formulaire du site', commandes: 2, mois: 8 }),
        C('c11', 'Paul', 'Martin', '', 'p.martin@courrier.exemple', '', { type: 'Particulier', ville: 'Mulhouse', cp: '68100', proprio: '', phase: 'Abonné', statut: '', origine: 'Formulaire du site', commandes: 0, mois: '' }),
        C('c12', 'Nina', 'Faure', '', 'n.faure@courrier.exemple', '', { type: 'Particulier', ville: 'Dijon', cp: '21000', proprio: '', origine: 'Formulaire du site', opposition: 'Oui', commandes: 4, mois: 9 }),
        C('c13', 'Marc', 'Roche', '', 'm.roche@courrier.exemple', '', { type: 'Particulier', ville: 'Paris', cp: '75011', proprio: '', origine: 'Salon', commandes: 3, mois: 11 }),
        C('c14', 'Iván', 'Gómez', '', 'i.gomez@correo.exemple', '', { ...ESP, type: 'Particulier', ville: 'Madrid', cp: '28013', proprio: '', origine: 'Formulaire du site', commandes: 1, mois: 6 }),
        C('c15', 'Zoé', 'Moreau', 'Gérante', 'z.moreau@boutique-zoe.exemple', '', { type: 'Boutique', ville: 'Strasbourg', cp: '67000', proprio: MOI, phase: 'Lead', statut: 'Nouveau', origine: 'Salon', commandes: 0, mois: '' }),
        C('c16', 'Hugo', 'Dumas', 'Responsable', 'h.dumas@epicerie-metz.exemple', '', { type: 'Épicerie', ville: 'Metz', cp: '57000', proprio: MOI, phase: 'Lead qualifié par le marketing', statut: 'Ouvert', origine: 'Salon', commandes: 0, mois: '' }),
        C('c17', 'Marta', 'Soler', 'Responsable des achats', 'm.soler@latetera.exemple', 'e10', { ...ESP, type: 'Boutique', ville: 'Barcelone', cp: '08004', phase: 'Opportunité', statut: 'En cours', origine: 'Prospection de Karim', commandes: 0, mois: '' }),
        C('c18', 'Léa', 'Schmitt', '', 'l.schmitt@courrier.exemple', '', { type: 'Particulier', ville: 'Strasbourg', cp: '67100', proprio: '', origine: 'Formulaire du site', commandes: 6, mois: 14 })
      ],
      transactions: [
        { id: 'd1', p: { nom: 'Hôtel Le Cerf : Nuit calme, 12 chambres', phase: 'Échantillons envoyés', montant: 624, fermeture: '2027-05-14', proprio: MOI, cree: '2027-04-05' }, a: { contacts: ['c8'], entreprises: ['e8'] } },
        { id: 'd2', p: { nom: 'La Tetera : première commande', phase: 'Devis envoyé', montant: 540, fermeture: '2027-04-30', proprio: 'Karim Haddad', cree: '2027-03-22' }, a: { contacts: ['c17'], entreprises: ['e10'] } },
        { id: 'd3', p: { nom: 'Bio Neudorf : commande de printemps', phase: 'Négociation', montant: 810, fermeture: '2027-04-23', proprio: MOI, cree: '2027-03-18' }, a: { contacts: ['c3'], entreprises: ['e3'] } },
        { id: 'd4', p: { nom: 'Les Tilleuls : contrat annuel', phase: 'Devis envoyé', montant: 2160, fermeture: '2027-05-28', proprio: 'Karim Haddad', cree: '2027-03-29' }, a: { contacts: ['c4'], entreprises: ['e4'] } },
        { id: 'd5', p: { nom: 'Épicerie Lutz : réassort de mars', phase: 'Fermé gagné', montant: 450, fermeture: '2027-03-12', proprio: MOI, cree: '2027-03-02' }, a: { contacts: ['c1'], entreprises: ['e1'] } },
        { id: 'd6', p: { nom: 'Épicerie Dumas : ouverture de compte', phase: 'Demande reçue', montant: 225, fermeture: '2027-05-21', proprio: MOI, cree: '2027-04-15' }, a: { contacts: ['c16'] } },
        { id: 'd7', p: { nom: 'Hôtel du Parc : coffrets', phase: 'Fermé perdu', montant: 960, fermeture: '2027-02-26', proprio: 'Karim Haddad', raison: 'Budget reporté à l’automne', cree: '2027-02-01' }, a: { contacts: ['c2'], entreprises: ['e2'] } }
      ],
      tickets: [
        { id: 'k1', p: { nom: 'Deux boîtes abîmées à la livraison', phase: 'En attente d’une réponse de notre part', priorite: 'Élevée', source: 'E-mail', desc: 'Deux boîtes de Verveine-menthe écrasées, photos jointes.', proprio: MOI, cree: '2027-04-16' }, a: { contacts: ['c3'], entreprises: ['e3'] } },
        { id: 'k2', p: { nom: 'Copie de la facture de mars', phase: 'Nouveau', priorite: 'Faible', source: 'Téléphone', desc: 'Demande de duplicata.', proprio: MOI, cree: '2027-04-19' }, a: { contacts: ['c1'], entreprises: ['e1'] } },
        { id: 'k3', p: { nom: 'Emballage difficile à ouvrir', phase: 'Fermé', priorite: 'Moyenne', source: 'Téléphone', desc: 'Remarque de Lucia sur le nouvel emballage.', proprio: 'Karim Haddad', cree: '2027-03-30' }, a: { contacts: ['c5'], entreprises: ['e5'] } }
      ]
    },
    activites: [
      { type: 'note', sur: { contacts: ['c8'], entreprises: ['e8'], transactions: ['d1'] }, date: '2027-04-05T16:20', de: 'Karim Haddad', texte: 'Visite du 3. M. Barth veut tester Nuit calme dans 12 chambres. Mme Roussel, la gouvernante, goûte et choisit. Envoyer 2 boîtes d’échantillons avant le 10.' },
      { type: 'email', sur: { contacts: ['c8'], entreprises: ['e8'] }, date: '2027-04-09T09:12', de: 'Inès Roth', titre: 'Vos échantillons sont partis', texte: 'Bonjour Monsieur Barth,\n\nVos deux boîtes de Nuit calme sont parties ce matin. Livraison prévue lundi.\n\nCordialement,\nInès Roth' },
      { type: 'appel', sur: { contacts: ['c1'], entreprises: ['e1'] }, date: '2027-04-12T10:05', titre: 'Entrant', resultat: 'Connecté', texte: 'Mme Lutz est contente de la Verveine-menthe. Elle demande un présentoir pour le comptoir.' },
      { type: 'note', sur: { contacts: ['c1'], entreprises: ['e1'] }, date: '2027-03-12T15:40', texte: 'Réassort de mars livré. Elle a recommandé Brumelle à une amie qui ouvre un salon de thé.' },
      { type: 'reunion', sur: { contacts: ['c4'], entreprises: ['e4'], transactions: ['d4'] }, date: '2027-03-29T14:00', de: 'Karim Haddad', titre: 'Contrat annuel', resultat: 'Terminé', texte: 'M. Vidal est d’accord sur le principe. Il attend un prix ferme pour l’année.' },
      { type: 'appel', sur: { contacts: ['c5'], entreprises: ['e5'] }, date: '2027-03-30T11:30', titre: 'Sortant', resultat: 'Connecté', texte: 'Lucia n’a pas aimé le nouvel emballage : trop difficile à ouvrir.' },
      { type: 'email', sur: { contacts: ['c3'], entreprises: ['e3'], tickets: ['k1'] }, date: '2027-04-16T17:48', de: 'Hélène Schmitt', titre: 'Boîtes abîmées', texte: 'Bonjour,\n\nDeux boîtes sont arrivées écrasées. Je vous envoie les photos. Pouvez-vous les remplacer ?\n\nHélène Schmitt' }
    ],
    taches: [
      { titre: 'Répondre à Bio Neudorf pour les deux boîtes', type: 'E-mail', prio: 'Élevée', date: '2027-04-19', heure: '09:00', sur: { contacts: ['c3'], tickets: ['k1'] } },
      { titre: 'Rappeler Mme Lutz : présentoir', type: 'Appel', prio: 'Moyenne', date: '2027-04-16', heure: '10:00', sur: { contacts: ['c1'] } },
      { titre: 'Relancer Hugo Dumas après le salon', type: 'Appel', date: '2027-04-19', heure: '14:00', sur: { contacts: ['c16'], transactions: ['d6'] } },
      { titre: 'Préparer le contrat des Tilleuls', type: 'À faire', date: '2027-04-23', heure: '08:00', a: 'Karim Haddad', sur: { contacts: ['c4'], transactions: ['d4'] } }
    ],
    segments: [
      { id: 's1', nom: 'Clients en Espagne', objet: 'contacts', type: 'Actif', groupes: [[{ p: 'pays', op: 'parmi', v: ['Espagne'] }, { p: 'phase', op: 'parmi', v: ['Client'] }]], maj: '2027-04-19', de: 'Claire Muller' },
      { id: 's2', nom: 'Salon de Colmar, février 2027', objet: 'contacts', type: 'Statique', groupes: [], ids: ['c13', 'c15', 'c16'], maj: '2027-02-18', de: 'Karim Haddad' }
    ]
  };
  const x = typeof plusDe === 'function' ? plusDe(b) || b : { ...b, ...plusDe };
  return creerBase(x);
};

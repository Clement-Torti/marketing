// Outlook simulé : dates, contacts, forme des données et boîte aux lettres de départ
import { esc, copie } from './base.js';

// ----- Dates locales au format 'AAAA-MM-JJTHH:MM' -----
const d2 = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${d2(d.getMonth() + 1)}-${d2(d.getDate())}T${d2(d.getHours())}:${d2(d.getMinutes())}`;
export const jourDe = s => s.slice(0, 10), heureDe = s => s.slice(11, 16);
export const plus = (s, min) => { const d = new Date(s); d.setMinutes(d.getMinutes() + min); return iso(d); };
export const plusJours = (j, n) => { const d = new Date(j + 'T12:00'); d.setDate(d.getDate() + n); return jourDe(iso(d)); };
export const QUARTS = Array.from({ length: 96 }, (_, k) => `${d2(k >> 2)}:${d2(k % 4 * 15)}`);
export const lundi = j => plusJours(j, -((new Date(j + 'T12:00').getDay() + 6) % 7));
export const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export const nomJour = j => JOURS[new Date(j + 'T12:00').getDay()];
export const maj = s => s[0].toUpperCase() + s.slice(1);
export const jjmm = j => `${j.slice(8, 10)}/${j.slice(5, 7)}`, jjmmaa = j => `${jjmm(j)}/${j.slice(0, 4)}`;
export const longue = j => `${nomJour(j)} ${+j.slice(8, 10)} ${MOIS[j.slice(5, 7) - 1]}`;
export const duree = (d, f) => (new Date(f) - new Date(d)) / 60000;

export const CATS = [['rouge', 'Urgent', '#d13438'], ['orange', 'Client', '#ca5010'], ['jaune', 'À valider', '#c19c00'], ['vert', 'Logistique', '#107c10'], ['bleu', 'Espagne', '#0078d4'], ['violet', 'Salon', '#8764b8']];
export const STD = [['reception', 'Boîte de réception', 'boite'], ['brouillons', 'Brouillons', 'crayon'], ['envoyes', 'Éléments envoyés', 'envoi'], ['supprimes', 'Éléments supprimés', 'poubelle'], ['indesirable', 'Courrier indésirable', 'indesirable'], ['archive', 'Archive', 'archive']];

export const EQUIPE = [
  { n: 'Claire Muller', a: 'claire.muller@brumelle.exemple', p: 'Responsable commerciale et marketing', s: 'Brumelle', t: '03 53 01 20 11' },
  { n: 'Karim Haddad', a: 'karim.haddad@brumelle.exemple', p: 'Commercial France et Espagne', s: 'Brumelle', t: '06 39 98 41 07' },
  { n: 'Inès Roth', a: 'ines.roth@brumelle.exemple', p: 'Logistique', s: 'Brumelle', t: '03 53 01 20 14' },
  { n: 'Paul Weiss', a: 'paul.weiss@brumelle.exemple', p: 'Comptable', s: 'Brumelle', t: '03 53 01 20 16' }];
export const CLIENTS = [
  { n: 'Claire Martin', a: 'claire.martin@transrhin.exemple', p: 'Service clients', s: 'TransRhin' },
  { n: 'Marie Lutz', a: 'contact@epicerie-lutz.exemple', p: 'Gérante', s: 'Épicerie Lutz', t: '03 53 01 44 20' },
  { n: 'Bernard Klein', a: 'b.klein@hotel-parc.exemple', p: 'Directeur', s: 'Hôtel du Parc', t: '03 53 01 61 02' },
  { n: 'Sylvie Roussel', a: 'compta@hotel-parc.exemple', p: 'Comptabilité', s: 'Hôtel du Parc', t: '03 53 01 61 05' },
  { n: 'Nadia Adam', a: 'commandes@bio-neudorf.exemple', p: 'Achats', s: 'Bio Neudorf' },
  { n: 'Marc Vidal', a: 'm.vidal@les-tilleuls.exemple', p: 'Directeur', s: 'Hôtel Les Tilleuls', t: '03 53 01 72 30' },
  { n: 'Lucia Serra', a: 'lucia@casaverde.exemple', p: 'Gérante', s: 'Casa Verde, Barcelone' },
  { n: 'Andrés Molina', a: 'andres@teymas.exemple', p: 'Gérant', s: 'Té y Más, Valence' },
  { n: 'Carmen Ruiz', a: 'carmen@herboristeriasol.exemple', p: 'Gérante', s: 'Herboristería Sol, Séville' }];
export const C = { claire: 'claire.muller@brumelle.exemple', karim: 'karim.haddad@brumelle.exemple', ines: 'ines.roth@brumelle.exemple', paul: 'paul.weiss@brumelle.exemple', lutz: 'contact@epicerie-lutz.exemple', klein: 'b.klein@hotel-parc.exemple', roussel: 'compta@hotel-parc.exemple', bio: 'commandes@bio-neudorf.exemple', vidal: 'm.vidal@les-tilleuls.exemple', lucia: 'lucia@casaverde.exemple', andres: 'andres@teymas.exemple', carmen: 'carmen@herboristeriasol.exemple', moi: 'assistante@brumelle.exemple' };

// ----- Forme des données. Tout est facultatif : une mission peut ne passer que « messages » -----
// message : { de, a:[], cc:[], objet, corps (texte), date, lu, dossier, autre (onglet Autres), pj:[{n,t,texte}], cats, ind:{ech,fait}, conv, invitation (id d'événement) }
// evenement : { titre, d, f, jour, lieu, teams, org, req:[], opt:[], rappel, rec:{freq,fin}, statut, ma (null = sans réponse) } ; agendas : { adresse: [{d,f,titre,statut}] } ; arrivees : messages livrés plus tard, « quand » = sync, regle ou envoi
export function normaliser(x = {}) {
  const S = copie(x); let n = 0;
  S.maintenant ||= '2027-02-08T08:40'; S.moi ||= { n: 'Assistante commerciale', a: C.moi }; S.suite ||= 1000;
  S.contacts ||= [...EQUIPE, ...CLIENTS]; S.categories ||= CATS; S.fichiers ||= FICHIERS; S.agendas ||= {}; S.regles ||= []; S.taches ||= []; S.arrivees ||= [];
  S.dossiers = [...STD.map(([id, nom]) => ({ id, nom, std: true })), ...(S.dossiers || []).filter(d => !STD.some(z => z[0] === d.id))];
  S.signatures = { liste: [], nouveau: '', reponse: '', ...S.signatures }; S.absence = { actif: false, periode: false, d: '', f: '', interne: '', externe: false, contacts: false, texteExterne: '', ...S.absence };
  S.messages = (S.messages || []).map(m => completer(m, () => 'm' + (++n), S));
  S.evenements = (S.evenements || []).map(e => ({ id: 'e' + (++n), lieu: '', corps: '', teams: false, org: S.moi.a, req: [], opt: [], rappel: 15, rec: null, statut: 'occupe', cat: '', ma: 'organisateur', sauf: [], rep: {}, ...e }));
  S.ui = { module: 'courrier', dossier: 'reception', onglet: 'prio', filtre: '', tri: 'date', sens: -1, conversations: true, volet: true, lecture: 'droite', densite: '', ouvert: null, coche: [], deplie: [], compo: null, onglets: [], recherche: '', jour: jourDe(S.maintenant), vueCal: 'travail', agendas: ['moi'], reglages: null, evt: null, rapide: null, apercuEvt: null, dialogue: null, ruban: 'accueil', contact: null, liste: 'jour', ...S.ui };
  return S;
}
export const completer = (m, id, S) => ({ id: m.id || id(), a: [S.moi.a], cc: [], cci: [], objet: '', corps: '', dossier: 'reception', lu: false, pj: [], cats: [], ind: null, epingle: false, ...m, conv: m.conv || (m.objet || '').replace(/^((re|tr|rép)\s*:\s*)+/i, '').toLowerCase() || m.id });
export const html = m => m.html ?? String(m.corps || '').split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
// Texte d'un message, sans la signature : c'est ce que les vérifications lisent
export const texte = m => m.html == null ? m.corps || '' : m.html.replace(/<div class="sig"[\s\S]*$/, '').replace(/<(br|\/p|\/div|\/li)[^>]*>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim();
export const signe = m => (m.html || '').includes('class="sig"');
export const nomDe = (S, a) => a === S.moi.a ? S.moi.n : S.contacts.find(c => c.a === a)?.n || a;
export const initiales = n => n.replace(/^(M\.|Mme) /, '').split(/[ @.]/).filter(Boolean).slice(0, 2).map(x => x[0].toUpperCase()).join('');

// ----- Agenda : occurrences d'une série et conflits -----
export function occurrences(e, de, a) {
  if (!e.rec) return e.d < a && e.f > de ? [e] : [];
  const l = [], dur = duree(e.d, e.f), fin = e.rec.fin ? e.rec.fin + 'T23:59' : '9999'; let d = e.d;
  for (let i = 0; i < 800 && d < a && d <= fin; i++) {
    const j = jourDe(d), w = new Date(d).getDay();
    if (plus(d, dur) > de && !(e.rec.freq === 'ouvre' && (w === 0 || w === 6)) && !e.sauf?.includes(j)) l.push({ ...e, d, f: plus(d, dur), occ: j });
    const x = new Date(d), jm = +e.d.slice(8, 10);
    if (e.rec.freq === 'mois') { x.setDate(1); x.setMonth(x.getMonth() + 1); x.setDate(Math.min(jm, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); } else if (e.rec.freq === 'annee') x.setFullYear(x.getFullYear() + 1); else x.setDate(x.getDate() + (e.rec.freq === 'semaine' ? 7 : 1));
    d = iso(x);
  }
  return l;
}
export function occupations(S, adr, de, a, sauf) {
  const l = adr === S.moi.a ? S.evenements.filter(e => e.id !== sauf && e.ma !== 'refuse' && !e.annule) : S.agendas[adr] || [];
  return l.flatMap(e => occurrences(e, de, a)).filter(e => e.statut !== 'libre' && !(e.jour && adr === S.moi.a && e.statut !== 'absent'));
}
export const libre = (S, adr, d, f, sauf) => !occupations(S, adr, d, f, sauf).length;

// ----- Fichiers de l'ordinateur simulé -----
const fic = (n, ou, ko, q, texte = '') => ({ n, ou, ko, q, texte });
export const FICHIERS = [
  fic('Catalogue Brumelle 2027.pdf', 'Documents', 1840, '2027-01-12', 'Catalogue Brumelle 2027\nTisane des Vosges : 4,50 € HT la boîte\nVerveine-menthe : 4,00 € HT la boîte\nNuit calme : 5,20 € HT la boîte\nLivraison offerte dès 50 boîtes.'),
  fic('FA-2026-289 Épicerie Lutz.pdf', 'Documents', 96, '2026-12-01', 'Facture FA-2026-289\nClient : Épicerie Lutz\nTotal TTC : 189,90 €'),
  fic('FA-2026-298 Hôtel du Parc.pdf', 'Documents', 98, '2026-12-05', 'Facture FA-2026-298\nClient : Hôtel du Parc\nVotre référence : HP 88\nTotal TTC : 274,30 €\nÉchéance : 5 janvier 2027'),
  fic('DEV-214 Hôtel Les Tilleuls.pdf', 'Documents', 74, '2027-02-05', 'Devis DEV-214\nClient : Hôtel Les Tilleuls\n40 Tisane des Vosges à 4,50 € HT\nTotal HT : 180,00 €'),
  fic('Compte rendu réunion 3 février.docx', 'Documents', 31, '2027-02-04', 'Compte rendu de la réunion du 3 février'),
  fic('Liste des boutiques Alsace.xlsx', 'Bureau', 22, '2027-02-05', '18 boutiques, avec nom et adresse e-mail'),
  fic('Photo stand 2026.jpg', 'Téléchargements', 2310, '2026-12-09'),
  fic('Conditions générales de vente.pdf', 'Documents', 210, '2026-06-30', 'Conditions générales de vente')];
const joint = n => FICHIERS.filter(f => f.n.startsWith(n)).map(f => ({ n: f.n, ko: f.ko, texte: f.texte }));

export const PUB = [
  { de: 'promo@stylos-et-cie.exemple', objet: 'Dernier jour ! Stylos à -30 %', autre: true, date: '2027-02-08T06:02', corps: 'Offre exceptionnelle, jusqu’à ce soir seulement : -30 % sur tous nos stylos personnalisés.\n\nPour ne plus recevoir nos messages, cliquez ici.' },
  { de: 'lettre@salons-alsace.exemple', objet: 'La lettre des salons : février', autre: true, date: '2027-02-05T07:30', lu: true, corps: 'Au programme : les salons du mois, nos conseils pour préparer un stand et l’agenda du printemps.' }];

// ----- La boîte par défaut : lundi 8 février 2027, 8 h 40 -----
export const depart = () => ({
  maintenant: '2027-02-08T08:40',
  dossiers: [{ id: 'commandes', nom: 'Commandes' }, { id: 'fournisseurs', nom: 'Fournisseurs' }],
  messages: [
    { id: 'claire1', de: C.claire, objet: 'Semaine du salon : trois points', date: '2027-02-08T08:21', corps: 'Bonjour,\n\nPour bien commencer la semaine :\n\n1. J’attends ton texte d’invitation ce soir.\n2. Le catalogue 2027 doit partir chez Mme Lutz.\n3. On se voit mercredi à 9 h pour notre point mensuel.\n\nBonne journée,\nClaire' },
    { id: 'klein1', de: C.klein, objet: 'Remise', date: '2027-02-08T08:04', corps: 'Bonjour,\n\nNous commandons chez vous depuis deux ans. Je voudrais une remise de 20 % sur notre prochaine commande de 45 boîtes.\n\nMerci de me répondre rapidement, je prépare mon budget.\n\nB. Klein\nHôtel du Parc' },
    { id: 'ines1', de: C.ines, a: [C.moi], cc: [C.karim], objet: 'Camion de mardi : papiers CMD-1104', date: '2027-02-08T07:52', pj: [{ n: 'BL CMD-1104.pdf', ko: 88, texte: 'Bon de livraison CMD-1104\nCasa Verde, Barcelone\n120 boîtes, 12 cartons\nDépart : mardi 9 février, 8 h' }], corps: 'Salut,\n\nLe camion pour Casa Verde charge demain à 8 h. Voici le bon de livraison. Tu peux vérifier l’adresse et le nombre de cartons avant ce soir ?\n\nInès' },
    { id: 'lutz1', de: C.lutz, objet: 'Catalogue 2027', date: '2027-02-05T17:12', corps: 'Bonjour,\n\nPouvez-vous m’envoyer votre nouveau catalogue ? Je prépare mes commandes de printemps et je le montrerai à mon mari ce week-end.\n\nMerci d’avance,\nMarie Lutz' },
    { id: 'salon1', de: 'exposants@salon-colmar.exemple', objet: 'Salon de Colmar : plan des stands', date: '2027-02-05T15:40', pj: [{ n: 'Plan des stands.pdf', ko: 640, texte: 'Salon de Colmar, 11 et 12 mars 2027\nBrumelle : stand B14, 9 m²' }], corps: 'Bonjour,\n\nVeuillez trouver ci-joint le plan des stands. Votre société occupe le stand B14.\n\nLe service exposants' },
    { id: 'bio1', de: C.bio, objet: 'Une boîte manquante', date: '2027-02-05T11:26', lu: true, corps: 'Bonjour,\n\nDans la livraison d’hier, il manque une boîte de Nuit calme. Ce n’est pas urgent, mais dites-moi comment on fait.\n\nNadia Adam' },
    { id: 'karim1', de: C.karim, a: [C.moi], cc: [C.claire], objet: 'Re: Étiquettes en espagnol', conv: 'etiquettes', date: '2027-02-05T10:48', lu: true, corps: 'OK pour Lucia. Elle envoie le texte lundi.\n\nKarim' },
    { id: 'claire0', de: C.claire, a: [C.karim, C.moi], objet: 'Étiquettes en espagnol', conv: 'etiquettes', date: '2027-02-05T09:30', lu: true, corps: 'Karim,\n\nPeux-tu demander à Lucia le texte des étiquettes ? Il nous le faut avant le 10.\n\nClaire' },
    { id: 'salon0', de: 'exposants@salon-colmar.exemple', objet: 'Votre inscription est confirmée', date: '2027-02-04T09:12', lu: true, corps: 'Bonjour,\n\nNous confirmons votre inscription au Salon de Colmar, les 11 et 12 mars 2027.\n\nLe service exposants' },
    { id: 'paul1', de: C.paul, objet: 'Dossier Herboristería Sol', date: '2027-02-04T16:35', lu: true, corps: 'Bonjour,\n\nSauf erreur de ma part, il me manque le bon de commande signé d’Herboristería Sol. Sans cette pièce, je ne peux pas solder le dossier.\n\nMerci de me la faire parvenir au plus tard jeudi midi.\n\nPaul Weiss' },
    { id: 'vidal1', de: C.vidal, objet: 'Merci pour le devis', date: '2027-02-03T14:05', lu: true, dossier: 'commandes', corps: 'Bonjour,\n\nJe vous confirme la commande : 40 boîtes de tisane des Vosges.\n\nM. Vidal' },
    { id: 'karim0', de: C.karim, objet: 'Bon de commande Sol', date: '2027-01-21T18:22', lu: true, dossier: 'commandes', pj: [{ n: 'BC Herboristería Sol signé.pdf', ko: 143, texte: 'Bon de commande\nHerboristería Sol, Séville\n60 Verveine-menthe\nSigné par Carmen Ruiz le 20 janvier 2027' }], corps: 'Voilà le papier signé par Carmen. À garder.\n\nKarim' },
    { id: 'karim00', de: C.karim, objet: 'Photos boutique de Séville', date: '2027-01-20T19:40', lu: true, dossier: 'commandes', corps: 'Belle boutique, Carmen est très sympa. Je te raconte lundi.\n\nKarim' },
    { id: 'carmen1', de: C.carmen, objet: 'Pedido de enero', date: '2027-01-19T10:15', lu: true, dossier: 'commandes', corps: 'Buenos días:\n\nLe confirmo el pedido de 60 cajas de verbena y menta. Karim pasa mañana y le entrego el documento firmado.\n\nUn saludo,\nCarmen' },
    { id: 'trans1', de: 'claire.martin@transrhin.exemple', objet: 'Tarifs 2027 vers l’Espagne', date: '2027-01-28T11:00', lu: true, dossier: 'fournisseurs', pj: [{ n: 'Tarifs TransRhin 2027.pdf', ko: 220, texte: 'TransRhin, tarifs 2027' }], corps: 'Bonjour,\n\nVoici nos tarifs 2027 pour l’Espagne.\n\nClaire Martin' },
    { id: 'env1', de: C.moi, a: [C.vidal], objet: 'Votre devis DEV-214', date: '2027-02-02T10:20', lu: true, dossier: 'envoyes', pj: joint('DEV-214'), corps: 'Bonjour Monsieur Vidal,\n\nVoici le devis demandé, pour 40 boîtes de tisane des Vosges.\n\nCordialement,' },
    { id: 'garde', de: C.lucia, objet: 'Dirección de entrega CMD-1104', date: '2027-02-05T18:31', lu: true, dossier: 'supprimes', corps: 'Hola:\n\nOjo, la dirección de entrega ha cambiado: calle del Pino, 12, Barcelona.\n\nLucia' },
    ...PUB
  ],
  evenements: [
    { titre: 'Point d’équipe', d: '2027-01-04T09:30', f: '2027-01-04T10:00', org: C.claire, req: [C.moi, C.karim, C.ines], ma: 'accepte', teams: true, rec: { freq: 'semaine', fin: '' } },
    { titre: 'Appeler les clients en attente', d: '2027-02-09T10:00', f: '2027-02-09T11:30' },
    { titre: 'Point mensuel avec Claire', d: '2027-02-10T09:00', f: '2027-02-10T10:00', org: C.claire, req: [C.moi], ma: 'accepte', lieu: 'Bureau de Claire' },
    { titre: 'Contrôle des bons de livraison', d: '2027-02-10T14:00', f: '2027-02-10T15:30', lieu: 'Dépôt' },
    { titre: 'Fichier des invitations', d: '2027-02-11T09:00', f: '2027-02-11T11:00' }],
  agendas: AGENDAS()
});
// La semaine du 8 février pour les collègues : le mardi 14 h, le jeudi 14 h et le vendredi 9 h restent libres pour tous
export function AGENDAS() {
  const o = (d, h, f, titre, statut = 'occupe') => ({ d: `${d}T${h}`, f: `${d}T${f}`, titre, statut });
  return {
    [C.claire]: [o('2027-02-08', '09:30', '10:00', 'Point d’équipe'), o('2027-02-08', '11:00', '12:30', 'Direction'), o('2027-02-09', '09:00', '12:00', 'Rendez-vous banque'), o('2027-02-10', '09:00', '10:00', 'Point mensuel'), o('2027-02-10', '10:30', '12:00', 'Entretien'), o('2027-02-10', '14:00', '17:00', 'Budget 2027'), o('2027-02-11', '10:00', '12:00', 'Agence web'), o('2027-02-11', '15:30', '17:30', 'Direction'), o('2027-02-12', '10:30', '12:00', 'Point salon'), o('2027-02-12', '14:00', '18:00', 'Congé', 'absent')],
    [C.karim]: [o('2027-02-08', '09:30', '10:00', 'Point d’équipe'), o('2027-02-08', '13:00', '18:00', 'Route vers Colmar', 'absent'), o('2027-02-09', '08:30', '12:30', 'Clients Colmar'), o('2027-02-09', '16:00', '17:30', 'Hôtel Les Tilleuls'), o('2027-02-10', '09:00', '12:30', 'Clients Mulhouse'), o('2027-02-10', '14:00', '15:00', 'Bio Neudorf', 'provisoire'), o('2027-02-11', '09:00', '12:00', 'Épicerie Lutz'), o('2027-02-11', '16:00', '17:00', 'Appel Andrés'), o('2027-02-12', '10:30', '16:00', 'Clients Sélestat')],
    [C.ines]: [o('2027-02-08', '09:30', '10:00', 'Point d’équipe'), o('2027-02-08', '14:00', '17:00', 'Inventaire'), o('2027-02-09', '08:00', '10:00', 'Chargement Espagne'), o('2027-02-09', '15:00', '17:00', 'Réception fournisseur'), o('2027-02-10', '08:00', '09:30', 'Chargement France'), o('2027-02-10', '13:30', '15:00', 'Dépôt'), o('2027-02-11', '08:00', '09:30', 'Chargement France'), o('2027-02-12', '11:00', '12:00', 'Transporteur'), o('2027-02-12', '15:00', '17:00', 'Inventaire')],
    [C.paul]: [o('2027-02-08', '09:00', '12:00', 'Clôture'), o('2027-02-09', '13:30', '17:00', 'Clôture'), o('2027-02-10', '09:00', '17:00', 'Expert-comptable'), o('2027-02-11', '09:00', '10:00', 'Banque'), o('2027-02-12', '09:00', '10:00', 'Paie')]
  };
}

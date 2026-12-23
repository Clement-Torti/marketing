// Missions du CRM : exercices autonomes placés dans les séances, et transformation des anciennes étapes « segment »
import { sansAccent as sa } from './base.js';
import { creerBase, brumelle, parGroupes, trouver, vue, plus, ouvres, objetsStandard, OUI, fiche } from './hubspot-donnees.js';

const memes = (a, b) => a.length === b.length && a.every(x => b.includes(x));
// Toutes les listes que l'élève a enregistrées : vues ajoutées ou modifiées, et segments
export const enregistrees = (S, o) => [...S.objets[o].vues.map(v => trouver(S, o, v).map(f => f.id)), ...S.segments.filter(g => g.objet === o).map(g => g.type === 'Actif' ? parGroupes(S, o, S.fiches[o], g.groupes).map(f => f.id) : g.ids)];

// ----- Étape « segment » → mission -----
// Le nom de l'objet suit le contenu du tableau ; etape.objet = { nom, un, fem } permet de le forcer.
function nommer(e) {
  if (e.objet) return e.objet;
  const [a, ...r] = e.colonnes.map(c => sa(c.n)), a2 = m => r.some(x => m.test(x)), pro = e.lignes.some(l => l.some(v => /^(epicerie|hotel|boutique|salon de the)/.test(sa(v))));
  if (a2(/statut/) && a2(/produit/)) return { nom: 'Commandes', un: 'commande', fem: 1 };
  if (/entreprise|etablissement/.test(a) || (/client/.test(a) && (a2(/ville/) || pro))) return { nom: 'Entreprises', un: 'entreprise', fem: 1 };
  return { nom: 'Contacts', un: 'contact' };
}
export function depuisSegment(e) {
  const n = nommer(e), k = sa(n.nom), std = objetsStandard(), cols = e.colonnes.map((_, i) => 'c' + i), nu = v => parseFloat(String(v).replace(',', '.'));
  const props = e.colonnes.map((c, i) => ({ k: 'c' + i, n: c.n, t: c.num ? 'nombre' : i ? 'liste' : 'texte', ...(i && !c.num ? { o: [...new Set(e.lignes.map(l => l[i]))].sort((x, y) => x.localeCompare(y, 'fr')) } : {}) }));
  const objet = { ...n, titre: ['c0'], sous: 'c1', colNom: e.colonnes[0].n, props, cles: cols, cols: cols.slice(1), rapides: props.filter(p => p.t === 'liste').slice(0, 4).map(p => p.k), creation: cols, defaut: {}, fusion: cols.slice(0, 3), relies: [], vues: [vue('v1', `${n.fem ? 'Toutes les' : 'Tous les'} ${n.nom.toLowerCase()}`, { fixe: 1 })] };
  // Les autres objets restent dans le menu, vides : seule la liste de l'exercice compte
  const objets = { ...std, [k]: objet };
  for (const o in objets) if (o !== k) objets[o] = { ...objets[o], relies: [] };
  const attendu = e.lignes.map((l, i) => e.solution.every(s => { const a = l[s.c]; return { '=': sa(a) === sa(s.v) || (e.colonnes[s.c].num && nu(a) === nu(s.v)), '!=': sa(a) !== sa(s.v), '>=': nu(a) >= nu(s.v), '<=': nu(a) <= nu(s.v) }[s.op]; }) ? 'l' + i : 0).filter(Boolean);
  const vues = S => S.ecran.objet === k ? S.affichees : [], filtre = S => S.ecran.objet === k && vues(S).length < e.lignes.length;
  return {
    consigne: `${e.consigne} **Objectif.** ${e.objectif}`,
    donnees: () => ({ ...creerBase({ objets, fiches: { [k]: e.lignes.map((l, i) => ({ id: 'l' + i, p: Object.fromEntries(l.map((v, j) => ['c' + j, v])) })) }, ouvrir: { page: 'index', objet: k, filtres: true } }) }),
    objectifs: [
      { t: 'Aucune ligne en trop dans la liste affichée', aide: 'Relisez l’objectif, critère par critère. Un filtre manque, ou une limite est trop large.', verif: S => filtre(S) && vues(S).every(i => attendu.includes(i)) },
      { t: 'Aucune ligne oubliée', aide: 'Un filtre est trop strict, ou ne répond pas à l’objectif. Vérifiez les limites : « au moins » et « au plus » comprennent la valeur elle-même.', verif: S => filtre(S) && attendu.every(i => vues(S).includes(i)) },
      { t: 'Cette liste est enregistrée dans une vue ou un segment', aide: 'En bas à droite, l’icône **Cloner** garde vos filtres dans une nouvelle vue, sans toucher à celle de l’équipe. **Enregistrer comme segment**, sous les filtres, convient aussi.', verif: S => enregistrees(S, k).some(l => memes(l, attendu)) }],
    bravo: e.e,
    joue: [...e.solution.flatMap(s => [['clic', '.panf [data-a=ajfiltre]'], ['clic', `.lprops [data-prop=c${s.c}]`], ...(e.colonnes[s.c].num ? [['choisir', '.critere.ed [data-crit=op]', { '=': 'egal', '!=': 'pasegal', '>=': 'supegal', '<=': 'infegal' }[s.op]], ['taper', '.critere.ed [data-crit=v]', String(s.v)]] : s.c ? [...(s.op === '!=' ? [['choisir', '.critere.ed [data-crit=op]', 'hors']] : []), ['clic', `.options [data-opt="${s.v}"]`]] : [['choisir', '.critere.ed [data-crit=op]', s.op === '!=' ? 'pasegal' : 'egal'], ['taper', '.critere.ed [data-crit=v]', s.v]])]), ['clic', '.grp [data-m=cloner]'], ['taper', '.pop [data-champ=nomvue]', 'Ma sélection'], ['clic', '.pop .noir']]
  };
}

// ----- m7s1f : créer la fiche de Nadia Ferrand -----
const nadia = S => S.fiches.contacts.find(f => sa(f.p.nom) === 'ferrand' || sa(f.p.email) === 'contact@lepetitcomptoir.exemple')?.p || {};
const idNadia = S => S.fiches.contacts.find(f => f.p === nadia(S))?.id;

// ----- m7s2d : la fiche recopiée trop vite -----
const marta = S => fiche(S, 'contacts', 'c17')?.p || {};
const baseMarta = () => {
  const S = brumelle(b => { const c = b.fiches.contacts.find(x => x.id === 'c17'); Object.assign(c.p, { fonction: 'Gérante', email: 'm.soller@latetera.exemple', rue: 'Carrer de l’Olivera 18', cp: '80004', pays: 'ES', creneau: 'Mardi et jeudi, après 13 h' }); b.ouvrir = { page: 'fiche', objet: 'contacts', id: 'c17' }; });
  const o = S.objets.contacts; o.props.push({ k: 'rue', n: 'Adresse', t: 'texte' }, { k: 'creneau', n: 'Meilleur moment pour appeler', t: 'texte' });
  o.cles = ['email', 'fonction', 'rue', 'cp', 'ville', 'pays', 'langue', 'creneau', 'type', 'proprio', 'phase', 'cree']; return S;
};

// ----- m7s10d : 655 clients trouvés, 600 destinataires -----
const PRE = 'Anne Paul Sarah Louise Marc Léa Hugo Zoé Nina Jules Emma Lucas Alice Louis Chloé Adam Rose Noé Clara Victor Julie Simon Camille Rémi Inès Théo Manon Gabriel Elsa Martin'.split(' '), NOMS = 'Bernard Dubois Durand Leroy Moreau Laurent Lefebvre Michel Garcia David Bertrand Roux Vincent Fournier Morel Girard André Mercier Dupont Lambert Bonnet François Martinez Legrand Garnier Faure Rousseau Blanc Guérin Muller Henry Roussel Nicolas Perrin Morin Mathieu Clément Gauthier Dumont Lopez Fontaine Chevalier Robin Masson'.split(' ');
const VILLES = [['Strasbourg', '67000'], ['Colmar', '68000'], ['Nancy', '54000'], ['Metz', '57000'], ['Lyon', '69003'], ['Paris', '75011'], ['Dijon', '21000'], ['Mulhouse', '68100']];
const base655 = () => {
  const l = [];
  for (let i = 0; i < 800; i++) {
    const prenom = PRE[i % 30], nom = NOMS[(i * 7 + Math.floor(i / 30)) % 44], [ville, cp] = VILLES[i % 8], dans = i < 655, p = { prenom, nom, email: `${sa(prenom)[0]}.${sa(nom)}${i}@courrier.exemple`, type: 'Particulier', ville, cp, pays: 'France', langue: 'Français', phase: 'Client', proprio: '', opposition: 'Non', etatmail: 'Valide', double: 'Non', suivi: 'Oui', produit: 'Nuit calme', mois: 6 + i % 13, commandes: 1 + i % 5, cree: plus('2026-01-05', i % 300) };
    if (dans) {
      if (i % 21 === 4 && i < 651) p.opposition = 'Oui'; else if (i % 43 === 7 && i < 645) p.etatmail = i % 86 === 7 ? 'Erreur définitive' : 'Adresse vide'; else if (i % 70 === 13 && i < 630) p.double = 'Oui';
    } else if (i % 3 === 0) { p.pays = 'Espagne'; p.langue = 'Espagnol'; } else if (i % 3 === 1) p.produit = i % 2 ? 'Verveine-menthe' : 'Tisane des Vosges'; else p.mois = i % 2 ? 1 + i % 5 : 19 + i % 9;
    if (p.etatmail === 'Adresse vide') p.email = '';
    l.push({ id: 'n' + i, p });
  }
  // 404 des 600 destinataires ont accepté le suivi des ouvertures
  let n = 0; const dest = l.filter(({ p }, i) => i < 655 && p.opposition === 'Non' && p.etatmail === 'Valide' && p.double === 'Non'); dest.forEach((f, i) => { if (Math.floor((i + 1) * 196 / dest.length) > n) { n++; f.p.suivi = 'Non'; } });
  l.sort((a, b) => sa(a.p.nom) < sa(b.p.nom) ? -1 : 1);
  const o = objetsStandard().contacts; o.props.push({ k: 'produit', n: 'Dernier produit acheté', t: 'liste', o: ['Nuit calme', 'Tisane des Vosges', 'Verveine-menthe'] }, { k: 'etatmail', n: 'État de l’adresse e-mail', t: 'liste', o: ['Valide', 'Erreur définitive', 'Adresse vide'] }, { k: 'double', n: 'Fiche en double', t: 'liste', o: OUI }, { k: 'suivi', n: 'Suivi des ouvertures accepté', t: 'liste', o: OUI });
  o.cols = ['email', 'pays', 'produit', 'mois', 'opposition', 'etatmail', 'double', 'suivi']; o.rapides = ['pays', 'produit', 'cree', 'activite'];
  o.vues.push(vue('v4', 'Rituel du soir : critères d’achat', { fixe: 1, groupes: [[{ p: 'pays', op: 'parmi', v: ['France'] }, { p: 'produit', op: 'parmi', v: ['Nuit calme'] }, { p: 'mois', op: 'entre', v: '6', v2: '18' }]] }));
  return creerBase({ objets: { contacts: o }, fiches: { contacts: l }, ouvrir: { page: 'index', objet: 'contacts', vue: 'v4' }, aujourdhui: '2027-04-30' });
};
const ach = p => p.pays === 'France' && p.produit === 'Nuit calme' && +p.mois >= 6 && +p.mois <= 18;
const dest = S => S.fiches.contacts.filter(({ p }) => ach(p) && p.opposition === 'Non' && p.etatmail === 'Valide' && p.double === 'Non');
const ids = l => l.map(f => f.id);
const F = (k, v) => [['clic', '.panf [data-a=ajfiltre]'], ['clic', `.lprops [data-prop=${k}]`], ...[].concat(v).map(x => ['clic', `.options [data-opt="${x}"]`])];
const enSegment = (nom, type) => [['clic', '[data-a=versseg]'], ['clic', '[data-a=segsuite]'], ['taper', '.cg [data-champ=nomseg]', nom], ...(type === 'Statique' ? [['clic', '[data-typ=Statique]']] : []), ['clic', '[data-a=segok]']];
const retourVue = [['clic', '.nav [data-m="nav:2"]'], ['clic', '.pop [data-o=contacts]'], ['clic', '[data-vue=v4]'], ['clic', '[data-a=tousfiltres]']];

export const missions = {
  m7s1f: {
    consigne: 'Nadia Ferrand vous a écrit. Créez sa fiche dans le CRM : **seulement ce qu’elle dit**, sans rien deviner. Puis prévoyez la prochaine action.',
    donnees: () => { const S = brumelle(); S.objets.contacts.defaut.phase = ''; return S; },
    objectifs: [
      { t: 'La fiche existe, avec le bon nom, la bonne adresse e-mail et la bonne ville', aide: 'Son adresse est dans l’en-tête du message. Le salon de thé sera à Metz.', verif: S => { const p = nadia(S); return sa(p.nom) === 'ferrand' && sa(p.prenom) === 'nadia' && sa(p.email) === 'contact@lepetitcomptoir.exemple' && sa(p.ville) === 'metz'; } },
      { t: 'Sa fonction, son type de client et l’origine du contact sont justes', aide: 'C’est Mme Lutz qui tient une épicerie, pas Nadia Ferrand. Et qui a parlé de nous ?', verif: S => { const p = nadia(S); return /gerante/.test(sa(p.fonction)) && p.type === 'Salon de thé' && p.origine === 'Recommandation d’une cliente'; } },
      { t: 'La phase du cycle de vie correspond à quelqu’un qui n’a rien acheté et demande un tarif', aide: 'Un abonné lit seulement nos messages, un client a déjà commandé. Entre les deux ?', verif: S => /^Lead/.test(nadia(S).phase || '') },
      { t: 'Son canal préféré est noté, et rien n’est inventé', aide: 'Elle est plus facile à joindre par… Elle n’a pas donné de numéro : le champ reste vide.', verif: S => nadia(S).canal === 'E-mail' && !nadia(S).tel },
      { t: 'Une tâche sur sa fiche prévoit la prochaine action, dans la semaine', aide: 'Que demande-t-elle ? Bouton Tâche, sur sa fiche. Septembre est la date d’ouverture, pas la date de votre réponse.', verif: S => S.taches.some(t => t.sur?.contacts?.includes(idNadia(S)) && /tarif/.test(sa(t.titre)) && t.date <= plus(S.aujourdhui, 7)) }],
    bravo: 'La fonction dit si la personne peut décider : ici, oui. L’origine permettra de savoir quels canaux apportent de vrais clients. Noter qu’elle préfère l’e-mail évite trois appels perdus. Le tarif, elle le veut **maintenant** pour choisir sa carte, même si le salon ouvre en septembre.',
    joue: [['clic', '[data-m=ajout]'], ['clic', '.pop [data-a=creer]'], ['taper', '.lat [data-champ=email]', 'contact@lepetitcomptoir.exemple'], ['taper', '.lat [data-champ=prenom]', 'Nadia'], ['taper', '.lat [data-champ=nom]', 'Ferrand'], ['taper', '.lat [data-champ=fonction]', 'Gérante'], ['choisir', '.lat [data-champ=type]', 'Salon de thé'], ['taper', '.lat [data-champ=ville]', 'Metz'], ['choisir', '.lat [data-champ=phase]', 'Lead'], ['choisir', '.lat [data-champ=origine]', 'Recommandation d’une cliente'], ['choisir', '.lat [data-champ=canal]', 'E-mail'], ['clic', '[data-a=creerok]'], ['clic', '.gestes [data-t=tache]'], ['taper', '.editeur .objet', 'Envoyer le tarif professionnel'], ['choisir', '.editeur [data-champ=ech]', 'o1'], ['choisir', '.editeur [data-champ=stype]', 'E-mail'], ['clic', '[data-a=edok]']]
  },
  m7s2d: {
    consigne: 'Un stagiaire a créé la fiche de **Marta Soler** à partir de sa signature. Comparez les deux et corrigez directement la fiche. Il y a **cinq erreurs**.',
    donnees: baseMarta,
    objectifs: [
      { t: 'La fonction et l’adresse e-mail sont celles de la signature', aide: 'Comparez l’adresse lettre par lettre.', verif: S => /responsable (des )?achats/.test(sa(marta(S).fonction)) && sa(marta(S).email) === 'm.soler@latetera.exemple' },
      { t: 'L’adresse postale est exacte', aide: 'À Barcelone, les codes postaux commencent par 08.', verif: S => marta(S).cp === '08004' && /olivera 18/.test(sa(marta(S).rue)) },
      { t: 'Le pays est écrit comme dans la liste de Brumelle', aide: 'Avec un code, la fiche sort du filtre.', verif: S => marta(S).pays === 'Espagne' },
      { t: 'Le meilleur moment pour l’appeler est juste', aide: 'Relisez les heures dans la signature.', verif: S => /avant (13|treize)/.test(sa(marta(S).creneau)) && /mardi/.test(sa(marta(S).creneau)) && /jeudi/.test(sa(marta(S).creneau)) }],
    bravo: 'Avec la mauvaise fonction, le prochain message n’aurait pas eu le bon ton. Un « l » en trop et chaque e-mail revient en erreur. Avec « ES », la fiche sortait du filtre « Espagne ». Pour les heures, relisez toujours : le stagiaire avait noté le contraire.',
    joue: [['fonction', 'Responsable des achats'], ['email', 'm.soler@latetera.exemple'], ['cp', '08004'], ['creneau', 'Mardi et jeudi, avant 13 h']].flatMap(([k, v]) => [['clic', `[data-pe=${k}]`], ['taper', `[data-champ="p:${k}"]`, v]]).concat([['clic', '[data-pe=pays]'], ['choisir', '[data-champ="p:pays"]', 'Espagne'], ['clic', '[data-a=propok]']])
  },
  m7s10d: {
    consigne: 'La vue **« Rituel du soir : critères d’achat »** trouve **655** clients ; le brief en annonce **600**. Refaites le contrôle dans le CRM : écartez ceux qui ne doivent rien recevoir, puis rangez chaque liste. Ne supprimez aucune fiche.',
    donnees: base655,
    objectifs: [
      { t: 'Un segment **actif** contient les 600 destinataires, ni plus ni moins', aide: 'Le journal donne trois causes : l’opposition, l’adresse, les doublons. Un filtre pour chacune, puis « Enregistrer comme segment ».', verif: S => S.segments.some(g => g.type === 'Actif' && memes(ids(parGroupes(S, 'contacts', S.fiches.contacts, g.groupes)), ids(dest(S)))) },
      { t: 'Les 15 adresses vides ou en erreur sont isolées dans une vue ou un segment, pour être corrigées', aide: 'Filtrez sur l’état de l’adresse : deux valeurs sont à cocher. Les clients restent dans la base.', verif: S => S.fiches.contacts.length === 800 && enregistrees(S, 'contacts').some(l => memes(l, ids(S.fiches.contacts.filter(f => f.p.etatmail !== 'Valide')))) },
      { t: 'Une vue ou un segment montre les destinataires dont on ne mesurera pas les ouvertures', aide: 'Ce sont des destinataires parmi les 600. Leur champ « Suivi des ouvertures accepté » est à Non.', verif: S => enregistrees(S, 'contacts').some(l => memes(l, ids(dest(S).filter(f => f.p.suivi === 'Non')))) }],
    bravo: '31 + 15 + 9 = 55, donc 655 − 55 = 600 : le brief est juste. Les refus expliquent plus de la moitié de l’écart. On bloque les 15 adresses en erreur sans supprimer les clients : on garde leur historique et on demande la bonne adresse au prochain contact. Et pour 196 destinataires, on ne mesurera pas les ouvertures : le taux ne portera que sur les 404 autres.',
    joue: [['clic', '[data-a=tousfiltres]'], ...F('opposition', 'Non'), ...F('etatmail', 'Valide'), ...F('double', 'Non'), ...enSegment('Rituel du soir : destinataires', 'Actif'),
      ...retourVue, ...F('opposition', 'Non'), ...F('etatmail', 'Valide'), ...F('double', 'Non'), ...F('suivi', 'Non'), ...enSegment('Destinataires sans mesure', 'Actif'), ...retourVue, ...F('etatmail', ['Erreur définitive', 'Adresse vide']), ...enSegment('Adresses à corriger', 'Statique')]
  }
};

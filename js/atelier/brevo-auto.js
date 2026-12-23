// Brevo : éditeur d'automatisation et test d'un contact pas à pas
import { esc, ico } from './base.js';
import { lire, remplir, desinscription } from './brevo-mail.js';

const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], H = { minutes: 1 / 60, heures: 1, jours: 24, semaines: 168 };
export const heures = n => n.n * H[n.unite];
const quand = t => `J+${Math.floor(t / 24)}, ${JOURS[Math.floor(t / 24) % 7]}`;
const IC = { liste: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', form: ['M5 4h14v16H5z', 'M8 9h8M8 13h5'], panier: ['M3 5h3l2 10h9l2-7H7', 'M9 19h.01M16 19h.01'], page: ['M4 5h16v14H4z', 'M4 9h16'], mail: ['M4 6h16v12H4z', 'M4 7l8 6 8-6'], date: ['M4 6h16v14H4z', 'M4 10h16M8 3v4M16 3v4'], filtre: 'M4 6h16M7 12h10M10 18h4', sms: 'M4 5h16v11H9l-5 4z', delai: ['M12 7v5l3 2', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0'], fork: 'M12 4v6M12 10H6v8M12 10h6v8', ab: ['M12 4v6M12 10H6v8M12 10h6v8'], attr: ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M5 20a7 7 0 0 1 14 0'], tache: ['M4 4h16v16H4z', 'M8 12l3 3 5-6'], stop: ['M5 5h14v14H5z', 'M9 9l6 6M15 9l-6 6'], notif: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4' };
const EVT = { livree: 'Commande livrée', passee: 'Commande passée', panier: 'Panier abandonné', page: 'Page produit consultée' };
const ACT = { recu: 'E-mail reçu', ouvert: 'E-mail ouvert', clic: 'Lien cliqué' };
export const CRIT = { commande: 'A passé une commande depuis son entrée', ouvert: 'A ouvert un e-mail', clic: 'A cliqué dans un e-mail', abonne: 'Est abonné aux e-mails', attribut: 'Attribut du contact' };
export const SORTIE = { commande: 'Commande passée', desinscription: 'Se désinscrit des e-mails', clic: 'Clique sur un lien', inactif: '7 jours sans ouverture' };
// Catalogue des étapes : famille, nom, icône, réglages de départ
export const TYPES = {
  liste: ['d', 'Ajouté à une liste', IC.liste, { liste: '' }], form: ['d', 'Formulaire soumis', IC.form, { form: '' }], evt: ['d', 'Événement e-commerce', IC.panier, { evt: '' }], mailact: ['d', 'Activité e-mail', IC.mail, { evt: '', camp: '' }], segment: ['d', 'Entre dans un segment', IC.filtre, { segment: '' }], anniv: ['d', 'Date anniversaire', IC.date, null], visite: ['d', 'Page visitée', IC.page, null],
  email: ['m', 'Envoyer un e-mail', IC.mail, { nom: '', objet: '', apercu: '', modele: '', design: [] }], sms: ['m', 'Envoyer un SMS', IC.sms, null], whatsapp: ['m', 'Envoyer un WhatsApp', IC.sms, null],
  ajliste: ['a', 'Ajouter à une liste', IC.liste, { liste: '' }], supliste: ['a', 'Retirer d’une liste', IC.liste, { liste: '' }], maj: ['a', 'Mettre à jour un attribut', IC.attr, { attr: '', val: '' }], tache: ['a', 'Créer une tâche', IC.tache, { nom: '', qui: '' }], sortie: ['a', 'Sortir de l’automatisation', IC.stop, {}], notif: ['a', 'Envoyer une notification', IC.notif, null],
  delai: ['r', 'Délai', IC.delai, { n: 1, unite: 'jours' }], condition: ['r', 'Séparation conditionnelle', IC.fork, { crit: '', attr: '', val: '', oui: [], non: [] }], ab: ['r', 'Séparation A/B', IC.ab, { part: 50, oui: [], non: [] }], attendre: ['r', 'Attendre un événement', IC.delai, null]
};
let suite = 0; const nid = () => 'e' + (++suite) + Math.random().toString(36).slice(2, 5);
export const etape = (type, plus = {}) => ({ id: nid(), type, ...structuredClone(TYPES[type][3]), ...plus });
const fourche = n => n.type === 'condition' || n.type === 'ab';
export const toutes = l => (l || []).flatMap(n => [n, ...(fourche(n) ? [...toutes(n.oui), ...toutes(n.non)] : [])]);

// Ce qui manque dans une étape ; vide si elle est prête
export function manque(n) {
  if (n.type === 'liste' || n.type === 'ajliste' || n.type === 'supliste') return n.liste ? '' : 'Choisissez une liste';
  if (n.type === 'form') return n.form ? '' : 'Choisissez un formulaire'; if (n.type === 'segment') return n.segment ? '' : 'Choisissez un segment';
  if (n.type === 'evt') return n.evt ? '' : 'Choisissez un événement'; if (n.type === 'mailact') return n.evt && n.camp ? '' : 'Choisissez l’activité et la campagne';
  if (n.type === 'email') return !n.objet ? 'Ajoutez un objet' : !n.design?.length ? 'Choisissez un contenu' : desinscription(n.design) ? '' : 'Lien de désinscription manquant';
  if (n.type === 'condition') return n.crit && (n.crit !== 'attribut' || n.attr) ? '' : 'Choisissez une condition'; if (n.type === 'tache') return n.nom ? '' : 'Nommez la tâche'; if (n.type === 'maj') return n.attr ? '' : 'Choisissez un attribut';
  if (n.type === 'delai') return n.n > 0 ? '' : 'Indiquez une durée'; return '';
}
const respecte = (c, f) => { const v = f.c === 'STATUT' ? (c.statut === 'abonne' ? 'Abonné' : 'Non abonné') : String(c[f.c] ?? ''), n = parseFloat(v), m = parseFloat(f.v); return f.op === 'est' ? v.toLowerCase() === String(f.v).toLowerCase() : f.op === 'pas' ? v.toLowerCase() !== String(f.v).toLowerCase() : f.op === 'min' ? n >= m : n <= m; };

// Joue l'automatisation pour un contact. comp : { commande, desinscrit : jour ou null ; ouvre, clic, deux : booléens }
export function simuler(a, contact, comp = {}) {
  const j = [], mails = [], taches = []; let t = 0, fin = '';
  const c = { ...contact }, le = k => comp[k] === null || comp[k] === undefined || comp[k] === '' ? Infinity : +comp[k] * 24 + 0.5, note = (txt, id, k = '') => j.push({ t, q: quand(t), txt, id, k });
  const evts = [['commande', le('commande')], ['desinscription', le('desinscrit')], ['clic', comp.clic ? 1 : Infinity], ['inactif', comp.ouvre || comp.clic ? Infinity : 168]];
  const sort = () => { const e = evts.filter(([k, q]) => a.sortie.includes(k) && q <= t).sort((x, y) => x[1] - y[1])[0]; if (!e) return false; t = e[1]; fin = 'Critère de sortie : ' + SORTIE[e[0]].toLowerCase(); note(fin, 'param', 'sortie'); return true; };
  const d = a.declencheur; if (!d) return { j, mails, taches, fin: 'Aucun déclencheur' };
  note('Déclencheur : ' + TYPES[d.type][1].toLowerCase(), d.id, 'entree');
  const refus = (a.entree || []).find(f => !respecte(c, f));
  if (refus) { fin = 'N’entre pas : condition d’entrée non respectée'; note(fin, 'param', 'sortie'); return { j, mails, taches, fin }; }
  const suivre = l => {
    for (const n of l) {
      if (n.type === 'delai') { t += heures(n); if (sort()) return true; note(`Attente terminée : ${n.n} ${n.unite}`, n.id); continue; }
      if (sort()) return true;
      if (manque(n)) { note('Étape incomplète : ' + manque(n), n.id, 'erreur'); continue; }
      if (n.type === 'email') { if (c.statut !== 'abonne' || le('desinscrit') <= t) note('E-mail non envoyé : contact désinscrit', n.id, 'erreur'); else { mails.push({ id: n.id, nom: n.nom || n.objet, objet: remplir(n.objet, c), t, jour: Math.floor(t / 24), texte: lire(n.design, c) }); note(`E-mail envoyé : « ${remplir(n.objet, c)} »`, n.id, 'mail'); } }
      else if (n.type === 'tache') { taches.push({ nom: n.nom, qui: n.qui, t }); note(`Tâche créée : ${n.nom}${n.qui ? `, pour ${n.qui}` : ''}`, n.id); }
      else if (n.type === 'sortie') { fin = 'Sorti par l’étape « Sortir de l’automatisation »'; note(fin, n.id, 'sortie'); return true; }
      else if (n.type === 'maj') { c[n.attr] = n.val; note(`Attribut ${n.attr} : ${n.val || 'vide'}`, n.id); }
      else if (n.type === 'ajliste' || n.type === 'supliste') note(TYPES[n.type][1], n.id);
      else if (fourche(n)) {
        const o = n.type === 'ab' ? true : n.crit === 'commande' ? le('commande') <= t : n.crit === 'ouvert' ? !!(comp.ouvre || comp.clic) : n.crit === 'clic' ? !!comp.clic : n.crit === 'abonne' ? c.statut === 'abonne' && le('desinscrit') > t : String(c[n.attr] || '').toLowerCase() === String(n.val).toLowerCase();
        note(n.type === 'ab' ? 'Séparation A/B : branche A' : `${CRIT[n.crit]}${n.crit === 'attribut' ? ` ${n.attr} = ${n.val}` : ''} : ${o ? 'Oui' : 'Non'}`, n.id); return suivre(o ? n.oui : n.non);
      }
    }
    return false;
  };
  if (!suivre(a.etapes)) { fin = 'Fin du parcours'; note(fin, '', 'sortie'); }
  if (comp.deux) { const n = a.reentree ? mails.map(m => ({ ...m })) : []; j.push({ t: 0, q: quand(0), txt: a.reentree ? 'Deuxième inscription : le contact entre une deuxième fois et reçoit tout en double' : 'Deuxième inscription ignorée : une seule entrée par contact', id: 'param', k: a.reentree ? 'erreur' : '' }); mails.push(...n); }
  return { j, mails, taches, fin };
}

export function automate(x) {
  const { app, S } = x, A = () => S.autos.find(a => a.id === x.V.id), noeud = id => A().declencheur?.id === id ? A().declencheur : toutes(A().etapes).find(n => n.id === id);
  const listeDe = p => { const [id, cote] = p.split('.'); return id === 'r' ? A().etapes : noeud(id)[cote]; };
  const opts = (l, v, vide = 'Sélectionnez') => `<option value="">${vide}</option>` + l.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('');
  const nomListe = id => S.listes.find(l => l.id === id)?.nom || '', nomCamp = id => S.campagnes.find(c => c.id === id)?.nom || '';
  const resume = n => n.type === 'liste' || n.type === 'ajliste' || n.type === 'supliste' ? nomListe(n.liste) : n.type === 'form' ? S.formulaires.find(f => f.id === n.form)?.nom : n.type === 'segment' ? S.segments.find(f => f.id === n.segment)?.nom : n.type === 'evt' ? EVT[n.evt] : n.type === 'mailact' ? `${ACT[n.evt]} : ${nomCamp(n.camp)}` : n.type === 'email' ? n.objet : n.type === 'delai' ? `Attendre ${n.n} ${n.n > 1 ? n.unite : n.unite.replace(/s$/, '')}` : n.type === 'condition' ? (n.crit === 'attribut' ? `${n.attr} est « ${n.val} »` : CRIT[n.crit]) : n.type === 'tache' ? `${n.nom}${n.qui ? ` (${n.qui})` : ''}` : n.type === 'maj' ? `${n.attr} = ${n.val}` : n.type === 'ab' ? `${n.part} % / ${100 - n.part} %` : 'Le contact quitte le parcours';
  const carte = n => { const [f, nom, i] = TYPES[n.type], m = manque(n), sim = x.V.sim, ici = sim && sim.j[sim.i]?.id === n.id; return `<div class="noeud ${f} ${x.V.noeud === n.id ? 'sel' : ''} ${ici ? 'passe' : ''}" data-noeud="${n.id}" tabindex="0" role="button" aria-label="${esc(nom)}"><i>${ico(i, 18)}</i><div><small>${esc(n.type === 'email' && n.nom ? n.nom : nom)}</small><b class="${m ? 'mq' : ''}">${esc(m || resume(n) || '')}</b></div>${ici ? '<em class="pion" title="Contact de test"></em>' : ''}</div>`; };
  const plus = p => `<button class="plus ${x.V.point === p ? 'oui' : ''}" data-pt="${p}" title="Ajouter une étape" aria-label="Ajouter une étape">${ico('M12 5v14M5 12h14', 14)}</button>`;
  const branche = (l, id, cote) => l.map((n, i) => plus(`${id}.${cote}.${i}`) + carte(n) + (fourche(n) ? `<div class="fourche"><div class="br"><span class="lab">${n.type === 'ab' ? 'A' : 'Oui'}</span>${branche(n.oui, n.id, 'oui')}</div><div class="br"><span class="lab">${n.type === 'ab' ? 'B' : 'Non'}</span>${branche(n.non, n.id, 'non')}</div></div>` : '')).join('') + (l.length && fourche(l[l.length - 1]) ? '' : (l[l.length - 1]?.type === 'sortie' ? '' : plus(`${id}.${cote}.${l.length}`)) + '<span class="fin">Sortie</span>');
  const F = () => x.V.f, ch = (l, k, t = 'text', p = '') => `<label class="ch">${l}<input data-f="${k}" ${t === 'number' ? 'type="text" inputmode="numeric" data-nb' : `type="${t}"`} value="${esc(F()[k] ?? '')}" ${p}></label>`, se = (l, k, o) => `<label class="ch">${l}<select data-f="${k}">${o}</select></label>`;
  const L = () => S.listes.map(l => [l.id, l.nom]);
  const FORM = {
    liste: () => se('Liste', 'liste', opts(L(), F().liste)) + '<p class="gris-t">Le contact entre dans l’automatisation dès qu’il est ajouté à cette liste.</p>', ajliste: () => se('Liste', 'liste', opts(L(), F().liste)), supliste: () => se('Liste', 'liste', opts(L(), F().liste)),
    form: () => se('Formulaire', 'form', opts(S.formulaires.map(f => [f.id, f.nom]), F().form)), segment: () => se('Segment', 'segment', opts(S.segments.map(f => [f.id, f.nom]), F().segment)),
    evt: () => se('Événement', 'evt', opts(Object.entries(EVT), F().evt)) + '<p class="gris-t">Envoyé par votre boutique en ligne.</p>', mailact: () => se('Activité', 'evt', opts(Object.entries(ACT), F().evt)) + se('Campagne', 'camp', opts(S.campagnes.map(c => [c.id, c.nom]), F().camp)),
    delai: () => `<div class="duo">${ch('Durée', 'n', 'number', 'min="1"')}${se('Unité', 'unite', Object.keys(H).map(u => `<option ${F().unite === u ? 'selected' : ''}>${u}</option>`).join(''))}</div><p class="gris-t">Le délai commence quand le contact arrive à cette étape, donc après l’étape précédente.</p>`,
    condition: () => se('Condition', 'crit', opts(Object.entries(CRIT), F().crit)) + (F().crit === 'attribut' ? se('Attribut', 'attr', opts(S.attributs.map(a => [a, a]), F().attr)) + ch('Est égal à', 'val') : '') + '<p class="gris-t">Les contacts qui remplissent la condition suivent la branche <b>Oui</b>, les autres la branche <b>Non</b>.</p>',
    ab: () => ch('Part de la branche A (%)', 'part', 'number', 'min="1" max="99"'), tache: () => ch('Nom de la tâche', 'nom') + se('Attribuer à', 'qui', opts(S.equipe.map(e => [e, e]), F().qui)), maj: () => se('Attribut', 'attr', opts(S.attributs.map(a => [a, a]), F().attr)) + ch('Nouvelle valeur', 'val'), sortie: () => '<p class="gris-t">Le contact quitte l’automatisation à cet endroit.</p>',
    email: () => ch('Nom de l’étape', 'nom') + ch('Objet *', 'objet') + ch('Texte d’aperçu', 'apercu') + se('Modèle', 'modele', opts(S.modeles.map(m => [m.id, m.nom]), F().modele, 'Sélectionnez un modèle')) + `<button class="btn large" data-a="n-design">${F().design?.length ? 'Modifier le design' : 'Créer le design'}</button>${F().design?.length ? `<p class="gris-t">Contenu : ${F().design.length} blocs${desinscription(F().design) ? '' : '. <b class="rouge-t">Il manque le lien de désinscription.</b>'}</p>` : ''}`
  };
  const tiroirNoeud = () => { const n = noeud(x.V.noeud); if (!n) return ''; const T = TYPES[n.type]; return `<aside class="tiroir" data-defil="tiroir"><header><i class="pt ${T[0]}">${ico(T[2], 16)}</i><b>${T[1]}</b><button class="ic" data-a="n-suppr" title="Supprimer l’étape" aria-label="Supprimer l’étape">${ico('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', 17)}</button><button class="ic" data-a="n-fermer" aria-label="Fermer">${ico('M6 6l12 12M18 6L6 18', 17)}</button></header><div class="t-corps">${FORM[n.type]()}</div><footer><button class="fort" data-a="n-ok">Enregistrer</button><button class="btn" data-a="n-fermer">Annuler</button></footer></aside>`; };
  const OP = [['est', 'est'], ['pas', 'n’est pas'], ['min', 'au moins'], ['max', 'au plus']], CH = () => [['STATUT', 'Abonnement e-mail'], ...S.attributs.map(a => [a, a])];
  const tiroirParam = () => { const a = A(); return `<aside class="tiroir" data-defil="tiroir"><header><b>Paramètres</b><button class="ic" data-a="p-fermer" aria-label="Fermer">${ico('M6 6l12 12M18 6L6 18', 17)}</button></header><div class="t-corps"><h4>Conditions d’entrée</h4><p class="gris-t">Seuls les contacts qui remplissent toutes ces conditions entrent.</p>${a.entree.map((f, i) => `<p class="puce-l">${esc(CH().find(c => c[0] === f.c)?.[1] || f.c)} <b>${OP.find(o => o[0] === f.op)[1]}</b> ${esc(f.v)}<button class="ic p" data-a="p-moins" data-i="${i}" aria-label="Retirer la condition">${ico('M6 6l12 12M18 6L6 18', 13)}</button></p>`).join('')}
    ${x.V.neuve ? `<div class="cond">${se('Champ', 'c', opts(CH(), F().c))}<div class="duo">${se('Opérateur', 'op', OP.map(([k, n]) => `<option value="${k}" ${F().op === k ? 'selected' : ''}>${n}</option>`).join(''))}${F().c === 'STATUT' ? se('Valeur', 'v', opts([['Abonné', 'Abonné'], ['Non abonné', 'Non abonné']], F().v)) : ch('Valeur', 'v')}</div><button class="fort" data-a="p-condok">Ajouter</button></div>` : '<button class="lien" data-a="p-cond">+ Ajouter une condition</button>'}
    <h4>Critères de sortie</h4><p class="gris-t">Le contact sort immédiatement, où qu’il soit dans le parcours, dès que…</p>${Object.entries(SORTIE).map(([k, n]) => `<label class="coche"><input type="checkbox" data-sortie="${k}" ${a.sortie.includes(k) ? 'checked' : ''}>${n}</label>`).join('')}
    <h4>Réentrée</h4><label class="coche bascule"><input type="checkbox" data-reentree ${a.reentree ? 'checked' : ''}>Autoriser un contact à entrer plusieurs fois</label></div></aside>`; };
  const tiroirTest = () => { const s = x.V.sim, f = F(), l = S.contacts.slice(0, 30); return `<aside class="tiroir" data-defil="tiroir"><header><b>Tester l’automatisation</b><button class="ic" data-a="t-fermer" aria-label="Fermer">${ico('M6 6l12 12M18 6L6 18', 17)}</button></header><div class="t-corps">${s ? `<p class="gris-t">Contact de test : <b>${esc(s.nom)}</b>. Entrée un lundi, à J+0.</p><ol class="journal">${s.j.slice(0, s.i + 1).map(e => `<li class="${e.k}"><small>${e.q}</small>${esc(e.txt)}</li>`).join('')}</ol>${s.i >= s.j.length - 1 ? `<p class="bilan"><b>${s.mails.length} e-mail${s.mails.length > 1 ? 's' : ''} envoyé${s.mails.length > 1 ? 's' : ''}.</b> ${esc(s.fin)}.</p>${s.mails.length ? `<details><summary>Voir les e-mails reçus</summary>${s.mails.map(m => `<div class="recu"><b>${esc(m.objet)}</b><p>${esc(m.texte)}</p></div>`).join('')}</details>` : ''}` : ''}`
    : `${se('Contact', 'contact', l.map(c => `<option value="${c.id}" ${f.contact === c.id ? 'selected' : ''}>${esc(c.PRENOM || c.email)}</option>`).join(''))}<h4>Pendant le test, ce contact…</h4><div class="duo">${ch('Commande au jour', 'commande', 'number', 'min="0" placeholder="Jamais"')}${ch('Se désinscrit au jour', 'desinscrit', 'number', 'min="0" placeholder="Jamais"')}</div><label class="coche"><input type="checkbox" data-f="ouvre" ${f.ouvre ? 'checked' : ''}>Ouvre les e-mails</label><label class="coche"><input type="checkbox" data-f="clic" ${f.clic ? 'checked' : ''}>Clique dans un e-mail</label><label class="coche"><input type="checkbox" data-f="deux" ${f.deux ? 'checked' : ''}>S’inscrit deux fois</label><p class="gris-t">Rien n’est envoyé à vos vrais contacts. Les délais sont accélérés.</p>`}</div>
    <footer>${!s ? '<button class="fort" data-a="t-go">Lancer le test</button>' : s.i < s.j.length - 1 ? '<button class="fort" data-a="t-suite">Étape suivante</button><button class="btn" data-a="t-tout">Tout dérouler</button>' : '<button class="fort" data-a="t-neuf">Nouveau test</button>'}</footer></aside>`; };
  const FAM = [['d', 'Déclencheurs'], ['m', 'Messages'], ['a', 'Actions'], ['r', 'Règles']];
  function vue() {
    const a = A(), V = x.V, fam = V.fam || (a.declencheur ? 'm' : 'd'), actif = a.statut === 'active';
    return `<header class="plein-tete"><button class="ic" data-a="aller" data-v="autos" aria-label="Retour aux automatisations">${ico('M15 6l-6 6 6 6')}</button><input class="nomc" data-nom value="${esc(a.nom)}" aria-label="Nom de l’automatisation"><span class="badge ${actif ? 'vert' : ''}">${actif ? 'Active' : a.statut === 'pause' ? 'En pause' : 'Brouillon'}</span><span class="vide"></span>
      <button class="btn" data-a="p-ouvrir">${ico(['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', 'M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200'], 16)}Paramètres</button><button class="btn" data-a="t-ouvrir">${ico('M7 5l12 7-12 7z', 15)}Tester</button><button class="fort" data-a="${actif ? 'au-pause' : 'au-activer'}">${actif ? 'Mettre en pause' : 'Activer l’automatisation'}</button></header>
      <div class="au"><aside class="au-pan" data-defil="pan"><div class="onglets serre">${FAM.map(([k, n]) => `<button data-a="au-fam" data-v="${k}" class="${fam === k ? 'oui' : ''}">${n}</button>`).join('')}</div><div class="etapes">${Object.entries(TYPES).filter(([, t]) => t[0] === fam).map(([k, t]) => `<button data-pal="${k}"><i class="pt ${t[0]}">${ico(t[2], 18)}</i>${t[1]}</button>`).join('')}</div><p class="gris-t">${V.point ? 'Emplacement choisi : cliquez sur une étape pour l’ajouter.' : fam === 'd' ? 'Glissez un déclencheur sur le canevas, ou cliquez dessus.' : 'Glissez une étape sur un <b>+</b>, ou cliquez d’abord sur le <b>+</b>.'}</p></aside>
      <div class="canevas" data-defil="canevas"><div class="arbre" style="zoom:${V.zoom || 1}">${a.declencheur ? carte(a.declencheur) : `<div class="noeud d vide-n" data-pt="dec"><i>${ico('M12 5v14M5 12h14')}</i><div><small>Point de départ</small><b>Ajoutez un déclencheur</b></div></div>`}${a.declencheur ? branche(a.etapes, 'r', '') : '<span class="fin">Sortie</span>'}</div></div>
      <div class="zoom"><button data-a="au-zoom" data-v="-0.1" aria-label="Zoom arrière">${ico('M5 12h14', 15)}</button><span>${Math.round((V.zoom || 1) * 100)} %</span><button data-a="au-zoom" data-v="0.1" aria-label="Zoom avant">${ico('M12 5v14M5 12h14', 15)}</button></div>
      ${V.test ? tiroirTest() : V.param ? tiroirParam() : V.noeud ? tiroirNoeud() : ''}</div>`;
  }
  const ouvrir = n => { Object.assign(x.V, { noeud: n.id, param: null, test: null, sim: null, point: null, f: structuredClone(n) }); };
  function ajouter(type, p) {
    const T = TYPES[type]; if (!T[3]) return x.dire('Étape non disponible dans la simulation');
    if (T[0] === 'd') { const n = etape(type); A().declencheur = n; ouvrir(n); x.V.fam = 'm'; return x.peindre(); }
    if (!A().declencheur) return x.dire('Commencez par choisir un déclencheur');
    if (!p || p === 'dec') return x.dire('Glissez l’étape sur un +, ou cliquez d’abord sur le + où vous voulez l’ajouter');
    const l = listeDe(p), n = etape(type), i = +p.split('.')[2];
    if (fourche(n)) n.oui = l.splice(i);              // la suite du parcours passe dans la première branche
    l.splice(i, 0, n); ouvrir(n); x.peindre();
  }
  const garder = () => { const n = noeud(x.V.noeud), f = structuredClone(F()); if (!n) return; for (const k of ['oui', 'non']) if (n[k]) f[k] = n[k]; for (const k of ['n', 'part']) if (k in f) f[k] = +f[k]; const m = S.modeles.find(z => z.id === f.modele); if (m && n.modele !== f.modele) { f.design = structuredClone(m.blocs); f.objet ||= m.objet || ''; f.apercu ||= m.apercu || ''; f.nom ||= m.nom; } Object.assign(n, f); };
  const pres = (z, ev) => { const e = z?.closest?.('[data-pt]'); if (e) return e.dataset.pt; let m = null, d = 90; if (!z?.closest?.('.canevas')) return null; app.querySelectorAll('[data-pt]').forEach(b => { const r = b.getBoundingClientRect(), k = Math.hypot(r.left + r.width / 2 - ev.clientX, r.top + r.height / 2 - ev.clientY); if (k < d) { d = k; m = b.dataset.pt; } }); return m; };
  const finTest = () => { const s = x.V.sim; if (s.i < s.j.length - 1 || s.note) return; s.note = true; (A().tests ||= []).push({ contact: s.contact, comp: s.comp, mails: s.mails.map(m => m.jour), taches: s.taches.length, fin: s.fin }); };
  return {
    vue, ajouter, pres, garder,
    survol(z, ev) { const p = pres(z, ev); app.querySelectorAll('[data-pt]').forEach(b => b.classList.toggle('ici', b.dataset.pt === p)); },
    clic(ev) {
      const t = ev.target, pal = t.closest('[data-pal]'), p = t.closest('[data-pt]'), n = t.closest('[data-noeud]');
      if (pal) { ajouter(pal.dataset.pal, x.V.point); return true; }
      if (p) { if (p.dataset.pt === 'dec') { x.V.fam = 'd'; x.dire('Choisissez un déclencheur à gauche'); return true; } if (x.V.noeud) garder(); x.V.noeud = null; x.V.param = x.V.test = null; x.V.point = x.V.point === p.dataset.pt ? null : p.dataset.pt; if (x.V.fam === 'd') x.V.fam = 'm'; x.peindre(); return true; }
      if (n) { if (x.V.noeud) garder(); ouvrir(noeud(n.dataset.noeud)); x.peindre(); return true; }
    },
    saisie(t) {
      if (t.dataset.sortie) { const k = t.dataset.sortie, a = A(); a.sortie = t.checked ? [...a.sortie, k] : a.sortie.filter(z => z !== k); x.change(); return true; }
      if (t.dataset.reentree !== undefined) { A().reentree = t.checked; x.change(); return true; }
      if (t.dataset.nom !== undefined && x.V.page === 'auto') { A().nom = t.value; x.change(); return true; }
    },
    actions: {
      'au-fam': e => { x.V.fam = e.dataset.v; x.peindre(); }, 'au-zoom': e => { x.V.zoom = Math.min(1.3, Math.max(.5, Math.round(((x.V.zoom || 1) + +e.dataset.v) * 10) / 10)); x.peindre(); },
      'n-ok': () => { garder(); x.V.noeud = null; x.peindre(); x.dire('Étape enregistrée', 'ok'); }, 'n-fermer': () => { x.V.noeud = null; x.peindre(); },
      'n-suppr': () => { const id = x.V.noeud, a = A(), oter = l => { const i = l.findIndex(n => n.id === id); if (i >= 0) { l.splice(i, 1); return true; } return l.some(n => fourche(n) && (oter(n.oui) || oter(n.non))); }; if (a.declencheur?.id === id) a.declencheur = null; else oter(a.etapes); x.V.noeud = null; x.peindre(); },
      'n-design': () => { garder(); const n = noeud(x.V.noeud); x.ouvrirMail({ t: 'etape', id: A().id, n: n.id }); },
      'p-ouvrir': () => { if (x.V.noeud) garder(); Object.assign(x.V, { param: true, noeud: null, test: null, neuve: false, f: {} }); x.peindre(); }, 'p-fermer': () => { x.V.param = null; x.peindre(); }, 'p-cond': () => { x.V.neuve = true; x.V.f = { c: '', op: 'est', v: '' }; x.peindre(); },
      'p-condok': () => { const f = F(); if (!f.c || !f.v) return x.dire('Complétez la condition', 'non'); A().entree.push({ c: f.c, op: f.op, v: f.v }); x.V.neuve = false; x.peindre(); }, 'p-moins': e => { A().entree.splice(e.dataset.i, 1); x.peindre(); },
      't-ouvrir': () => { if (x.V.noeud) garder(); Object.assign(x.V, { test: true, noeud: null, param: null, sim: null, f: { contact: S.contacts[0]?.id, commande: '', desinscrit: '', ouvre: false, clic: false, deux: false } }); x.peindre(); }, 't-fermer': () => { x.V.test = x.V.sim = null; x.peindre(); }, 't-neuf': () => { x.V.sim = null; x.peindre(); },
      't-go': () => { const { contact, ...comp } = F(), c = S.contacts.find(k => k.id === contact); x.V.sim = { ...simuler(A(), c, comp), i: 0, contact, comp: { ...comp }, nom: c.PRENOM || c.email }; finTest(); x.peindre('[data-a=t-suite]'); }, 't-suite': () => { x.V.sim.i++; finTest(); x.peindre('[data-a=t-suite]'); }, 't-tout': () => { x.V.sim.i = x.V.sim.j.length - 1; finTest(); x.peindre(); },
      'au-activer': () => { if (x.V.noeud) garder(); const a = A(), l = [a.declencheur, ...toutes(a.etapes)].filter(Boolean), m = l.filter(manque); if (!a.declencheur) return x.dire('Ajoutez d’abord un déclencheur', 'non'); if (l.length < 2) return x.dire('Ajoutez au moins une étape', 'non'); if (m.length) { ouvrir(m[0]); x.peindre(); return x.dire(`${m.length} étape${m.length > 1 ? 's' : ''} à compléter : ${manque(m[0]).toLowerCase()}`, 'non'); } x.V.modale = 'activer'; x.peindre(); },
      'au-oui': () => { A().statut = 'active'; x.V.modale = null; x.V.noeud = null; x.peindre(); x.dire('Automatisation activée', 'ok'); }, 'au-pause': () => { A().statut = 'pause'; x.peindre(); x.dire('Automatisation en pause : les contacts n’avancent plus', 'ok'); }
    }
  };
}

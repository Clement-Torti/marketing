// Tableau de tâches, sur le modèle de Trello
import { esc, ico, racine, glisser, copie } from './base.js';

const ETIQ = [['vert', 'Interne'], ['jaune', 'À valider'], ['orange', 'Client'], ['rouge', 'Urgent'], ['violet', 'Salon'], ['bleu', 'Espagne']];
const EQUIPE = { CM: 'Claire Muller', KH: 'Karim Haddad', IR: 'Inès Roth', MO: 'Moi' };
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const courte = d => { const [, m, j] = d.split('-'); return `${+j} ${MOIS[m - 1]}`; };
const I = {
  points: 'M5 12h.01M12 12h.01M19 12h.01', plus: 'M12 5v14M5 12h14', croix: 'M6 6l12 12M18 6L6 18', etoile: 'M12 3l2.8 5.8 6.2.8-4.500 4.400 1.100 6.200L12 17.200 6.400 20.200l1.100-6.200L3 9.600l6.200-.8z',
  texte: 'M4 6h16M4 12h16M4 18h9', heure: ['M12 7v5l3 2', 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0'], coche: ['M8 12l3 3 6-6', 'M4 4h16v16H4z'], bulle: 'M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z', gens: ['M16 20v-1a4 4 0 0 0-8 0v1', 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7'],
  etiq: 'M4 4h8l8 8-8 8-8-8z', loupe: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14', 'M20 20l-4-4'], cloche: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', filtre: 'M4 6h16M7 12h10M10 18h4', grille: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', partage: ['M15 20v-1a4 4 0 0 0-8 0v1', 'M11 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6', 'M19 8v6M16 11h6'], copie: 'M8 8h12v12H8zM4 16V4h12', poubelle: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', fleche: 'M5 12h14M13 6l6 6-6 6'
};

const carte = (id, titre, plus = {}) => ({ id, titre, desc: '', etiq: [], date: '', faite: false, membres: [], listes: [], comm: [], ...plus });
export const depart = () => ({
  nom: 'Salon de Colmar', ouverte: null, suite: 100,
  listes: [
    { id: 'l1', nom: 'À faire', cartes: [carte('c1', 'Commander 200 dépliants', { etiq: ['violet'], date: '2027-02-10', membres: ['MO'] }), carte('c2', 'Réserver l’hôtel de Karim', { membres: ['KH'] }), carte('c3', 'Préparer la liste des prospects', { etiq: ['violet', 'orange'], date: '2027-02-16' })] },
    { id: 'l2', nom: 'En cours', cartes: [carte('c4', 'Fiche produit en espagnol', { etiq: ['bleu'], desc: 'Version courte, une page.', membres: ['MO'], listes: [{ nom: 'Checklist', items: [{ t: 'Texte traduit', ok: true }, { t: 'Relu par Karim', ok: false }] }] })] },
    { id: 'l3', nom: 'En attente', cartes: [carte('c5', 'Prix du stand : réponse de l’organisateur', { etiq: ['jaune'], comm: [{ de: 'IR', t: 'J’ai relancé ce matin.', q: 'hier à 09:12' }] })] },
    { id: 'l4', nom: 'Terminé', cartes: [carte('c6', 'Réserver le stand', { faite: true, membres: ['CM'] })] }
  ]
});

async function monter(el, S, { change }) {
  const app = await racine(el, 'trello');
  let ajout = null, nouvelle = false, panneau = null, edit = null, chercher = '';
  const toutes = () => S.listes.flatMap(l => l.cartes.map(c => ({ c, l }))), trouver = id => toutes().find(x => x.c.id === id);
  const id = p => p + (++S.suite);
  const av = (m, g = '') => `<span class="av ${m} ${g}" title="${EQUIPE[m]}">${m}</span>`;
  const nb = c => { const x = c.listes.flatMap(l => l.items); return x.length ? `${x.filter(i => i.ok).length}/${x.length}` : ''; };
  const datee = c => c.date ? `<span class="b date ${c.faite ? 'faite' : ''}">${ico(I.heure, 14)}${courte(c.date)}</span>` : '';

  const vueCarte = c => `<article class="carte ${c.faite ? 'faite' : ''}" data-carte="${c.id}" tabindex="0" role="button" aria-label="${esc(c.titre)}" ${chercher && !c.titre.toLowerCase().includes(chercher) ? 'hidden' : ''}>
    ${c.etiq.length ? `<div class="etiqs">${c.etiq.map(e => `<i class="${e}" title="${ETIQ.find(x => x[0] === e)[1]}"></i>`).join('')}</div>` : ''}<div class="t"><button class="rond" data-a="faite" title="Marquer comme terminée" aria-label="Marquer comme terminée">${c.faite ? ico('M7 12l3 3 7-7', 12) : ''}</button><span>${esc(c.titre)}</span></div>
    <div class="bas">${datee(c)}${c.desc ? `<span class="b" title="Cette carte a une description">${ico(I.texte, 14)}</span>` : ''}${c.comm.length ? `<span class="b">${ico(I.bulle, 14)}${c.comm.length}</span>` : ''}${nb(c) ? `<span class="b">${ico(I.coche, 14)}${nb(c)}</span>` : ''}<span class="gens">${c.membres.map(m => av(m)).join('')}</span></div></article>`;

  const vueListe = l => `<section class="liste" data-liste="${l.id}"><header>${edit === l.id ? `<input class="nom" data-champ="nomliste" value="${esc(l.nom)}">` : `<h2 data-a="renommer">${esc(l.nom)}</h2>`}<button class="ic" title="Liste des actions" data-a="menuliste">${ico(I.points)}</button></header>
    <div class="cartes">${l.cartes.map(vueCarte).join('')}</div>
    ${ajout === l.id ? `<form class="ajout"><textarea data-champ="titre" rows="2" placeholder="Saisissez un titre ou copiez un lien"></textarea><div><button class="fort">Ajouter une carte</button><button type="button" class="ic" data-a="annuler" aria-label="Annuler">${ico(I.croix)}</button></div></form>` : `<button class="plus" data-a="ajouter">${ico(I.plus, 16)}Ajouter une carte</button>`}</section>`;

  const PANNEAUX = {
    etiq: c => `<h4>Étiquettes</h4>${ETIQ.map(([k, n]) => `<label class="lig"><input type="checkbox" data-etiq="${k}" ${c.etiq.includes(k) ? 'checked' : ''}><span class="et ${k}">${n}</span></label>`).join('')}`,
    dates: c => `<h4>Dates</h4><label>Date limite<input type="date" data-champ="date" value="${c.date}"></label><button class="fort" data-a="datesok">Enregistrer</button><button class="gris" data-a="datesnon">Supprimer</button>`,
    check: () => '<h4>Ajouter une checklist</h4><label>Titre<input data-champ="nomcheck" value="Checklist"></label><button class="fort" data-a="checkok">Ajouter</button>',
    membres: c => `<h4>Membres du tableau</h4>${Object.keys(EQUIPE).map(m => `<button class="lig ${c.membres.includes(m) ? 'oui' : ''}" data-membre="${m}">${av(m)}${EQUIPE[m]}${c.membres.includes(m) ? ico('M6 12l4 4 8-8', 16) : ''}</button>`).join('')}`,
    deplacer: (c, l) => `<h4>Déplacer la carte</h4><label>Liste<select data-champ="versliste">${S.listes.map(x => `<option value="${x.id}" ${x === l ? 'selected' : ''}>${esc(x.nom)}</option>`).join('')}</select></label><button class="fort" data-a="deplacerok">Déplacer</button>`
  };
  const vueFenetre = ({ c, l }) => `<div class="voile" data-a="voile"><div class="fen" role="dialog" aria-modal="true" aria-label="${esc(c.titre)}"><div class="tete"><button class="ou" data-p="deplacer">${esc(l.nom)} ▾</button><span></span><button class="ic" data-a="supprimer" title="Supprimer la carte">${ico(I.poubelle)}</button><button class="ic" data-a="fermer" title="Fermer" aria-label="Fermer la carte">${ico(I.croix)}</button></div>
    <div class="corps"><div class="gauche"><div class="t"><button class="rond" data-a="faite" title="Marquer comme terminée" aria-label="Marquer comme terminée">${c.faite ? ico('M7 12l3 3 7-7', 12) : ''}</button><textarea class="titre" rows="1" data-champ="grandtitre">${esc(c.titre)}</textarea></div>
      <div class="actions">${[['etiq', 'Étiquettes', I.etiq], ['dates', 'Dates', I.heure], ['check', 'Checklist', I.coche], ['membres', 'Membres', I.gens]].map(([p, n, i]) => `<span class="ancre"><button data-p="${p}">${ico(i, 16)}${n}</button>${panneau === p ? vuePanneau(p, c, l) : ''}</span>`).join('')}${panneau === 'deplacer' ? `<span class="ancre">${vuePanneau('deplacer', c, l)}</span>` : ''}</div>
      <div class="infos">${c.membres.length ? `<div><h5>Membres</h5>${c.membres.map(m => av(m, 'g')).join('')}</div>` : ''}${c.etiq.length ? `<div><h5>Étiquettes</h5>${c.etiq.map(e => `<span class="et ${e}">${ETIQ.find(x => x[0] === e)[1]}</span>`).join('')}</div>` : ''}${c.date ? `<div><h5>Date limite</h5><button class="gris" data-p="dates">${courte(c.date)}${c.faite ? ' <em>Terminé</em>' : ''}</button></div>` : ''}</div>
      <h3>${ico(I.texte)}Description${c.desc && edit !== 'desc' ? '<button class="gris" data-a="desc">Modifier</button>' : ''}</h3>
      ${edit === 'desc' ? `<textarea rows="4" data-champ="desc" placeholder="Ajoutez une description plus détaillée…">${esc(c.desc)}</textarea><button class="fort" data-a="descok">Enregistrer</button><button class="nu" data-a="descnon">Annuler</button>` : c.desc ? `<p class="desc">${esc(c.desc)}</p>` : '<button class="vide" data-a="desc">Ajoutez une description plus détaillée…</button>'}
      ${c.listes.map((k, i) => { const f = k.items.filter(x => x.ok).length, t = k.items.length; return `<div class="check" data-check="${i}"><h3>${ico(I.coche)}${esc(k.nom)}<button class="gris" data-a="checksup">Supprimer</button></h3><div class="jauge"><small>${t ? Math.round(f / t * 100) : 0} %</small><i><u style="width:${t ? f / t * 100 : 0}%"></u></i></div>${k.items.map((x, j) => `<label class="item ${x.ok ? 'ok' : ''}"><input type="checkbox" data-item="${j}" ${x.ok ? 'checked' : ''}><span>${esc(x.t)}</span></label>`).join('')}${edit === 'item' + i ? `<form class="ajitem"><textarea rows="1" data-champ="item" placeholder="Ajouter un élément"></textarea><button class="fort">Ajouter</button><button type="button" class="nu" data-a="itemnon">Annuler</button></form>` : '<button class="gris" data-a="item">Ajouter un élément</button>'}</div>`; }).join('')}</div>
    <aside><h3>${ico(I.bulle)}Commentaires et activité</h3><form class="comm"><textarea rows="2" data-champ="comm" placeholder="Écrivez un commentaire…"></textarea><button class="fort">Enregistrer</button></form>${c.comm.map(k => `<div class="com">${av(k.de)}<div><b>${EQUIPE[k.de]}</b> <small>${esc(k.q)}</small><p>${esc(k.t)}</p></div></div>`).join('')}</aside></div></div></div>`;
  const vuePanneau = (p, c, l) => `<div class="pan" role="dialog"><button class="ic" data-a="panfermer" aria-label="Fermer">${ico(I.croix, 16)}</button>${PANNEAUX[p](c, l)}</div>`;

  function peindre(focus) {
    const x = app.querySelector('.listes')?.scrollLeft || 0, o = S.ouverte && trouver(S.ouverte);
    app.innerHTML = `<nav class="haut"><button class="ic" title="Applications">${ico(I.grille)}</button><b class="marque">Tableaux</b><label class="rech">${ico(I.loupe, 16)}<input type="search" placeholder="Rechercher" value="${esc(chercher)}" aria-label="Rechercher"></label><button class="creer" data-a="creer">Créer</button><span></span><button class="ic" title="Notifications">${ico(I.cloche)}</button>${av('MO')}</nav>
      <header class="tab"><h1>${esc(S.nom)}</h1><button class="ic" title="Ajouter aux favoris">${ico(I.etoile)}</button><button class="verre">Tableau</button><span></span><span class="equipe">${Object.keys(EQUIPE).map(m => av(m)).join('')}</span><button class="part">${ico(I.partage, 16)}Partager</button></header>
      <div class="listes">${S.listes.map(vueListe).join('')}${nouvelle ? `<form class="liste nouvelle"><input data-champ="nouvelleliste" placeholder="Saisissez le nom de la liste…"><div><button class="fort">Ajouter une liste</button><button type="button" class="ic" data-a="annuler" aria-label="Annuler">${ico(I.croix)}</button></div></form>` : `<button class="autre" data-a="nouvelleliste">${ico(I.plus, 16)}Ajouter une autre liste</button>`}</div>${o ? vueFenetre(o) : ''}`;
    app.querySelector('.listes').scrollLeft = x;
    if (focus) app.querySelector(focus)?.focus();
    change();
  }
  const v = c => app.querySelector(`[data-champ="${c}"]`)?.value.trim() || '';
  const deplacer = (cid, lid, avant) => { const { c, l } = trouver(cid), vers = S.listes.find(z => z.id === lid); l.cartes.splice(l.cartes.indexOf(c), 1); const i = avant ? vers.cartes.findIndex(z => z.id === avant) : -1; vers.cartes.splice(i < 0 ? vers.cartes.length : i, 0, c); };
  const ajouterCarte = () => { const t = v('titre'); if (!t) return; S.listes.find(l => l.id === ajout).cartes.push(carte(id('n'), t)); peindre('[data-champ=titre]'); };

  app.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a],[data-p],[data-membre],[data-etiq],[data-item]'), art = ev.target.closest('.carte'), o = S.ouverte && trouver(S.ouverte), c = o?.c;
    // Un clic ailleurs ferme le petit panneau, comme dans l'original
    if (panneau && !ev.target.closest('.pan') && !b?.dataset.p) { panneau = null; app.querySelector('.pan')?.remove(); }
    if (!b) { if (art) { S.ouverte = art.dataset.carte; panneau = edit = null; peindre('.fen [data-a=fermer]'); } return; }
    if (b.dataset.p) { panneau = panneau === b.dataset.p ? null : b.dataset.p; return peindre('.pan input,.pan select,.pan .lig'); }
    if (b.dataset.membre) { const m = b.dataset.membre; c.membres = c.membres.includes(m) ? c.membres.filter(z => z !== m) : [...c.membres, m]; return peindre(`[data-membre=${m}]`); }
    if (b.dataset.etiq || b.dataset.item) return;
    const a = b.dataset.a, lid = b.closest('[data-liste]')?.dataset.liste;
    if (a === 'voile') { if (ev.target !== b) return; S.ouverte = null; }
    else if (a === 'faite') { const z = art ? trouver(art.dataset.carte).c : c; z.faite = !z.faite; }
    else if (a === 'ajouter') { ajout = lid; nouvelle = false; return peindre('[data-champ=titre]'); }
    else if (a === 'creer') { ajout = S.listes[0].id; return peindre('[data-champ=titre]'); }
    else if (a === 'nouvelleliste') { nouvelle = true; ajout = null; return peindre('[data-champ=nouvelleliste]'); }
    else if (a === 'annuler') ajout = nouvelle = null;
    else if (a === 'renommer') { edit = lid; return peindre('[data-champ=nomliste]'); }
    else if (a === 'fermer') { S.ouverte = null; panneau = edit = null; }
    else if (a === 'panfermer') panneau = null;
    else if (a === 'supprimer') { o.l.cartes.splice(o.l.cartes.indexOf(c), 1); S.ouverte = null; }
    else if (a === 'desc') { edit = 'desc'; return peindre('[data-champ=desc]'); }
    else if (a === 'descok') { c.desc = v('desc'); edit = null; }
    else if (a === 'descnon' || a === 'itemnon') edit = null;
    else if (a === 'datesok') { c.date = v('date'); panneau = null; }
    else if (a === 'datesnon') { c.date = ''; panneau = null; }
    else if (a === 'checkok') { c.listes.push({ nom: v('nomcheck') || 'Checklist', items: [] }); panneau = null; edit = 'item' + (c.listes.length - 1); return peindre('[data-champ=item]'); }
    else if (a === 'checksup') c.listes.splice(b.closest('[data-check]').dataset.check, 1);
    else if (a === 'item') { edit = 'item' + b.closest('[data-check]').dataset.check; return peindre('[data-champ=item]'); }
    else if (a === 'deplacerok') { deplacer(c.id, v('versliste')); panneau = null; }
    peindre();
  });
  app.addEventListener('change', ev => {
    const t = ev.target, c = S.ouverte && trouver(S.ouverte)?.c;
    if (t.dataset.etiq) { const k = t.dataset.etiq; c.etiq = t.checked ? [...c.etiq, k] : c.etiq.filter(z => z !== k); peindre(`[data-etiq=${k}]`); }
    if (t.dataset.item) { c.listes[t.closest('[data-check]').dataset.check].items[t.dataset.item].ok = t.checked; peindre(); }
    if (t.dataset.champ === 'grandtitre' && t.value.trim()) { c.titre = t.value.trim(); peindre(); }
    if (t.dataset.champ === 'nomliste') { const l = S.listes.find(z => z.id === edit); if (l && t.value.trim()) l.nom = t.value.trim(); edit = null; peindre(); }
  });
  app.addEventListener('input', ev => { if (ev.target.type === 'search') { chercher = ev.target.value.toLowerCase(); app.querySelectorAll('.carte').forEach(a => { a.hidden = !trouver(a.dataset.carte).c.titre.toLowerCase().includes(chercher); }); } });
  app.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target, c = S.ouverte && trouver(S.ouverte)?.c;
    if (f.matches('.ajout')) ajouterCarte();
    if (f.matches('.nouvelle') && v('nouvelleliste')) { S.listes.push({ id: id('l'), nom: v('nouvelleliste'), cartes: [] }); nouvelle = false; peindre(); }
    if (f.matches('.comm') && v('comm')) { c.comm.unshift({ de: 'MO', t: v('comm'), q: 'à l’instant' }); peindre(); }
    if (f.matches('.ajitem') && v('item')) { c.listes[f.closest('[data-check]').dataset.check].items.push({ t: v('item'), ok: false }); peindre('[data-champ=item]'); }
  });
  app.addEventListener('keydown', ev => {
    const t = ev.target;
    if (ev.key === 'Enter' && !ev.shiftKey && ['titre', 'item', 'grandtitre'].includes(t.dataset.champ)) { ev.preventDefault(); t.form ? t.form.requestSubmit() : t.blur(); }
    else if (ev.key === 'Enter' && t.dataset.champ === 'nomliste') t.blur();
    else if (ev.key === 'Enter' && t.matches('.carte')) t.click();
    else if (ev.key === 'Escape') { if (panneau) panneau = null; else if (edit) edit = null; else if (S.ouverte) S.ouverte = null; else ajout = nouvelle = null; peindre(); }
  });
  let trou = null;
  glisser(app, {
    debut: ev => { const a = ev.target.closest('.carte'); return a && !S.ouverte ? { el: a } : null; },
    survol: (q, z) => { app.querySelectorAll('.ici').forEach(x => x.classList.remove('ici')); trou = z?.closest('.carte'); (trou || z?.closest('.liste'))?.classList.add('ici'); },
    fin: (q, z) => { const l = z?.closest('[data-liste]'), a = z?.closest('.carte'); if (l && a?.dataset.carte !== q.el.dataset.carte) deplacer(q.el.dataset.carte, l.dataset.liste, a?.dataset.carte); peindre(); }
  });
  peindre();
  return { etat: () => S, detruire() { } };
}

// ----- Raccourcis pour les vérifications -----
const ou = (S, mot) => { for (const l of S.listes) for (const c of l.cartes) if (c.titre.toLowerCase().includes(mot)) return { c, l: l.nom }; return {}; };
const P = '.pan ';

const tutoriels = [{
  id: 'trello-carte', titre: 'Créer et déplacer une carte', minutes: 5,
  but: 'Noter une tâche, l’ouvrir, lui donner une date limite et la faire avancer.',
  etapes: [
    { lire: true, cible: '.listes', place: 'haut', texte: 'Voici le tableau de l’équipe. Chaque **colonne** est une étape du travail, chaque **carte** est une tâche. On lit de gauche à droite : ce qui est à droite est presque fini.' },
    { cible: '[data-liste=l1] [data-a=ajouter]', texte: 'Claire vous demande de préparer les badges du salon. Sous la liste **À faire**, cliquez sur **Ajouter une carte**.', astuce: 'Le bouton se trouve en bas de la première colonne.', verif: (S, a) => a.querySelector('[data-liste=l1] .ajout'), joue: [['clic', '[data-liste=l1] [data-a=ajouter]']] },
    { cible: '[data-liste=l1] .ajout', place: 'droite', texte: 'Écrivez un titre qui commence par un verbe : `Imprimer les badges`. Validez avec `Entrée` ou le bouton bleu.', astuce: 'Un verbe à l’infinitif dit tout de suite ce qu’il faut faire. « Badges » tout seul ne suffit pas.', verif: S => ou(S, 'imprimer').c, erreurs: [{ si: S => ou(S, 'badge').c && !ou(S, 'imprimer').c, dit: 'La carte existe, mais il manque l’action. Ajoutez-en une autre avec le verbe : `Imprimer les badges`.' }], joue: [['taper', '[data-champ=titre]', 'Imprimer les badges'], ['touche', 'Enter']] },
    { cible: a => [...a.querySelectorAll('.carte')].find(x => /imprimer/i.test(x.textContent)), place: 'droite', texte: 'Cliquez sur votre carte pour l’ouvrir.', astuce: 'Cliquez sur le titre, pas sur le petit rond : le rond marque la tâche comme terminée.', verif: S => S.ouverte && S.ouverte === ou(S, 'imprimer').c?.id, joue: [['clic', '.carte:has-text("Imprimer")']] },
    { cible: '.actions [data-p=dates]', texte: 'Une tâche sans date se perd. Cliquez sur **Dates**.', verif: (S, a) => a.querySelector(P + '[data-champ=date]'), astuce: 'Le bouton porte une petite horloge, sous le titre.', joue: [['clic', '.actions [data-p=dates]']] },
    { cible: P, place: 'droite', texte: 'Choisissez le **12 février 2027**, puis cliquez sur **Enregistrer**.', astuce: 'Vous pouvez aussi taper la date au clavier : `12`, `02`, `2027`.', verif: S => ou(S, 'imprimer').c?.date === '2027-02-12', erreurs: [{ si: S => ou(S, 'imprimer').c?.date && ou(S, 'imprimer').c.date !== '2027-02-12', dit: 'Ce n’est pas la bonne date. Cliquez de nouveau sur **Dates** et corrigez : 12/02/2027.' }], joue: [['remplir', P + '[data-champ=date]', '2027-02-12'], ['clic', P + '[data-a=datesok]']] },
    { cible: '[data-a=fermer]', texte: 'Fermez la carte. Tout est déjà enregistré.', verif: S => !S.ouverte, astuce: 'Cliquez sur la croix, ou appuyez sur `Échap`.', joue: [['clic', '[data-a=fermer]']] },
    { cible: a => [...a.querySelectorAll('.carte')].find(x => /imprimer/i.test(x.textContent)), place: 'droite', texte: 'Vous commencez le travail. **Faites glisser** la carte dans la colonne **En cours** : cliquez, gardez le bouton appuyé, déplacez, relâchez.', astuce: 'Difficile à la souris ? Ouvrez la carte, cliquez sur le nom de la liste en haut à gauche, puis choisissez **En cours**.', verif: S => ou(S, 'imprimer').l === 'En cours' && !S.ouverte, joue: [['glisser', '.carte:has-text("Imprimer")', '[data-liste=l2] .cartes']] }
  ],
  defi: {
    consigne: 'Inès vous écrit : « Il faut aussi **vérifier la prise électrique** du stand, avant le **15 février 2027**. Et pour les dépliants, c’est bon, je les ai reçus. » Mettez le tableau à jour.',
    objectifs: [
      { t: 'Une carte pour la prise électrique, avec un verbe', aide: 'Par exemple : Vérifier la prise électrique du stand.', verif: S => /v[ée]rifi|demand|contr[ôo]l|confirm/i.test(ou(S, 'prise').c?.titre || '') },
      { t: 'Sa date limite est la bonne', aide: 'Ouvrez la carte, puis Dates.', verif: S => ou(S, 'prise').c?.date === '2027-02-15' },
      { t: 'La carte des dépliants est dans la bonne colonne', aide: 'Le travail est fini.', verif: S => ou(S, 'dépliants').l === 'Terminé' }],
    bravo: 'Vous avez mis le tableau à jour à partir d’un simple message. C’est ce qu’on attendra de vous après chaque réunion.',
    joue: [['clic', '[data-liste=l1] [data-a=ajouter]'], ['taper', '[data-champ=titre]', 'Vérifier la prise électrique du stand'], ['touche', 'Enter'], ['clic', '.carte:has-text("prise")'], ['clic', '.actions [data-p=dates]'], ['remplir', P + '[data-champ=date]', '2027-02-15'], ['clic', P + '[data-a=datesok]'], ['clic', '[data-a=fermer]'], ['glisser', '.carte:has-text("dépliants")', '[data-liste=l4] .cartes']]
  }
}, {
  id: 'trello-detail', titre: 'Partager une tâche avec l’équipe', minutes: 6,
  but: 'Expliquer, découper en étapes, attribuer et commenter, pour que personne n’ait à vous poser de question.',
  etapes: [
    { cible: '[data-carte=c3]', place: 'droite', texte: 'Claire veut savoir où en est la liste des prospects. Ouvrez la carte **Préparer la liste des prospects**.', verif: S => S.ouverte === 'c3', astuce: 'Elle est dans la colonne À faire.', joue: [['clic', '[data-carte=c3]']] },
    { cible: 'button[data-a=desc]', texte: 'La carte n’explique rien. Cliquez dans la zone **Description**.', verif: (S, a) => a.querySelector('[data-champ=desc]'), astuce: 'C’est la zone grise sous les boutons.', joue: [['clic', 'button[data-a=desc]']] },
    { cible: '[data-champ=desc]', place: 'haut', texte: 'En une phrase, dites ce qu’on doit obtenir. Par exemple : `30 boutiques d’Alsace, avec nom et e-mail du contact.` Puis **Enregistrer**.', astuce: 'Une bonne description répond à : combien, quoi, sous quelle forme ?', verif: S => ou(S, 'prospects').c.desc.length >= 15, erreurs: [{ si: S => ou(S, 'prospects').c.desc && ou(S, 'prospects').c.desc.length < 15, dit: 'C’est un peu court. Cliquez sur **Modifier** et précisez le nombre et le contenu.' }], joue: [['taper', '[data-champ=desc]', '30 boutiques d’Alsace, avec nom et e-mail du contact.'], ['clic', '[data-a=descok]']] },
    { cible: '.actions [data-p=check]', texte: 'Découpez le travail. Cliquez sur **Checklist**.', verif: (S, a) => a.querySelector(P + '[data-champ=nomcheck]'), astuce: 'Le bouton avec une case cochée.', joue: [['clic', '.actions [data-p=check]']] },
    { cible: P, place: 'droite', texte: 'Gardez le titre proposé et cliquez sur **Ajouter**.', verif: S => ou(S, 'prospects').c.listes.length, astuce: 'Le bouton bleu du petit panneau.', joue: [['clic', P + '[data-a=checkok]']] },
    { cible: '.check', place: 'haut', texte: 'Ajoutez **trois étapes**, avec `Entrée` après chacune : `Chercher les boutiques`, `Trouver les e-mails`, `Faire relire par Karim`.', astuce: 'Le champ reste ouvert après chaque ajout : tapez, Entrée, tapez, Entrée.', verif: S => ou(S, 'prospects').c.listes[0]?.items.length >= 3, joue: [['taper', '[data-champ=item]', 'Chercher les boutiques'], ['touche', 'Enter'], ['taper', '[data-champ=item]', 'Trouver les e-mails'], ['touche', 'Enter'], ['taper', '[data-champ=item]', 'Faire relire par Karim'], ['touche', 'Enter']] },
    { cible: '.check .item', place: 'droite', texte: 'La première étape est faite : **cochez-la** et regardez la barre avancer.', verif: S => ou(S, 'prospects').c.listes[0].items[0]?.ok, astuce: 'Cliquez sur la case à gauche de la première ligne.', joue: [['clic', '.check .item input']] },
    { cible: '.actions [data-p=membres]', texte: 'Qui s’en occupe ? Cliquez sur **Membres**, puis sur **Moi**.', verif: S => ou(S, 'prospects').c.membres.includes('MO'), astuce: 'Une tâche sans nom n’appartient à personne.', joue: [['clic', '.actions [data-p=membres]'], ['clic', '[data-membre=MO]']] },
    { cible: '.comm', place: 'gauche', texte: 'Enfin, prévenez l’équipe. Écrivez un **commentaire** court : où vous en êtes et quand ce sera fini. Puis **Enregistrer**.', astuce: 'Par exemple : 12 boutiques trouvées, liste complète mardi soir.', verif: S => ou(S, 'prospects').c.comm.some(k => k.de === 'MO' && k.t.length > 12), joue: [['taper', '[data-champ=comm]', '12 boutiques trouvées, liste complète mardi soir.'], ['clic', '.comm .fort']] }
  ],
  defi: {
    consigne: 'Claire vous confie la carte **Commander 200 dépliants** : « Demande **deux devis**, puis fais valider le texte par **Karim**. C’est urgent. » Complétez la carte pour que tout soit clair sans vous parler.',
    objectifs: [
      { t: 'Une checklist d’au moins deux étapes', verif: S => ou(S, 'dépliants').c.listes.flatMap(l => l.items).length >= 2, aide: 'Ouvrez la carte, puis Checklist.' },
      { t: 'L’étiquette « Urgent »', verif: S => ou(S, 'dépliants').c.etiq.includes('rouge'), aide: 'Bouton Étiquettes.' },
      { t: 'Karim est ajouté à la carte', verif: S => ou(S, 'dépliants').c.membres.includes('KH'), aide: 'Bouton Membres.' },
      { t: 'La carte est dans « En cours »', verif: S => ou(S, 'dépliants').l === 'En cours', aide: 'Fermez la carte et faites-la glisser, ou cliquez sur le nom de la liste dans la carte.' }],
    joue: [['clic', '[data-carte=c1]'], ['clic', '.actions [data-p=check]'], ['clic', P + '[data-a=checkok]'], ['taper', '[data-champ=item]', 'Demander deux devis'], ['touche', 'Enter'], ['taper', '[data-champ=item]', 'Faire valider le texte par Karim'], ['touche', 'Enter'], ['clic', '.actions [data-p=etiq]'], ['clic', '[data-etiq=rouge]'], ['clic', '.actions [data-p=membres]'], ['clic', '[data-membre=KH]'], ['clic', '[data-a=panfermer]'], ['clic', '[data-p=deplacer]'], ['choisir', '[data-champ=versliste]', 'l2'], ['clic', '[data-a=deplacerok]']]
  }
}];

// ----- Mission : transformer un compte rendu en cartes -----
const cartes = (S, re) => S.listes.flatMap(l => l.cartes.filter(c => re.test(c.titre)).map(c => ({ c, l: l.nom })));
const qui = (S, re, m, d) => cartes(S, re).some(({ c }) => c.membres.includes(m) && c.date === d);
const ajout = (l, t) => [['clic', `[data-liste=${l}] [data-a=ajouter]`], ['taper', '[data-champ=titre]', t], ['touche', 'Enter'], ['clic', '.ajout [data-a=annuler]']];
const detail = (mot, m, d) => [['clic', `.carte:has-text("${mot}")`], ['clic', '.actions [data-p=membres]'], ['clic', `[data-membre=${m}]`], ['clic', '.actions [data-p=dates]'], ['remplir', P + '[data-champ=date]', d], ['clic', P + '[data-a=datesok]'], ['clic', '[data-a=fermer]']];
const missions = {
  'trello-reunion': {
    consigne: 'Mettez le tableau **Salon de Colmar** à jour à partir du compte rendu. Une carte par action, avec la bonne personne et la bonne **date limite**. Attention : tout ce qui a été dit ne devient pas une tâche à faire.',
    donnees: () => ({ nom: 'Salon de Colmar', ouverte: null, suite: 100, listes: [
      { id: 'l1', nom: 'À faire', cartes: [carte('c1', 'Réserver l’hôtel de Karim', { membres: ['KH'], date: '2027-02-19' })] },
      { id: 'l2', nom: 'En cours', cartes: [carte('c2', 'Fiche produit en espagnol', { etiq: ['bleu'], membres: ['MO'] })] },
      { id: 'l3', nom: 'En attente', cartes: [] },
      { id: 'l4', nom: 'Terminé', cartes: [carte('c3', 'Commander 200 dépliants', { faite: true, membres: ['MO'] })] }] }),
    objectifs: [
      { t: 'La réservation du stand : bonne personne, bonne date', aide: 'Dans la carte : Membres, puis Dates.', verif: S => qui(S, /stand/i, 'KH', '2027-02-05') },
      { t: 'Les échantillons : quantité, bonne personne, bonne date', aide: 'Écrivez la quantité dans le titre ou dans la description.', verif: S => cartes(S, /[ée]chantillon/i).some(({ c }) => /300/.test(c.titre + c.desc) && c.membres.includes('IR') && c.date === '2027-03-04') },
      { t: 'Votre propre tâche, avec sa première échéance', aide: 'Quelle est la première date où Claire attend quelque chose de vous ?', verif: S => qui(S, /invitation/i, 'MO', '2027-02-08') },
      { t: 'La question encore ouverte est « En attente », et l’idée refusée n’a pas de carte', aide: 'Claire réfléchit à une seule question. Une carte créée par erreur se supprime avec la corbeille.', verif: S => cartes(S, /lucia/i).length > 0 && cartes(S, /lucia/i).every(x => x.l === 'En attente') && !cartes(S, /remise|10 ?%/i).length }],
    bravo: 'Une action, un nom, une date : chacun sait quoi faire sans relire le compte rendu. La question ouverte reste visible sans devenir une tâche, et l’idée refusée ne revient pas par erreur.',
    joue: [...ajout('l1', 'Réserver le stand de 9 m²'), ...detail('stand', 'KH', '2027-02-05'), ...ajout('l1', 'Préparer 300 échantillons'), ...detail('300', 'IR', '2027-03-04'), ...ajout('l1', 'Écrire le texte des invitations'), ...detail('invitations', 'MO', '2027-02-08'), ...ajout('l3', 'Inviter Lucia ? Décision de Claire')]
  }
};

export default { id: 'trello', nom: 'Tableau de tâches', donnees: depart, monter, tutoriels, missions };

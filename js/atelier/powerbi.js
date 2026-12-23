// Rapports et tableaux de bord, sur le modèle du service Power BI (version web, en français)
import { esc, ico, racine, glisser, copie, sansAccent } from './base.js';
import { CHAMPS, TABLES, FAITS, depart, visuel } from './powerbi-donnees.js';
import { AGG, page as pageDe, puits, valeurs, nomChamp, titre, titreAuto, domaine, filtresDe, croise, format, contenu, lire, mesurer } from './powerbi-moteur.js';
import { dessiner, table, GALERIE, NUANCES } from './powerbi-visuels.js';
import { tutoriels, missions } from './powerbi-tutos.js';

const I = {
  grille: 'M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01', maison: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', plus: 'M12 5v14M5 12h14', dossier: 'M3 6h6l2 2h10v11H3z', apps: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', espaces: ['M8 4h12v12H8z', 'M4 8v12h12'], rapport: 'M5 20V10h4v10M10 20V4h4v16M15 20v-7h4v7',
  loupe: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14', 'M20 20l-4-4'], cloche: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', roue: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1'], aide: ['M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17.5h.01', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18'], bas: 'M6 9l6 6 6-6', droite: 'M9 6l6 6-6 6', points: 'M5 12h.01M12 12h.01M19 12h.01', croix: 'M6 6l12 12M18 6L6 18',
  fichier: 'M6 3h8l4 4v14H6zM14 3v4h4', exporter: 'M4 12h13M13 8l4 4-4 4M20 5v14', partager: ['M12 6H5v13h14v-5', 'M10 14c0-5 3-7 9-7M15 3l4 4-4 4'], bulle: 'M4 5h16v11H10l-4 4v-4H4z', courrier: 'M3 6h18v12H3zM3 7l9 6 9-6', crayon: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', retour: 'M9 14L4 9l5-5M4 9h9a6 6 0 0 1 0 12h-3', signet: 'M7 4h10v16l-5-4-5 4z', ecran: 'M3 5h18v13H3z', actualiser: 'M19 8a8 8 0 1 0 1 6M20 4v5h-5', etoile: 'M12 3l2.8 5.8 6.2.8-4.5 4.4 1.1 6.2L12 17.2 6.4 20.2l1.1-6.2L3 9.6l6.2-.8z',
  filtre: 'M4 6h16M7 12h10M10 18h4', entonnoir: 'M4 5h16l-6 7v7l-4-2v-5z', gomme: 'M4 15l9-9 6 6-7 7H8zM9 10l6 6', epingle: 'M9 4h6l-1 6 3 3H7l3-3zM12 13v7', cadre: 'M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6', copie: 'M8 8h12v12H8zM4 16V4h12', texte: 'M4 5h16v14H4zM8 9h8M12 9v7', disquette: ['M4 4h13l3 3v13H4z', 'M8 4v5h7V4M8 20v-6h8v6'], oeil: ['M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12', 'M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4'], poubelle: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', pinceau: 'M14 4l6 6-8 6-4-4zM8 12c-3 1-2 5-5 7 4 1 8 0 9-3', puitsi: 'M4 5h16v5H4zM4 14h16v5H4z', tablei: 'M4 5h16v14H4zM4 10h16M10 10v9', lien: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', valise: ['M3 8h18v11H3z', 'M9 8V5h6v3M3 13h18']
};
const dbl = g => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${g ? 'M13 6l-6 6 6 6M19 6l-6 6 6 6' : 'M5 6l6 6-6 6M11 6l6 6-6 6'}"/></svg>`;
const PUITS = { barres: [['axe', 'Axe Y'], ['val', 'Axe X'], ['leg', 'Légende']], colonnes: [['axe', 'Axe X'], ['val', 'Axe Y'], ['leg', 'Légende']], courbe: [['axe', 'Axe X'], ['val', 'Axe Y'], ['leg', 'Légende']], carte: [['val', 'Valeur']], table: [['col', 'Colonnes']], segment: [['axe', 'Champ']] };
const LIENS = { org: ['Personnes de votre organisation', 'peuvent afficher et partager'], acces: ['Personnes disposant d’un accès existant', 'le lien ne donne aucun nouvel accès'], specifique: ['Personnes spécifiques', 'peuvent afficher et partager'] };
const OPS = { '>=': 'est supérieure ou égale à', '>': 'est supérieure à', '<=': 'est inférieure ou égale à', '<': 'est inférieure à' };
const NON = 'Non disponible dans la simulation';

async function monter(el, S, { change }) {
  const app = await racine(el, 'powerbi');
  const U = { menu: null, toast: '', modale: null, onglet: 'champs', fmt: 'visuel', sections: ['axeX', 'etiq', 'titre'], tables: [...TABLES], cherche: '', chercheF: '', ouverts: [], renomme: null, partage: null, annuler: [], refaire: [], nombre: {}, nav: '', comm: '' };
  let horloge, sautClic = false;
  const P = () => pageDe(S), V = id => P().visuels.find(v => v.id === id), sel = () => V(S.sel), id = p => p + (++S.suite), edition = () => S.mode === 'edition';
  const $ = s => app.querySelector(s), attr = a => a ? `aria-expanded="true"` : '';
  const dire = t => { U.toast = t; clearTimeout(horloge); horloge = setTimeout(() => { U.toast = ''; $('.toast')?.remove(); }, 4200); };
  const memo = () => { U.annuler.push(copie(S.rapport)); if (U.annuler.length > 40) U.annuler.shift(); U.refaire = []; S.enregistre = false; };

  // ----- Cadre général -----
  const vueHaut = () => `<header class="haut"><button class="ic" data-a="non" title="Lanceur d’applications">${ico(I.grille)}</button><b>Power BI</b><span class="ou">${S.vue === 'rapport' ? 'Brumelle Marketing' : S.vue === 'accueil' ? 'Accueil' : 'Brumelle Marketing'}</span>
    <span class="centre">${S.vue === 'rapport' ? `<button data-m="infos">${esc(S.rapport.nom)}<i></i><span>Données mises à jour le 01/06</span>${ico(I.bas, 14)}</button>` : ''}</span>
    <label class="rech">${ico(I.loupe, 15)}<input placeholder="Rechercher" aria-label="Rechercher" data-k="rech"></label>${[['cloche', 'Notifications'], ['roue', 'Paramètres'], ['aide', 'Aide et support']].map(([i, t]) => `<button class="ic" data-a="non" title="${t}">${ico(I[i])}</button>`).join('')}<span class="av" title="Votre compte">MO</span></header>`;
  const vueNav = () => `<nav class="nav">${[['accueil', 'Accueil', 'maison'], ['non', 'Créer', 'plus'], ['non', 'Parcourir', 'dossier'], ['non', 'Applications', 'apps'], ['espace', 'Espaces de travail', 'espaces']].map(([a, t, i]) => `<button data-a="${a}" class="${a === 'accueil' && S.vue === a ? 'oui' : ''}">${ico(I[i], 20)}<span>${t}</span></button>`).join('')}<hr>
    <button data-a="espace" class="${S.vue === 'espace' ? 'oui' : ''}"><em>BM</em><span>Brumelle Marketing</span></button>${S.vue === 'rapport' ? `<button class="oui" data-a="non2">${ico(I.rapport, 20)}<span>${esc(S.rapport.nom)}</span></button>` : ''}</nav>`;
  const vueEspace = () => `<main class="espace"><div class="esp-t"><em>BM</em><div><h1>Brumelle Marketing</h1><p>Rapports de l’équipe commerciale et marketing</p></div></div><div class="esp-b"><button class="fort" data-a="non">${ico(I.plus, 15)}Nouvel élément</button><button data-a="non">Charger</button><span></span><button data-a="non">Gérer l’accès</button><button data-a="non">Paramètres de l’espace de travail</button></div>
    <table><thead><tr><th>Nom</th><th>Type</th><th>Propriétaire</th><th>Actualisé</th></tr></thead><tbody>
    <tr><td><button class="lien" data-a="ouvrir">${ico(I.rapport, 17)}${esc(S.rapport.nom)}</button></td><td>Rapport</td><td>Claire Muller</td><td>01/06, 07:00</td></tr>
    <tr><td><button class="lien" data-a="modele">${ico(I.tablei, 17)}${esc(S.rapport.nom)}</button></td><td>Modèle sémantique</td><td>Claire Muller</td><td>01/06, 07:00</td></tr></tbody></table></main>`;
  const vueAccueil = () => `<main class="espace"><h1>Bonjour</h1><h2>Récents</h2><table><thead><tr><th>Nom</th><th>Type</th><th>Ouvert</th><th>Emplacement</th></tr></thead><tbody><tr><td><button class="lien" data-a="ouvrir">${ico(I.rapport, 17)}${esc(S.rapport.nom)}</button></td><td>Rapport</td><td>Aujourd’hui</td><td>Brumelle Marketing</td></tr></tbody></table></main>`;

  // ----- Rapport -----
  const vueBarre = () => edition() ? `<div class="barre"><button data-m="fichier">${ico(I.fichier, 16)}Fichier${ico(I.bas, 12)}</button><button data-m="affichage">${ico(I.oeil, 16)}Affichage${ico(I.bas, 12)}</button><button data-a="lecture">${ico(I.ecran, 16)}Mode Lecture</button><span class="sep"></span><button data-a="zone">${ico(I.texte, 16)}Zone de texte</button><button data-a="non" class="large">${ico(I.apps, 16)}Formes</button><button data-a="dupliquerpage" class="large">${ico(I.copie, 16)}Dupliquer cette page</button>
      <i></i><button class="ic" data-a="defaire" title="Annuler (Ctrl+Z)" ${U.annuler.length ? '' : 'disabled'}>${ico(I.retour, 16)}</button><button data-a="enregistrer" class="enr ${S.enregistre ? '' : 'actif'}">${ico(I.disquette, 16)}Enregistrer</button></div>`
    : `<div class="barre"><button data-m="fichier">${ico(I.fichier, 16)}Fichier${ico(I.bas, 12)}</button><button data-m="exporter">${ico(I.exporter, 16)}Exporter${ico(I.bas, 12)}</button><button data-a="partager">${ico(I.partager, 16)}Partager</button><button data-a="non" class="large">${ico(I.courrier, 16)}S’abonner</button><button data-a="modifier">${ico(I.crayon, 16)}Modifier</button>
      <i></i><button data-a="reinit" title="Réinitialiser par défaut" ${S.rapportTouche ? '' : 'disabled'}>${ico(I.retour, 16)}Réinitialiser</button><button class="ic" data-a="non" title="Signets">${ico(I.signet, 16)}</button><button class="ic" data-m="affichage" title="Affichage">${ico(I.ecran, 16)}</button><button class="ic" data-a="actualiser" title="Actualiser les visuels">${ico(I.actualiser, 16)}</button><button data-a="commentaires" class="${S.panComm ? 'oui' : ''}">${ico(I.bulle, 16)}Commentaires${S.commentaires.length ? ` (${S.commentaires.length})` : ''}</button><button class="ic ${S.favori ? 'favori' : ''}" data-a="favori" title="Ajouter aux favoris" aria-pressed="${S.favori}">${ico(I.etoile, 16)}</button></div>`;
  const vuePages = () => `<aside class="pages"><h2>Pages</h2>${S.rapport.pages.map(p => `<button data-page="${p.id}" class="${p.id === P().id ? 'oui' : ''}">${esc(p.nom)}</button>`).join('')}</aside>`;
  const vueOnglets = () => `<footer class="onglets">${S.rapport.pages.map(p => U.renomme === p.id ? `<input data-k="nompage" value="${esc(p.nom)}" aria-label="Nom de la page">` : `<button data-page="${p.id}" class="${p.id === P().id ? 'oui' : ''}" title="Double-cliquez pour renommer">${esc(p.nom)}</button>`).join('')}<button class="plus" data-a="nouvellepage" title="Nouvelle page" aria-label="Nouvelle page">${ico(I.plus, 16)}</button><i></i><small>Page ${S.rapport.pages.indexOf(P()) + 1} sur ${S.rapport.pages.length}</small></footer>`;

  const vueVisuel = v => {
    const s = S.sel === v.id, f = S.focus?.v === v.id;
    return `<section class="vis ${v.type} ${s ? 'sel' : ''}" data-v="${v.id}" style="${f ? 'inset:0' : `left:${v.x}%;top:${v.y}%;width:${v.w}%;height:${v.h}%`}" aria-label="${esc(titre(v) || 'Visuel')}">
      <div class="vt">${v.type !== 'texte' && v.titreOn ? `<h3>${esc(titre(v))}</h3>` : '<h3></h3>'}</div>${v.type === 'texte' ? '' : `<div class="outils">${v.type === 'segment' ? `<button class="ic" data-a="effacer" title="Effacer les sélections">${ico(I.gomme, 14)}</button>` : ''}<button class="ic" data-m="quifiltre" title="Filtres et segments affectant ce visuel">${ico(I.filtre, 14)}</button>${f ? '' : `<button class="ic" data-a="focus" title="Mode Focus">${ico(I.cadre, 14)}</button>`}<button class="ic" data-m="visuel" title="Plus d’options">${ico(I.points, 16)}</button></div>`}
      <div class="vc">${v.type === 'texte' ? edition() && s ? `<textarea data-k="texte" aria-label="Texte" placeholder="Saisissez votre texte">${esc(v.texte || '')}</textarea>` : `<p class="txt">${esc(v.texte || (edition() ? 'Saisissez votre texte' : ''))}</p>` : ''}</div>
      ${s && edition() && !f ? ['no', 'n', 'ne', 'o', 'e', 'so', 's', 'se'].map(k => `<span class="poignee p-${k}" data-poignee="${k}"></span>`).join('') : ''}</section>`;
  };
  const vueCanevas = () => {
    const F = S.focus && V(S.focus.v);
    return `<div class="canevas">${F ? `<button class="retour" data-a="finfocus">${dbl(1)}Retour au rapport</button>` : ''}<div class="page ${F ? 'focus' : ''} ${F && S.focus.table ? 'moitie' : ''}" data-page-zone>${(F ? [F] : P().visuels).map(vueVisuel).join('')}${!P().visuels.length ? '<div class="vide"><b>Générer des visuels avec vos données</b><p>Sélectionnez ou faites glisser des champs du volet Données vers le canevas du rapport.</p></div>' : ''}</div>${F && S.focus.table ? `<div class="souslatable">${table(S, { ...F, champs: F.champs, tri: F.tri }, 'f')}</div>` : ''}</div>`;
  };

  // ----- Volet Filtres -----
  const texteFiltre = f => f.op ? f.v !== '' && f.v != null ? `${OPS[f.op]} ${String(f.v).replace('.', ',')}` : 'est (Tous)' : f.vals.length ? `est ${f.vals.join(' ou ')}` : 'est (Tous)';
  const nbLignes = (f, x) => FAITS[CHAMPS[f].dans[0]].filter(r => r[f] === x).length;
  const vueCarteF = (f, ou) => {
    const k = `${ou}:${f.f}`, o = U.ouverts.includes(k), plein = f.op ? f.v !== '' && f.v != null : f.vals.length, num = CHAMPS[f.f].g !== 'texte', q = U.dansF?.[k] || '', l = num ? [] : domaine(f.f), tous = !f.vals?.length || f.vals.length === l.length;
    return `<div class="cf ${plein ? 'plein' : ''}" data-cf="${k}"><div class="cft"><button data-a="ouvrircf" aria-expanded="${o}"><b>${esc(CHAMPS[f.f].n)}</b><span>${esc(texteFiltre(f))}</span></button><button class="ic" data-a="ouvrircf" title="${o ? 'Réduire' : 'Développer'} la carte de filtre">${ico(o ? 'M6 15l6-6 6 6' : I.bas, 14)}</button><button class="ic" data-a="gommecf" title="Effacer le filtre" ${plein ? '' : 'disabled'}>${ico(I.gomme, 14)}</button>${edition() && ou !== 'visuel' ? `<button class="ic" data-a="supcf" title="Supprimer le filtre">${ico(I.croix, 13)}</button>` : ''}</div>
      ${o ? num ? `<div class="cfc"><small>Afficher les éléments lorsque la valeur</small><select data-op>${Object.entries(OPS).map(([a, t]) => `<option value="${a}" ${(U.nombre[k]?.op || f.op) === a ? 'selected' : ''}>${t}</option>`).join('')}</select><input data-k="nb:${k}" data-nb value="${esc(U.nombre[k]?.v ?? f.v ?? '')}" inputmode="decimal" aria-label="Valeur"><button class="appl" data-a="applnb">Appliquer le filtre</button></div>`
        : `<div class="cfc"><small>Type de filtre</small><select data-typef><option>Filtrage de base</option><option>Filtrage avancé</option></select>${l.length > 6 ? `<input data-k="dansf:${k}" data-dansf placeholder="Rechercher" value="${esc(q)}" aria-label="Rechercher une valeur">` : ''}<div class="lv" data-scroll="cf${k}"><label><input type="checkbox" data-tousf ${tous ? 'checked' : ''}>Tout sélectionner</label>${l.filter(x => sansAccent(x).includes(sansAccent(q))).map(x => `<label><input type="checkbox" data-valf="${esc(x)}" ${f.vals.includes(x) ? 'checked' : ''}>${esc(x)}<i>${nbLignes(f.f, x)}</i></label>`).join('')}</div></div>` : ''}</div>`;
  };
  const filtresVisuel = v => v.champs.filter(c => c.f !== 'commande').map(c => v.filtres.find(f => f.f === c.f) || (CHAMPS[c.f].g === 'texte' && c.agg === undefined ? { f: c.f, vals: [] } : { f: c.f, op: '>=', v: '' })).filter((f, i, l) => l.findIndex(z => z.f === f.f) === i);
  const vueFiltres = () => {
    if (!S.panFiltres) return `<aside class="rail"><button data-a="panfiltres" title="Développer le volet Filtres">${dbl(1)}${ico(I.filtre, 16)}<b>Filtres</b></button></aside>`;
    const v = sel(), depot = ou => edition() ? `<div class="depot" data-depot="${ou}">Ajouter des champs de données ici</div>` : '', q = sansAccent(U.chercheF), ok = f => sansAccent(CHAMPS[f.f].n).includes(q);
    return `<aside class="volet filtres"><header>${ico(I.filtre, 16)}<h2>Filtres</h2><button class="ic" data-a="panfiltres" title="Réduire">${dbl()}</button></header><label class="rech2">${ico(I.loupe, 14)}<input data-k="cherchef" placeholder="Rechercher" value="${esc(U.chercheF)}"></label><div class="def" data-scroll="filtres">
      ${v && v.type !== 'texte' && v.type !== 'segment' ? `<h4>Filtres sur ce visuel</h4>${filtresVisuel(v).filter(ok).map(f => vueCarteF(f, 'visuel')).join('') || '<p class="petit">Aucun champ</p>'}${v.filtres.filter(f => !v.champs.some(c => c.f === f.f)).map(f => vueCarteF(f, 'visuel')).join('')}${depot('visuel')}` : ''}
      <h4>Filtres sur cette page</h4>${P().filtres.filter(ok).map(f => vueCarteF(f, 'page')).join('')}${depot('page')}
      ${edition() || S.rapport.filtres.length ? `<h4>Filtres sur toutes les pages</h4>${S.rapport.filtres.filter(ok).map(f => vueCarteF(f, 'rapport')).join('')}${depot('rapport')}` : ''}</div></aside>`;
  };

  // ----- Volets Visualisations et Données -----
  const vuePil = (c, i) => `<div class="pil" data-pil="${i}"><span>${esc(nomChamp(c))}</span><button class="ic" data-m="champ" title="Options du champ">${ico(I.bas, 13)}</button><button class="ic" data-a="oterchamp" title="Supprimer le champ">${ico(I.croix, 12)}</button></div>`;
  const bascule = (k, on, t) => `<button class="basc" role="switch" aria-checked="${on}" data-basc="${k}" title="${t}"><i></i><span>${on ? 'Activé' : 'Désactivé'}</span></button>`;
  const sec = (k, nom, corps, on) => { const o = U.sections.includes(k); return `<div class="sec ${o ? 'o' : ''}" data-sec="${k}"><header><button data-a="section" aria-expanded="${o}">${ico(o ? I.bas : I.droite, 13)}${nom}</button>${on === undefined ? '' : bascule(k, on, nom)}</header>${o && corps ? `<div>${corps}</div>` : ''}</div>`; };
  function vueFormat(v) {
    if (!v) return '<p class="petit">Sélectionnez un visuel sur la page pour le mettre en forme.</p>';
    if (v.type === 'texte') return '<p class="petit">Écrivez directement dans la zone de texte, sur la page.</p>';
    const graph = ['barres', 'colonnes', 'courbe'].includes(v.type);
    return `<div class="sous"><button data-fmt="visuel" class="${U.fmt === 'visuel' ? 'oui' : ''}">Visuel</button><button data-fmt="general" class="${U.fmt === 'general' ? 'oui' : ''}">Général</button></div>${U.fmt === 'general'
      ? sec('titre', 'Titre', `<label class="ch">Texte<input data-k="titre" value="${esc(titre(v))}"></label><button class="mini" data-a="titredefaut">Rétablir la valeur par défaut</button>`, v.titreOn) + sec('effets', 'Effets', '<p class="petit">Arrière-plan et ombre : réglages du thème Brumelle.</p>') + sec('alt', 'Texte de remplacement', `<label class="ch">Description lue par les lecteurs d’écran<textarea rows="2" data-k="alt">${esc(v.alt || '')}</textarea></label>`)
      : graph ? sec('axeX', 'Axe X', '', v.axeX) + sec('axeY', 'Axe Y', '', v.axeY) + sec('legende', 'Légende', '', v.legende) + sec('couleurs', v.type === 'barres' ? 'Barres' : v.type === 'courbe' ? 'Lignes' : 'Colonnes', `<small>Couleur</small><div class="nuances">${NUANCES.map(([n, c]) => `<button data-couleur="${c}" title="${n}" aria-label="${n}" style="background:${c}" class="${(v.couleur || '#118dff') === c ? 'oui' : ''}"></button>`).join('')}</div>`) + sec('etiq', 'Étiquettes de données', '', v.etiq)
        : '<p class="petit">Ce visuel suit le thème du rapport. Son titre se règle dans <b>Général</b>.</p>'}`;
  }
  function vueVisualisations() {
    const v = sel(), on = U.onglet;
    return `<aside class="volet visu"><header><h2>Visualisations</h2></header><p class="st">${on === 'champs' ? 'Générer un visuel' : on === 'format' ? 'Mettre en forme le visuel' : 'Analytique'}</p><div class="tr">${[['champs', 'Générer un visuel', 'puitsi'], ['format', 'Mettre en forme le visuel', 'pinceau'], ['analytique', 'Ajouter d’autres analyses à votre visuel', 'loupe']].map(([k, t, i]) => `<button data-onglet="${k}" class="${on === k ? 'oui' : ''}" title="${t}" aria-label="${t}">${ico(I[i], 19)}</button>`).join('')}</div><div class="def" data-scroll="visu">
      ${on === 'champs' ? `<div class="galerie">${GALERIE.map(([k, t, d]) => `<button data-${k ? 'type' : 'non'}="${k}" title="${esc(t)}" aria-label="${esc(t)}" class="${v && k === v.type ? 'oui' : ''}"><svg viewBox="0 0 18 18" width="20" height="20" aria-hidden="true">${d}</svg></button>`).join('')}</div>
        ${v && PUITS[v.type] ? PUITS[v.type].map(([p, t]) => `<h5>${t}</h5><div class="puits" data-puits="${p}">${v.champs.map((c, i) => c.p === p ? vuePil(c, i) : '').join('') || '<p>Ajouter des champs de données ici</p>'}</div>`).join('') : `<h5>Valeurs</h5><div class="puits" data-puits="val"><p>Ajouter des champs de données ici</p></div>`}` : on === 'format' ? vueFormat(v) : '<p class="petit">Lignes de référence et tendances. Non disponible dans la simulation.</p>'}</div></aside>`;
  }
  const vueDonnees = () => { const v = sel(), q = sansAccent(U.cherche); return `<aside class="volet donnees"><header><h2>Données</h2></header><label class="rech2">${ico(I.loupe, 14)}<input data-k="cherche" placeholder="Rechercher" value="${esc(U.cherche)}"></label><div class="def" data-scroll="donnees">${TABLES.map(t => { const l = Object.entries(CHAMPS).filter(([, c]) => c.t === t && (!q || sansAccent(c.n + ' ' + t).includes(q))); if (!l.length) return ''; const o = q || U.tables.includes(t), pris = l.some(([k]) => v?.champs.some(c => c.f === k)); return `<button class="tb ${pris ? 'pris' : ''}" data-table="${esc(t)}" aria-expanded="${!!o}">${ico(o ? I.bas : I.droite, 13)}${ico(I.tablei, 15)}${esc(t)}</button>${o ? l.map(([k, c]) => `<label class="champ" data-champ="${k}"><input type="checkbox" data-coche="${k}" ${v?.champs.some(z => z.f === k) ? 'checked' : ''}><i>${c.g === 'nombre' ? '∑' : c.g === 'mesure' ? '<svg viewBox="0 0 12 12" width="11" height="11"><path d="M2 1h8v10H2zM2 4h8M5 4v7M2 7.5h8" fill="none" stroke="currentColor"/></svg>' : ''}</i>${esc(c.n)}</label>`).join('') : ''}`; }).join('')}</div></aside>`; };
  const vueComm = () => `<aside class="volet comm"><header><h2>Commentaires</h2><button class="ic" data-a="commentaires" title="Fermer">${ico(I.croix, 15)}</button></header><form data-form="comm"><textarea rows="4" data-k="comm" placeholder="Entrez votre commentaire. Utilisez @ pour mentionner quelqu’un.">${esc(U.comm)}</textarea><button class="fort" ${U.comm.trim() ? '' : 'disabled'}>Publier</button></form><div class="def">${S.commentaires.map((c, i) => `<div class="com"><b>${esc(c.de)}</b> <small>${esc(c.q)}</small><p>${esc(c.t)}</p>${c.de === 'Moi' ? `<button class="mini" data-supcom="${i}">Supprimer</button>` : ''}</div>`).join('') || '<p class="petit">Aucun commentaire pour le moment.</p>'}</div></aside>`;

  // ----- Menus et fenêtres -----
  function contenuMenu() {
    const [k, a] = U.menu.k, it = (t, act, plus = '') => `<button data-a="${act}" ${plus}>${t}</button>`;
    if (k === 'infos') return `<p><b>${esc(S.rapport.nom)}</b></p><p>Emplacement : Brumelle Marketing</p><p>Données mises à jour : 01/06, 07:00</p><p>Contact : Claire Muller</p>`;
    if (k === 'fichier') return (edition() ? it('Enregistrer', 'enregistrer') : '') + it('Enregistrer une copie', 'non') + it('Télécharger ce fichier', 'non') + it('Gérer les autorisations', 'non') + it('Imprimer cette page', 'non') + it('Paramètres', 'non');
    if (k === 'exporter') return it('Analyser dans Excel', 'non') + it('PowerPoint', 'non') + it('PDF', 'non');
    if (k === 'affichage') return it('Ajuster à la page ✓', 'fermermenu') + it('Ajuster à la largeur', 'non') + it('Taille réelle', 'non') + it('Plein écran', 'non');
    if (k === 'page') return it('Renommer la page', 'renommerpage') + it('Dupliquer la page', 'dupliquerpage') + it('Supprimer la page', 'supprimerpage', S.rapport.pages.length > 1 ? '' : 'disabled');
    const v = V(U.menu.v);
    if (k === 'quifiltre') { const l = [...filtresDe(S, P(), v).map(f => [CHAMPS[f.f].n, f.op ? texteFiltre(f) : f.vals.join(', ')]), ...v.filtres.filter(f => f.op && f.v !== '').map(f => [CHAMPS[f.f].n, texteFiltre(f)]), ...croise(S, v).flatMap(c => c.ou.map(o => ['Sélection', Object.values(o).join(', ')]))]; return `<p><b>Filtres et segments affectant ce visuel</b></p>${l.map(([n, t]) => `<p>${esc(n)} : ${esc(t)}</p>`).join('') || '<p>Aucun filtre appliqué</p>'}`; }
    if (k === 'visuel') { const m = valeurs(v), d = v.champs.find(c => !m.includes(c)), t = v.tri; return it('Exporter les données', 'non') + it('Afficher sous forme de table', 'sousforme') + it('Zoom sur ce visuel', 'focus') + (edition() ? it('Dupliquer', 'dupliquer') + it('Supprimer', 'supprimer') : '') + (d && v.type !== 'segment' ? `<hr><small>Trier l’axe</small>${it('Tri décroissant', 'tridesc')}${it('Tri croissant', 'triasc')}<hr>${it(esc(nomChamp(d)) + (t?.par === 'axe' ? ' ✓' : ''), 'tripar', 'data-par="axe"')}${m.map((c, i) => it(esc(nomChamp(c)) + (t?.par === i ? ' ✓' : ''), 'tripar', `data-par="${i}"`)).join('')}` : ''); }
    if (k === 'champ') { const c = sel()?.champs[a]; if (!c) return ''; const g = CHAMPS[c.f].g, L = g === 'nombre' ? ['somme', 'moyenne', 'min', 'max', 'distinct', 'nombre'] : g === 'texte' && ['val', 'col'].includes(c.p) ? ['', 'distinct', 'nombre'] : []; return it('Supprimer le champ', 'oterchamp', `data-i="${a}"`) + it('Renommer pour ce visuel', 'renommerchamp') + (L.length ? '<hr>' + L.map(x => `<button data-agg="${x}" class="${(c.agg || '') === x ? 'oui' : ''}">${x ? AGG[x] : 'Ne pas synthétiser'}</button>`).join('') : ''); }
    return '';
  }
  function vueModale() {
    if (U.modale === 'quitter') return `<div class="voile"><div class="dlg" role="dialog" aria-modal="true"><h2>Enregistrer vos modifications ?</h2><p>Ce rapport contient des modifications non enregistrées. Voulez-vous les enregistrer avant de continuer ?</p><footer><button class="fort" data-a="q-oui">Enregistrer</button><button data-a="q-non">Ne pas enregistrer</button><button data-a="q-annuler">Annuler</button></footer></div></div>`;
    if (U.modale === 'nomchamp') { const c = sel()?.champs[U.champ]; return `<div class="voile"><form class="dlg" role="dialog" aria-modal="true" data-form="nomchamp"><h2>Renommer pour ce visuel</h2><label class="ch">Nom<input data-k="nomchamp" value="${esc(nomChamp(c))}"></label><footer><button class="fort">OK</button><button type="button" data-a="q-annuler">Annuler</button></footer></form></div>`; }
    if (U.modale !== 'partager') return '';
    const F = U.partage;
    if (F.envoye) return `<div class="voile"><div class="dlg lien-envoye" role="dialog" aria-modal="true"><h2>${F.envoye === 'copie' ? 'Lien copié' : 'Lien envoyé'}</h2><p>${F.envoye === 'copie' ? 'Le lien du rapport est dans le presse-papiers.' : `${esc(F.a)} a reçu le lien du rapport « ${esc(S.rapport.nom)} ».`}</p><footer><button class="fort" data-a="q-annuler">Fermer</button></footer></div></div>`;
    if (F.reglages) return `<div class="voile"><div class="dlg partage" role="dialog" aria-modal="true"><header><h2>Paramètres</h2><p>À qui ce lien donne-t-il accès ?</p></header>${Object.entries(LIENS).map(([k, [t]]) => `<label class="opt"><input type="radio" name="lien" data-lien="${k}" ${F.tmp.lien === k ? 'checked' : ''}>${t}</label>`).join('')}<h4>Paramètres</h4><label class="opt"><input type="checkbox" data-droit="repartage" ${F.tmp.repartage ? 'checked' : ''} ${F.tmp.lien === 'acces' ? 'disabled' : ''}>Autoriser les destinataires à partager ce rapport</label><label class="opt"><input type="checkbox" data-droit="generer" ${F.tmp.generer ? 'checked' : ''} ${F.tmp.lien === 'acces' ? 'disabled' : ''}>Autoriser les destinataires à générer du contenu avec les données associées à ce rapport</label><footer><button class="fort" data-a="reglagesok">Appliquer</button><button data-a="reglagesnon">Précédent</button></footer></div></div>`;
    return `<div class="voile"><form class="dlg partage" role="dialog" aria-modal="true" data-form="partage"><header><h2>Envoyer le lien</h2><p>${esc(S.rapport.nom)}</p><button type="button" class="ic" data-a="q-annuler" title="Fermer">${ico(I.croix, 17)}</button></header><button type="button" class="quil" data-a="reglages">${ico(I.valise, 20)}<span><b>${LIENS[F.lien][0]}</b><small>${F.lien === 'acces' ? LIENS.acces[1] : F.repartage ? 'peuvent afficher et partager' : 'peuvent afficher'}${F.generer ? ', et générer du contenu' : ''}</small></span>${ico(I.droite, 16)}</button>
      <input data-k="p-a" placeholder="Entrez un nom ou une adresse e-mail" value="${esc(F.a)}" aria-label="Destinataire"><textarea data-k="p-m" rows="3" placeholder="Ajouter un message (facultatif)" aria-label="Message">${esc(F.message)}</textarea><button class="fort" data-a="envoyer" ${F.a.trim() ? '' : 'disabled'}>Envoyer</button><div class="ronds"><button type="button" data-a="copierlien">${ico(I.lien, 20)}<span>Copier le lien</span></button><button type="button" data-a="non">${ico(I.courrier, 20)}<span>E-mail</span></button><button type="button" data-a="non">${ico(I.bulle, 20)}<span>Teams</span></button></div></form></div>`;
  }

  // ----- Peinture -----
  function peindre(focus) {
    S.rapportTouche = JSON.stringify(S.rapport) !== JSON.stringify(S.sauve) || !!S.croise;
    const root = app.getRootNode(), act = root.activeElement, k = act?.dataset?.k, sEl = k && act.matches('input,textarea') ? [act.selectionStart, act.selectionEnd] : null, pos = Object.fromEntries([...app.querySelectorAll('[data-scroll]')].map(x => [x.dataset.scroll, x.scrollTop]));
    app.innerHTML = `${vueHaut()}<div class="milieu">${vueNav()}${S.vue === 'espace' ? vueEspace() : S.vue === 'accueil' ? vueAccueil() : `<div class="rapport">${vueBarre()}<div class="corps ${S.mode}">${edition() ? '' : vuePages()}<div class="zone">${vueCanevas()}${edition() ? vueOnglets() : ''}</div>${vueFiltres()}${edition() ? vueVisualisations() + vueDonnees() : S.panComm ? vueComm() : ''}</div></div>`}</div>${U.menu ? `<div class="menu ${U.menu.k[0]}" role="menu">${contenuMenu()}</div>` : ''}${vueModale()}<div class="bullei" hidden></div>${U.toast ? `<div class="toast" role="status">${esc(U.toast)}</div>` : ''}`;
    remplir();
    app.querySelectorAll('[data-scroll]').forEach(x => { if (pos[x.dataset.scroll]) x.scrollTop = pos[x.dataset.scroll]; });
    if (U.menu) { const m = $('.menu'), a = app.getBoundingClientRect(); m.style.left = Math.max(4, Math.min(U.menu.x - a.left, a.width - m.offsetWidth - 6)) + 'px'; m.style.top = Math.max(4, Math.min(U.menu.y - a.top, a.height - m.offsetHeight - 6)) + 'px'; }
    const z = focus ? $(focus) : k && $(`[data-k="${CSS.escape(k)}"]`); if (z) { z.focus({ preventScroll: true }); if (focus && z.select) z.select(); else if (sEl) try { z.setSelectionRange(...sEl); } catch { /* sans curseur */ } }
    change();
  }
  function remplir() { app.querySelectorAll('.vis').forEach(b => { const v = V(b.dataset.v), c = b.querySelector('.vc'); if (v && v.type !== 'texte') c.innerHTML = dessiner(S, v, c.clientWidth, c.clientHeight); }); }

  // ----- Actions -----
  const placeLibre = () => { for (const y of [2, 51]) for (const x of [1.5, 50.5]) if (!P().visuels.some(v => v.x < x + 48 && v.x + v.w > x && v.y < y + 47 && v.y + v.h > y)) return [x, y]; const n = P().visuels.length % 6; return [18 + n * 3, 14 + n * 4]; };
  function creer(type, champs = [], ou) { const petit = type === 'carte', [x, y] = ou || placeLibre(), v = visuel(id('v'), type, Math.max(0, Math.min(x, 52)), Math.max(0, Math.min(y, 52)), petit ? 24 : 47.5, petit ? 24 : 47, champs, type === 'texte' ? { texte: '', w: 47.5, h: 22 } : {}); P().visuels.push(v); S.sel = v.id; S.croise = null; return v; }
  function ajouter(v, f, p) {
    const g = CHAMPS[f].g, T = v.type; if (T === 'texte') return dire('Une zone de texte ne reçoit pas de champ. Cliquez d’abord sur une zone vide de la page.');
    if (v.champs.some(c => c.f === f && (!p || c.p === p)) && !['carte', 'table'].includes(T)) return;
    if (!p) p = T === 'table' ? 'col' : T === 'carte' ? 'val' : T === 'segment' ? 'axe' : g !== 'texte' ? 'val' : puits(v, 'axe').length ? 'leg' : 'axe';
    if (T === 'segment') { if (g !== 'texte') return dire('Un segment filtre selon une catégorie : choisissez un champ de texte, comme Mois ou Canal.'); v.champs = [{ p: 'axe', f }]; v.choix = []; return; }
    if ((p === 'axe' || p === 'leg') && g !== 'texte') return dire(`${CHAMPS[f].n} est un nombre : placez-le dans ${PUITS[T].find(x => x[0] === 'val')[1]}.`);
    if (p === 'axe' || p === 'leg') { v.champs = v.champs.filter(c => c.p !== p && c.f !== f); if (p === 'leg' && valeurs(v).length > 1) dire('Avec une légende, une seule valeur est affichée.'); }
    v.champs.push({ p, f, ...(g === 'nombre' ? { agg: 'somme' } : g === 'texte' && p === 'val' ? { agg: 'nombre' } : {}) });
  }
  function changerType(v, t) {
    if (v.type === 'texte') return creer(t); const met = valeurs(v), dim = v.champs.filter(c => !met.includes(c)), sans = c => { const { agg, ...r } = c; return r; };
    v.champs = t === 'table' ? v.champs.map(c => ({ ...c, p: 'col' })) : t === 'segment' ? dim.slice(0, 1).map(c => ({ ...c, p: 'axe' })) : t === 'carte' ? (met.length ? met : dim.slice(0, 1).map(c => ({ ...c, agg: 'nombre' }))).map(c => ({ ...c, p: 'val' })) : [...dim.slice(0, 2).map((c, i) => ({ ...sans(c), p: i ? 'leg' : 'axe' })), ...met.map(c => ({ ...c, p: 'val' }))];
    v.type = t; v.tri = null; v.choix = [];
  }
  const cocher = f => { memo(); let v = sel(); if (v?.type === 'texte') v = null; if (!v) { v = creer(CHAMPS[f].g === 'texte' ? 'table' : 'colonnes'); return ajouter(v, f); } if (v.champs.some(c => c.f === f)) v.champs = v.champs.filter(c => c.f !== f); else ajouter(v, f); };
  const filtresA = ou => ou === 'page' ? P().filtres : ou === 'rapport' ? S.rapport.filtres : sel()?.filtres;
  function filtreDe(k, creerSi) { const [ou, f] = k.split(':'), l = filtresA(ou); let x = l?.find(z => z.f === f); if (!x && creerSi && l) { x = creerSi; x.f = f; l.push(x); } return x; }
  const toucherF = () => { if (edition()) memo(); };
  const enregistrer = () => { S.sauve = copie(S.rapport); S.enregistre = true; dire('Votre rapport a été enregistré.'); };
  function aLaPage(p) { S.page = p; S.sel = S.croise = S.focus = S.survol = null; }
  const sortir = suite => { if (edition() && !S.enregistre) { U.modale = 'quitter'; U.suite = suite; } else suite(); };
  const versLecture = () => { S.mode = 'lecture'; S.sel = S.croise = null; S.enregistre = true; U.annuler = []; };
  const trier = (v, t) => { toucherF(); v.tri = { ...(v.tri || contenuTri(v)), ...t }; };
  const contenuTri = v => { const m = valeurs(v), d = v.champs.find(c => !m.includes(c)); return v.type === 'table' || v.type === 'courbe' || CHAMPS[d?.f]?.ordre ? { par: 'axe', sens: 1 } : { par: 0, sens: -1 }; };

  const FAIRE = {
    non: () => dire(NON), non2() { }, accueil: () => sortir(() => { S.vue = 'accueil'; versLecture(); }), espace: () => sortir(() => { S.vue = 'espace'; versLecture(); }), modele: () => dire('Le modèle sémantique contient les données. Pour les lire, ouvrez le rapport du même nom.'),
    ouvrir: () => { S.vue = 'rapport'; S.mode = 'lecture'; },
    modifier: () => { S.mode = 'edition'; S.sel = S.croise = S.focus = null; S.panFiltres = false; S.panComm = false; S.enregistre = JSON.stringify(S.rapport) === JSON.stringify(S.sauve); }, lecture: () => sortir(versLecture),
    enregistrer, partager: () => { U.modale = 'partager'; U.partage = { lien: 'org', repartage: true, generer: false, a: '', message: '' }; return '[data-k="p-a"]'; },
    reinit: () => { S.rapport = copie(S.sauve); S.croise = null; U.ouverts = []; dire('Filtres et sélections remis dans leur état d’origine.'); }, actualiser: () => dire('Les visuels sont à jour.'), favori: () => { S.favori = !S.favori; }, commentaires: () => { S.panComm = !S.panComm; return S.panComm ? '[data-k=comm]' : 0; },
    panfiltres: () => { S.panFiltres = !S.panFiltres; }, fermermenu() { },
    zone: () => { memo(); creer('texte'); return '[data-k=texte]'; }, nouvellepage: () => { memo(); const p = { id: id('p'), nom: `Page ${S.rapport.pages.length + 1}`, filtres: [], visuels: [] }; S.rapport.pages.push(p); aLaPage(p.id); },
    renommerpage: () => { U.renomme = P().id; return '[data-k=nompage]'; }, dupliquerpage: () => { memo(); const p = copie(P()); p.id = id('p'); p.nom = `Doublon de ${p.nom}`; p.visuels.forEach(v => { v.id = id('v'); }); S.rapport.pages.splice(S.rapport.pages.indexOf(P()) + 1, 0, p); aLaPage(p.id); },
    supprimerpage: () => { memo(); const l = S.rapport.pages, i = l.indexOf(P()); l.splice(i, 1); aLaPage(l[Math.max(i - 1, 0)].id); },
    defaire: () => { if (!U.annuler.length) return; S.rapport = U.annuler.pop(); if (!S.rapport.pages.some(p => p.id === S.page)) aLaPage(S.rapport.pages[0].id); if (!sel()) S.sel = null; S.enregistre = JSON.stringify(S.rapport) === JSON.stringify(S.sauve); },
    focus: (b, v) => { S.focus = { v: v.id }; S.sel = v.id; }, finfocus: () => { S.focus = null; }, sousforme: (b, v) => { S.focus = { v: v.id, table: true }; S.sel = v.id; }, effacer: (b, v) => { toucherF(); v.choix = []; },
    supprimer: (b, v) => { memo(); P().visuels.splice(P().visuels.indexOf(v), 1); S.sel = S.croise = S.focus = null; }, dupliquer: (b, v) => { memo(); const c = copie(v); c.id = id('v'); c.x = Math.min(c.x + 3, 100 - c.w); c.y = Math.min(c.y + 4, 100 - c.h); P().visuels.push(c); S.sel = c.id; },
    tridesc: (b, v) => trier(v, { sens: -1 }), triasc: (b, v) => trier(v, { sens: 1 }), tripar: (b, v) => { const p = b.dataset.par; trier(v, { par: p === 'axe' ? p : +p, sens: p === 'axe' ? 1 : -1 }); },
    oterchamp: b => { memo(); const v = sel(); v.champs.splice(+(b.dataset.i ?? b.closest('[data-pil]').dataset.pil), 1); v.tri = null; }, renommerchamp: b => { U.champ = U.dernierMenu; U.modale = 'nomchamp'; return '[data-k=nomchamp]'; },
    section: b => { const k = b.closest('[data-sec]').dataset.sec; U.sections = U.sections.includes(k) ? U.sections.filter(x => x !== k) : [...U.sections, k]; }, titredefaut: () => { memo(); sel().titre = null; },
    ouvrircf: b => { const k = b.closest('[data-cf]').dataset.cf; U.ouverts = U.ouverts.includes(k) ? U.ouverts.filter(x => x !== k) : [...U.ouverts, k]; }, gommecf: b => { const k = b.closest('[data-cf]').dataset.cf, x = filtreDe(k); toucherF(); if (x?.op) x.v = ''; else if (x) x.vals = []; delete U.nombre[k]; },
    supcf: b => { const [ou, f] = b.closest('[data-cf]').dataset.cf.split(':'), l = filtresA(ou); memo(); l.splice(l.findIndex(z => z.f === f), 1); },
    applnb: b => { const k = b.closest('[data-cf]').dataset.cf, op = b.parentNode.querySelector('[data-op]').value, n = parseFloat(b.parentNode.querySelector('[data-nb]').value.replace(/\s/g, '').replace(',', '.')); if (Number.isNaN(n)) return dire('Entrez un nombre, puis appliquez le filtre.'); toucherF(); const x = filtreDe(k, { op, v: n }); x.op = op; x.v = n; delete U.nombre[k]; },
    'q-oui': () => { enregistrer(); U.modale = null; U.suite(); }, 'q-non': () => { S.rapport = copie(S.sauve); U.modale = null; if (!S.rapport.pages.some(p => p.id === S.page)) S.page = S.rapport.pages[0].id; U.suite(); }, 'q-annuler': () => { U.modale = null; },
    reglages: () => { const { lien, repartage, generer } = U.partage; U.partage.reglages = true; U.partage.tmp = { lien, repartage, generer }; }, reglagesok: () => { Object.assign(U.partage, U.partage.tmp, { reglages: false }); if (U.partage.lien === 'acces') Object.assign(U.partage, { repartage: false, generer: false }); return '[data-k="p-a"]'; }, reglagesnon: () => { U.partage.reglages = false; },
    envoyer: () => envoyer(), copierlien: () => { S.partages.push({ ...sansTmp(), a: '', copie: true }); U.partage.envoye = 'copie'; }
  };
  const sansTmp = () => { const { tmp, reglages, envoye, ...r } = U.partage; return { ...r, page: P().id }; };
  function envoyer() { if (!U.partage.a.trim()) return; S.partages.push(sansTmp()); U.partage.envoye = 'lien'; }
  function finRenomme() { const i = $('[data-k=nompage]'), p = S.rapport.pages.find(x => x.id === U.renomme); U.renomme = null; if (i && p && i.value.trim() && i.value.trim() !== p.nom) { memo(); p.nom = i.value.trim(); } }
  function marquer(ev, m, v) {
    const cle = JSON.parse(m.dataset.cle); S.sel = v.id; if (!Object.keys(cle).length) return;
    const multi = ev.ctrlKey || ev.metaKey, egal = o => JSON.stringify(o) === JSON.stringify(cle), l = S.croise?.v === v.id ? S.croise.ou : [], deja = l.some(egal), n = deja ? multi || l.length === 1 ? l.filter(o => !egal(o)) : [cle] : multi ? [...l, cle] : [cle];
    S.croise = n.length ? { v: v.id, ou: n } : null;
  }

  app.addEventListener('click', ev => {
    if (sautClic) { sautClic = false; return; }
    const t = ev.target, dansMenu = t.closest('.menu'), av = U.menu;
    if (U.renomme && !t.closest('[data-k=nompage]')) finRenomme();
    const m = t.closest('[data-m]');
    if (m) { const k = m.dataset.m, meme = av?.k[0] === k && av.src === (m.closest('[data-v]')?.dataset.v ?? m.closest('[data-pil]')?.dataset.pil); if (meme) { U.menu = null; return peindre(); } const r = m.getBoundingClientRect(), v = m.closest('[data-v]')?.dataset.v, pil = m.closest('[data-pil]')?.dataset.pil; if (v) S.sel = v; U.dernierMenu = pil; U.menu = { k: [k, pil], v, src: v ?? pil, x: r.left, y: r.bottom + 2 }; return peindre(); }
    const mv = av && (av.v ? V(av.v) : null); if (dansMenu && !t.closest('button')) return; U.menu = null;
    const b = t.closest('[data-a]');
    if (b) { if (b.disabled) return; const f = FAIRE[b.dataset.a](b, V(b.closest('[data-v]')?.dataset.v) || mv); return peindre(typeof f === 'string' ? f : undefined); }
    const d = s => t.closest(`[data-${s}]`), x = d('page') || d('type') || d('onglet') || d('fmt') || d('table') || d('agg') || d('tri') || d('choix') || d('basc') || d('couleur') || d('supcom') || d('non');
    if (x && !x.matches('.page')) {
      const D = x.dataset, v = sel();
      if (D.non !== undefined) dire(`${x.title || 'Cet élément'} : non disponible dans la simulation. Essayez les barres, la courbe, la carte, le segment ou la table.`);
      else if (D.page) { if (edition() && ev.detail === 2) { U.renomme = D.page; return peindre('[data-k=nompage]'); } if (D.page !== S.page) aLaPage(D.page); else if (!av) return; }
      else if (D.type) { memo(); if (v) changerType(v, D.type); else creer(D.type); U.onglet = 'champs'; }
      else if (D.onglet) U.onglet = D.onglet; else if (D.fmt) U.fmt = D.fmt;
      else if (D.table) U.tables = U.tables.includes(D.table) ? U.tables.filter(z => z !== D.table) : [...U.tables, D.table];
      else if (D.agg !== undefined) { memo(); const c = v.champs[U.dernierMenu]; if (D.agg) c.agg = D.agg; else delete c.agg; delete c.nom; }
      else if (D.tri) { const z = V(D.tv), par = D.tri === 'axe' ? 'axe' : +D.tri; S.sel = z.id; trier(z, { par, sens: z.tri?.par === par ? -z.tri.sens : par === 'axe' && !z.tri ? -1 : par === 'axe' ? 1 : -1 }); }
      else if (D.choix) { const z = V(x.closest('[data-v]').dataset.v), multi = ev.ctrlKey || ev.metaKey, y = D.choix, a = z.choix.includes(y); toucherF(); S.sel = z.id; z.choix = multi ? a ? z.choix.filter(q => q !== y) : [...z.choix, y] : a && z.choix.length === 1 ? [] : [y]; }
      else if (D.basc) { memo(); const k = D.basc === 'titre' ? 'titreOn' : D.basc; v[k] = !v[k]; }
      else if (D.couleur) { memo(); v.couleur = D.couleur; }
      else if (D.supcom) S.commentaires.splice(+D.supcom, 1);
      return peindre();
    }
    const vis = t.closest('.vis'), mk = t.closest('.mk');
    if (mk && vis) { marquer(ev, mk, V(vis.dataset.v)); return peindre(); }
    if (vis) { const v = V(vis.dataset.v); if (t.closest('textarea')) return; const z = S.sel !== v.id; S.sel = v.id; if (S.croise?.v === v.id) S.croise = null; return peindre(z && v.type === 'texte' && edition() ? '[data-k=texte]' : undefined); }
    if (t.closest('.canevas')) { S.sel = S.croise = null; return peindre(); }
    if (av) peindre();
  });
  app.addEventListener('dblclick', ev => { const p = ev.target.closest('.onglets [data-page]'); if (p && !U.renomme) { S.page = p.dataset.page; U.renomme = p.dataset.page; peindre('[data-k=nompage]'); } });
  app.addEventListener('contextmenu', ev => {
    const p = ev.target.closest('.onglets [data-page]'), pil = ev.target.closest('[data-pil]'), v = ev.target.closest('.vis:not(.texte)'); if (!p && !pil && !v) return; ev.preventDefault();
    if (p) aLaPage(p.dataset.page); if (v) S.sel = v.dataset.v; U.dernierMenu = pil?.dataset.pil;
    U.menu = { k: [p ? 'page' : pil ? 'champ' : 'visuel', pil?.dataset.pil], v: v?.dataset.v, src: 'd', x: ev.clientX, y: ev.clientY }; peindre();
  });
  app.addEventListener('change', ev => {
    const x = ev.target, D = x.dataset;
    if (D.coche) { cocher(D.coche); return peindre(); }
    if (D.k === 'nompage') { finRenomme(); return peindre(); }
    if (D.valf || D.tousf !== undefined) {
      const k = x.closest('[data-cf]').dataset.cf; toucherF(); const f = filtreDe(k, { vals: [] }), l = domaine(f.f);
      if (D.tousf !== undefined) f.vals = []; else { f.vals = x.checked ? [...f.vals, D.valf] : f.vals.filter(z => z !== D.valf); if (f.vals.length === l.length) f.vals = []; else f.vals = l.filter(z => f.vals.includes(z)); } return peindre();
    }
    if (D.typef !== undefined && x.value !== 'Filtrage de base') { dire('Le filtrage avancé n’est pas disponible dans la simulation.'); return peindre(); }
    if (D.op !== undefined) { const k = x.closest('[data-cf]').dataset.cf; U.nombre[k] = { op: x.value, v: x.parentNode.querySelector('[data-nb]').value }; }
    if (D.lien) { U.partage.tmp.lien = D.lien; peindre(); }
    if (D.droit) U.partage.tmp[D.droit] = x.checked;
  });
  app.addEventListener('input', ev => {
    const x = ev.target, k = x.dataset.k; if (!k) return;
    if (k === 'cherche') { U.cherche = x.value; peindre(); } else if (k === 'cherchef') { U.chercheF = x.value; peindre(); }
    else if (k === 'titre') { if (!U.enTitre) { memo(); U.enTitre = true; setTimeout(() => { U.enTitre = false; }, 1500); } S.enregistre = false; sel().titre = x.value; peindre(); }
    else if (k === 'alt') { S.enregistre = false; sel().alt = x.value; } else if (k === 'texte') { if (!U.enTitre) { memo(); U.enTitre = true; setTimeout(() => { U.enTitre = false; }, 1500); } S.enregistre = false; sel().texte = x.value; $('.enr')?.classList.add('actif'); change(); }
    else if (k === 'comm') { U.comm = x.value; $('.comm .fort').disabled = !x.value.trim(); } else if (k === 'p-a') { U.partage.a = x.value; $('[data-a=envoyer]').disabled = !x.value.trim(); } else if (k === 'p-m') U.partage.message = x.value;
    else if (k.startsWith('dansf:')) { (U.dansF ||= {})[k.slice(6)] = x.value; peindre(); } else if (k.startsWith('nb:')) U.nombre[k.slice(3)] = { op: x.parentNode.querySelector('[data-op]').value, v: x.value };
  });
  app.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target.dataset.form;
    if (f === 'comm' && U.comm.trim()) { S.commentaires.unshift({ de: 'Moi', q: 'à l’instant', t: U.comm.trim(), page: P().id }); U.comm = ''; dire('Commentaire publié.'); }
    if (f === 'partage' && !U.partage.envoye) envoyer(); if (f === 'nomchamp') { memo(); const c = sel().champs[U.champ], n = $('[data-k=nomchamp]').value.trim(); if (n) c.nom = n; U.modale = null; } peindre();
  });
  app.addEventListener('keydown', ev => {
    const x = ev.target, saisie = x.matches?.('input:not([type=checkbox]),textarea,select');
    if (ev.key === 'Enter' && x.dataset?.k === 'nompage') { ev.preventDefault(); finRenomme(); return peindre(); }
    if (ev.key === 'Enter' && x.dataset?.nb !== undefined) { ev.preventDefault(); x.parentNode.querySelector('[data-a=applnb]').click(); return; }
    if (ev.key === 'Escape') { if (U.menu) U.menu = null; else if (U.modale) U.modale = null; else if (U.renomme) U.renomme = null; else if (S.focus) S.focus = null; else if (S.sel || S.croise) S.sel = S.croise = null; else return; return peindre(); }
    if (!edition() || saisie) return;
    const mod = ev.ctrlKey || ev.metaKey;
    if (mod && ev.key.toLowerCase() === 'z') { ev.preventDefault(); FAIRE.defaire(); peindre(); } else if (mod && ev.key.toLowerCase() === 's') { ev.preventDefault(); enregistrer(); peindre(); }
    else if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel()) { ev.preventDefault(); FAIRE.supprimer(0, sel()); peindre(); }
  });
  // Info-bulle au survol d'une barre ou d'un point
  const survol = ev => {
    const m = ev.target.closest?.('.mk[data-dit]'), b = $('.bullei'); if (!b) return;
    if (!m) { b.hidden = true; return; } const a = app.getBoundingClientRect(), v = m.closest('.vis')?.dataset.v;
    if (ev.type === 'mouseover') { b.innerHTML = m.dataset.dit.split('\n').map(l => { const [n, x] = l.split('|'); return `<p><span>${esc(n)}</span><b>${esc(x)}</b></p>`; }).join(''); const c = m.dataset.cat; if (S.survol?.v !== v || S.survol?.cat !== c) { S.survol = { v, cat: c }; change(); } }
    b.hidden = false; b.style.left = Math.min(ev.clientX - a.left + 14, a.width - b.offsetWidth - 6) + 'px'; b.style.top = Math.min(ev.clientY - a.top + 16, a.height - b.offsetHeight - 6) + 'px';
  };
  app.addEventListener('mouseover', survol); app.addEventListener('mousemove', survol); app.addEventListener('mouseleave', () => { const b = $('.bullei'); if (b) b.hidden = true; });

  // Déplacer et redimensionner un visuel sur la page
  app.addEventListener('pointerdown', ev => {
    if (ev.button || !edition() || S.focus) return; const c = ev.target.closest('.vis'); if (!c || ev.target.closest('.outils,textarea,.tablew thead')) return;
    const h = ev.target.closest('[data-poignee]')?.dataset.poignee, v = V(c.dataset.v), z = $('.page').getBoundingClientRect(), o = { ...v }, x0 = ev.clientX, y0 = ev.clientY; let bouge = false;
    const aller = e => {
      const dx = (e.clientX - x0) / z.width * 100, dy = (e.clientY - y0) / z.height * 100; if (!bouge && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return; if (!bouge) { memo(); bouge = true; }
      if (!h) { v.x = Math.max(0, Math.min(100 - v.w, o.x + dx)); v.y = Math.max(0, Math.min(100 - v.h, o.y + dy)); }
      else { if (h.includes('e') && h !== 'ne' || h === 'ne') v.w = Math.max(10, Math.min(100 - o.x, o.w + dx)); if (/^s/.test(h)) v.h = Math.max(10, Math.min(100 - o.y, o.h + dy)); if (/o$/.test(h)) { const n = Math.max(0, Math.min(o.x + o.w - 10, o.x + dx)); v.x = n; v.w = o.x + o.w - n; } if (/^n/.test(h)) { const n = Math.max(0, Math.min(o.y + o.h - 10, o.y + dy)); v.y = n; v.h = o.y + o.h - n; } }
      Object.assign(c.style, { left: v.x + '%', top: v.y + '%', width: v.w + '%', height: v.h + '%' });
    };
    const lacher = () => { removeEventListener('pointermove', aller); removeEventListener('pointerup', lacher); removeEventListener('pointercancel', lacher); if (!bouge) return; for (const k of ['x', 'y', 'w', 'h']) v[k] = Math.round(v[k] * 2) / 2; S.sel = v.id; sautClic = true; setTimeout(() => { sautClic = false; }, 0); peindre(); };
    addEventListener('pointermove', aller); addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
  });
  // Glisser un champ vers un compartiment, un visuel, la page ou le volet Filtres
  glisser(app, {
    debut: ev => { const c = ev.target.closest('.champ,.pil'); return c && edition() && !ev.target.closest('button') ? { el: c, f: c.dataset.champ || sel()?.champs[c.dataset.pil]?.f, pil: c.dataset.pil } : null; },
    survol: (q, z) => { app.querySelectorAll('.cible').forEach(x => x.classList.remove('cible')); z?.closest('[data-puits],[data-depot],[data-cf],.vis,.page')?.classList.add('cible'); },
    fin: (q, z, e) => {
      app.querySelectorAll('.cible').forEach(x => x.classList.remove('cible')); const p = z?.closest('[data-puits]'), d = z?.closest('[data-depot],[data-cf]'), vz = z?.closest('.vis'), pg = z?.closest('.page');
      if (p) { memo(); let v = sel(); if (!v) v = creer(CHAMPS[q.f].g === 'texte' ? 'table' : 'colonnes'); if (q.pil !== undefined) { const [c] = v.champs.splice(+q.pil, 1); ajouter(v, q.f, PUITS[v.type].some(x => x[0] === p.dataset.puits) ? p.dataset.puits : undefined); const n = v.champs.at(-1); if (n?.f === c.f && c.agg && n.agg) n.agg = c.agg; } else ajouter(v, q.f, PUITS[v.type].some(x => x[0] === p.dataset.puits) ? p.dataset.puits : undefined); }
      else if (d) { const ou = d.dataset.depot || d.dataset.cf.split(':')[0], l = filtresA(ou); if (l && !l.some(x => x.f === q.f)) { if (CHAMPS[q.f].g === 'mesure' && ou !== 'visuel') dire('Une mesure se filtre au niveau du visuel.'); else { memo(); l.push(CHAMPS[q.f].g === 'texte' ? { f: q.f, vals: [] } : { f: q.f, op: '>=', v: '' }); U.ouverts.push(`${ou}:${q.f}`); } } }
      else if (vz && q.pil === undefined) { memo(); S.sel = vz.dataset.v; ajouter(sel(), q.f); }
      else if (pg && q.pil === undefined) { memo(); const r = pg.getBoundingClientRect(); ajouter(creer(CHAMPS[q.f].g === 'texte' ? 'table' : 'colonnes', [], P().visuels.length ? [(e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100] : undefined), q.f); }
      peindre();
    }
  });
  const obs = new ResizeObserver(() => remplir()); peindre(); obs.observe(app);
  return { etat: () => S, detruire() { clearTimeout(horloge); obs.disconnect(); } };
}

export default { id: 'powerbi', nom: 'Power BI', donnees: () => depart(), monter, tutoriels, missions };

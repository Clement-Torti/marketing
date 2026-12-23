// Régie publicitaire des réseaux sociaux, sur le modèle du Gestionnaire de publicités de Meta
import { esc, ico, racine, euros, sansAccent } from './base.js';
import { SITE, OBJ, RES, LIEUX, INTERETS, PLATEFORMES, CTA, MEDIAS, pubVide, ensVide, depart } from './meta-donnees.js';
import { tutoriels, missions } from './meta-tutos.js';

const I = {
  plus: 'M12 5v14M5 12h14', croix: 'M6 6l12 12M18 6L6 18', bas: 'M6 9l6 6 6-6', loupe: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14', 'M20 20l-4-4'], double: 'M9 9h11v11H9zM5 15H4V4h11v1', crayon: 'M4 20l1-4L16 5l3 3L8 19z', test: 'M9 3h6M10 3v6l-5 10h14L14 9V3', colonnes: 'M4 4h4v16H4zM10 4h4v16h-4zM16 4h4v16h-4z', vent: 'M4 7h16M4 12h10M4 17h6', rapport: 'M5 4h14v16H5zM9 15v-3M12 15V8M15 15v-5', agenda: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', camp: 'M4 7h6l2 2h8v10H4z', ens: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', pub: 'M5 5h14v14H5zM5 15l4-4 4 4 2-2 4 4', coche: 'M6 12l4 4 8-8', alerte: ['M12 4l9 16H3z', 'M12 10v4M12 17h.01'], maison: 'M4 11l8-7 8 7v9H4z', gens: ['M16 20v-1a4 4 0 0 0-8 0v1', 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7'], factu: 'M4 6h16v12H4zM4 10h16', regl: 'M4 8h10M18 8h2M4 16h2M10 16h10M16 6v4M8 14v4', coeur: 'M12 20C5 15 3 11 4 8c1-4 6-4 8 0 2-4 7-4 8 0 1 3-1 7-8 12z', bulle: 'M4 5h16v11H10l-5 4v-4H4z', envoi: 'M4 11l16-7-6 16-3-7z', play: 'M8 5l11 7-11 7z', actu: 'M20 12a8 8 0 1 1-2.500-5.800M20 4v4h-4', point: 'M5 12h.01M12 12h.01M19 12h.01'
};
const nb = n => n.toLocaleString('fr-FR'), nombre = v => parseFloat(String(v).replace(/\s|€/g, '').replace(',', '.'));
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const dateFr = d => d ? `${+d.slice(8)} ${MOIS[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}` : 'En continu';
export const jours = e => e.debut && e.fin ? Math.round((Date.parse(e.fin) - Date.parse(e.debut)) / 864e5) + 1 : 0;
const NIV = { campagnes: ['Campagnes', I.camp, 'camp'], ensembles: ['Ensembles de publicités', I.ens, 'ens'], publicites: ['Publicités', I.pub, 'pub'] };
const NOMS = { camp: 'Campagne', ens: 'Ensemble de publicités', pub: 'Publicité' };
const cumul = l => { const s = l.map(p => p.stats).filter(Boolean); return s.length ? s.reduce((a, b) => ({ imp: a.imp + b.imp, couv: a.couv + b.couv, cl: a.cl + b.cl, dep: a.dep + b.dep, res: a.res + b.res })) : null; };
const urlOk = u => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(String(u).trim());

// Ce qui empêche la publication
export function problemes(E) {
  const l = [], v = x => String(x || '').trim(), { camp, ens, pub } = E;
  if (!v(camp.nom)) l.push(['camp', 'Donnez un nom à la campagne.']);
  if (!v(ens.nom)) l.push(['ens', 'Donnez un nom à l’ensemble de publicités.']);
  if (!(nombre(ens.budget) > 0)) l.push(['ens', 'Indiquez un budget.']);
  if (ens.fin && ens.fin < ens.debut) l.push(['ens', 'La date de fin précède la date de début.']);
  if (ens.mode === 'global' && !ens.fin) l.push(['ens', 'Un budget global demande une date de fin.']);
  if (!ens.lieux.length) l.push(['ens', 'Ajoutez au moins un lieu.']);
  if (!ens.auto && !ens.plateformes.length) l.push(['ens', 'Choisissez au moins une plateforme.']);
  if (!v(pub.nom)) l.push(['pub', 'Donnez un nom à la publicité.']);
  if (!pub.media) l.push(['pub', 'Ajoutez une image ou une vidéo.']);
  if (!v(pub.texte)) l.push(['pub', 'Écrivez le texte principal.']);
  if (!urlOk(pub.url)) l.push(['pub', 'URL du site web manquante ou non valide.']);
  return l;
}

async function monter(el, S, { change }) {
  const app = await racine(el, 'meta'); let menu = '', modale = '', apercu = 'fil', alerte = false, pret = false, muet = false, minuteur;
  const V = () => S.vue, q = s => app.querySelector(s);
  const camp = id => S.campagnes.find(c => c.id === id), ens = id => S.ensembles.find(e => e.id === id), pub = id => S.pubs.find(p => p.id === id);
  const ensDe = c => S.ensembles.filter(e => e.camp === c), pubsDe = e => S.pubs.filter(p => p.ens === e);
  const dire = t => { q('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; app.append(d); clearTimeout(minuteur); minuteur = setTimeout(() => d.remove(), 3800); };

  // ----- Tableau -----
  function diffusion(x, niv) {
    const e = niv === 'ensembles' ? x : niv === 'publicites' ? ens(x.ens) : null, c = niv === 'campagnes' ? x : camp(e.camp);
    if (!x.actif) return ['Désactivé', 'g']; if (!c.actif) return ['Campagne désactivée', 'g']; if (e && !e.actif) return ['Ensemble désactivé', 'g'];
    const E = e ? [e] : ensDe(x.id); if (E.length && E.every(z => z.fin && z.fin < S.aujourdhui)) return ['Terminé', 'g'];
    if (niv === 'campagnes' && E.length && E.every(z => !z.actif)) return ['Ensembles désactivés', 'g'];
    if (x.examen) return ['En cours d’examen', 'v']; return ['Actif', 'v'];
  }
  const lignes = () => {
    const n = V().niveau, okE = e => !V().camp || e.camp === V().camp;
    if (n === 'campagnes') return S.campagnes.map(c => ({ id: c.id, x: c, nom: c.nom, obj: c.objectif, s: cumul(ensDe(c.id).flatMap(e => pubsDe(e.id))), bud: null }));
    if (n === 'ensembles') return S.ensembles.filter(okE).map(e => ({ id: e.id, x: e, nom: e.nom, obj: camp(e.camp).objectif, s: cumul(pubsDe(e.id)), e }));
    return S.pubs.filter(p => okE(ens(p.ens)) && (!V().ens || p.ens === V().ens)).map(p => ({ id: p.id, x: p, nom: p.nom, obj: camp(ens(p.ens).camp).objectif, s: p.stats, e: ens(p.ens) }));
  };
  const budget = e => `${euros(nombre(e.budget))}<small>${e.mode === 'global' ? 'Global' : 'Quotidien'}</small>`;
  const COLS = [
    ['res', 'Résultats', s => s.res, (v, l) => `${nb(v)}<small>${RES[l.obj]}</small>`], ['cpr', 'Coût par résultat', s => s.res ? s.dep / s.res : Infinity, (v, l) => Number.isFinite(v) ? `${euros(v)}<small>${l.obj === 'Ventes' ? 'Par achat' : 'Par résultat'}</small>` : '–'],
    ['dep', 'Montant dépensé', s => s.dep, euros], ['imp', 'Impressions', s => s.imp, nb], ['couv', 'Couverture', s => s.couv, nb], ['rep', 'Répétition', s => s.imp / s.couv, v => v.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })], ['cl', 'Clics sur un lien', s => s.cl, nb]];
  function tableau() {
    const n = V().niveau, L = lignes(), t = S.tri, c = t && COLS.find(x => x[0] === t.k); if (c) L.sort((a, b) => { const v = l => l.s ? c[2](l.s) : -1, x = v(a), y = v(b); return x === y ? 0 : (x < y ? -1 : 1) * t.sens; });
    const B = S.edit?.neuf && n === 'campagnes' && !S.edit.camp.id ? `<tr class="brou"><td></td><td></td><td><b>${esc(S.edit.camp.nom || 'Nouvelle campagne')}</b><button class="lien" data-a="reprendre">Reprendre</button></td><td><span class="dif"><i class="g"></i>Brouillon</span></td><td colspan="${COLS.length + 2}"></td></tr>` : '';
    return `<div class="tw" data-defil><table><thead><tr><th class="ck"></th><th>Désactivé / Activé</th><th>${n === 'campagnes' ? 'Campagne' : NIV[n][0].replace(/s\b/g, '').replace('Ensemble de publicité', 'Ensemble de publicités')}</th><th>Diffusion</th><th class="n">Budget</th><th>Fin</th>${COLS.map(([k, nom]) => `<th class="n" ${t?.k === k ? `aria-sort="${t.sens > 0 ? 'ascending' : 'descending'}"` : ''}><button data-a="tri" data-k="${k}">${nom}${t?.k === k ? ` <b>${t.sens > 0 ? '↑' : '↓'}</b>` : ''}</button></th>`).join('')}</tr></thead><tbody>${B}${L.map(l => {
      const [d, k] = diffusion(l.x, n);
      return `<tr data-l="${l.id}" class="${S.coches.includes(l.id) ? 'oui' : ''}"><td class="ck"><input type="checkbox" data-coche="${l.id}" ${S.coches.includes(l.id) ? 'checked' : ''} aria-label="Sélectionner ${esc(l.nom)}"></td><td><button class="inter" role="switch" aria-checked="${l.x.actif}" data-a="inter" data-v="${l.id}" aria-label="Activer ou désactiver ${esc(l.nom)}"><i></i></button></td>
      <td class="nom">${n === 'publicites' ? `<span class="vign">${MEDIAS[l.x.media]?.svg || ''}</span><b>${esc(l.nom)}</b>` : `<button class="lien" data-a="ouvrir" data-v="${l.id}">${esc(l.nom)}</button>`}<span class="survol"><button class="lien" data-a="modifier" data-v="${l.id}">${ico(I.crayon, 12)}Modifier</button><button class="lien" data-a="dupliquer" data-v="${l.id}">${ico(I.double, 12)}Dupliquer</button></span></td>
      <td><span class="dif"><i class="${k}"></i>${d}</span></td><td class="n">${l.e ? budget(l.e) : '<span class="gris">Budget de l’ensemble</span>'}</td><td>${l.e ? dateFr(l.e.fin) : ''}</td>${COLS.map(([, , f, g]) => `<td class="n">${l.s ? g(f(l.s), l) : '–'}</td>`).join('')}</tr>`;
    }).join('') || `<tr><td colspan="13" class="rien">Aucun élément à afficher</td></tr>`}</tbody><tfoot><tr><td></td><td></td><td colspan="4">Résultats de ${L.length} ${n === 'campagnes' ? 'campagne' : n === 'ensembles' ? 'ensemble' : 'publicité'}${L.length > 1 ? 's' : ''}</td><td></td><td></td>${(() => { const s = cumul(L.map(l => ({ stats: l.s }))); return s ? `<td class="n">${euros(s.dep)}<small>Total dépensé</small></td><td class="n">${nb(s.imp)}<small>Total</small></td><td></td><td></td><td class="n">${nb(s.cl)}<small>Total</small></td>` : '<td colspan="5"></td>'; })()}</tr></tfoot></table></div>`;
  }
  const bt = (a, i, t, plus = '') => `<button class="b" data-a="${a}" ${plus}>${ico(I[i], 15)}${t}</button>`;
  function liste() {
    const n = V().niveau, c = V().camp && camp(V().camp), e = V().ens && ens(V().ens), un = S.coches.length === 1 ? '' : 'disabled';
    return `<nav class="rail" aria-label="Menu">${[['maison', 'Aperçu du compte'], ['camp', 'Campagnes'], ['rapport', 'Rapports'], ['gens', 'Audiences'], ['factu', 'Facturation'], ['regl', 'Paramètres']].map(([i, t], k) => `<button data-a="${k === 1 ? 'tout' : 'indispo'}" class="${k === 1 ? 'oui' : ''}" title="${t}" aria-label="${t}">${ico(I[i], 20)}</button>`).join('')}</nav>
    <section class="page"><header class="tete"><h1>Campagnes</h1><button class="b" data-a="indispo"><i class="mono">B</i>Brumelle (1048 2210 377)${ico(I.bas, 14)}</button><span></span><small>Mis à jour à l’instant</small><button class="b ic" data-a="indispo" aria-label="Actualiser">${ico(I.actu, 15)}</button></header>
    <div class="filtre"><button class="rech" data-a="indispo">${ico(I.loupe, 15)}Rechercher pour filtrer par nom, identifiant ou indicateur</button><button class="b periode" data-a="indispo">${ico(I.agenda, 15)}${S.periode}${ico(I.bas, 14)}</button></div>
    <div class="carte"><div class="onglets" role="tablist">${Object.entries(NIV).map(([k, [t, i]]) => `<button role="tab" aria-selected="${k === n}" data-a="niveau" data-v="${k}">${ico(i, 17)}${t}${k === 'ensembles' && c || k === 'publicites' && (e || c) ? `<span class="puce">1 sélection<i data-a="tout" title="Effacer la sélection">${ico(I.croix, 11)}</i></span>` : ''}</button>`).join('')}</div>
    <div class="outils"><button class="vert" data-a="creer">${ico(I.plus, 15)}Créer</button>${bt('dupliquer', 'double', 'Dupliquer', un)}${bt('modifier', 'crayon', 'Modifier', un)}${bt('indispo', 'test', 'Test A/B')}<span></span>${bt('indispo', 'colonnes', 'Colonnes : Performances')}${bt('indispo', 'vent', 'Répartition')}${bt('indispo', 'rapport', 'Rapports')}</div>${tableau()}</div></section>`;
  }

  // ----- Éditeur : campagne, ensemble, publicité -----
  const bloc = (cle, t, corps) => `<section class="bloc ${cle}"><h3>${t}</h3>${corps}</section>`;
  const champ = (k, n, l, v, plus = '') => `<label class="champ">${l}<input data-${k}="${n}" value="${esc(v)}" ${plus}></label>`;
  const radio = (nom, v, oui, t, d = '') => `<label class="opt"><input type="radio" name="${nom}" data-r="${nom}" value="${v}" ${oui ? 'checked' : ''}><span><b>${t}</b>${d}</span></label>`;
  const puces = (k, l) => `<div class="puces">${l.map(x => `<span>${esc(x)}<button data-a="oter" data-k="${k}" data-v="${esc(x)}" aria-label="Retirer ${esc(x)}">${ico(I.croix, 11)}</button></span>`).join('')}</div><div class="cherche"><input data-cherche="${k}" placeholder="${k === 'lieux' ? 'Rechercher des lieux' : 'Rechercher des centres d’intérêt'}" aria-label="${k === 'lieux' ? 'Rechercher des lieux' : 'Rechercher des centres d’intérêt'}" autocomplete="off"><div class="sugg" hidden></div></div>`;
  const FORMS = {
    camp: ({ camp: c }) => bloc('b-nom', 'Nom de la campagne', champ('camp', 'nom', '', c.nom, 'aria-label="Nom de la campagne" placeholder="Saisissez ici le nom de votre campagne…"'))
      + bloc('b-objectif', 'Détails de la campagne', `<p class="gris">Type d’achat</p><p>Enchères</p><label class="champ">Objectif de la campagne<select data-camp="objectif">${OBJ.map(([o]) => `<option ${o === c.objectif ? 'selected' : ''}>${o}</option>`).join('')}</select></label><p class="gris">${esc(OBJ.find(o => o[0] === c.objectif)[1])}</p>`)
      + bloc('b-budgetc', 'Budget', `${radio('strat', 'camp', false, 'Budget de la campagne', 'Le budget est réparti automatiquement entre les ensembles.')}${radio('strat', 'ens', true, 'Budget de l’ensemble de publicités', 'Vous fixez un budget pour chaque ensemble : indispensable pour comparer deux publicités à dépense égale.')}`)
      + bloc('', 'Catégories de publicités spéciales', '<p class="gris">À déclarer si vos publicités concernent un crédit, un emploi, un logement, la politique ou un enjeu social.</p><p>Aucune catégorie déclarée</p>'),
    ens: ({ ens: e, camp: c }) => { const j = jours(e), n = nombre(e.budget); return bloc('b-nom', 'Nom de l’ensemble de publicités', champ('ens', 'nom', '', e.nom, 'aria-label="Nom de l’ensemble de publicités"'))
      + bloc('', 'Conversion', `<p class="gris">Lieu de la conversion</p><p><b>Site web</b></p>${c.objectif === 'Ventes' ? '<p class="gris">Objectif de performance</p><p>Maximiser le nombre de conversions : <b>Achat</b></p>' : `<p class="gris">Objectif de performance</p><p>${esc(RES[c.objectif])}</p>`}`)
      + bloc('b-budget', 'Budget et calendrier', `<div class="cote"><label class="champ">Budget<select data-ens="mode"><option value="quotidien" ${e.mode === 'quotidien' ? 'selected' : ''}>Budget quotidien</option><option value="global" ${e.mode === 'global' ? 'selected' : ''}>Budget global</option></select></label><label class="champ euro">Montant<input data-ens="budget" inputmode="decimal" value="${esc(String(e.budget).replace('.', ','))}"><i>€ EUR</i></label></div><div class="cote"><label class="champ">Date de début<input type="date" data-ens="debut" value="${e.debut}"></label><div class="champ"><label class="case"><input type="checkbox" data-fin ${e.fin ? 'checked' : ''}>Définir une date de fin</label>${e.fin ? `<input type="date" data-ens="fin" value="${e.fin}" aria-label="Date de fin">` : ''}</div></div><p class="total"></p>`)
      + bloc('b-audience', 'Audience', `<h4>Lieux</h4>${puces('lieux', e.lieux)}<label class="champ court">Âge minimum<select data-ens="age">${[18, 25, 30, 35, 45].map(a => `<option ${a === +e.age ? 'selected' : ''}>${a}</option>`).join('')}</select></label><h4>Ciblage détaillé</h4><p class="gris">Incluez les personnes qui correspondent à ces centres d’intérêt. L’outil peut élargir l’audience s’il pense obtenir de meilleurs résultats.</p>${puces('interets', e.interets)}`)
      + bloc('b-place', 'Placements', `${radio('auto', 'oui', e.auto, 'Placements Advantage+ (recommandé)', 'La diffusion est répartie entre Facebook, Instagram, Messenger et des applications partenaires.')}${radio('auto', 'non', !e.auto, 'Placements manuels', 'Vous choisissez où votre publicité apparaît.')}${e.auto ? '' : `<div class="plats">${PLATEFORMES.map(p => `<label class="case"><input type="checkbox" data-plat="${p}" ${e.plateformes.includes(p) ? 'checked' : ''}>${p}</label>`).join('')}</div>`}`)
      + bloc('', 'Bénéficiaire et payeur', '<p class="gris">Ces noms sont visibles par le public dans l’Union européenne.</p><p>Brumelle</p>') + (j && n > 0 ? '' : ''); },
    pub: ({ pub: p }) => bloc('b-nom', 'Nom de la publicité', champ('pub', 'nom', '', p.nom, 'aria-label="Nom de la publicité"'))
      + bloc('', 'Identité', '<div class="cote"><p><span class="gris">Page Facebook</span><br><b>Brumelle</b></p><p><span class="gris">Compte Instagram</span><br><b>brumelle.infusions</b></p></div>')
      + bloc('b-format', 'Configuration de la publicité', `<p>Créer une publicité</p>${radio('format', 'unique', p.format === 'unique', 'Image ou vidéo unique', 'Une image ou une vidéo, ou un diaporama.')}${radio('format', 'carrousel', p.format === 'carrousel', 'Carrousel', 'Deux images ou vidéos déroulantes ou plus.')}`)
      + bloc('b-contenu', 'Contenu publicitaire', `<h4>Contenu multimédia</h4>${p.media ? `<div class="mini"><span class="vign">${MEDIAS[p.media].svg}</span><p><b>${MEDIAS[p.media].nom}</b><br><span class="gris">${MEDIAS[p.media].type}, ${MEDIAS[p.media].info}</span></p><button class="b" data-a="media">Remplacer</button></div>` : `<button class="b" data-a="media">${ico(I.plus, 15)}Ajouter un contenu multimédia</button>`}
        <label class="champ">Texte principal<textarea data-pub="texte" rows="4" placeholder="Dites aux internautes de quoi parle votre publicité">${esc(p.texte)}</textarea></label>${champ('pub', 'titre', 'Titre <small>facultatif</small>', p.titre, 'placeholder="Écrivez un titre court"')}<label class="champ court">Call to action<select data-pub="cta">${CTA.map(x => `<option ${x === p.cta ? 'selected' : ''}>${x}</option>`).join('')}</select></label>`)
      + bloc('b-dest', 'Destination', champ('pub', 'url', 'URL du site web', p.url, `placeholder="${SITE}/page"`))
  };
  const APER = { fil: 'Fil Instagram', story: 'Stories Instagram' };
  function vue(p) {
    const m = MEDIAS[p.media], img = m ? m.svg + (m.type === 'Vidéo' ? `<i class="lire">${ico(I.play, 20)}</i>` : '') : '<span class="vide">Votre image ou vidéo</span>', qui = '<div class="qui"><i>B</i><p><b>brumelle.infusions</b><small>Sponsorisé</small></p></div>', cta = `<div class="cta">${esc(p.cta)}<span>›</span></div>`;
    return apercu === 'story' ? `<div class="tel story"><div class="img">${img}</div><div class="barre"></div>${qui}<p class="lg">${esc(p.texte)}</p>${cta}</div>` : `<div class="tel">${qui}<div class="img">${img}</div>${cta}<div class="react">${ico(I.coeur, 19)}${ico(I.bulle, 19)}${ico(I.envoi, 19)}</div><p class="lg"><b>brumelle.infusions</b> ${esc(p.texte || 'Votre texte principal')}</p></div>`;
  }
  function cote() {
    const E = S.edit, e = E.ens;
    if (E.niveau === 'pub') return `<section class="bloc apercu"><header><h3>Aperçu de la publicité</h3><select data-apercu aria-label="Emplacement de l’aperçu">${Object.entries(APER).map(([k, t]) => `<option value="${k}" ${k === apercu ? 'selected' : ''}>${t}</option>`).join('')}</select></header>${vue(E.pub)}</section>`;
    if (E.niveau === 'ens') { const large = e.lieux.includes('Monde entier') || !e.interets.length ? 3 : e.lieux.every(l => ['Strasbourg', 'Grand Est'].includes(l)) ? 1 : 2; return `<section class="bloc"><h3>Définition de l’audience</h3><div class="jauge" style="--n:${large * 33 - 17}%"><i></i></div><p>${['', 'Votre audience est <b>étroite</b> : la diffusion peut être limitée.', 'Votre audience est <b>définie</b>.', 'Votre audience est <b>très large</b>.'][large]}</p><p class="gris">Lieux : ${esc(e.lieux.join(', ') || 'aucun')}<br>Âge : ${e.age} ans et plus<br>Intérêts : ${esc(e.interets.join(', ') || 'aucun')}<br>Placements : ${e.auto ? 'Advantage+' : esc(e.plateformes.join(', ') || 'aucun')}</p></section>`; }
    return '<section class="bloc"><h3>Votre campagne</h3><p>La campagne porte <b>l’objectif</b>.</p><p>L’ensemble porte l’audience, le budget et les dates.</p><p>La publicité porte l’image, le texte et le lien.</p></section>';
  }
  function editeur() {
    const E = S.edit, k = E.niveau, P = alerte ? problemes(E) : [];
    return `<aside class="arbre" aria-label="Structure">${['camp', 'ens', 'pub'].map((n, i) => `<button style="--r:${i}" data-a="aller" data-v="${n}" class="${n === k ? 'oui' : ''}">${ico(I[n], 16)}<span>${esc(E[n].nom || `Nouve${n === 'ens' ? 'l' : 'lle'} ${NOMS[n].toLowerCase()}`)}</span></button>`).join('')}</aside>
    <section class="edit"><header class="fil">${ico(I[k], 16)}<b>${NOMS[k]}</b><span></span><span class="dif"><i class="g"></i>${E.neuf ? 'En brouillon' : 'Modifications non publiées'}</span></header>
    <div class="deux" data-defil><div class="form">${P.length ? `<div class="alerte" role="alert">${ico(I.alerte)}<div><b>À corriger avant la publication</b>${P.map(([n, t]) => `<p>${t} <button class="lien" data-a="aller" data-v="${n}">Corriger</button></p>`).join('')}</div></div>` : ''}${FORMS[k](E)}</div><div class="cotep">${cote()}</div></div>
    <footer><button class="b" data-a="fermer">Fermer</button><small>${E.neuf ? 'Toutes les modifications sont enregistrées dans le brouillon' : ''}</small><span></span>${k === 'camp' ? '' : '<button class="b" data-a="retour">Retour</button>'}${k === 'pub' ? '' : `<button class="${E.neuf ? 'bleu' : 'b'}" data-a="suivant">Suivant</button>`}${k === 'pub' || !E.neuf ? '<button class="vert" data-a="publier">Publier</button>' : ''}</footer></section>`;
  }
  const MOD = {
    creer: () => ['Créer une campagne', `<p class="gris">Type d’achat</p><p><b>Enchères</b></p><h4>Choisir un objectif de campagne</h4><div class="objs"><div>${OBJ.map(([o]) => `<label class="opt"><input type="radio" name="obj" data-obj="${o}" ${V().obj === o ? 'checked' : ''}><span><b>${o}</b></span></label>`).join('')}</div><div class="expl">${(o => o ? `<h4>${o[0]}</h4><p>${o[1]}</p><p class="gris">Convient pour :<br>${o[2]}</p>` : '<p class="gris">Votre objectif est le but que vous voulez atteindre avec vos publicités. Choisissez-en un pour lire sa description.</p>')(OBJ.find(o => o[0] === V().obj))}</div></div>`, `<button class="vert" data-a="continuer" ${V().obj ? '' : 'disabled'}>Continuer</button>`],
    media: () => ['Sélectionner un contenu multimédia', `<div class="medias">${Object.entries(MEDIAS).map(([k, m]) => `<button data-a="prendre" data-v="${k}" aria-pressed="${S.edit.pub.media === k}"><span class="vign">${m.svg}${m.type === 'Vidéo' ? `<i class="lire">${ico(I.play, 14)}</i>` : ''}</span><b>${m.nom}</b><small>${m.type}, ${m.info}</small></button>`).join('')}</div>`, ''],
    copie: () => { const id = S.coches[0], n = V().niveau; return [`Dupliquer ${n === 'campagnes' ? 'la campagne' : n === 'ensembles' ? 'l’ensemble de publicités' : 'la publicité'}`, `<p><b>${esc(lignes().find(l => l.id === id)?.nom)}</b></p>${n === 'campagnes' ? '' : `<p class="gris">Emplacement de la copie</p><label class="opt"><input type="radio" checked name="ou"><span><b>${n === 'ensembles' ? 'Campagne d’origine' : 'Ensemble de publicités d’origine'}</b>${n === 'publicites' ? 'La copie partagera le budget de cet ensemble.' : 'La copie aura son propre budget.'}</span></label>`}<p>Nombre de copies : <b>1</b></p>`, '<button class="vert" data-a="copier">Dupliquer</button>']; }
  };
  const fenetre = () => { const [t, c, f] = MOD[modale](); return `<div class="voile"><div class="dlg" role="dialog" aria-label="${t}"><header><h2>${t}</h2><button class="b ic" data-a="annuler" aria-label="Fermer la fenêtre">${ico(I.croix, 15)}</button></header><div>${c}</div><footer><button class="b" data-a="annuler">Annuler</button>${f}</footer></div></div>`; };

  function vif() { // aperçu, noms et total, sans repeindre les champs
    const E = S.edit; if (!E || V().ecran !== 'edit') return;
    const c = q('.cotep'); if (c && E.niveau === 'pub') c.querySelector('.tel').outerHTML = vue(E.pub);
    const t = q('.arbre .oui span'); if (t) t.textContent = E[E.niveau].nom || '…';
    const e = E.ens, n = nombre(e.budget), j = jours(e), z = q('.total'); if (z) z.innerHTML = !(n > 0) ? '' : e.mode === 'global' ? (j ? `Vous dépenserez au plus <b>${euros(n)}</b> en ${j} jour${j > 1 ? 's' : ''}.` : 'Un budget global demande une date de fin.') : j > 0 ? `${euros(n)} par jour pendant ${j} jour${j > 1 ? 's' : ''} : <b>${euros(n * j)} au plus</b>.` : `<b>Sans date de fin</b>, la publicité dépense ${euros(n)} par jour jusqu’à ce que quelqu’un l’arrête.`;
  }
  function peindre(focus) {
    const cle = V().ecran + (S.edit?.niveau || '') + V().niveau, meme = app.dataset.cle === cle, y = q('[data-defil]')?.scrollTop || 0; app.dataset.cle = cle;
    app.innerHTML = `<div class="barre-haut"><b class="marque"><i></i>Gestionnaire de publicités</b><span></span><button class="b ic" data-a="indispo" aria-label="Aide">?</button><i class="mono">B</i></div><div class="corps">${V().ecran === 'edit' && S.edit ? editeur() : liste()}</div>${modale ? fenetre() : ''}`;
    vif(); if (meme) { const d = q('[data-defil]'); if (d) d.scrollTop = y; } if (focus) { muet = true; q(focus)?.focus({ preventScroll: true }); muet = false; } if (pret) change();
  }

  // ----- Actions -----
  const cible = b => { if (b.dataset.v) S.coches = [b.dataset.v]; return S.coches[0]; };
  const nettoie = x => { const { stats, examen, id, camp: c, ens: e, ...r } = structuredClone(x); return r; };
  function editer(neuf, c, e, p, niveau) { S.edit = { neuf, niveau, camp: c, ens: e, pub: p }; alerte = false; V().ecran = 'edit'; }
  const A = {
    indispo: () => { dire('Non disponible dans la simulation'); return true; },
    niveau: b => { V().niveau = b.dataset.v; if (S.coches.length === 1) { if (b.dataset.v !== 'campagnes' && camp(S.coches[0])) V().camp = S.coches[0]; else if (b.dataset.v === 'publicites' && ens(S.coches[0])) V().ens = S.coches[0]; } if (b.dataset.v === 'campagnes') V().camp = V().ens = ''; if (b.dataset.v === 'ensembles') V().ens = ''; S.coches = []; S.tri = null; },
    tout: () => { V().camp = V().ens = ''; S.coches = []; }, ouvrir: b => { const n = V().niveau; if (n === 'campagnes') { V().camp = b.dataset.v; V().ens = ''; V().niveau = 'ensembles'; } else { V().ens = b.dataset.v; V().niveau = 'publicites'; } S.coches = []; S.tri = null; },
    tri: b => { const k = b.dataset.k; S.tri = S.tri?.k === k ? { k, sens: -S.tri.sens } : { k, sens: -1 }; },
    inter: b => { const x = camp(b.dataset.v) || ens(b.dataset.v) || pub(b.dataset.v); x.actif = !x.actif; dire(`${x.nom} : ${x.actif ? 'activé' : 'désactivé'}`); },
    creer: () => { if (S.edit?.neuf) { V().ecran = 'edit'; dire('Votre brouillon a été rouvert.'); } else { V().obj = ''; modale = 'creer'; } }, reprendre: () => { V().ecran = 'edit'; },
    continuer: () => { modale = ''; editer(true, { nom: '', objectif: V().obj, actif: true }, { ...ensVide(), debut: S.aujourdhui }, pubVide(), 'camp'); },
    annuler: () => { modale = ''; }, media: () => { modale = 'media'; }, prendre: b => { S.edit.pub.media = b.dataset.v; modale = ''; },
    dupliquer: b => { if (S.edit?.neuf) { dire('Terminez ou publiez d’abord votre brouillon.'); return true; } cible(b); modale = 'copie'; },
    copier: () => {
      const id = S.coches[0], n = V().niveau, cop = x => ({ ...nettoie(x), nom: x.nom + ' – Copie', actif: true }); modale = '';
      if (n === 'campagnes') { const e = ensDe(id)[0], p = pubsDe(e.id)[0]; editer(true, cop(camp(id)), nettoie(e), nettoie(p), 'camp'); }
      else if (n === 'ensembles') { const e = ens(id); editer(true, structuredClone(camp(e.camp)), cop(e), nettoie(pubsDe(id)[0] || pubVide()), 'ens'); }
      else { const p = pub(id), e = ens(p.ens); editer(true, structuredClone(camp(e.camp)), structuredClone(e), cop(p), 'pub'); }
      dire('Copie créée en brouillon');
    },
    modifier: b => { if (S.edit?.neuf) { dire('Terminez ou publiez d’abord votre brouillon.'); return true; } const id = cible(b), n = V().niveau, e = n === 'campagnes' ? ensDe(id)[0] : n === 'ensembles' ? ens(id) : ens(pub(id).ens), p = n === 'publicites' ? pub(id) : pubsDe(e.id)[0]; editer(false, structuredClone(camp(e.camp)), structuredClone(e), structuredClone(p), NIV[n][2]); },
    aller: b => { S.edit.niveau = b.dataset.v; }, suivant: () => { S.edit.niveau = S.edit.niveau === 'camp' ? 'ens' : 'pub'; }, retour: () => { S.edit.niveau = S.edit.niveau === 'pub' ? 'ens' : 'camp'; },
    fermer: () => { if (!S.edit.neuf) { S.edit = null; dire('Modifications abandonnées'); } else dire('Brouillon enregistré'); V().ecran = ''; },
    oter: b => { const k = b.dataset.k; S.edit.ens[k] = S.edit.ens[k].filter(x => x !== b.dataset.v); }, ajouter: b => { const k = b.dataset.k; S.edit.ens[k].push(b.dataset.v); peindre(`[data-cherche=${k}]`); return true; },
    publier: () => {
      const E = S.edit; if (problemes(E).length) { alerte = true; peindre(); q('.alerte')?.scrollIntoView({ block: 'nearest' }); return true; }
      const { camp: c, ens: e, pub: p } = E; e.budget = nombre(e.budget); for (const x of [c, e, p]) x.nom = x.nom.trim();
      const mettre = (l, x, pre) => { const i = l.findIndex(y => y.id === x.id); if (x.id && i >= 0) l[i] = x; else { x.id = pre + S.n++; x.examen = true; l.unshift(x); } return x.id; };
      e.camp = mettre(S.campagnes, c, 'nc'); p.ens = mettre(S.ensembles, e, 'ne'); mettre(S.pubs, p, 'np');
      dire(E.neuf ? 'Publicité envoyée. Elle est en cours d’examen.' : 'Modifications publiées'); S.edit = null; S.coches = []; S.tri = null; V().ecran = ''; if (E.neuf) { V().niveau = E.niveau === 'pub' && V().niveau !== 'campagnes' ? V().niveau : 'campagnes'; }
    }
  };
  app.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a]'); if (!ev.target.closest('.cherche')) app.querySelectorAll('.sugg').forEach(s => { s.hidden = true; });
    if (!b || b.disabled) return; ev.stopPropagation(); if (A[b.dataset.a](b) === true) return; peindre();
  });
  const proposer = i => { const k = i.dataset.cherche, L = (k === 'lieux' ? LIEUX : INTERETS).filter(x => !S.edit.ens[k].includes(x) && sansAccent(x).includes(sansAccent(i.value))), z = i.nextElementSibling; z.hidden = false; z.innerHTML = L.map(x => `<button data-a="ajouter" data-k="${k}" data-v="${esc(x)}">${esc(x)}<small>${k === 'lieux' ? 'Lieu' : 'Centre d’intérêt'}</small></button>`).join('') || '<p>Aucun résultat</p>'; };
  app.addEventListener('pointerup', ev => { if (ev.target.dataset?.cherche) proposer(ev.target); });
  app.addEventListener('focusin', ev => { if (!muet && ev.target.dataset?.cherche) proposer(ev.target); });
  app.addEventListener('input', ev => {
    const t = ev.target, d = t.dataset, E = S.edit; if (d.cherche) return proposer(t); if (!E || t.type === 'date' || t.matches('select')) return;
    for (const n of ['camp', 'ens', 'pub']) if (d[n]) { E[n][d[n]] = t.value; vif(); change(); }
  });
  app.addEventListener('change', ev => {
    const t = ev.target, d = t.dataset, E = S.edit;
    if (d.coche) { S.coches = t.checked ? [...S.coches, d.coche] : S.coches.filter(x => x !== d.coche); return peindre(`[data-coche="${d.coche}"]`); }
    if (d.obj) { V().obj = d.obj; return peindre(`[data-obj="${d.obj}"]`); }
    if ('apercu' in d) { apercu = t.value; return peindre('[data-apercu]'); }
    if (!E) return;
    if (t.matches('select') || t.type === 'date') { for (const n of ['camp', 'ens', 'pub']) if (d[n]) { if (t.type === 'date' && !t.value) return; E[n][d[n]] = d[n] === 'age' ? +t.value : t.value; if (t.type === 'date') { vif(); return change(); } return peindre(`[data-${n}=${d[n]}]`); } }
    if ('fin' in d) { E.ens.fin = t.checked ? E.ens.debut : ''; return peindre('[data-fin]'); }
    if (d.plat) { E.ens.plateformes = PLATEFORMES.filter(p => p === d.plat ? t.checked : E.ens.plateformes.includes(p)); return peindre(`[data-plat="${d.plat}"]`); }
    if (d.r === 'auto') { E.ens.auto = t.value === 'oui'; if (E.ens.auto) E.ens.plateformes = [...PLATEFORMES]; return peindre(`[name=auto][value=${t.value}]`); }
    if (d.r === 'format' && t.value !== 'unique' || d.r === 'strat' && t.value !== 'ens') { dire('Ce réglage n’est pas disponible dans la simulation'); return peindre(); }
  });
  app.addEventListener('keydown', ev => { if (ev.key === 'Escape') { if (modale) { modale = ''; peindre(); } else app.querySelectorAll('.sugg').forEach(s => { s.hidden = true; }); } });
  peindre(); pret = true;
  return { etat: () => S, detruire() { clearTimeout(minuteur); } };
}

export default { id: 'meta', nom: 'Meta Ads', donnees: depart, monter, tutoriels, missions };

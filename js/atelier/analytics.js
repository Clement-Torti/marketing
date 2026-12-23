// Mesure d'audience, sur le modèle de Google Analytics
import { esc, ico, racine, euros, sansAccent } from './base.js';
import { HIER, AUJ, DEBUT, jour, court, plage, avant, trafic, pages, serie, seriePage, somme } from './analytics-donnees.js';
import { tutoriels, missions } from './analytics-tutos.js';

const I = {
  maison: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', rapports: ['M4 4h16v16H4z', 'M8 16v-5M12 16V8M16 16v-3'], explorer: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M15 9l-2 4-4 2 2-4z'], pub: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0'], admin: ['M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0', 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2'],
  loupe: ['M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0', 'M20 20l-4-4'], bas: 'M6 9l6 6 6-6', droite: 'M9 6l6 6-6 6', gauche: 'M15 6l-6 6 6 6', plus: 'M12 5v14M5 12h14', partage: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', courbe: 'M4 17l5-6 4 3 7-8', crayon: 'M4 20l1-4L16 5l3 3L8 19z', aide: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .8-1 1.7M12 17h.01'], cloche: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4'
};
const COUL = ['#1a73e8', '#7b1fa2', '#12a4af', '#e8710a', '#1e8e3e', '#c2185b', '#5f6368', '#a56a00'];
const nb = n => Math.round(n).toLocaleString('fr-FR'), dec = n => (Number.isFinite(n) ? n : 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), pc = n => dec(n) + ' %';
const duree = s => { s = Math.round(s || 0); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`; };
// Colonne : clé, nom, calcul, affichage, précision ; le dernier champ vaut 1 si les lignes s'additionnent
const RAPPORTS = {
  trafic: { titre: 'Acquisition de trafic', dim: 'Groupe de canaux par défaut pour la session', quoi: 'Sessions', lire: trafic, serie: (p, k) => serie(p, k), cle: 'ses',
    cols: [['ses', 'Sessions', o => o.ses, nb, '', 1], ['eng', 'Sessions avec engagement', o => o.eng, nb, '', 1], ['taux', 'Taux d’engagement', o => o.eng / o.ses * 100, pc], ['duree', 'Durée d’engagement moyenne par session', o => o.sec / o.ses, duree], ['evt', 'Nombre d’événements', o => o.evt, nb, 'Tous les événements', 1], ['cles', 'Événements clés', o => o.ach, dec, 'purchase', 1], ['tcles', 'Taux d’événements clés de la session', o => o.ach / o.ses * 100, pc, 'purchase'], ['ca', 'Total des revenus', o => o.ca, euros, '', 1]] },
  pages: { titre: 'Pages et écrans', dim: 'Chemin de la page et classe de l’écran', quoi: 'Vues', lire: pages, serie: seriePage, cle: 'vues',
    cols: [['vues', 'Vues', o => o.vues, nb, '', 1], ['uti', 'Utilisateurs actifs', o => o.uti, nb], ['vpu', 'Vues par utilisateur actif', o => o.vues / o.uti, dec], ['duree', 'Durée d’engagement moyenne par utilisateur actif', o => o.sec / o.uti, duree], ['evt', 'Nombre d’événements', o => o.evt, nb, 'Tous les événements', 1], ['cles', 'Événements clés', o => o.ach, dec, 'purchase', 1]] }
};
const NAV = [['', 'Instantané des rapports'], ['', 'Temps réel'], ['titre', 'Cycle de vie'], ['Acquisition', [['', 'Vue d’ensemble'], ['', 'Acquisition d’utilisateurs'], ['trafic', 'Acquisition de trafic']]], ['Engagement', [['', 'Vue d’ensemble'], ['', 'Événements'], ['pages', 'Pages et écrans'], ['', 'Page de destination']]], ['Monétisation', [['', 'Vue d’ensemble'], ['', 'Achats d’e-commerce'], ['', 'Parcours de paiement']]], ['', 'Fidélisation'], ['titre', 'Utilisateur'], ['Attributs utilisateur', [['', 'Vue d’ensemble']]], ['Technologie', [['', 'Vue d’ensemble']]]];
const PRESET = [['Aujourd’hui', AUJ, AUJ], ['Hier', HIER, HIER], ['7 derniers jours', jour(HIER, -6), HIER], ['28 derniers jours', jour(HIER, -27), HIER], ['30 derniers jours', jour(HIER, -29), HIER], ['Mois dernier', '2027-04-01', '2027-04-30'], ['90 derniers jours', jour(HIER, -89), HIER], ['Cette année', DEBUT, HIER]];
const nomPeriode = p => PRESET.find(x => x[1] === p.du && x[2] === p.au)?.[0] || 'Personnalisé';
const LONG = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const decale = (m, n) => { const [a, b] = m.split('-').map(Number); return new Date(Date.UTC(a, b - 1 + n, 1)).toISOString().slice(0, 7); };
const actifs = o => o.ses * .83;

export const depart = () => ({ periode: { du: jour(HIER, -27), au: HIER }, compare: '', vue: { page: 'accueil' }, tri: {}, traces: {}, coches: {}, vus: [] });

async function monter(el, S, { change }) {
  const app = await racine(el, 'analytics'), ouverts = {}; let cherche = '', panneau = null, minuteur;
  const dire = t => { app.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; app.append(d); clearTimeout(minuteur); minuteur = setTimeout(() => d.remove(), 3800); };
  const prec = () => S.compare && avant(S.periode, S.compare), varie = (a, b) => b ? (a - b) / b * 100 : NaN;
  const fleche = v => !Number.isFinite(v) ? '<em>–</em>' : `<em class="${v >= 0 ? 'h' : 'b'}">${v >= 0 ? '↑' : '↓'} ${dec(Math.abs(v))} %</em>`;

  // Une courbe par ligne ; la période de comparaison est en pointillés
  function courbes(L, W = 620, H = 190) {
    const P = S.periode, C = prec(), n = L[0].v.length, X = i => n < 2 ? 30 : 8 + i * (W - 52) / (n - 1), M = Math.max(4, ...L.flatMap(l => [...l.v, ...(l.c || [])])), pas = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500].find(x => x * 4 >= M) || Math.ceil(M / 4), Y = v => H - 22 - v / (pas * 4) * (H - 34), saut = Math.max(1, Math.ceil(n / 7));
    const tracer = (v, c, d) => `<polyline fill="none" stroke="${c}" stroke-width="2.2" ${d ? 'stroke-dasharray="4 4" opacity=".75"' : ''} points="${v.slice(0, n).map((y, i) => `${X(i).toFixed(1)},${Y(y).toFixed(1)}`).join(' ')}"/>`;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution par jour, ${plage(P)}">${[0, 1, 2, 3, 4].map(i => `<path d="M0 ${Y(i * pas)}H${W - 34}" stroke="#e8eaed"/><text x="${W - 28}" y="${Y(i * pas) + 4}">${nb(i * pas)}</text>`).join('')}${L.map(l => (l.c ? tracer(l.c, l.k, 1) : '') + tracer(l.v, l.k)).join('')}${Array.from({ length: Math.ceil(n / saut) }, (_, i) => i * saut).map(i => `<text x="${X(i)}" y="${H - 4}" text-anchor="${i ? 'middle' : 'start'}">${court(jour(P.du, i))}</text>`).join('')}</svg>${L[0].c ? `<p class="leg2"><i></i>${plage(P)}<i class="p"></i>${plage(C)}</p>` : ''}`;
  }

  function accueil() {
    const t = somme(trafic(S.periode)), c = S.compare && somme(trafic(prec())), M = [['Utilisateurs actifs', nb, actifs], ['Nombre d’événements', nb, o => o.evt], ['Événements clés', nb, o => o.ach], ['Total des revenus', euros, o => o.ca]], u = p => serie(p).map(x => x * .83);
    return `<h1>Accueil</h1><div class="grille"><section class="carte"><div class="mets">${M.map(([n, f, v], i) => `<div class="${i ? '' : 'oui'}"><span>${n}</span><b>${f(v(t))}</b>${c ? fleche(varie(v(t), v(c))) : ''}</div>`).join('')}</div>${courbes([{ k: COUL[0], v: u(S.periode), c: S.compare && u(prec()) }], 640, 200)}<footer><button class="per" data-a="dates">${nomPeriode(S.periode)} ▾</button></footer></section>
      <section class="carte"><h3>Utilisateurs actifs au cours des 30 dernières minutes</h3><b class="gros">4</b><p class="gris">Utilisateurs actifs par minute</p><div class="barres">${[...'0100121001102100011210101'].map(h => `<i style="height:${h * 22 + 2}px"></i>`).join('')}</div><footer><button class="lien" data-a="indispo">Afficher les données en temps réel</button></footer></section></div>
      <h2>Récemment consultés</h2><div class="recents">${(S.vus.length ? S.vus : ['trafic', 'pages']).map(k => `<button class="carte" data-a="page" data-v="${k}">${ico(I.rapports, 20)}<b>${RAPPORTS[k].titre}</b><small>Rapport</small></button>`).join('')}</div>`;
  }

  function rapport() {
    const pg = S.vue.page, r = RAPPORTS[pg], tri = S.tri[pg] || { k: r.cle, sens: -1 }, C = prec(), A = r.lire(S.periode), B = C ? r.lire(C) : null, col = r.cols.find(c => c[0] === tri.k), coches = S.coches[pg] || [], traces = S.traces[pg]?.length ? S.traces[pg] : null, nbc = r.cols.length;
    const rang = A.map((o, i) => ({ o, b: B?.[i], i })).filter(x => (x.o[r.cle] || x.b?.[r.cle]) && (!cherche || sansAccent(x.o.nom).includes(sansAccent(cherche)))).sort((x, y) => ((col[2](x.o) || 0) - (col[2](y.o) || 0)) * tri.sens || x.i - y.i);
    const top = A.map((o, i) => ({ o, i })).sort((x, y) => y.o[r.cle] - x.o[r.cle]).filter(x => traces ? traces.includes(x.o.nom) : x.o[r.cle]).slice(0, 5), max = Math.max(1, ...top.map(x => x.o[r.cle])), tA = somme(A), tB = B && somme(B);
    if (pg === 'pages') { tA.uti = Math.round(actifs(somme(trafic(S.periode)))); if (tB) tB.uti = Math.round(actifs(somme(trafic(C)))); }
    const tete = c => { const t = tri.k === c[0], f = tri.sens < 0 ? '↓' : '↑'; return `<th class="n ${t ? 'trie' : ''}" ${t ? `aria-sort="${tri.sens < 0 ? 'descending' : 'ascending'}"` : ''}><button data-a="tri" data-k="${c[0]}">${t ? `<b>${f}</b> ` : ''}${c[1]}</button>${c[4] ? `<small>${c[4]}</small>` : ''}</th>`; };
    const cases = (o, t) => r.cols.map(c => `<td class="n">${c[3](c[2](o))}${!B && c[5] && c[2](t) ? ` <small>(${dec(c[2](o) / c[2](t) * 100)} %)</small>` : ''}</td>`).join('');
    const ligne = (x, j) => { const n = esc(x.o.nom), tete = `<td class="ck"><input type="checkbox" data-coche="${n}" ${coches.includes(x.o.nom) ? 'checked' : ''} aria-label="Sélectionner ${n}"></td><td><span class="no">${j + 1}</span>${n}</td>`;
      return B ? `<tr class="tg" data-l="${n}">${tete}<td colspan="${nbc}"></td></tr><tr><td></td><td class="ss">${plage(S.periode)}</td>${cases(x.o)}</tr><tr><td></td><td class="ss">${plage(C)}</td>${cases(x.b)}</tr><tr class="var"><td></td><td class="ss">Variation en %</td>${r.cols.map(c => `<td class="n">${fleche(varie(c[2](x.o), c[2](x.b)))}</td>`).join('')}</tr>` : `<tr data-l="${n}">${tete}${cases(x.o, tA)}</tr>`; };
    return `<div class="rtete"><h1>${r.titre}</h1><button class="date" data-a="dates"><span>${nomPeriode(S.periode)}</span><b>${plage(S.periode)}</b>${C ? `<small>Comparer : ${plage(C)}</small>` : ''}${ico(I.bas, 14)}</button></div>
      <div class="rbarre"><button data-a="indispo">Ajouter un filtre ${ico(I.plus, 14)}</button><span></span>${[['crayon', 'Personnaliser le rapport'], ['partage', 'Partager ce rapport'], ['courbe', 'Insights']].map(([i, n]) => `<button class="ic" data-a="indispo" title="${n}" aria-label="${n}">${ico(I[i], 18)}</button>`).join('')}</div>
      <div class="graphes"><section class="carte g1"><h3>${r.quoi} par ${r.dim} au fil du temps</h3>${top.length ? courbes(top.map(x => ({ k: COUL[x.i], v: r.serie(S.periode, x.i), c: C && top.length < 3 && r.serie(C, x.i) }))) : ''}<p class="leg">${top.map(x => `<span><i style="background:${COUL[x.i]}"></i>${esc(x.o.nom)}</span>`).join('')}</p></section>
      <section class="carte g2"><h3>${r.quoi} par ${r.dim}</h3>${top.map(x => `<div class="hb"><span>${esc(x.o.nom)}</span><i><u style="width:${x.o[r.cle] / max * 100}%;background:${COUL[x.i]}"></u></i><b>${nb(x.o[r.cle])}</b></div>`).join('')}</section></div>
      <section class="carte tableau"><div class="tbarre"><button class="tracer" data-a="tracer" ${coches.length ? '' : 'disabled'}>${ico(I.courbe, 16)}Tracer les lignes</button><label class="rech">${ico(I.loupe, 15)}<input type="search" value="${esc(cherche)}" placeholder="Rechercher…" aria-label="Rechercher dans le tableau"></label><span></span><small>Lignes par page : 10 &nbsp; ${rang.length ? 1 : 0}-${rang.length} sur ${rang.length}</small></div>
      <table><thead><tr><th class="ck"></th><th class="dim">${r.dim}</th>${r.cols.map(tete).join('')}</tr></thead><tbody>
        <tr class="total"><td></td><td>Total</td>${r.cols.map(c => { const v = c[2](tA); return `<td class="n"><b>${c[3](v)}</b>${B ? `<small>contre ${c[3](c[2](tB))}</small>${fleche(varie(v, c[2](tB)))}` : `<small>${c[5] || c[0] === 'uti' ? '100 % du total' : 'Moyenne'}</small>`}</td>`; }).join('')}</tr>
        ${rang.map(ligne).join('') || `<tr><td class="rien" colspan="${nbc + 2}">Aucune donnée disponible</td></tr>`}</tbody></table></section>`;
  }

  // ----- Choix des dates -----
  function dates() {
    const p = panneau, mois = d => { const [a, b] = d.split('-').map(Number), n = new Date(Date.UTC(a, b, 0)).getUTCDate(), v = (new Date(Date.UTC(a, b - 1, 1)).getUTCDay() + 6) % 7; return `<div class="mois"><p>${LONG[b - 1]} ${a}</p><div class="js">${[...'LMMJVSD'].map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(v)}${Array.from({ length: n }, (_, i) => { const j = `${d}-${String(i + 1).padStart(2, '0')}`; return `<button type="button" data-j="${j}" ${j > AUJ ? 'disabled' : ''} class="${j === p.du || j === p.au ? 'bout' : j > p.du && j < p.au ? 'dans' : ''}" aria-label="${court(j)} ${a}">${i + 1}</button>`; }).join('')}</div></div>`; };
    return `<div class="voile2" data-a="datesnon"></div><form class="dates" role="dialog" aria-label="Période"><div class="pre">${PRESET.map(([n, a, b]) => `<button type="button" data-a="preset" data-du="${a}" data-au="${b}" class="${p.du === a && p.au === b ? 'oui' : ''}">${n}</button>`).join('')}<button type="button" class="${nomPeriode(p) === 'Personnalisé' ? 'oui' : ''}" data-a="perso">Personnalisé</button></div>
      <div class="cal"><div class="champs"><label>Date de début<input type="date" data-c="du" value="${p.du}" max="${AUJ}"></label><label>Date de fin<input type="date" data-c="au" value="${p.au}" max="${AUJ}"></label></div><div class="nav2"><button type="button" class="ic" data-a="mois" data-v="-1" aria-label="Mois précédent">${ico(I.gauche)}</button><button type="button" class="ic" data-a="mois" data-v="1" aria-label="Mois suivant">${ico(I.droite)}</button></div><div class="deux">${mois(decale(p.mois, -1))}${mois(p.mois)}</div></div>
      <footer><label class="inter"><input type="checkbox" role="switch" data-c="comparer" ${p.compare ? 'checked' : ''}><i></i>Comparer</label>${p.compare ? `<select data-c="mode" aria-label="Période de comparaison"><option value="precedente">Période précédente</option><option value="annee" ${p.compare === 'annee' ? 'selected' : ''}>Année précédente</option></select><small>${plage(avant(p, p.compare))}</small>` : ''}<span></span><button type="button" class="nu" data-a="datesnon">Annuler</button><button class="fort">Appliquer</button></footer></form>`;
  }

  function peindre(focus) {
    const d = app.querySelector('main'), p = S.vue.page, rap = p !== 'accueil', menu = rap || S.vue.nav, y = d && app.dataset.p === p ? d.scrollTop : 0; app.dataset.p = p;
    const rail = (i, n, a, v, oui) => `<button data-a="${a}" data-v="${v}" class="${oui ? 'oui' : ''}" title="${n}"><i>${ico(I[i], 20)}</i>${n}</button>`;
    app.innerHTML = `<header class="haut"><b class="marque"><i><u></u><u></u><u></u></i>Analytics</b><button class="prop" data-a="indispo"><small>Brumelle</small>Boutique en ligne ▾</button><button class="hrech" data-a="indispo">${ico(I.loupe, 16)}Essayez « Pages les plus vues »</button><span></span><button class="ic" data-a="indispo" aria-label="Notifications">${ico(I.cloche)}</button><button class="ic" data-a="indispo" aria-label="Aide">${ico(I.aide)}</button><i class="moi">B</i></header>
      <div class="corps"><nav class="rail">${rail('maison', 'Accueil', 'page', 'accueil', !menu)}${rail('rapports', 'Rapports', 'rapports', '', menu)}${rail('explorer', 'Explorer', 'indispo', '')}${rail('pub', 'Publicité', 'indispo', '')}<span></span>${rail('admin', 'Administration', 'indispo', '')}</nav>
      ${menu ? `<nav class="second">${NAV.map(([k, l]) => k === 'titre' ? `<p>${l}</p>` : Array.isArray(l) ? `<button class="pli" data-a="pli" data-v="${k}" aria-expanded="${!!ouverts[k]}">${ico(ouverts[k] ? I.bas : I.droite, 14)}${k}</button>${ouverts[k] ? l.map(([v, n]) => `<button class="s ${v && v === p ? 'oui' : ''}" data-a="${v ? 'page' : 'indispo'}" data-v="${v}">${n}</button>`).join('') : ''}` : `<button data-a="indispo">${l}</button>`).join('')}</nav>` : ''}
      <main>${rap ? rapport() : menu ? `<h1>Rapports</h1><section class="carte ouvrir">${ico(I.rapports, 34)}<p><b>Choisissez un rapport dans le menu de gauche.</b><br>Acquisition : d’où viennent les visiteurs. Engagement : ce qu’ils regardent.</p></section>` : accueil()}</main></div>${panneau ? dates() : ''}`;
    app.querySelector('main').scrollTop = y;
    if (focus) { const e = app.querySelector(focus); e?.focus({ preventScroll: true }); if (e?.type === 'search') e.setSelectionRange(e.value.length, e.value.length); }
    change();
  }
  const A = {
    indispo: () => { dire('Non disponible dans la simulation'); return true; },
    page: b => { const v = b.dataset.v; S.vue = { page: v }; cherche = ''; if (v !== 'accueil') { S.vus = [v, ...S.vus.filter(x => x !== v)]; ouverts[v === 'trafic' ? 'Acquisition' : 'Engagement'] = true; } },
    rapports: () => { if (S.vue.page === 'accueil') S.vue = { page: 'accueil', nav: true }; }, pli: b => { ouverts[b.dataset.v] = !ouverts[b.dataset.v]; },
    tri: b => { const pg = S.vue.page, k = b.dataset.k, t = S.tri[pg] || { k: RAPPORTS[pg].cle, sens: -1 }; S.tri[pg] = { k, sens: t.k === k ? -t.sens : -1 }; },
    tracer: () => { S.traces[S.vue.page] = [...S.coches[S.vue.page]]; peindre(); app.querySelector('main').scrollTop = 0; dire('Le graphique affiche les lignes sélectionnées'); return true; },
    dates: () => { panneau = { ...S.periode, compare: S.compare, mois: S.periode.au.slice(0, 7), debut: false }; }, datesnon: () => { panneau = null; }, perso: () => { panneau.debut = false; peindre('[data-c=du]'); return true; },
    preset: b => { Object.assign(panneau, { du: b.dataset.du, au: b.dataset.au, mois: b.dataset.au.slice(0, 7), debut: false }); }, mois: b => { const m = decale(panneau.mois, +b.dataset.v); if (m <= AUJ.slice(0, 7) && m > '2026-01') panneau.mois = m; }
  };
  app.addEventListener('click', ev => {
    const j = ev.target.closest('[data-j]')?.dataset.j;
    if (j) { const p = panneau; Object.assign(p, !p.debut || j < p.du ? { du: j, au: j, debut: true } : { au: j, debut: false }); return peindre(`[data-j="${j}"]`); }
    const b = ev.target.closest('[data-a]'); if (b && !b.disabled && A[b.dataset.a](b) !== true) peindre(b.dataset.a === 'tri' ? `[data-k=${b.dataset.k}]` : '');
  });
  app.addEventListener('change', ev => {
    const t = ev.target, c = t.dataset.c, pg = S.vue.page;
    if (t.dataset.coche) { const l = S.coches[pg] || []; S.coches[pg] = t.checked ? [...l, t.dataset.coche] : l.filter(x => x !== t.dataset.coche); if (!S.coches[pg].length) S.traces[pg] = []; return peindre(`[data-coche="${t.dataset.coche}"]`); }
    if (!panneau) return;
    if (c === 'comparer') panneau.compare = t.checked ? 'precedente' : '';
    else if (c === 'mode') panneau.compare = t.value;
    else if (/^2\d{3}-/.test(t.value)) { panneau[c] = t.value > AUJ ? AUJ : t.value; if (panneau.du > panneau.au) panneau[c === 'du' ? 'au' : 'du'] = panneau[c]; panneau.mois = panneau.au.slice(0, 7); } else return;
    peindre(`[data-c=${c}]`);
  });
  app.addEventListener('input', ev => { if (ev.target.type === 'search') { cherche = ev.target.value; peindre('[type=search]'); } });
  app.addEventListener('submit', ev => { ev.preventDefault(); if (!panneau) return; S.periode = { du: panneau.du, au: panneau.au }; S.compare = panneau.compare; panneau = null; peindre('.date'); });
  app.addEventListener('keydown', ev => { if (ev.key === 'Escape' && panneau) { panneau = null; peindre('.date'); } });
  if (S.vue.page !== 'accueil') ouverts[S.vue.page === 'trafic' ? 'Acquisition' : 'Engagement'] = true;
  peindre();
  return { etat: () => S, detruire() { clearTimeout(minuteur); } };
}

export default { id: 'analytics', nom: 'Google Analytics', donnees: depart, monter, tutoriels, missions };

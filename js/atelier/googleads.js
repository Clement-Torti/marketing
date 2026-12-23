// Régie publicitaire de recherche, sur le modèle de Google Ads
import { esc, ico, racine, euros } from './base.js';
import { SITE, TYPES, montrer, lireMots, bloque, somme, neuf, depart, TEST } from './googleads-donnees.js';
import { tutoriels, missions } from './googleads-tutos.js';

const I = {
  plus: 'M12 5v14M5 12h14', croix: 'M6 6l12 12M18 6L6 18', bas: 'M6 9l6 6 6-6', haut: 'M6 15l6-6 6 6', droite: 'M9 6l6 6-6 6', gauche: 'M15 6l-6 6 6 6', loupe: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14', 'M20 20l-4-4'], filtre: 'M4 6h16M7 12h10M10 18h4', colonnes: 'M4 4h4v16H4zM10 4h4v16h-4zM16 4h4v16h-4z', tele: 'M12 4v11M7 11l5 5 5-5M5 20h14', seg: 'M4 7h16M4 12h10M4 17h6', crayon: 'M4 20l1-4L16 5l3 3L8 19z', aide: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M9.5 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .8-1 1.700M12 17h.01'], cloche: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', menu: 'M4 7h16M4 12h16M4 17h16', agenda: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', actualiser: 'M20 12a8 8 0 1 1-2.500-5.800M20 4v4h-4',
  camp: 'M4 10v4l10 4V6zM18 9a4 4 0 0 1 0 6', obj: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18', 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8'], outils: 'M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-3 3-3-3z', factu: 'M4 6h16v12H4zM4 10h16', admin: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', 'M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2 2M16.400 16.400l2 2M18.400 5.600l-2 2M7.600 16.400l-2 2'],
  prix: 'M4 4h8l8 8-8 8-8-8zM8 8h.01', gens: ['M16 20v-1a4 4 0 0 0-8 0v1', 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7'], souris: 'M10 10l9 3-4 2-2 4zM5 5l2 2M10 3v3M3 10h3', tel: 'M8 3h8v18H8zM12 8v6M10 12l2 2 2-2', son: 'M4 10v4h3l4 4V6L7 10zM15 9l3-3M15 12h4M15 15l3 3', lieu: ['M12 21c5-6 7-8.500 7-11a7 7 0 0 0-14 0c0 2.500 2 5 7 11z', 'M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4'], coche: 'M6 12l4 4 8-8', alerte: ['M12 4l9 16H3z', 'M12 10v4M12 17h.01']
};
const OBJ = [['Ventes', 'Générer des ventes en ligne, via une application, par téléphone ou en magasin', I.prix], ['Leads', 'Attirer les leads et générer d’autres conversions en encourageant les clients à passer à l’action', I.gens], ['Trafic vers le site Web', 'Attirer les bonnes personnes sur votre site Web', I.souris], ['Promotion d’une application', 'Générer plus d’installations, d’engagement et de préinscriptions pour votre application', I.tel], ['Couverture, vues et engagements sur YouTube', 'Renforcer la notoriété et la considération de votre produit ou de votre marque', I.son], ['Promotions et visites en magasin', 'Attirer des visiteurs dans votre établissement', I.lieu], ['Créer une campagne sans aide', 'Vous choisirez ensuite une campagne', I.admin]];
const GENRES = [['Rechercher', 'Diffusez des annonces textuelles auprès de personnes qui cherchent votre produit sur Google.'], ['Performance Max', 'Touchez une audience sur tous les réseaux de Google avec une seule campagne automatisée.'], ['Shopping', 'Présentez vos produits avec une photo et un prix.'], ['Vidéo', 'Diffusez des vidéos sur YouTube.']];
const PAS = [['encheres', 'Enchères'], ['parametres', 'Paramètres de la campagne'], ['aimax', 'AI Max'], ['gen', 'Génération de mots clés et de composants'], ['mots', 'Mots clés et annonces'], ['budget', 'Budget'], ['verif', 'Vérification']];
const SUITE = { encheres: 'parametres', parametres: 'mots', aimax: 'mots', gen: 'mots', mots: 'budget', budget: 'verif' };
const RETOUR = { parametres: 'encheres', aimax: 'parametres', gen: 'parametres', mots: 'parametres', budget: 'mots', verif: 'budget' };
const LANGUES = ['Français', 'Anglais', 'Allemand', 'Espagnol', 'Italien'];
const ETATS = { actif: ['Éligible', 'v'], veille: ['En veille', 'g'], examen: ['En cours d’examen', 'v'], brouillon: ['Brouillon', 'g'] };
const nb = n => n.toLocaleString('fr-FR'), pc = n => Number.isFinite(n) ? n.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' %' : '–', eu = n => Number.isFinite(n) ? euros(n) : '–', nombre = v => parseFloat(String(v).replace(/\s|€/g, '').replace(',', '.'));
const MES = [['imp', 'Impr.', s => s.imp, nb], ['cl', 'Clics', s => s.cl, nb], ['ctr', 'CTR', s => s.cl / s.imp * 100, pc], ['cpc', 'CPC moy.', s => s.co / s.cl, eu], ['co', 'Coût', s => s.co, eu], ['cv', 'Conversions', s => s.cv, n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2 })], ['cpa', 'Coût/conv.', s => s.cv ? s.co / s.cv : 0, eu], ['tx', 'Taux de conv.', s => s.cl ? s.cv / s.cl * 100 : NaN, pc]];
const PLIS = [['Insights et rapports', [['', 'Insights'], ['termes', 'Termes de recherche'], ['', 'Quand et où les annonces ont été diffusées'], ['', 'Pages de destination'], ['', 'Éditeur de rapports']]], ['Campagnes', [['campagnes', 'Campagnes'], ['', 'Groupes d’annonces'], ['annonces', 'Annonces'], ['', 'Composants']]], ['Audiences, mots clés et contenu', [['', 'Audiences'], ['motscles', 'Mots clés de recherche'], ['', 'Contenu'], ['', 'Zones géographiques'], ['', 'Calendrier de diffusion']]], ['Historique des modifications', null]];

// Ce que l'écran de vérification signale : uniquement ce qui empêche la publication
export function problemes(B) {
  const l = [], v = x => String(x || '').trim();
  if (!v(B.nom)) l.push(['encheres', 'Indiquez un nom de campagne.']);
  if (B.zone === 'autre' && !v(B.autre)) l.push(['parametres', 'Indiquez une zone géographique.']);
  if (!lireMots(B.mots).length) l.push(['mots', 'Ajoutez des mots clés.']);
  if (!/^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v(B.url))) l.push(['mots', 'URL finale manquante ou non valide.']);
  if (B.titres.filter(v).length < 3) l.push(['mots', 'Saisissez au moins 3 titres.']);
  if (B.descs.filter(v).length < 2) l.push(['mots', 'Saisissez au moins 2 descriptions.']);
  if (B.titres.some(t => v(t).length > 30) || B.descs.some(t => v(t).length > 90)) l.push(['mots', 'Un texte dépasse la limite de caractères.']);
  if (!(nombre(B.budget) > 0)) l.push(['budget', 'Indiquez un budget quotidien.']);
  return l;
}

async function monter(el, S, { change }) {
  const app = await racine(el, 'googleads'), fermes = {}, courbes = new Set(['cl', 'co']);
  let menu = '', minuteur;
  const V = () => S.vue, C = id => S.campagnes.find(c => c.id === id), visibles = () => V().camp ? [C(V().camp)] : S.campagnes;
  const dire = t => { app.querySelector('.toast')?.remove(); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; app.append(d); clearTimeout(minuteur); minuteur = setTimeout(() => d.remove(), 3800); };
  const exclu = (c, t) => c.exclus.some(x => bloque(x, t));
  const pt = (e, a = '') => `<button class="pt ${e === 'veille' || e === 'brouillon' ? 'g' : 'v'}" ${a} title="${ETATS[e][0]}" aria-label="État : ${ETATS[e][0]}"><i></i>${ico(I.bas, 12)}</button>`;

  // ----- Tableaux -----
  function tableau(cle, cols, lignes, { cocher, total, vide = 'Aucune donnée à afficher' } = {}) {
    const mes = MES.map(([k, n, f, g]) => ({ k, n, f: l => f(l.s), g: l => l.s ? g(f(l.s)) : '–', num: 1 })), T = [...cols, ...mes], tri = S.tri?.cle === cle && S.tri, L = [...lignes];
    if (tri) { const c = T.find(x => x.k === tri.k); if (c) L.sort((a, b) => { const x = c.f(a), y = c.f(b); return (typeof x === 'string' ? x.localeCompare(y, 'fr') : (x || 0) - (y || 0)) * tri.sens; }); }
    return `<div class="tw"><table><thead><tr>${cocher ? '<th class="ck"></th>' : ''}${T.map(c => `<th class="${c.num ? 'n' : ''} ${tri?.k === c.k ? 'trie' : ''}" ${tri?.k === c.k ? `aria-sort="${tri.sens > 0 ? 'ascending' : 'descending'}"` : ''}>${c.f ? `<button data-a="tri" data-cle="${cle}" data-k="${c.k}" data-num="${c.num || ''}">${tri?.k === c.k ? `<b>${tri.sens > 0 ? '↑' : '↓'}</b> ` : ''}${c.n}</button>` : c.n}</th>`).join('')}</tr></thead><tbody>
      ${L.length ? L.map(l => `<tr data-l="${esc(l.id)}" class="${S.coches.includes(l.id) ? 'oui' : ''}">${cocher ? `<td class="ck">${l.fixe ? '' : `<input type="checkbox" data-coche="${esc(l.id)}" ${S.coches.includes(l.id) ? 'checked' : ''} aria-label="Sélectionner ${esc(l.nom || l.id)}">`}</td>` : ''}${T.map(c => `<td class="${c.num ? 'n' : ''}">${c.g(l)}</td>`).join('')}</tr>`).join('') : `<tr><td class="rien" colspan="${T.length + 1}">${vide}</td></tr>`}</tbody>
      ${total && L.length ? `<tfoot><tr>${cocher ? '<td></td>' : ''}<td colspan="${cols.length}">${total} ${ico(I.aide, 14)}</td>${mes.map(c => `<td class="n">${c.g({ s: somme(L.filter(l => l.s).map(l => l.s)) })}</td>`).join('')}</tr></tfoot>` : ''}</table></div><div class="pied">Nombre de lignes : 50<span>1 – ${L.length} sur ${L.length}</span></div>`;
  }
  const barre = (plus, sel) => S.coches.length && sel ? `<div class="outils sel"><b>${S.coches.length} sélectionné${S.coches.length > 1 ? 's' : ''}</b>${sel}<span></span><button class="ic" data-a="decocher" aria-label="Tout désélectionner">${ico(I.croix)}</button></div>`
    : `<div class="outils">${plus || ''}<button class="filtrer" data-a="indispo">${ico(I.filtre)}Ajouter un filtre</button><span></span>${[['loupe', 'Rechercher'], ['seg', 'Segmenter'], ['colonnes', 'Colonnes'], ['tele', 'Télécharger']].map(([i, n]) => `<button class="petit" data-a="indispo">${ico(I[i])}${n}</button>`).join('')}</div>`;
  const menuEtat = `<div class="menu"><button data-a="etat" data-v="actif"><i class="p v"></i>Activer</button><button data-a="etat" data-v="veille"><i class="p g"></i>Mettre en veille</button><button data-a="indispo">Supprimer</button></div>`;
  const modif = () => `<span class="ancre"><button class="nu" data-a="menu" data-v="modifier">Modifier ${ico(I.bas, 14)}</button>${menu === 'modifier' ? menuEtat : ''}</span>`;

  const PAGES = {
    campagnes() {
      const B = S.brouillon, L = S.campagnes.map(c => ({ id: c.id, c, nom: c.nom, s: somme(c.termes) }));
      const cols = [{ k: 'etat', n: '', g: l => l.brou ? pt('brouillon') : `<span class="ancre">${pt(l.c.etat, `data-a="menu" data-v="etat-${l.id}"`)}${menu === 'etat-' + l.id ? menuEtat : ''}</span>` }, { k: 'nom', n: 'Campagne', f: l => l.nom, g: l => l.brou ? `<b>${esc(l.nom || 'Campagne sans nom')}</b> <span class="gris">Brouillon</span> <button class="lien" data-a="reprendre">Réactiver</button>` : `<button class="lien" data-a="camp" data-v="${l.id}">${esc(l.nom)}</button>${l.c.etat === 'examen' ? `<button class="lien mod" data-a="reouvrir" data-v="${l.id}">Modifier</button>` : ''}` },
        { k: 'bud', n: 'Budget', f: l => l.brou ? 0 : l.c.budget, g: l => l.brou ? '–' : `<span class="ancre bud">${euros(l.c.budget)}/jour<button class="ic" data-a="menu" data-v="budget-${l.id}" aria-label="Modifier le budget de ${esc(l.nom)}">${ico(I.crayon, 14)}</button>${menu === 'budget-' + l.id ? `<form class="menu fb" data-f="budget" data-id="${l.id}"><label>Budget quotidien moyen<span><input data-c="bud" inputmode="decimal" value="${String(l.c.budget).replace('.', ',')}"> €</span></label><button class="fort">Enregistrer</button></form>` : ''}</span>` },
        { k: 'st', n: 'État', f: l => l.brou ? '' : ETATS[l.c.etat][0], g: l => l.brou ? 'Brouillon' : ETATS[l.c.etat][0] }, { k: 'ty', n: 'Type de campagne', g: () => 'Réseau de Recherche' }];
      return `<h1>Campagnes</h1>${graphe()}<section class="bloc">${barre(`<button class="rondplus" data-a="nouvelle" title="Nouvelle campagne" aria-label="Nouvelle campagne">${ico(I.plus, 22)}</button>`, modif())}${tableau('campagnes', cols, [...(B ? [{ id: 'brouillon', brou: 1, fixe: 1, nom: B.nom }] : []), ...L], { cocher: 1, total: 'Total : campagnes' })}</section>`;
    },
    motscles() {
      const ex = V().onglet === 'exclus', L = visibles().flatMap(c => c.motscles.map(m => ({ id: `${c.id}|${m.t}`, m, c, nom: m.t, s: somme(c.termes.filter(t => t.m === m.t)) })));
      const X = visibles().flatMap(c => c.exclus.map(x => ({ x, c })));
      return `<h1>Mots clés de recherche</h1><div class="onglets"><button data-a="onglet" data-v="" class="${ex ? '' : 'oui'}">Mots clés de recherche</button><button data-a="onglet" data-v="exclus" class="${ex ? 'oui' : ''}">Mots clés de recherche à exclure</button></div>
        ${ex ? `<section class="bloc">${barre(`<button class="rondplus" data-a="modale" data-v="ajoutexclus" aria-label="Ajouter des mots clés à exclure">${ico(I.plus, 22)}</button>`)}<div class="tw"><table><thead><tr><th>Mot clé à exclure</th><th>Ajouté à</th><th>Niveau</th><th>Type de correspondance</th><th></th></tr></thead><tbody>${X.length ? X.map(({ x, c }) => `<tr><td>${esc(montrer(x))}</td><td>${esc(c.nom)}</td><td>Campagne</td><td>${TYPES[x.type]}</td><td class="n"><button class="lien" data-a="retirer" data-v="${c.id}|${esc(x.t)}">Supprimer</button></td></tr>`).join('') : '<tr><td class="rien" colspan="5">Vous n’avez pas encore de mots clés à exclure</td></tr>'}</tbody></table></div></section>`
          : `<section class="bloc">${barre(`<button class="rondplus" data-a="indispo" aria-label="Ajouter des mots clés">${ico(I.plus, 22)}</button>`, modif())}${tableau('motscles', [{ k: 'etat', n: '', g: l => `<span class="ancre">${pt(l.m.etat, `data-a="menu" data-v="etat-${esc(l.id)}"`)}${menu === 'etat-' + l.id ? menuEtat : ''}</span>` }, { k: 'nom', n: 'Mot clé', f: l => l.nom, g: l => esc(montrer(l.m)) }, { k: 'ty', n: 'Type de corresp.', f: l => TYPES[l.m.type], g: l => TYPES[l.m.type] }, ...(V().camp ? [] : [{ k: 'cp', n: 'Campagne', f: l => l.c.nom, g: l => esc(l.c.nom) }]), { k: 'st', n: 'État', f: l => ETATS[l.m.etat][0], g: l => ETATS[l.m.etat][0] }], L, { cocher: 1, total: 'Total : mots clés' })}</section>`}`;
    },
    termes() {
      const L = visibles().flatMap(c => c.termes.map(t => ({ id: `${c.id}|${t.t}`, t, c, nom: t.t, s: t })));
      return `<h1>Termes de recherche</h1><section class="bloc">${barre('', '<button class="nu" data-a="indispo">Ajouter comme mot clé</button><button class="nu" data-a="modale" data-v="exclure">Ajouter comme mot clé à exclure</button>')}${tableau('termes', [{ k: 'nom', n: 'Terme de recherche', f: l => l.nom, g: l => esc(l.nom) }, { k: 'ex', n: 'Ajouté/Exclu', f: l => exclu(l.c, l.nom) ? 'Exclu' : 'Aucun', g: l => exclu(l.c, l.nom) ? '<b class="rouge">Exclu</b>' : 'Aucun' }, { k: 'mc', n: 'Mot clé', f: l => l.t.m, g: l => esc(montrer(l.c.motscles.find(m => m.t === l.t.m) || { t: l.t.m, type: 'large' })) }, ...(V().camp ? [] : [{ k: 'cp', n: 'Campagne', f: l => l.c.nom, g: l => esc(l.c.nom) }])], L, { cocher: 1, total: 'Total : termes de recherche' })}</section>`;
    },
    annonces() { return `<h1>Annonces</h1><section class="bloc annonces">${visibles().map(c => `<article>${pt(c.etat)}<div>${apercu(c.annonce)}</div><p><b>${esc(c.nom)}</b><br>${c.etat === 'examen' ? 'En cours d’examen' : c.etat === 'veille' ? 'Campagne en veille' : 'Éligible'}<br>Annonce responsive sur le Réseau de Recherche</p></article>`).join('')}</section>`; }
  };
  const apercu = a => { const t = a.titres.filter(x => x.trim()).slice(0, 3), d = a.descs.filter(x => x.trim()).slice(0, 2); return `<div class="res"><b class="spon">Sponsorisé</b><div class="src"><i>B</i><span>Brumelle<small>${esc(SITE)}${a.chemin.filter(Boolean).map(x => ' › ' + esc(x)).join('')}</small></span></div><h4>${esc((t.length ? t : ['Titre 1', 'Titre 2', 'Titre 3']).join(' - '))}</h4><p>${esc((d.length ? d : ['Description 1.', 'Description 2.']).join(' '))}</p></div>`; };

  // Cartes et courbes : les totaux de la période, répartis par jour
  function graphe() {
    const s = somme(S.campagnes.flatMap(c => c.termes)), K = [['cl', 'Clics', nb(s.cl), '#1a73e8'], ['imp', 'Impressions', nb(s.imp), '#d93025'], ['cv', 'Conversions', nb(s.cv), '#e37400'], ['co', 'Coût', eu(s.co), '#188038']], W = 900, H = 110;
    const F = [.8, .9, 1.02, 1.1, 1.15, .95, .92, .88, 1, 1.12, 1.2, 1.06, .97, .93], jours = S.periode === TEST ? [11, 13, 15, 17, 19, 21, 23].map(j => j + ' mai') : ['27 avr.', '29 avr.', '1 mai', '3 mai', '5 mai', '7 mai', '9 mai'];
    const ligne = (k, c, i) => `<polyline fill="none" stroke="${c}" stroke-width="2.500" points="${F.map((f, j) => `${(j * W / 13).toFixed(0)},${(H + 6 - (f + Math.sin(j * (i + 2)) * .1) * H * (.72 - i * .11)).toFixed(0)}`).join(' ')}"/>`;
    return `<section class="graphe"><div class="cartes">${K.map(([k, n, v, c]) => `<button data-a="courbe" data-v="${k}" aria-pressed="${courbes.has(k)}" style="--c:${c}"><span>${n}</span><b>${v}</b></button>`).join('')}</div><svg viewBox="0 0 ${W} ${H + 24}" role="img" aria-label="Évolution par jour, ${S.periode}">${[0, 1, 2].map(i => `<path d="M0 ${6 + i * H / 2}H${W}" stroke="#e8eaed"/>`).join('')}${K.map(([k, , , c], i) => courbes.has(k) ? ligne(k, c, i) : '').join('')}${jours.map((j, i) => `<text x="${i * 2 * W / 13}" y="${H + 21}" ${i ? 'text-anchor="middle"' : ''}>${j}</text>`).join('')}</svg></section>`;
  }

  // ----- Création d'une campagne -----
  const carte = (t, corps, plus = '') => `<section class="cc ${plus}"><h3>${t}</h3><div>${corps}</div></section>`;
  const suivant = '<div class="suite"><button class="fort" data-a="suivant">Suivant</button></div>';
  const compteur = (v, m) => `<small class="cpt ${v.trim().length > m ? 'trop' : ''}">${v.trim().length}/${m}</small>`;
  const force = B => { const t = B.titres.filter(x => x.trim()), d = B.descs.filter(x => x.trim()); return t.length < 3 || d.length < 2 || !B.url.trim() ? ['Incomplète', 0] : t.length < 4 ? ['Faible', 1] : t.length < 6 ? ['Moyenne', 2] : t.length < 8 || d.length < 3 ? ['Bonne', 3] : ['Excellente', 4]; };
  const ZONES = B => B.zone === 'monde' ? 'Tous les pays et territoires' : B.zone === 'fr' ? 'France' : B.autre || 'Autre zone';
  const ECRANS = {
    objectif: B => `<h2>Quel est l’objectif de votre campagne ?</h2>${carte('Choisissez votre objectif', `<p class="gris">Sélectionnez un objectif pour adapter votre expérience aux objectifs et paramètres les plus efficaces pour votre campagne</p><div class="choix">${OBJ.map(([n, d, i]) => `<button data-a="objectif" data-v="${n}" aria-pressed="${B.objectif === n}">${ico(i, 22)}<b>${n}</b><span>${d}</span></button>`).join('')}</div>`)}
      ${B.objectif ? carte('Sélectionnez un type de campagne', `<div class="choix">${GENRES.map(([n, d]) => `<button data-a="genre" data-v="${n}" aria-pressed="${B.type === n}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>`, 'genres') : ''}
      <div class="suite"><button class="nu" data-a="abandon">Annuler</button><button class="fort" data-a="continuer">Continuer</button></div>`,
    encheres: B => `<h2>Enchères</h2>${carte('Nom de la campagne', `<label class="champ">Nom de la campagne<input data-b="nom" value="${esc(B.nom)}"></label>`)}${carte('Enchères', `<label class="champ">Stratégie d’enchères<select data-b="strategie">${['Maximiser les conversions', 'Maximiser les clics', 'Taux d’impressions cible'].map(x => `<option ${x === B.strategie ? 'selected' : ''}>${x}</option>`).join('')}</select></label><p class="gris">${B.strategie === 'Maximiser les conversions' ? 'Google règle chaque enchère pour obtenir le plus d’achats possible avec votre budget.' : 'Cette stratégie ne tient pas compte des achats.'}</p>`)}${suivant}`,
    parametres: B => `<h2>Paramètres de la campagne</h2>${carte('Réseaux', `<label class="case"><input type="checkbox" data-b="partenaires" ${B.partenaires ? 'checked' : ''}><span><b>Réseau de Recherche</b>Inclure les partenaires du Réseau de Recherche de Google</span></label><label class="case"><input type="checkbox" data-b="display" ${B.display ? 'checked' : ''}><span><b>Réseau Display</b>Diffuser aussi vos annonces sur d’autres sites, en plus des résultats de recherche</span></label>`, 'reseaux')}
      ${carte('Zones géographiques', `<p>Sélectionnez les zones géographiques à cibler</p>${[['monde', 'Tous les pays et territoires'], ['fr', 'France'], ['autre', 'Saisir une autre zone géographique']].map(([k, n]) => `<label class="case"><input type="radio" name="zone" data-b="zone" value="${k}" ${B.zone === k ? 'checked' : ''}><span>${n}</span></label>`).join('')}${B.zone === 'autre' ? `<label class="champ">Zone géographique<input data-b="autre" value="${esc(B.autre)}" placeholder="Saisissez une ville, une région ou un pays"></label>` : ''}`, 'zones')}
      ${carte('Langues', `<p>Sélectionnez les langues parlées par vos clients</p><div class="puces">${B.langues.map(l => `<span>${l}<button data-a="langue" data-v="${l}" aria-label="Retirer ${l}">${ico(I.croix, 12)}</button></span>`).join('')}<select data-b="langue" aria-label="Ajouter une langue"><option value="">Ajouter une langue</option>${LANGUES.filter(l => !B.langues.includes(l)).map(l => `<option>${l}</option>`).join('')}</select></div>`, 'langues')}${suivant}`,
    aimax: () => `<h2>AI Max</h2>${carte('Optimiser votre campagne avec AI Max', '<p>Désactivé. Cette option élargit vos mots clés et adapte vos annonces automatiquement. Pour un premier test, on garde la main.</p>')}${suivant}`,
    gen: () => `<h2>Génération de mots clés et de composants</h2>${carte('Idées de mots clés', '<p>Google peut proposer des mots clés et des textes à partir de votre page. Il faut tout relire. Ici, vous les écrivez vous-même.</p>')}${suivant}`,
    mots: B => `<h2>Mots clés et annonces</h2>${carte('Mots clés', `<p><b>Saisir des mots clés</b><br><span class="gris">Les mots clés sont des mots ou des expressions qui permettent de faire correspondre vos annonces aux termes de recherche utilisés par les internautes</span></p><textarea data-b="mots" rows="5" aria-label="Mots clés" placeholder="Saisissez ou collez des mots clés. Vous pouvez séparer chaque mot clé avec une virgule ou en saisir un par ligne.">${esc(B.mots)}</textarea><p class="gris">Les types de correspondance des mots clés vous permettent de mieux contrôler quelles recherches sont susceptibles de déclencher la diffusion de vos annonces.<br>mot clé = requête large &nbsp; "mot clé" = expression exacte &nbsp; [mot clé] = mot clé exact</p>`, 'motsc')}
      <section class="cc annonce"><h3>Annonces</h3><div class="force"></div><div class="deux"><div class="form"><fieldset class="url"><legend>URL finale</legend><input data-b="url" value="${esc(B.url)}" placeholder="URL finale" aria-label="URL finale"></fieldset>
        <fieldset class="titres"><legend>Titres <small>30 caractères au plus</small></legend>${B.titres.map((t, i) => `<label><input data-t="${i}" value="${esc(t)}" placeholder="Titre" aria-label="Titre ${i + 1}"><span data-ct="${i}">${compteur(t, 30)}</span></label>`).join('')}${B.titres.length < 15 ? `<button class="nu" data-a="plustitre">${ico(I.plus, 14)}Titre</button>` : ''}</fieldset>
        <fieldset class="descs"><legend>Descriptions <small>90 caractères au plus</small></legend>${B.descs.map((t, i) => `<label><textarea rows="2" data-d="${i}" placeholder="Description" aria-label="Description ${i + 1}">${esc(t)}</textarea><span data-cd="${i}">${compteur(t, 90)}</span></label>`).join('')}${B.descs.length < 4 ? `<button class="nu" data-a="plusdesc">${ico(I.plus, 14)}Description</button>` : ''}</fieldset>
        <fieldset><legend>Chemin à afficher <small>facultatif</small></legend><div class="chemin">/<input data-h="0" value="${esc(B.chemin[0])}" maxlength="15" aria-label="Chemin 1">/<input data-h="1" value="${esc(B.chemin[1])}" maxlength="15" aria-label="Chemin 2"></div></fieldset></div>
      <div class="vue"><p><b>Prévisualiser</b></p><div class="mobile"><div class="rech">${ico(I.loupe, 13)}<span></span></div><div class="ap"></div></div><p class="gris">L’ordre des titres peut changer à l’affichage.</p></div></div></section>${suivant}`,
    budget: B => `<h2>Budget</h2>${carte('Budget', `<p>Définissez votre budget quotidien moyen pour cette campagne</p><label class="champ bud"><input data-b="budget" inputmode="decimal" value="${esc(B.budget)}" aria-label="Budget quotidien moyen"> €</label><p class="gris est"></p>`)}${suivant}`,
    verif: B => { const P = problemes(B); return `<h2>Vérification</h2>${P.length ? `<div class="alerte">${ico(I.alerte)}<div><b>${P.length} problème${P.length > 1 ? 's' : ''} à corriger avant la publication</b>${P.map(([k, t]) => `<p>${t} <button class="lien" data-a="pas" data-v="${k}">Corriger le problème</button></p>`).join('')}</div></div>` : `<div class="pret">${ico(I.coche)}Votre campagne est prête à être publiée</div>`}
      ${carte('Récapitulatif', `<dl>${[['Nom de la campagne', B.nom, 'encheres'], ['Type de campagne', 'Rechercher', ''], ['Objectif', B.objectif, ''], ['Enchères', B.strategie, 'encheres'], ['Réseaux', 'Recherche Google' + (B.partenaires ? ', partenaires' : '') + (B.display ? ', Réseau Display' : ''), 'parametres'], ['Zones géographiques', ZONES(B), 'parametres'], ['Langues', B.langues.join(', '), 'parametres'], ['Mots clés', lireMots(B.mots).map(montrer).join(', '), 'mots'], ['Budget', nombre(B.budget) > 0 ? euros(nombre(B.budget)) + '/jour' : '–', 'budget']].map(([n, v, k]) => `<dt>${n}</dt><dd>${esc(v || '–')}${k ? `<button class="ic" data-a="pas" data-v="${k}" aria-label="Modifier : ${n}">${ico(I.crayon, 14)}</button>` : ''}</dd>`).join('')}</dl><div class="fin">${apercu(B)}</div>`)}<div class="suite"><button class="fort" data-a="publier" ${P.length ? 'disabled' : ''}>Publier</button></div>`; }
  };
  const assistant = () => { const B = S.brouillon, k = PAS.findIndex(p => p[0] === B.etape); return `<div class="assist"><header><button class="ic" data-a="abandon" aria-label="Quitter">${ico(I.croix)}</button><b>Nouvelle campagne</b><span></span><small>${ico('M7 18a4 4 0 0 1-.500-8A6 6 0 0 1 18 11a3.500 3.500 0 0 1 0 7z', 16)}Brouillon enregistré</small></header><div class="acorps">${k < 0 ? '' : `<nav class="pas"><p>${ico(I.loupe, 15)}Réseau de Recherche</p>${PAS.map(([p, n], i) => `<button data-a="pas" data-v="${p}" class="${i === k ? 'oui' : ''} ${i < k ? 'fait' : ''}"><i>${i < k ? ico(I.coche, 12) : ''}</i>${n}</button>`).join('')}</nav>`}<main data-defil>${ECRANS[B.etape](B)}</main></div></div>`; };
  function vif() { // aperçu, compteurs et estimations, sans repeindre les champs
    const B = S.brouillon, q = s => app.querySelector(s); if (!B) return;
    if (q('.ap')) { q('.ap').innerHTML = apercu(B); const [f, n] = force(B); q('.force').innerHTML = `<i style="--n:${n * 25}%"></i><p>Efficacité de l’annonce<b>${f}</b></p><ul>${[['Ajoutez des titres', B.titres.filter(t => t.trim()).length >= 4], ['Créez des titres uniques', new Set(B.titres.map(t => t.trim()).filter(Boolean)).size >= 3], ['Créez des descriptions uniques', new Set(B.descs.map(t => t.trim()).filter(Boolean)).size >= 2]].map(([t, o]) => `<li class="${o ? 'ok' : ''}">${t}</li>`).join('')}</ul>`; }
    B.titres.forEach((t, i) => { const c = q(`[data-ct="${i}"]`); if (c) c.innerHTML = compteur(t, 30); }); B.descs.forEach((t, i) => { const c = q(`[data-cd="${i}"]`); if (c) c.innerHTML = compteur(t, 90); });
    const e = q('.est'), n = nombre(B.budget); if (e) e.textContent = n > 0 ? `Soit environ ${euros(n * 14)} pour 14 jours. Un jour chargé peut coûter jusqu’au double, mais Google compense sur le mois.` : 'Le montant que vous acceptez de dépenser par jour, en moyenne.';
  }

  // ----- Fenêtres -----
  const MODALES = {
    exclure() { const t = S.coches.map(x => x.split('|')), camps = [...new Set(t.map(x => x[0]))]; return ['Ajouter des mots clés à exclure', `<p>Ajouter à :</p><label class="case"><input type="radio" name="niv" checked><span>Campagne : ${esc(camps.map(c => C(c).nom).join(', '))}</span></label><label class="case"><input type="radio" name="niv" disabled><span>Liste de mots clés à exclure</span></label><textarea data-c="exclus" rows="6" aria-label="Mots clés à exclure">${esc(t.map(x => `[${x[1]}]`).join('\n'))}</textarea>`, camps]; },
    ajoutexclus() { return ['Ajouter des mots clés à exclure', `<label class="champ">Ajouter à la campagne<select data-c="camp">${S.campagnes.map(c => `<option value="${c.id}" ${c.id === V().camp ? 'selected' : ''}>${esc(c.nom)}</option>`).join('')}</select></label><textarea data-c="exclus" rows="6" aria-label="Mots clés à exclure" placeholder="Saisissez un mot clé par ligne"></textarea>`]; }
  };
  const modale = () => { const [t, c] = MODALES[V().modale](); return `<div class="voile"><form class="panneau" data-f="exclus" role="dialog" aria-label="${t}"><header><button type="button" class="ic" data-a="fermer" aria-label="Fermer">${ico(I.croix)}</button><h2>${t}</h2></header><div>${c}<p class="gris">mot clé = requête large &nbsp; "mot clé" = expression exacte &nbsp; [mot clé] = mot clé exact</p></div><footer><button class="fort">Enregistrer</button><button type="button" class="nu" data-a="fermer">Annuler</button></footer></form></div>`; };

  function peindre(focus) {
    const d = app.querySelector('[data-defil]'), y = d?.scrollTop || 0, cle = V().page + (V().ecran || '') + (S.brouillon?.etape || ''), meme = app.dataset.cle === cle; app.dataset.cle = cle;
    if (V().ecran && S.brouillon) app.innerHTML = assistant();
    else {
      const p = V().page;
      app.innerHTML = `<header class="haut"><button class="ic" data-a="indispo" aria-label="Menu">${ico(I.menu, 20)}</button><b class="marque"><i></i>Google Ads</b><button class="hrech" data-a="indispo">${ico(I.loupe, 16)}Rechercher une page ou une campagne</button><span></span><button class="hbt" data-a="indispo">${ico(I.actualiser, 18)}Actualiser</button><button class="hbt" data-a="indispo">${ico(I.aide, 18)}Aide</button><button class="hbt" data-a="indispo">${ico(I.cloche, 18)}Notifications</button><button class="compte" data-a="indispo"><span>Brumelle<small>214-555-0190</small></span><i>B</i></button></header>
      <div class="corps"><nav class="rail"><span class="ancre"><button class="creer" data-a="menu" data-v="creer">${ico(I.plus, 24)}</button>Créer${menu === 'creer' ? `<div class="menu"><button data-a="nouvelle">${ico(I.camp)}Campagne</button><button data-a="indispo">${ico(I.obj)}Action de conversion</button><button data-a="indispo">${ico(I.prix)}Composant</button></div>` : ''}</span>${[['camp', 'Campagnes'], ['obj', 'Objectifs'], ['outils', 'Outils'], ['factu', 'Facturation'], ['admin', 'Administration']].map(([i, n], k) => `<button data-a="${k ? 'indispo' : 'page'}" data-v="campagnes" class="${k ? '' : 'oui'}"><i>${ico(I[i], 20)}</i>${n}</button>`).join('')}</nav>
      <nav class="second"><button data-a="indispo">Vue d’ensemble</button><button data-a="indispo">Recommandations</button>${PLIS.map(([n, l]) => `<button class="pli" ${l ? `data-a="pli" data-v="${n}" aria-expanded="${!fermes[n]}"` : 'data-a="indispo"'}>${n}${l ? ico(fermes[n] ? I.bas : I.haut, 14) : ''}</button>${l && !fermes[n] ? l.map(([k, m]) => `<button class="s ${k && k === p ? 'oui' : ''}" data-a="${k ? 'page' : 'indispo'}" data-v="${k}">${m}</button>`).join('') : ''}`).join('')}</nav>
      <main data-defil><div class="contexte"><label>Vue<select data-c="vue" aria-label="Campagnes affichées"><option value="">Toutes les campagnes (${S.campagnes.length})</option>${S.campagnes.map(c => `<option value="${c.id}" ${c.id === V().camp ? 'selected' : ''}>${esc(c.nom)}</option>`).join('')}</select></label><span></span><span class="ancre"><button class="periode" data-a="menu" data-v="periode">${ico(I.agenda, 16)}<span>14 derniers jours</span><b>${S.periode}</b>${ico(I.bas, 14)}</button>${menu === 'periode' ? `<div class="menu d">${['14 derniers jours', '7 derniers jours', '30 derniers jours', 'Personnalisée'].map((x, i) => `<button data-a="${i ? 'indispo' : 'fermer'}">${x}</button>`).join('')}</div>` : ''}</span></div>${PAGES[p]()}</main></div>${V().modale ? modale() : ''}`;
    }
    vif(); if (meme) { const e = app.querySelector('[data-defil]'); if (e) e.scrollTop = y; }
    if (focus) { const e = app.querySelector(focus); e?.focus({ preventScroll: true }); }
    change();
  }

  // ----- Actions -----
  const aller = (page, plus = {}) => { S.vue = { page, camp: V().camp, ...plus }; S.coches = []; };
  const A = {
    indispo: () => { dire('Non disponible dans la simulation'); return true; },
    menu: b => { menu = menu === b.dataset.v ? '' : b.dataset.v; peindre(menu.startsWith('budget') ? '[data-c=bud]' : ''); app.querySelector('[data-c=bud]')?.select(); return true; },
    pli: b => { fermes[b.dataset.v] = !fermes[b.dataset.v]; }, page: b => aller(b.dataset.v), onglet: b => aller('motscles', { onglet: b.dataset.v }), camp: b => aller('motscles', { camp: b.dataset.v }),
    fermer: () => { V().modale = ''; }, modale: b => { V().modale = b.dataset.v; peindre('.panneau textarea'); return true; }, decocher: () => { S.coches = []; },
    courbe: b => { const k = b.dataset.v; courbes.has(k) ? courbes.delete(k) : courbes.add(k); },
    tri: b => { const { cle, k, num } = b.dataset, t = S.tri; S.tri = t?.cle === cle && t.k === k ? { cle, k, sens: -t.sens } : { cle, k, sens: num ? -1 : 1 }; },
    etat: b => {
      const l = b.closest('tr')?.dataset.l, ids = l ? [l] : S.coches;
      for (const id of ids) { const [c, m] = id.split('|'); (m ? C(c).motscles.find(x => x.t === m) : C(c)).etat = b.dataset.v; }
      dire(`${ids.length} élément${ids.length > 1 ? 's' : ''} : ${b.dataset.v === 'veille' ? 'mis en veille' : 'activé' + (ids.length > 1 ? 's' : '')}`); S.coches = [];
    },
    retirer: b => { const [c, t] = b.dataset.v.split('|'); C(c).exclus = C(c).exclus.filter(x => x.t !== t); },
    nouvelle: () => { S.brouillon ||= neuf(); if (S.brouillon.nom || S.brouillon.objectif) dire('Votre brouillon a été rouvert.'); S.vue = { page: 'campagnes', camp: '', ecran: 'creer' }; },
    reprendre: () => { S.vue = { page: 'campagnes', camp: '', ecran: 'creer' }; },
    reouvrir: b => { const c = C(b.dataset.v), trois = (l, n) => [...l, ...Array(Math.max(0, n - l.length)).fill('')]; S.campagnes = S.campagnes.filter(x => x !== c); S.brouillon = { ...neuf(), ...c, etape: 'verif', type: 'Rechercher', budget: String(c.budget).replace('.', ','), mots: c.motscles.map(montrer).join('\n'), url: c.annonce.url, chemin: trois(c.annonce.chemin, 2), titres: trois(c.annonce.titres, 3), descs: trois(c.annonce.descs, 2) }; S.vue = { page: 'campagnes', camp: '', ecran: 'creer' }; },
    abandon: () => { const B = S.brouillon; if (!B.nom && !B.objectif) S.brouillon = null; aller('campagnes'); },
    objectif: b => { S.brouillon.objectif = b.dataset.v; peindre(); app.querySelector('.genres')?.scrollIntoView({ block: 'nearest' }); return true; }, genre: b => { if (b.dataset.v !== 'Rechercher') return dire('Ce type de campagne n’est pas disponible dans la simulation'), true; S.brouillon.type = b.dataset.v; },
    continuer: () => { const B = S.brouillon; if (!B.objectif || !B.type) return dire(B.objectif ? 'Sélectionnez un type de campagne' : 'Choisissez d’abord un objectif'), true; B.etape = 'encheres'; },
    suivant: () => { const B = S.brouillon; B.etape = SUITE[B.etape]; }, pas: b => { S.brouillon.etape = b.dataset.v; },
    langue: b => { S.brouillon.langues = S.brouillon.langues.filter(l => l !== b.dataset.v); },
    plustitre: () => { S.brouillon.titres.push(''); peindre(`[data-t="${S.brouillon.titres.length - 1}"]`); return true; }, plusdesc: () => { S.brouillon.descs.push(''); peindre(`[data-d="${S.brouillon.descs.length - 1}"]`); return true; },
    publier: () => { const B = S.brouillon; if (problemes(B).length) return true; const p = v => v.map(x => x.trim()).filter(Boolean); S.campagnes.unshift({ id: 'n' + Date.now(), nom: B.nom.trim(), budget: nombre(B.budget), etat: 'examen', objectif: B.objectif, strategie: B.strategie, partenaires: B.partenaires, display: B.display, zone: B.zone, autre: B.autre, langues: B.langues, motscles: lireMots(B.mots), exclus: [], termes: [], annonce: { url: B.url.trim(), chemin: p(B.chemin), titres: p(B.titres), descs: p(B.descs) } }); S.brouillon = null; aller('campagnes', { camp: '' }); dire('Campagne publiée. L’annonce est en cours d’examen.'); }
  };
  app.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a]');
    if (!b) { if (menu && !ev.target.closest('.menu')) { menu = ''; peindre(); } return; }
    if (b.disabled) return; const a = b.dataset.a; if (a !== 'menu') { const m = menu; menu = ''; if (A[a](b) === true) { if (m) { app.querySelector('.menu')?.remove(); } return; } } else return A.menu(b);
    peindre();
  });
  app.addEventListener('input', ev => {
    const t = ev.target, B = S.brouillon, d = t.dataset; if (!B) return;
    if (d.t) B.titres[d.t] = t.value; else if (d.d) B.descs[d.d] = t.value; else if (d.h) B.chemin[d.h] = t.value.trim(); else if (d.b && !['checkbox', 'radio'].includes(t.type) && d.b !== 'langue') B[d.b] = t.value; else return;
    vif(); change();
  });
  app.addEventListener('change', ev => {
    const t = ev.target, d = t.dataset, B = S.brouillon;
    if (d.coche) { S.coches = t.checked ? [...S.coches, d.coche] : S.coches.filter(x => x !== d.coche); return peindre(`[data-coche="${CSS.escape(d.coche)}"]`); }
    if (d.c === 'vue') { V().camp = t.value; S.coches = []; return peindre('[data-c=vue]'); }
    if (!d.b || !B) return;
    if (t.type === 'checkbox') { B[d.b] = t.checked; change(); } else if (t.type === 'radio') { B.zone = t.value; peindre(t.value === 'autre' ? '[data-b=autre]' : `[data-b=zone][value=${t.value}]`); } else if (d.b === 'langue') { if (t.value) B.langues.push(t.value); peindre('[data-b=langue]'); } else if (d.b === 'strategie') { B.strategie = t.value; peindre('[data-b=strategie]'); }
  });
  app.addEventListener('submit', ev => {
    ev.preventDefault(); const f = ev.target.dataset.f;
    if (f === 'budget') { const n = nombre(app.querySelector('[data-c=bud]').value); if (!(n > 0)) return dire('Indiquez un montant'); C(ev.target.dataset.id).budget = n; menu = ''; dire('Budget modifié'); }
    if (f === 'exclus') { const L = lireMots(app.querySelector('[data-c=exclus]').value), c = app.querySelector('[data-c=camp]')?.value, camps = c ? [c] : MODALES.exclure()[2]; if (!L.length) return dire('Saisissez au moins un mot clé'); for (const k of camps) for (const x of L) if (!C(k).exclus.some(y => y.t === x.t && y.type === x.type)) C(k).exclus.push({ t: x.t, type: x.type }); V().modale = ''; S.coches = []; dire(`${L.length} mot${L.length > 1 ? 's' : ''} clé${L.length > 1 ? 's' : ''} à exclure ajouté${L.length > 1 ? 's' : ''}`); }
    peindre();
  });
  app.addEventListener('keydown', ev => { if (ev.key === 'Escape' && (menu || V().modale)) { menu = ''; V().modale = ''; peindre(); } });
  peindre();
  return { etat: () => S, detruire() { clearTimeout(minuteur); } };
}

export default { id: 'googleads', nom: 'Google Ads', donnees: depart, monter, tutoriels, missions };

// Calculs de Power BI : filtres, agrégations, tri et contenu de chaque visuel
import { FAITS, CHAMPS } from './powerbi-donnees.js';

export const AGG = { somme: 'Somme', moyenne: 'Moyenne', min: 'Minimum', max: 'Maximum', distinct: 'Nombre (distinct)', nombre: 'Nombre' };
const DE = { somme: 'Somme', moyenne: 'Moyenne', min: 'Minimum', max: 'Maximum', distinct: 'Nombre distinct', nombre: 'Nombre' };
export const page = S => S.rapport.pages.find(p => p.id === S.page) || S.rapport.pages[0];
export const puits = (v, p) => v.champs.filter(c => c.p === p);
export const valeurs = v => v.champs.filter(c => c.agg || CHAMPS[c.f].g === 'mesure');
export const nomChamp = c => c.nom || (CHAMPS[c.f].g === 'mesure' || !c.agg ? CHAMPS[c.f].n : `${DE[c.agg]} de ${CHAMPS[c.f].n}`);
export const titreAuto = v => { const d = v.champs.filter(c => !valeurs(v).includes(c)).map(nomChamp), m = valeurs(v).map(nomChamp), et = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} et ${l.at(-1)}` : l[0] || ''; return v.type === 'segment' || !m.length ? et(d) : et(m) + (d.length ? ` par ${et(d)}` : ''); };
export const titre = v => v.titre ?? titreAuto(v);

const fr = (x, d) => x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
export function format(c, x) {
  if (x == null) return '(Vide)';
  const f = CHAMPS[c.f]; if (f.u === '%') return fr(x * 100, 2) + ' %';
  if (c.agg === 'nombre' || c.agg === 'distinct') return fr(x, 0);
  return fr(x, c.agg === 'moyenne' ? 2 : f.u === '€' && Math.abs(x) < 100 && x % 1 ? 2 : 0) + (f.u === '€' ? ' €' : '');
}

// Un filtre : { f, vals } (une des valeurs), { f, op, v } (nombre) ou { ou: [{canal:'E-mail'}, …] } (sélection dans un visuel)
const actif = f => f.ou ? f.ou.length : f.op ? f.v !== '' && f.v != null : f.vals?.length;
const compare = (x, op, v) => op === '>=' ? x >= v : op === '<=' ? x <= v : op === '>' ? x > v : op === '<' ? x < v : x === v;
export function lignes(fait, filtres) {
  const l = filtres.filter(actif).map(f => f.ou ? { ou: f.ou.map(o => Object.entries(o).filter(([k]) => CHAMPS[k].dans.includes(fait))) } : f).filter(f => f.ou ? f.ou.some(o => o.length) : CHAMPS[f.f].g !== 'mesure' && CHAMPS[f.f].dans.includes(fait));
  return l.length ? FAITS[fait].filter(r => l.every(f => f.ou ? f.ou.some(o => o.every(([k, v]) => r[k] === v)) : f.op ? compare(r[f.f], f.op, f.v) : f.vals.includes(r[f.f]))) : FAITS[fait];
}
export function mesurer(c, filtres) {
  if (c.f === 'commandes') return lignes('ventes', filtres).length || null;
  if (c.f === 'conversion') { const v = lignes('visites', filtres).reduce((t, r) => t + r.visites, 0); return v ? lignes('ventes', filtres).length / v : null; }
  const l = lignes(CHAMPS[c.f].dans[0], filtres).map(r => r[c.f]); if (!l.length) return null;
  if (c.agg === 'nombre') return l.length; if (c.agg === 'distinct') return new Set(l).size;
  if (c.agg === 'min') return l.reduce((a, b) => Math.min(a, b)); if (c.agg === 'max') return l.reduce((a, b) => Math.max(a, b));
  const s = l.reduce((a, b) => a + b, 0); return Math.round((c.agg === 'moyenne' ? s / l.length : s) * 10000) / 10000;
}
export const domaine = f => { const v = [...new Set(FAITS[CHAMPS[f].dans[0]].map(r => r[f]))]; return CHAMPS[f].ordre || v.sort((a, b) => a.localeCompare(b, 'fr')); };

// Filtres subis par un visuel : rapport, page, visuel, segments de la page ; la sélection croisée est à part
export function filtresDe(S, p, v) {
  return [...S.rapport.filtres, ...p.filtres, ...(v ? v.filtres.filter(f => CHAMPS[f.f].g === 'texte') : []), ...p.visuels.filter(z => z.type === 'segment' && z !== v && z.choix.length).map(z => ({ f: z.champs[0]?.f, vals: z.choix, segment: 1 })).filter(f => f.f)].filter(actif);
}
export const croise = (S, v) => S.croise && S.croise.v !== v.id && page(S).visuels.some(z => z.id === S.croise.v) ? [{ ou: S.croise.ou }] : [];
const garde = (v, vals) => v.filtres.filter(f => f.op && actif(f)).every(f => { const i = valeurs(v).findIndex(c => c.f === f.f); return i < 0 || compare(CHAMPS[f.f].u === '%' ? vals[i] * 100 : vals[i], f.op, f.v); });

// Contenu affiché : { lignes: [{ cle: {canal:'E-mail'}, noms: ['E-mail'], vals: [271], sur: [40] }], total }. « sur » : part mise en évidence dans les barres
export function contenu(S, v, p = page(S)) {
  const base = filtresDe(S, p, v), cx = croise(S, v), met = valeurs(v), dim = v.champs.filter(c => !met.includes(c)), surligne = cx.length && ['barres', 'colonnes'].includes(v.type), F = surligne ? base : [...base, ...cx];
  const calc = (cle, x) => met.map(c => mesurer(c, [...x, ...Object.entries(cle).map(([f, val]) => ({ f, vals: [val] }))]));
  if (v.type === 'segment') return { lignes: dim[0] ? domaine(dim[0].f).filter(x => lignes(CHAMPS[dim[0].f].dans[0], [...base, ...cx, { f: dim[0].f, vals: [x] }]).length).map(x => ({ noms: [x], vals: [] })) : [] };
  let cles = [{}];
  if (dim.length > 1 || !met.length || dim[0]?.f === 'commande') { // combinaisons réellement présentes
    const f = dim.length && dim.map(d => CHAMPS[d.f].dans).reduce((a, b) => a.filter(x => b.includes(x)))[0], vus = new Map();
    if (f) for (const r of lignes(f, F)) { const k = dim.map(d => r[d.f]).join('|'); if (!vus.has(k)) vus.set(k, Object.fromEntries(dim.map(d => [d.f, r[d.f]]))); if (vus.size > 300) break; }
    cles = dim.length ? [...vus.values()] : [];
  } else if (dim.length) cles = domaine(dim[0].f).map(x => ({ [dim[0].f]: x }));
  let l = cles.map(cle => ({ cle, noms: dim.map(d => cle[d.f]), vals: calc(cle, F) })).filter(x => !dim.length || !met.length || x.vals.some(y => y != null)).filter(x => garde(v, x.vals));
  if (surligne) l.forEach(x => { x.sur = calc(x.cle, [...base, ...cx]); });
  const ordre = (a, b) => dim.reduce((r, d, i) => r || (CHAMPS[d.f].ordre ? CHAMPS[d.f].ordre.indexOf(a.noms[i]) - CHAMPS[d.f].ordre.indexOf(b.noms[i]) : a.noms[i].localeCompare(b.noms[i], 'fr')), 0);
  const tri = v.tri || (v.type === 'table' || v.type === 'courbe' || !dim[0] || CHAMPS[dim[0].f].ordre || !met.length ? { par: 'axe', sens: 1 } : { par: 0, sens: -1 }), somme = {};
  if (tri.par === 'axe') l.sort((a, b) => ordre(a, b) * tri.sens);
  else { for (const x of l) somme[x.noms[0]] = (somme[x.noms[0]] || 0) + (x.vals[tri.par] || 0); l.sort((a, b) => (dim.length > 1 && v.type !== 'table' ? somme[a.noms[0]] - somme[b.noms[0]] : a.vals[tri.par] - b.vals[tri.par]) * tri.sens || ordre(a, b)); }
  return { lignes: l, met, dim, total: met.map(c => mesurer(c, dim.length && v.filtres.some(f => f.op && actif(f)) ? [...F, { ou: l.map(x => x.cle) }] : F)) };
}
// Résultat d'un visuel sous une forme facile à vérifier : { 'E-mail': 271 }
export const lire = (S, v, p) => Object.fromEntries(contenu(S, v, p).lignes.map(x => [x.noms.join('|'), x.vals[0]]));

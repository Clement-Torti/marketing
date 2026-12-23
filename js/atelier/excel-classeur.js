// Le classeur : état de départ, tri, filtre, recopie, doublons, conversion, insertion, tableau croisé. Aucun accès au DOM.
import { adr, deAdr, lettre, saisie, lireDate, analyser, decaler, inserer, suivre, renommer, comparer, critere, valeur, affiche, evaluer, maj, Err, serie } from './excel-moteur.js';

const feuille = (nom, plus = {}) => ({ nom, cellules: {}, largeurs: {}, hauteurs: {}, fige: [0, 0], filtre: null, filtrees: [], masquees: [], mfc: [], graphiques: [], tcd: null, sel: { r: 1, c: 1, r0: 1, c0: 1 }, ...plus });
export { feuille as feuilleVide };
export const cellule = (F, r, c) => F.cellules[adr(r, c)];
// Écrit ce qui est tapé : formule, nombre, date ou texte
export function ecrire(F, r, c, t, { n } = {}) {
  const a = adr(r, c), x = F.cellules[a] || {}; delete x.f; delete x.v; delete x.apo;
  if (typeof t === 'number' || typeof t === 'boolean') x.v = t;
  else if (t === null || t === '') { /* cellule vidée */ }
  else if (x.n === 'texte') x.v = t;
  else if (t[0] === "'") { x.v = t.slice(1); x.apo = true; }
  else if (t[0] === '=' && t.length > 1) x.f = propre(t);
  else if (/^[+-]/.test(t) && typeof saisie(t).v === 'string' && /^[+-][\p{L}$(\d]/u.test(t) && lisible('=' + t)) x.f = propre('=' + t);
  else { const s = saisie(t); x.v = s.v; if (s.n && (!x.n || (x.n === 'pct') !== (s.n === 'pct') && s.n !== 'euro')) { x.n = s.n; if (s.d !== undefined) x.d = s.d; } else if (x.n === 'pct' && typeof s.v === 'number' && !s.n) x.v = +(s.v / 100).toPrecision(15); }
  if (n) x.n = n;
  if (Object.keys(x).length) F.cellules[a] = x; else delete F.cellules[a];
  return x;
}
const lisible = f => { try { analyser(f); return true; } catch { return false; } };
// Excel ferme la dernière parenthèse oubliée, met les fonctions et les références en majuscules
export function propre(f) { let t = f; if (!lisible(t)) { let k = 0, q = false; for (const c of t) { if (c === '"') q = !q; else if (!q) k += c === '(' ? 1 : c === ')' ? -1 : 0; } if (q) t += '"'; if (k > 0) t += ')'.repeat(k); if (!lisible(t)) t = f; } return t.replace(/"(?:[^"]|"")*"|'(?:[^']|'')+'!|[\p{L}_$][\p{L}\d_.$]*(?!!)/gu, m => /^["']/.test(m) ? m : /^[\p{L}_][\p{L}\d_.]*$/u.test(m) || /\$/.test(m) ? m.toUpperCase() : m); }

const largeurDe = l => Math.min(Math.max(Math.round(Math.max(...l.map(t => String(t ?? '').length)) * 7.1 + 12), 64), 230);
// donnees : { classeur, feuilles:[{ nom, lignes:[[…]] ou cellules:{A1:…}, largeurs:[…] ou {A:…}, … }] }
export function normaliser(D = {}) {
  const S = { classeur: D.classeur || 'Classeur1.xlsx', active: D.active || 0, rev: 0, feuilles: [] }; if (D.aujourdhui) S.aujourdhui = D.aujourdhui;
  for (const d of D.feuilles?.length ? D.feuilles : [{ nom: 'Feuil1' }]) {
    const { lignes, cellules = {}, largeurs = {}, styles = {}, ...plus } = d, F = feuille(d.nom || 'Feuil' + (S.feuilles.length + 1), plus);
    (lignes || []).forEach((l, i) => l.forEach((t, j) => { if (t !== '' && t !== null && t !== undefined) ecrire(F, i + 1, j + 1, t); }));
    for (const a in cellules) { const x = cellules[a]; if (x === null || typeof x !== 'object') ecrire(F, ...deAdr(a), x); else { const { t, ...g } = x; F.cellules[a] = { ...g }; if (t !== undefined) ecrire(F, ...deAdr(a), t); } }
    // styles : { 'A1:G1': { g:true } }
    for (const z in styles) { const [p, q = p] = z.split(':'), [r1, c1] = deAdr(p), [r2, c2] = deAdr(q); for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) F.cellules[adr(r, c)] = { ...F.cellules[adr(r, c)], ...styles[z] }; }
    if (Array.isArray(largeurs)) largeurs.forEach((w, i) => { if (w) F.largeurs[lettre(i + 1)] = w; }); else Object.assign(F.largeurs, largeurs);
    S.feuilles.push(F);
  }
  return S;
}
// Données d'une étape « tableur » du parcours (textes, virgule décimale, dates jj/mm/aaaa) vers un état de départ.
// options : uneColonne (l'export arrive collé, à séparer avec Convertir), aujourdhui, brut (sans gras ni largeurs)
export function depuisTable(colonnes, lignes, fichier = 'Classeur1.csv', { uneColonne = false, brut = false, aujourdhui, nom } = {}) {
  const vide = t => t === '(vide)' ? '' : t, tete = colonnes.map(vide), D = { classeur: fichier.replace(/\.(csv|xlsx?)$/i, '') + (uneColonne ? '.csv' : '.xlsx'), aujourdhui };
  const F = { nom: nom || (fichier.replace(/\.\w+$/, '').slice(0, 31)), cellules: {}, largeurs: {} };
  if (uneColonne) { [tete, ...lignes].forEach((l, i) => { F.cellules[adr(i + 1, 1)] = { v: l.join(';') }; }); return { ...D, feuilles: [F] }; }
  tete.forEach((t, j) => {
    if (t) F.cellules[adr(1, j + 1)] = brut ? { v: t } : { v: t, g: true };
    const col = lignes.map(l => l[j] ?? ''), dec = col.some(x => /^-?[\d\s\u00a0\u202f]+,\d{1,2}$/.test(x)) && Math.max(...col.map(x => (x.match(/^-?[\d\s\u00a0\u202f]+,(\d+)$/) || [, ''])[1].length));
    col.forEach((x, i) => { if (x === '') return; const s = saisie(x), k = { v: s.v }; if (s.n) { k.n = s.n; if (s.d !== undefined) k.d = s.d; } else if (typeof s.v === 'number' && dec > 1) { k.n = 'nb'; k.d = 2; } F.cellules[adr(i + 2, j + 1)] = k; });
    if (!brut) F.largeurs[lettre(j + 1)] = t ? largeurDe([t + '  ', ...col]) : 40;
  });
  return { ...D, feuilles: [F] };
}

// ----- Zones -----
export const norm = s => ({ r1: Math.min(s.r, s.r0), r2: Math.max(s.r, s.r0), c1: Math.min(s.c, s.c0), c2: Math.max(s.c, s.c0) });
export function etendue(F) { let r = 0, c = 0; for (const a in F.cellules) { const x = F.cellules[a]; if (x.f || (x.v ?? null) !== null) { const [i, j] = deAdr(a); if (i > r) r = i; if (j > c) c = j; } } return [r, c]; }
// Région courante : le bloc de cellules remplies autour d'une cellule
export function region(S, f, r, c) {
  const plein = (i, j) => i > 0 && j > 0 && valeur(S, f, i, j) !== null, z = { r1: r, r2: r, c1: c, c2: c };
  for (let bouge = true; bouge;) { bouge = false; const t = (l, c) => { for (let i = l[0]; i <= l[1]; i++) for (let j = c[0]; j <= c[1]; j++) if (plein(i, j)) return true; };
    if (z.r1 > 1 && t([z.r1 - 1, z.r1 - 1], [z.c1 - 1, z.c2 + 1])) { z.r1--; bouge = true; } if (t([z.r2 + 1, z.r2 + 1], [z.c1 - 1, z.c2 + 1])) { z.r2++; bouge = true; }
    if (z.c1 > 1 && t([z.r1 - 1, z.r2 + 1], [z.c1 - 1, z.c1 - 1])) { z.c1--; bouge = true; } if (t([z.r1 - 1, z.r2 + 1], [z.c2 + 1, z.c2 + 1])) { z.c2++; bouge = true; } }
  return z;
}
export const lireZone = t => { const m = t.replace(/^=/, '').replace(/\$/g, '').match(/^(?:(?:'(.+)'|([^!:]+))!)?([A-Z]{1,3}\d+)(?::([A-Z]{1,3}\d+))?$/i); if (!m) return null; const [r, c] = deAdr(m[3]), [r0, c0] = deAdr(m[4] || m[3]); return { feuille: m[1] || m[2] || null, ...norm({ r, c, r0, c0 }) }; };
export const nomZone = (z, abs) => { const d = abs ? '$' : '', a = (r, c) => d + lettre(c) + d + r; return a(z.r1, z.c1) + (z.r1 === z.r2 && z.c1 === z.c2 ? '' : ':' + a(z.r2, z.c2)); };
// La première ligne est-elle une ligne de titres ? (textes au-dessus de nombres, ou titres en gras)
export function aTitres(S, f, z) { if (z.r1 === z.r2) return false; let t = 0, n = 0; for (let c = z.c1; c <= z.c2; c++) { const a = valeur(S, f, z.r1, c), b = valeur(S, f, z.r1 + 1, c); if (typeof a === 'number') return false; if (a !== null) t++; if (typeof b === 'number') n++; } const F = S.feuilles[f], g = r => cellule(F, r, z.c1)?.g; return t > 0 && (n > 0 || (!!g(z.r1) && !g(z.r1 + 1)) || !!F.filtre); }

// ----- Trier -----
const rang = v => v === null || v === '' ? 3 : v instanceof Err ? 2.5 : typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
export const ordreTri = (a, b, sens) => { const x = rang(a), y = rang(b); return x === 3 || y === 3 ? x - y : (x !== y ? x - y : a instanceof Err ? 0 : comparer(a, b)) * sens; };
export function trier(S, f, z, cles) {
  const F = S.feuilles[f], l = []; for (let r = z.r1; r <= z.r2; r++) if (!F.filtrees.includes(r)) l.push(r);
  const vals = new Map(l.map(r => [r, cles.map(k => valeur(S, f, r, k.c))])), o = l.slice().sort((a, b) => { for (let i = 0; i < cles.length; i++) { const d = ordreTri(vals.get(a)[i], vals.get(b)[i], cles[i].sens); if (d) return d; } return a - b; });
  const neuf = {}; o.forEach((de, i) => { for (let c = z.c1; c <= z.c2; c++) { const x = F.cellules[adr(de, c)]; if (x) neuf[adr(l[i], c)] = x.f ? { ...x, f: decaler(x.f, l[i] - de, 0) } : x; } });
  for (const r of l) for (let c = z.c1; c <= z.c2; c++) delete F.cellules[adr(r, c)]; Object.assign(F.cellules, neuf); maj(S);
}

// ----- Filtrer : crit[colonne] = { vals:[textes gardés] } ou { ops:[[op, valeur], …], et } -----
export const texteCell = (S, f, r, c) => affiche(valeur(S, f, r, c), cellule(S.feuilles[f], r, c));
export function appliquerFiltre(S, f) {
  const F = S.feuilles[f]; F.filtrees = []; if (!F.filtre) return maj(S);
  const { r1, r2, crit } = F.filtre; for (let r = r1 + 1; r <= r2; r++) for (const c in crit) { const k = crit[c], v = valeur(S, f, r, +c), t = affiche(v, cellule(F, r, +c)), ok = k.vals ? k.vals.includes(t.toLowerCase()) : k.haut ? typeof v === 'number' && v >= k.haut : k.ops[k.et === false ? 'some' : 'every'](([o, x]) => o ? critere(o + x)(v) : true); if (!ok) { F.filtrees.push(r); break; } }
  maj(S);
}

// ----- Doublons -----
export function dedoublonner(S, f, z, cols, titres) {
  const F = S.feuilles[f], vu = new Set(), gardees = []; let n = 0;
  for (let r = z.r1 + (titres ? 1 : 0); r <= z.r2; r++) { const k = cols.map(c => texteCell(S, f, r, c).toLocaleLowerCase('fr')).join('\u0001'); if (vu.has(k)) n++; else { vu.add(k); gardees.push(r); } }
  const debut = z.r1 + (titres ? 1 : 0), neuf = {}; gardees.forEach((de, i) => { for (let c = z.c1; c <= z.c2; c++) { const x = F.cellules[adr(de, c)]; if (x) neuf[adr(debut + i, c)] = x.f ? { ...x, f: decaler(x.f, debut + i - de, 0) } : x; } });
  for (let r = debut; r <= z.r2; r++) for (let c = z.c1; c <= z.c2; c++) delete F.cellules[adr(r, c)]; Object.assign(F.cellules, neuf); maj(S);
  return [n, gardees.length];
}
// ----- Convertir : seps (caractères), formats par colonne : 'std' | 'texte' | 'date' | 'non' -----
export function decouper(t, seps, suivis) { const l = ['']; let q = false; for (const c of t) { if (c === '"') q = !q; else if (!q && seps.includes(c)) { if (!(suivis && l.at(-1) === '')) l.push(''); } else l[l.length - 1] += c; } return l; }
export function convertir(S, f, z, seps, formats = [], suivis) {
  const F = S.feuilles[f]; for (let r = z.r1; r <= z.r2; r++) { const t = texteEdit(S, f, r, z.c1); if (!t) continue; let k = 0; decouper(t, seps, suivis).forEach((p, j) => { const g = formats[j] || 'std'; if (g === 'non') return; const c = z.c1 + k++; const x = F.cellules[adr(r, c)]; if (x) { delete x.v; delete x.f; if (x.n === 'texte') delete x.n; } if (g === 'texte') F.cellules[adr(r, c)] = { ...x, v: p, n: 'texte' }; else if (g === 'date' && lireDate(p.trim(), '[/. -]') !== null) F.cellules[adr(r, c)] = { ...x, v: lireDate(p.trim(), '[/. -]'), n: 'date' }; else ecrire(F, r, c, p === '' ? null : p[0] === '=' ? "'" + p : p); }); } maj(S);
}
// Texte montré dans la barre de formule
export function texteEdit(S, f, r, c) { const x = cellule(S.feuilles[f], r, c); if (!x) return ''; if (x.f) return x.f; const v = x.v ?? null; if (v === null) return ''; if (typeof v === 'number') { if (x.n === 'pct') return affiche(+(v * 100).toPrecision(15), {}, 17) + '%'; if (x.n === 'date' || x.n === 'longue') return affiche(v, { n: 'date' }); if (x.n === 'heure') return affiche(v, x); return affiche(v, {}, 17); } return (x.apo ? "'" : '') + affiche(v); }

// ----- Recopier -----
const LISTES = [['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'], ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim']];
const casse = (m, s) => /^\p{Lu}+$/u.test(m) && m.length > 1 ? s.toUpperCase() : /^\p{Lu}/u.test(m) ? s[0].toUpperCase() + s.slice(1) : s;
function suite(src, i, n) {
  // src : cellules de départ dans l'ordre de la recopie ; i : rang voulu après la dernière
  const x = src[i % n], v = x?.v ?? null, tour = Math.floor(i / n) + 1, nb = src.map(y => y?.v);
  if (!x || v === null) return x ? { ...x } : null;
  if (nb.every(y => typeof y === 'number') && (n > 1 || x.n === 'date')) { const pas = n > 1 ? (nb[n - 1] - nb[0]) / (n - 1) : 1; return { ...x, v: +(nb[n - 1] + pas * (i + 1)).toPrecision(15) }; }
  if (typeof v === 'string') { for (const L of LISTES) { const k = L.indexOf(v.toLowerCase()); if (k >= 0) { const pas = n > 1 && L.includes(String(nb[1]).toLowerCase()) ? n : n, s = L[(k + (n > 1 ? pas : 1) * tour) % L.length]; return { ...x, v: casse(v, s) }; } } const m = v.match(/^(.*?)(\d+)$/); if (m && m[2].length < 12) { const num = n > 1 && src.every(y => typeof y?.v === 'string' && y.v.replace(/\d+$/, '') === m[1]) ? +src[n - 1].v.match(/\d+$/)[0] + (+src[1].v.match(/\d+$/)[0] - +src[0].v.match(/\d+$/)[0]) * (i + 1) : +m[2] + tour; return { ...x, v: m[1] + String(num).padStart(m[2].length, '0') }; } }
  return { ...x };
}
export function recopier(S, f, z, vers) {
  const F = S.feuilles[f], vert = vers.r2 !== z.r2 || vers.r1 !== z.r1, sens = vert ? (vers.r2 > z.r2 ? 1 : -1) : (vers.c2 > z.c2 ? 1 : -1), n = vert ? z.r2 - z.r1 + 1 : z.c2 - z.c1 + 1, long = vert ? (sens > 0 ? vers.r2 - z.r2 : z.r1 - vers.r1) : (sens > 0 ? vers.c2 - z.c2 : z.c1 - vers.c1);
  const rangs = i => vert ? [z.c1 + i] : [z.r1 + i], larg = vert ? z.c2 - z.c1 + 1 : z.r2 - z.r1 + 1;
  for (let k = 0; k < larg; k++) {
    const [t] = rangs(k), pos = i => { const p = sens > 0 ? (vert ? z.r1 : z.c1) + i : (vert ? z.r2 : z.c2) - i; return vert ? [p, t] : [t, p]; }, src = Array.from({ length: n }, (_, i) => cellule(F, ...pos(i)));
    for (let i = 0; i < long; i++) { const [r, c] = pos(n + i), x = src[i % n]; let y; if (x?.f) { const [r0, c0] = pos(i % n); y = { ...x, f: decaler(x.f, r - r0, c - c0) }; } else y = suite(src, i, n); if (vert && F.filtrees.includes(r)) continue; if (y) F.cellules[adr(r, c)] = y; else delete F.cellules[adr(r, c)]; }
  } maj(S);
}

// ----- Insérer et supprimer des lignes ou des colonnes -----
export function decalerFeuille(S, f, axe, pos, n) {
  const F = S.feuilles[f], neuf = {}, k = axe === 'l' ? 0 : 1, dehors = p => n < 0 && p >= pos && p < pos - n, vers = p => p < pos ? p : p + n;
  for (const a in F.cellules) { const p = deAdr(a); if (dehors(p[k])) continue; p[k] = vers(p[k]); neuf[adr(...p)] = F.cellules[a]; }
  if (n > 0 && pos > 1) for (const a in F.cellules) { const p = deAdr(a); if (p[k] !== pos - 1) continue; const { v, f: g, apo, ...style } = F.cellules[a]; if (Object.keys(style).length) for (let i = 0; i < n; i++) { const q = [...p]; q[k] = pos + i; neuf[adr(...q)] = { ...style }; } }
  F.cellules = neuf;
  for (const X of S.feuilles) for (const a in X.cellules) if (X.cellules[a].f) X.cellules[a].f = inserer(X.cellules[a].f, X === F, F.nom, axe, pos, n);
  const M = axe === 'l' ? 'hauteurs' : 'largeurs', m = {}; for (const x in F[M]) { const p = axe === 'l' ? +x : deAdr(x + 1)[1]; if (!dehors(p)) m[axe === 'l' ? vers(p) : lettre(vers(p))] = F[M][x]; } F[M] = m;
  const [d, e] = axe === 'l' ? ['r1', 'r2'] : ['c1', 'c2'], bouge = z => { if (n > 0) { if (z[d] >= pos) z[d] += n; if (z[e] >= pos) z[e] += n; } else { const fin = pos - n - 1; if (z[d] >= pos && z[e] <= fin) return false; z[d] = z[d] >= pos && z[d] <= fin ? pos : vers(z[d]); z[e] = z[e] >= pos && z[e] <= fin ? pos - 1 : vers(z[e]); } return true; };
  F.mfc = F.mfc.filter(x => bouge(x.z)); F.graphiques = F.graphiques.filter(g => S.feuilles.indexOf(F) !== (g.f ?? f) || bouge(g.z));
  for (const X of S.feuilles) if (X.tcd?.source.f === f) bouge(X.tcd.source.z);
  if (F.filtre) { if (axe === 'c') { const cr = {}; for (const c in F.filtre.crit) if (!dehors(+c)) cr[vers(+c)] = F.filtre.crit[c]; F.filtre.crit = cr; } if (!bouge(F.filtre)) F.filtre = null; }
  if (axe === 'l') { F.filtrees = F.filtrees.filter(r => !dehors(r)).map(vers); F.masquees = F.masquees.filter(r => !dehors(r)).map(vers); } maj(S);
}
export function deplacer(S, f, z, fd, r, c) {
  const F = S.feuilles[f], D = S.feuilles[fd], dr = r - z.r1, dc = c - z.c1, pris = [];
  for (let i = z.r1; i <= z.r2; i++) for (let j = z.c1; j <= z.c2; j++) { pris.push([i, j, F.cellules[adr(i, j)]]); delete F.cellules[adr(i, j)]; }
  if (f === fd) for (const X of S.feuilles) for (const a in X.cellules) if (X.cellules[a].f) X.cellules[a].f = suivre(X.cellules[a].f, X === F, F.nom, z, dr, dc);
  for (const [i, j, x] of pris) if (x) D.cellules[adr(i + dr, j + dc)] = f === fd && x.f ? { ...x, f: suivre(x.f, true, F.nom, z, dr, dc) } : x; else delete D.cellules[adr(i + dr, j + dc)]; maj(S);
}
export function renommerFeuille(S, f, nom) { const avant = S.feuilles[f].nom; S.feuilles[f].nom = nom; for (const X of S.feuilles) for (const a in X.cellules) if (X.cellules[a].f) X.cellules[a].f = renommer(X.cellules[a].f, avant, nom); maj(S); }

// ----- Mise en forme conditionnelle : { z, type:'cel'|'formule'|'haut'|'double'|'barre'|'nuance', op, v, v2, f, style } -----
export function stylesMfc(S, f) {
  const F = S.feuilles[f], M = new Map(), poser = (r, c, s) => { const k = adr(r, c); M.set(k, { ...s, ...M.get(k) }); };
  for (const R of F.mfc) {
    const z = R.z, l = []; for (let r = z.r1; r <= z.r2; r++) for (let c = z.c1; c <= z.c2; c++) l.push([r, c, valeur(S, f, r, c)]);
    const nb = l.map(x => x[2]).filter(v => typeof v === 'number'), num = x => { if (typeof x !== 'string') return x; if (x[0] === '=') return evaluer(S, x, f); return saisie(x).v; }, a = num(R.v), b = num(R.v2);
    let t; if (R.type === 'formule') t = (r, c) => { const v = evaluer(S, decaler(R.f, r - z.r1, c - z.c1), f, r, c); return v === true || (typeof v === 'number' && v !== 0); };
    else if (R.type === 'double') { const n = new Map(); for (const [, , v] of l) if (v !== null) { const k = String(v).toLowerCase(); n.set(k, (n.get(k) || 0) + 1); } t = (r, c, v) => v !== null && (n.get(String(v).toLowerCase()) > 1) === !R.uniques; }
    else if (R.type === 'haut') { const s = nb.slice().sort((x, y) => R.bas ? x - y : y - x), k = R.pct ? Math.max(1, Math.floor(s.length * a / 100)) : a, m = s[Math.min(k, s.length) - 1]; t = (r, c, v) => typeof v === 'number' && (R.bas ? v <= m : v >= m); }
    else if (R.type === 'moyenne') { const m = nb.reduce((x, y) => x + y, 0) / nb.length; t = (r, c, v) => typeof v === 'number' && (R.bas ? v < m : v > m); }
    else if (R.type === 'barre') { const m = Math.max(...nb, 0); for (const [r, c, v] of l) if (typeof v === 'number' && v > 0) poser(r, c, { barre: Math.round(v / m * 100), coulBarre: R.coul }); continue; }
    else if (R.type === 'nuance') { const s = nb.slice().sort((x, y) => x - y), mi = s[0], ma = s.at(-1), me = s[s.length >> 1], C = R.coul, mel = (p, q, k) => `rgb(${p.map((x, i) => Math.round(x + (q[i] - x) * k)).join()})`; for (const [r, c, v] of l) if (typeof v === 'number') poser(r, c, { fond: v <= me ? mel(C[0], C[1], (v - mi) / (me - mi || 1)) : mel(C[1], C[2], (v - me) / (ma - me || 1)) }); continue; }
    else { const mot = String(R.v ?? '').toLowerCase(); t = (r, c, v) => { if (v === null || v instanceof Err) return false; const d = comparer(v, a); switch (R.op) { case '>': return d > 0; case '<': return d < 0; case '>=': return d >= 0; case '<=': return d <= 0; case '=': return d === 0; case '<>': return d !== 0; case 'entre': return d >= 0 && comparer(v, b) <= 0; default: return !!mot && texteCell(S, f, r, c).toLowerCase().includes(mot); } }; }
    for (const [r, c, v] of l) if (t(r, c, v)) poser(r, c, R.style);
  } return M;
}

// ----- Tableau croisé dynamique -----
export const FNS = { Somme: l => +l.filter(v => typeof v === 'number').reduce((a, b) => a + b, 0).toPrecision(15), Nombre: l => l.filter(v => v !== null).length, Moyenne: l => { const n = l.filter(v => typeof v === 'number'); return n.length ? n.reduce((a, b) => a + b, 0) / n.length : null; }, Max: l => { const n = l.filter(v => typeof v === 'number'); return n.length ? Math.max(...n) : null; }, Min: l => { const n = l.filter(v => typeof v === 'number'); return n.length ? Math.min(...n) : null; } };
export function lireSource(S, T) { const { f, z } = T.source; T.champs = []; for (let c = z.c1; c <= z.c2; c++) T.champs.push(texteCell(S, f, z.r1, c)); T.formats = T.champs.map((_, i) => { const x = cellule(S.feuilles[f], z.r1 + 1, z.c1 + i); return { n: x?.n, d: x?.d }; }); T.lignesSrc = []; for (let r = z.r1 + 1; r <= z.r2; r++) { const l = []; for (let c = z.c1; c <= z.c2; c++) { const v = valeur(S, f, r, c); l.push(v instanceof Err ? v.t : v); } T.lignesSrc.push(l); } }
export const numerique = (T, i) => { const v = T.lignesSrc.map(l => l[i]).filter(x => x !== null); return v.length > 0 && v.every(x => typeof x === 'number') && T.formats[i].n !== 'date'; };
// Nom d'un élément, tel qu'il s'affiche ; une cellule vide donne (vide)
export const nomItem = (T, i, v) => v === null || v === '' ? '(vide)' : affiche(v, T.formats[i].n === 'date' ? { n: 'date' } : {});
export const items = (T, i) => { const m = new Map(); for (const l of T.lignesSrc) { const n = nomItem(T, i, l[i]); if (!m.has(n.toLowerCase())) m.set(n.toLowerCase(), [n, l[i]]); } return [...m.values()].sort((a, b) => ordreTri(a[1], b[1], 1)).map(x => x[0]); };
// Reconstruit les cellules de la feuille du tableau croisé. T : { source, lignes, colonnes, valeurs:[{ i, fn, nom, montrer }], filtres:[i], exclus:{ i:[noms] }, tri:{ i:{ sens, val } } }
export function construireTcd(S, f) {
  const F = S.feuilles[f], T = F.tcd; for (const a of T.pose || []) delete F.cellules[a]; T.pose = []; T.quoi = {};
  const mettre = (r, c, x, q) => { const a = adr(r, c); F.cellules[a] = x; T.pose.push(a); if (q) T.quoi[a] = q; };
  const garde = T.lignesSrc.filter(l => Object.entries(T.exclus).every(([i, ex]) => !ex.includes(nomItem(T, +i, l[i]).toLowerCase())));
  let r = T.r || 3; const c0 = T.c || 1, V = T.valeurs, nomV = v => v.nom || `${v.fn === 'Somme' ? 'Somme de' : v.fn === 'Nombre' ? 'Nombre de' : v.fn === 'Moyenne' ? 'Moyenne de' : v.fn + '. de'} ${T.champs[v.i]}`;
  T.filtres.forEach((i, k) => { const y = r - T.filtres.length - 1 + k, ex = T.exclus[i]?.length, it = items(T, i), g = it.filter(n => !T.exclus[i]?.includes(n.toLowerCase())); if (y > 0) { mettre(y, c0, { v: T.champs[i] }); mettre(y, c0 + 1, { v: !ex ? '(Tous)' : g.length === 1 ? g[0] : '(Plusieurs éléments)' }, { filtre: i }); } });
  if (!T.lignes.length && !T.colonnes.length && !V.length) { F.largeurs[lettre(c0)] ||= 64; return maj(S); }
  const cle = (ch, l) => ch.map(i => nomItem(T, i, l[i])), val = (v, l) => FNS[v.fn](l.map(x => x[v.i]));
  const groupes = (l, i) => { const m = new Map(); for (const x of l) { const n = nomItem(T, i, x[i]), k = n.toLowerCase(); if (!m.has(k)) m.set(k, { n, v: x[i], l: [] }); m.get(k).l.push(x); } const t = T.tri[i], g = [...m.values()].sort((a, b) => ordreTri(a.v, b.v, 1)); return !t ? g : g.sort((a, b) => (t.val !== undefined && V[t.val] ? (val(V[t.val], a.l) ?? 0) - (val(V[t.val], b.l) ?? 0) : ordreTri(a.v, b.v, 1)) * t.sens); };
  const cols = []; (function des(l, k, pile) { if (k === T.colonnes.length) return cols.push(pile); for (const g of groupes(l, T.colonnes[k])) des(g.l, k + 1, [...pile, g.n]); })(garde, 0, []);
  const pleins = T.colonnes.length ? cols : [[]], totC = T.colonnes.length > 0, nv = Math.max(V.length, 1), G = { g: true, fond: '#C0E4F5', tcd: 1 }, format = v => { const x = T.formats[v.i]; return v.nf ? v.nf : v.montrer && v.montrer !== 'normal' ? { n: 'pct', d: 2 } : v.fn === 'Nombre' ? {} : x.n && x.n !== 'date' ? { n: x.n, d: x.d } : {}; };
  const total = V.map(v => val(v, garde)), filtreC = (l, p) => l.filter(x => { const k = cle(T.colonnes, x); return p.every((n, i) => n.toLowerCase() === k[i].toLowerCase()); });
  const poserVals = (y, l, style) => { pleins.concat(totC ? [null] : []).forEach((p, k) => V.forEach((v, j) => { const col = p ? garde && filtreC(garde, p) : garde; let x = l.length ? val(v, p ? filtreC(l, p) : l) : null; if (p && !filtreC(l, p).length) x = null; if (x !== null && v.montrer === 'total') x = x / total[j]; else if (x !== null && v.montrer === 'colonne') x = x / val(v, col); else if (x !== null && v.montrer === 'ligne') x = x / val(v, l); mettre(y, c0 + 1 + k * nv + j, { ...(x === null ? {} : { v: x }), ...format(v), ...style }, { val: j }); })); };
  const nl = pleins.length + (totC ? 1 : 0);
  if (totC) {
    mettre(r, c0, { ...G, ...(V.length === 1 ? { v: nomV(V[0]) } : {}) }, V.length === 1 ? { val: 0 } : null); mettre(r, c0 + 1, { ...G, v: 'Étiquettes de colonnes' }, { axe: 'colonnes' }); for (let k = 2; k <= nl * nv; k++) mettre(r, c0 + k, { ...G }); r++;
    if (V.length > 1) { mettre(r, c0, { ...G }); pleins.forEach((p, k) => { mettre(r, c0 + 1 + k * nv, { ...G, v: p.join(' - ') }); for (let j = 1; j < nv; j++) mettre(r, c0 + 1 + k * nv + j, { ...G }); }); V.forEach((v, j) => mettre(r, c0 + 1 + pleins.length * nv + j, { ...G, v: 'Total ' + nomV(v) })); r++; }
    mettre(r, c0, { ...G, v: 'Étiquettes de lignes' }, { axe: 'lignes' }); pleins.concat([null]).forEach((p, k) => { for (let j = 0; j < nv; j++) mettre(r, c0 + 1 + k * nv + j, { ...G, ...(V.length > 1 ? (p ? { v: nomV(V[j]) } : {}) : { v: p ? p.join(' - ') : 'Total général' }) }); });
  } else { if (T.lignes.length) mettre(r, c0, { ...G, v: 'Étiquettes de lignes' }, { axe: 'lignes' }); V.forEach((v, j) => mettre(r, c0 + (T.lignes.length ? 1 : 0) + j, { ...G, v: nomV(v), ...(T.lignes.length ? {} : { g: false, fond: undefined }) }, { val: j })); }
  r++;
  if (T.lignes.length) {
    (function des(l, k) { for (const g of groupes(l, T.lignes[k])) { const fin = k === T.lignes.length - 1; mettre(r, c0, { v: g.n, ret: k, ...(fin ? {} : { g: true }) }, { item: T.lignes[k], nom: g.n }); if (V.length) poserVals(r, g.l, fin ? {} : { g: true }); r++; if (!fin) des(g.l, k + 1); } })(garde, 0);
    mettre(r, c0, { ...G, v: 'Total général' }); if (V.length) poserVals(r, garde, G);
  } else if (V.length) { if (totC) { mettre(r, c0, { v: 'Total', g: false }); poserVals(r, garde, {}); } else V.forEach((v, j) => mettre(r, c0 + j, { v: val(v, garde), ...format(v) }, { val: j })); }
  T.zone = { r1: T.r || 3, c1: c0, r2: r, c2: c0 + (totC ? nl * nv : (T.lignes.length ? 1 : 0) + V.length - 1) };
  const mesure = {}; for (const a of T.pose) { const [, c] = deAdr(a), x = F.cellules[a], t = affiche(x.v ?? null, x); mesure[c] = Math.max(mesure[c] || 0, t.length * 6.9 + 14 + (T.quoi[a]?.axe || T.quoi[a]?.filtre !== undefined ? 20 : 0)); } for (const c in mesure) F.largeurs[lettre(+c)] = Math.round(Math.max(mesure[c], 64)); maj(S);
}
export const creerTcd = (S, source, r = 3, c = 1) => { const T = { source, r, c, lignes: [], colonnes: [], valeurs: [], filtres: [], exclus: {}, tri: {} }; lireSource(S, T); return T; };
export { serie };

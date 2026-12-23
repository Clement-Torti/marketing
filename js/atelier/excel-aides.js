// Aides communes aux tutoriels et aux missions d'Excel : tables, lectures d'une cellule, sélecteurs fréquents.
import { deAdr, valeur, Err } from './excel-moteur.js';
import { depuisTable, etendue, stylesMfc } from './excel-classeur.js';
// ----- Aides -----
export const T = (cols, lignes, fichier, plus = {}, cel = {}) => { const D = depuisTable(cols.split(';'), lignes.map(l => Array.isArray(l) ? l : l.split(';')), fichier, plus), F = D.feuilles[0]; for (const a in cel) F.cellules[a] = typeof cel[a] === 'object' ? cel[a] : { t: cel[a] }; Object.assign(F.largeurs, plus.largeurs); return D; };
export const v = (S, a, f = 0) => valeur(S, f, ...deAdr(a)), fm = (S, a, f = 0) => (S.feuilles[f].cellules[a]?.f || '').replace(/\s/g, ''), pres = (x, n, t = 0.006) => typeof x === 'number' && Math.abs(x - n) <= t;
export const sel = S => S.feuilles[S.active].sel, active = (S, a) => { const [r, c] = deAdr(a), s = sel(S); return s.r === r && s.c === c; }, enCours = S => (S.saisie?.texte || '').replace(/\s/g, '').toUpperCase();
export const zone = (S, r1, c1, r2, c2) => { const s = sel(S); return Math.min(s.r, s.r0) === r1 && Math.max(s.r, s.r0) === r2 && Math.min(s.c, s.c0) === c1 && Math.max(s.c, s.c0) === c2; };
export const plage = (S, col, a, b, f = 0) => Array.from({ length: b - a + 1 }, (_, i) => v(S, col + (a + i), f)), total = l => l.reduce((x, y) => x + (typeof y === 'number' ? y : 0), 0);
export const c = a => `[data-c=${a}]`, R = k => `[data-onglet-ruban=${k}]`, ouvert = (a, k) => a.querySelector(R(k) + '[aria-selected=true]'), dlg = (a, t) => a.querySelector(`.dlg[aria-label^="${t}"]`), OK = '.dlg footer .def', sf = x => String(x ?? '').toLowerCase();
// Cible qui suit l'élève : le bouton s'il est visible, sinon l'onglet du ruban où il se trouve
export const via = (k, q) => a => { const b = a.querySelector(q); return b?.offsetWidth ? b : a.querySelector(R(k)); };
export const tcd = S => S.feuilles.find(f => f.tcd)?.tcd, champs = (S, z) => { const t = tcd(S); return t ? t[z].map(i => t.champs[i]) : []; }, vals = S => (tcd(S)?.valeurs || []).map(x => [tcd(S).champs[x.i], x.fn]), grandTotal = S => { const i = S.feuilles.findIndex(f => f.tcd); return i < 0 || !tcd(S).zone ? null : valeur(S, i, tcd(S).zone.r2, tcd(S).zone.c2); };
export const rouges = (S, f = 0) => { const n = {}; for (const [a, s] of stylesMfc(S, f)) if (s.fond || s.coul) { const [r] = deAdr(a); (n[r] ??= new Set()).add(a.replace(/\d/g, '')); } return n; };

// Lignes de la feuille où la colonne col contient un texte donné, lignes colorées dans une colonne, texte simple d'une cellule
export const ligne = (S, col, re, f = 0) => { const [n] = etendue(S.feuilles[f]); for (let r = 1; r <= n; r++) if (re.test(String(v(S, col + r, f) ?? ''))) return r; return 0; };
export const colorees = (S, col, f = 0) => Object.entries(rouges(S, f)).filter(([, x]) => x.has(col)).map(([r]) => r).join();
export const euro = (S, a, f = 0) => ['euro', 'compta'].includes(S.feuilles[f].cellules[a]?.n), pour100 = (S, a, f = 0) => S.feuilles[f].cellules[a]?.n === 'pct', estDate = (S, a, f = 0) => ['date', 'longue'].includes(S.feuilles[f].cellules[a]?.n);

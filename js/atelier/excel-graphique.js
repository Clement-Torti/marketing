// Graphiques : histogramme, barres, courbe, secteurs, dessinés en SVG avec les couleurs du thème Office
import { esc } from './base.js';
import { valeur, affiche } from './excel-moteur.js';
import { cellule, texteCell } from './excel-classeur.js';
export const COULEURS = ['#156082', '#E97132', '#196B24', '#0F9ED5', '#A02B93', '#4EA72E'];
export const TYPES = { colonnes: 'Histogramme groupé', empile: 'Histogramme empilé', barres: 'Barres groupées', courbe: 'Courbe', marques: 'Courbe avec marques', secteurs: 'Secteurs' };
// Séries lues dans la zone (ou dans deux zones côte à côte : étiquettes et valeurs)
export function series(S, g) {
  const f = g.f, zs = [g.z, ...(g.zs || [])], cols = [], F = S.feuilles[f]; for (const z of zs) for (let c = z.c1; c <= z.c2; c++) cols.push(c);
  let l = []; for (let r = g.z.r1; r <= g.z.r2; r++) if (!F.filtrees.includes(r)) l.push(cols.map(c => ({ v: valeur(S, f, r, c), t: texteCell(S, f, r, c), x: cellule(F, r, c) })));
  const est = x => typeof x.v === 'number', haut = l.length > 1 && l[0].slice(1).every(x => !est(x)) && l.slice(1).some(z => z.slice(cols.length > 1 ? 1 : 0).some(est)) && (cols.length > 1 || !est(l[0][0])), gauche = cols.length > 1 && l.slice(haut ? 1 : 0).every(z => !est(z[0]) || z[0].x?.n === 'date');
  let tete = haut ? l[0] : null, corps = haut ? l.slice(1) : l, k = gauche ? 1 : 0;
  let cats = corps.map((z, i) => gauche ? z[0].t : String(i + 1)), s = cols.slice(k).map((_, j) => ({ nom: tete?.[j + k].t || `Série${j + 1}`, v: corps.map(z => est(z[j + k]) ? z[j + k].v : null), x: corps[0]?.[j + k].x }));
  if (g.inter) { const n = s; s = cats.map((c, i) => ({ nom: c, v: n.map(y => y.v[i]), x: n[0]?.x })); cats = n.map(y => y.nom); }
  return { cats, s: s.filter(y => y.v.some(v => v !== null)) };
}
const pas = (max, min) => { const b = (max - min) / 5 || 1, p = 10 ** Math.floor(Math.log10(b)), k = [1, 2, 5, 10].find(x => x * p >= b); return k * p; };
export function dessiner(S, g) {
  const { cats, s } = series(S, g), W = g.w, H = g.h, titre = g.titre ?? (s.length === 1 ? s[0].nom : 'Titre du graphique');
  let h = ''; const T = (x, y, t, a = 'middle', plus = '') => `<text x="${x}" y="${y}" text-anchor="${a}" ${plus}>${esc(t)}</text>`, legende = s.length > 1 || g.type === 'secteurs', bas = legende ? 26 : 8, y0 = titre ? 40 : 12, f = v => affiche(v, { ...s[0]?.x, d: s[0]?.x?.n ? (Number.isInteger(v) ? 0 : s[0].x.d) : undefined });
  if (!s.length) return { titre, svg: T(W / 2, H / 2, 'Aucune donnée') };
  if (g.type === 'secteurs') {
    const v = s[0].v.map(x => Math.max(x || 0, 0)), tot = v.reduce((a, b) => a + b, 0) || 1, R = Math.min(W, H - y0 - bas - 16) / 2 - 8, cx = W / 2, cy = y0 + (H - y0 - bas) / 2; let a = -Math.PI / 2;
    v.forEach((x, i) => { const b = a + x / tot * Math.PI * 2, P = (t, r) => `${cx + Math.cos(t) * r},${cy + Math.sin(t) * r}`; h += x === tot ? `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${COULEURS[i % 6]}"/>` : `<path d="M${cx},${cy}L${P(a, R)}A${R},${R} 0 ${b - a > Math.PI ? 1 : 0} 1 ${P(b, R)}Z" fill="${COULEURS[i % 6]}" stroke="#fff"/>`; if (g.etiquettes && x) { const [tx, ty] = P((a + b) / 2, R * .65).split(','); h += T(tx, +ty + 4, Math.round(x / tot * 100) + '%', 'middle', 'style="fill:#fff"'); } a = b; });
  } else {
    const tous = g.type === 'empile' ? cats.map((_, i) => s.reduce((t, x) => t + (x.v[i] || 0), 0)) : s.flatMap(x => x.v.filter(v => v !== null)), mx = Math.max(...tous, 0), mn = Math.min(...tous, 0), p = pas(mx, mn), lo = Math.floor(mn / p) * p, hi = Math.ceil(mx / p + (mx > 0 && mx / p % 1 === 0 ? .01 : 0)) * p, n = Math.round((hi - lo) / p), larg = Math.max(...Array.from({ length: n + 1 }, (_, i) => f(lo + i * p).length)) * 5.4 + 14, axe = '#d9d9d9';
    if (g.type === 'barres') {
      const L = Math.min(Math.max(...cats.map(c => c.length)) * 5.6 + 16, W * .4), x0 = L, x1 = W - 20, y1 = H - bas - 22, X = v => x0 + (v - lo) / (hi - lo) * (x1 - x0), pasY = (y1 - y0) / cats.length, e = pasY * .7 / s.length;
      for (let i = 0; i <= n; i++) h += `<path d="M${X(lo + i * p)},${y0}V${y1}" stroke="${axe}"/>` + T(X(lo + i * p), y1 + 15, f(lo + i * p));
      cats.forEach((c, i) => { const yb = y1 - (i + 1) * pasY; h += T(x0 - 6, yb + pasY / 2 + 4, c.length > L / 5.2 ? c.slice(0, L / 5.6) + '…' : c, 'end'); s.forEach((z, j) => { const v = z.v[i]; if (v === null) return; h += `<rect x="${Math.min(X(0), X(v))}" y="${yb + pasY * .15 + j * e}" width="${Math.abs(X(v) - X(0))}" height="${e}" fill="${COULEURS[j % 6]}"><title>${esc(z.nom)}, ${esc(c)} : ${esc(affiche(v, z.x))}</title></rect>`; if (g.etiquettes) h += T(X(v) + 4, yb + pasY * .15 + j * e + e / 2 + 4, affiche(v, z.x), 'start'); }); });
      h += `<path d="M${X(0)},${y0}V${y1}" stroke="#bfbfbf"/>`;
    } else {
      const x0 = larg, x1 = W - 16, pasX = (x1 - x0) / cats.length, penche = Math.max(...cats.map(c => c.length)) * 5.6 > pasX, y1 = H - bas - (penche ? 58 : 24), Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0);
      for (let i = 0; i <= n; i++) h += `<path d="M${x0},${Y(lo + i * p)}H${x1}" stroke="${axe}"/>` + T(x0 - 6, Y(lo + i * p) + 4, f(lo + i * p), 'end');
      const saut = Math.ceil(cats.length * 12 / (x1 - x0)); cats.forEach((c, i) => { if (i % saut) return; const x = x0 + (i + .5) * pasX; h += penche ? T(x + 4, y1 + 13, c.length > 13 ? c.slice(0, 12) + '…' : c, 'end', `transform="rotate(-42 ${x + 4} ${y1 + 13})"`) : T(x, y1 + 16, c); });
      if (g.type === 'courbe' || g.type === 'marques') s.forEach((z, j) => { let d = '', suite = false; z.v.forEach((v, i) => { if (v === null) { suite = false; return; } const x = x0 + (i + .5) * pasX; d += `${suite ? 'L' : 'M'}${x},${Y(v)}`; suite = true; if (g.type === 'marques') h += `<circle cx="${x}" cy="${Y(v)}" r="3.500" fill="${COULEURS[j % 6]}"/>`; if (g.etiquettes) h += T(x, Y(v) - 7, affiche(v, z.x)); }); h += `<path d="${d}" fill="none" stroke="${COULEURS[j % 6]}" stroke-width="2.500" stroke-linejoin="round"/>`; });
      else cats.forEach((c, i) => { const e = pasX * .62 / (g.type === 'empile' ? 1 : s.length); let pile = 0; s.forEach((z, j) => { const v = z.v[i]; if (v === null) return; const x = x0 + i * pasX + pasX * .19 + (g.type === 'empile' ? 0 : j * e), a = g.type === 'empile' ? pile : 0, b = a + v; pile = b; h += `<rect x="${x}" y="${Math.min(Y(a), Y(b))}" width="${e}" height="${Math.abs(Y(a) - Y(b))}" fill="${COULEURS[j % 6]}"><title>${esc(z.nom)}, ${esc(c)} : ${esc(affiche(v, z.x))}</title></rect>`; if (g.etiquettes) h += T(x + e / 2, g.type === 'empile' ? (Y(a) + Y(b)) / 2 + 4 : Y(b) - 5, affiche(v, z.x)); }); });
      h += `<path d="M${x0},${Y(0)}H${x1}" stroke="#bfbfbf"/>`;
    }
  }
  if (legende) { const n = g.type === 'secteurs' ? cats : s.map(x => x.nom), l = n.map(x => Math.min(x.length, 22) * 5.6 + 24), tot = l.reduce((a, b) => a + b, 0); let x = Math.max((W - tot) / 2, 6); n.forEach((t, i) => { h += `<rect x="${x}" y="${H - 19}" width="8" height="8" fill="${COULEURS[i % 6]}"/>` + T(x + 12, H - 11, t.length > 22 ? t.slice(0, 21) + '…' : t, 'start'); x += l[i]; }); }
  return { titre, svg: h };
}

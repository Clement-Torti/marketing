// Dessin des visuels de Power BI : barres, courbe, carte, table, segment. Tout est calculé, en SVG ou en HTML.
import { esc } from './base.js';
import { CHAMPS } from './powerbi-donnees.js';
import { contenu, format, nomChamp, valeurs } from './powerbi-moteur.js';

export const COULEURS = ['#118dff', '#12239e', '#e66c37', '#6b007b', '#d9b300', '#197278'];
export const NUANCES = [['Bleu', '#118dff'], ['Bleu foncé', '#12239e'], ['Orange', '#e66c37'], ['Violet', '#6b007b'], ['Vert', '#197278'], ['Gris', '#8a8886']];
const court = (t, n) => t.length > n ? t.slice(0, Math.max(n - 1, 1)) + '…' : t, larg = t => t.length * 5.6;
const pas = max => { const b = 10 ** Math.floor(Math.log10(max || 1)), r = max / b; return r <= 1.2 ? b / 4 : r <= 2.4 ? b / 2 : r <= 6 ? b : b * 2; };
const cles = l => esc(JSON.stringify(l.cle));

function series(d, v) {
  if (d.dim.length > 1) {
    const cats = [...new Set(d.lignes.map(l => l.noms[0]))], noms = [...new Set(d.lignes.map(l => l.noms[1]))], o = CHAMPS[d.dim[1].f].ordre; if (o) noms.sort((a, b) => o.indexOf(a) - o.indexOf(b)); else noms.sort((a, b) => a.localeCompare(b, 'fr'));
    return { cats, series: noms.map((n, i) => ({ n, c: COULEURS[i % 6], met: d.met[0], pts: cats.map(c => d.lignes.find(l => l.noms[0] === c && l.noms[1] === n)).map(l => l && { l, y: l.vals[0], s: l.sur?.[0] }) })) };
  }
  return { cats: d.lignes.map(l => l.noms[0] ?? ''), series: d.met.map((m, i) => ({ n: nomChamp(m), c: i ? COULEURS[i] : v.couleur || COULEURS[0], met: m, pts: d.lignes.map(l => ({ l, y: l.vals[i], s: l.sur?.[i] })) })) };
}

function graphique(S, v, W, H) {
  const d = contenu(S, v), vide = t => `<p class="rien">${t}</p>`;
  if (!d.met.length) return vide(d.dim.length ? 'Ajoutez une valeur, par exemple Montant.' : 'Sélectionnez ou faites glisser des champs pour remplir ce visuel');
  if (!d.lignes.length) return vide('Aucune donnée ne correspond aux filtres.');
  const { cats, series: X } = series(d, v), leg = v.legende && X.length > 1, h0 = leg ? 18 : 0, couche = v.type === 'barres', ligne = v.type === 'courbe';
  const max = Math.max(...X.flatMap(s => s.pts.map(p => p?.y || 0)), 0) || 1, st = pas(max), haut = Math.ceil(max / st) * st, choisi = S.croise?.v === v.id && S.croise.ou;
  const ton = p => !choisi || choisi.some(o => Object.entries(o).every(([k, x]) => p.l.cle[k] === x)) ? 1 : .32;
  const marque = (s, p, dedans) => `<g class="mk" data-cat="${esc(p.l.noms[0] ?? '')}" data-serie="${esc(X.length > 1 ? s.n : '')}" data-cle="${cles(p.l)}" data-dit="${esc(`${p.l.noms.map((n, i) => `${CHAMPS[d.dim[i].f].n}|${n}`).concat(`${nomChamp(s.met)}|${format(s.met, p.y)}`, p.s !== undefined ? [`En surbrillance|${format(s.met, p.s)}`] : []).join('\n')}`)}">${dedans}</g>`;
  let o = '', t = leg ? `<g class="leg">${(() => { let x = 4; return X.map(s => { const r = `<circle cx="${x + 4}" cy="8" r="4" fill="${s.c}"/><text x="${x + 12}" y="12">${esc(s.n)}</text>`; x += larg(s.n) + 20; return r; }).join(''); })()}</g>` : '';
  const grad = v0 => format({ ...X[0].met, agg: X[0].met.agg === 'moyenne' && st % 1 ? 'moyenne' : X[0].met.agg && 'somme' }, v0).replace(/,00/, '');
  if (couche) {
    const g = v.axeY ? Math.min(Math.max(...cats.map(larg)) + 12, W * .36) : 6, dr = v.etiq ? 58 : Math.max(14, larg(grad(haut)) / 2 + 4), b = v.axeX ? 18 : 4, h = (H - h0 - b) / cats.length, x = y => g + y / haut * (W - g - dr), ep = Math.min(h * .72, 34 * X.length) / X.length;
    if (v.axeX) for (let k = 0; k <= haut + 1e-9; k += st) o += `<line x1="${x(k)}" x2="${x(k)}" y1="${h0}" y2="${H - b}"/><text x="${x(k)}" y="${H - 4}" text-anchor="middle">${grad(k)}</text>`;
    cats.forEach((c, i) => {
      const y0 = h0 + h * i + (h - ep * X.length) / 2; if (v.axeY) t += `<text x="${g - 6}" y="${h0 + h * (i + .5) + 4}" text-anchor="end">${esc(court(c, Math.floor(g / 5.9)))}</text>`;
      X.forEach((s, j) => { const p = s.pts[i]; if (!p || p.y == null) return; const sur = p.s !== undefined, y = y0 + ep * j; t += marque(s, p, `<rect x="${g}" y="${y}" width="${Math.max(x(p.y) - g, 1)}" height="${ep - 1.5}" rx="2" fill="${s.c}" opacity="${sur ? .32 : ton(p)}"/>${sur && p.s ? `<rect x="${g}" y="${y}" width="${Math.max(x(p.s) - g, 1)}" height="${ep - 1.5}" rx="2" fill="${s.c}"/>` : ''}${v.etiq ? `<text x="${x(p.y) + 5}" y="${y + ep / 2 + 3.5}">${sur ? `${format(s.met, p.s ?? 0)}` : format(s.met, p.y)}</text>` : ''}`); });
    });
  } else {
    const g = v.axeY ? larg(grad(haut)) + 12 : 6, b = v.axeX ? 18 : 4, h1 = h0 + (v.etiq ? 16 : 8), w = (W - g - 6) / cats.length, y = a => H - b - a / haut * (H - b - h1), ep = Math.min(w * .7, 46 * X.length) / X.length;
    if (v.axeY) for (let k = 0; k <= haut + 1e-9; k += H < 120 ? st * 2 : st) o += `<line x1="${g}" x2="${W - 6}" y1="${y(k)}" y2="${y(k)}"/><text x="${g - 6}" y="${y(k) + 4}" text-anchor="end">${grad(k)}</text>`;
    if (v.axeX) cats.forEach((c, i) => { t += `<text x="${g + w * (i + .5)}" y="${H - 4}" text-anchor="middle">${esc(court(c, Math.floor(w / 5.9)))}</text>`; });
    X.forEach((s, j) => {
      if (ligne) t += `<path d="${s.pts.map((p, i) => p && p.y != null ? [g + w * (i + .5), y(p.y)] : null).filter(Boolean).map((p, i) => (i ? 'L' : 'M') + p.map(z => z.toFixed(1))).join('')}" fill="none" stroke="${s.c}" stroke-width="2.4" stroke-linejoin="round"/>`;
      s.pts.forEach((p, i) => {
        if (!p || p.y == null) return; const cx = g + w * (i + .5), x0 = cx - ep * X.length / 2 + ep * j, sur = p.s !== undefined;
        t += ligne ? marque(s, p, `${X.length > 1 ? `<circle cx="${cx}" cy="${y(p.y)}" r="11" fill="#fff" opacity="0"/>` : `<rect x="${g + w * i}" y="${h1}" width="${w}" height="${H - b - h1}" fill="#fff" opacity="0"/>`}<circle cx="${cx}" cy="${y(p.y)}" r="4" fill="${s.c}" opacity="${ton(p)}"/>${v.etiq ? `<text x="${cx}" y="${y(p.y) - 8}" text-anchor="middle">${format(s.met, p.y)}</text>` : ''}`)
          : marque(s, p, `<rect x="${x0}" y="${y(p.y)}" width="${ep - 1.5}" height="${Math.max(H - b - y(p.y), 1)}" rx="2" fill="${s.c}" opacity="${sur ? .32 : ton(p)}"/>${sur && p.s ? `<rect x="${x0}" y="${y(p.s)}" width="${ep - 1.5}" height="${Math.max(H - b - y(p.s), 1)}" rx="2" fill="${s.c}"/>` : ''}${v.etiq && ep > 26 ? `<text x="${x0 + ep / 2}" y="${y(p.y) - 5}" text-anchor="middle">${format(s.met, sur ? p.s ?? 0 : p.y)}</text>` : ''}`);
      });
    });
  }
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="group"><g class="axes">${o}</g>${t}</svg>`;
}

function carte(S, v) {
  const d = contenu(S, v); if (!d.met.length) return '<p class="rien">Ajoutez un champ dans Valeur</p>';
  return `<div class="cartes">${d.met.map((c, i) => `<div class="cval"><b>${format(c, d.total[i])}</b>${d.met.length > 1 || v.titre !== null && !v.titreOn ? `<span>${esc(nomChamp(c))}</span>` : ''}</div>`).join('')}</div>`;
}
export function table(S, v, prefixe = 't') {
  const d = contenu(S, v), cols = v.champs; if (!cols.length) return '<p class="rien">Sélectionnez ou faites glisser des champs pour remplir ce visuel</p>';
  const met = valeurs(v), tri = v.tri || { par: 'axe', sens: 1 }, choisi = S.croise?.v === v.id && S.croise.ou;
  return `<div class="tablew" data-scroll="${prefixe}${v.id}"><table><thead><tr>${cols.map(c => { const i = met.indexOf(c); return `<th class="${i >= 0 ? 'n' : ''}"><button data-tri="${i < 0 ? 'axe' : i}" data-tv="${v.id}">${esc(nomChamp(c))}${tri.par === (i < 0 ? 'axe' : i) && (i >= 0 || c === d.dim[0]) ? `<i>${tri.sens > 0 ? '▲' : '▼'}</i>` : ''}</button></th>`; }).join('')}</tr></thead>
    <tbody>${d.lignes.slice(0, 300).map(l => `<tr class="mk ${choisi && !choisi.some(o => JSON.stringify(o) === JSON.stringify(l.cle)) ? 'pale' : ''}" data-cat="${esc(l.noms[0] ?? '')}" data-cle="${cles(l)}">${cols.map(c => { const i = met.indexOf(c); return i >= 0 ? `<td class="n">${format(c, l.vals[i])}</td>` : `<td>${esc(l.cle[c.f])}</td>`; }).join('')}</tr>`).join('')}</tbody>
    ${met.length && d.dim.length ? `<tfoot><tr>${cols.map((c, k) => { const i = met.indexOf(c); return `<td class="${i >= 0 ? 'n' : ''}">${i >= 0 ? format(c, d.total[i]) : k ? '' : 'Total'}</td>`; }).join('')}</tr></tfoot>` : ''}</table></div>`;
}
function segment(S, v) {
  const d = contenu(S, v); if (!v.champs.length) return '<p class="rien">Ajoutez un champ dans Champ</p>';
  return `<div class="segm" data-scroll="s${v.id}">${d.lignes.map(l => `<button role="checkbox" aria-checked="${v.choix.includes(l.noms[0])}" data-choix="${esc(l.noms[0])}"><i></i>${esc(l.noms[0])}</button>`).join('')}</div>`;
}
export const dessiner = (S, v, W, H) => v.type === 'carte' ? carte(S, v) : v.type === 'table' ? table(S, v) : v.type === 'segment' ? segment(S, v) : graphique(S, v, Math.max(W, 60), Math.max(H, 40));

// Petites icônes de la galerie : dessinées pour cette simulation
const r = (x, y, w, h, c = '#4a90d9') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`, p = (d, c = '#4a90d9') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="1.6"/>`, G = '#605e5c';
export const GALERIE = [
  ['', 'Graphique à barres empilées', r(2, 3, 9, 3) + r(11, 3, 4, 3, G) + r(2, 8, 6, 3) + r(8, 8, 8, 3, G) + r(2, 13, 4, 3) + r(6, 13, 4, 3, G)],
  ['', 'Histogramme empilé', r(3, 8, 3, 8) + r(3, 4, 3, 4, G) + r(8, 10, 3, 6) + r(8, 7, 3, 3, G) + r(13, 6, 3, 10) + r(13, 2, 3, 4, G)],
  ['barres', 'Graphique à barres groupées', r(2, 2, 11, 3) + r(2, 5, 7, 3, G) + r(2, 10, 14, 3) + r(2, 13, 9, 3, G)],
  ['colonnes', 'Histogramme groupé', r(2, 7, 3, 9) + r(5, 4, 3, 12, G) + r(10, 9, 3, 7) + r(13, 2, 3, 14, G)],
  ['', 'Graphique à barres empilées à 100 %', r(2, 3, 6, 3) + r(8, 3, 8, 3, G) + r(2, 8, 9, 3) + r(11, 8, 5, 3, G) + r(2, 13, 5, 3) + r(7, 13, 9, 3, G)],
  ['', 'Histogramme empilé à 100 %', r(3, 9, 3, 7) + r(3, 2, 3, 7, G) + r(8, 6, 3, 10) + r(8, 2, 3, 4, G) + r(13, 11, 3, 5) + r(13, 2, 3, 9, G)],
  ['courbe', 'Graphique en courbes', p('M2 13l5-6 4 4 5-8') + p('M2 15l5-2 4 1 5-4', G)],
  ['', 'Graphique en aires', '<path d="M2 16V11l5-6 4 5 5-7v13z" fill="#9cc4ea"/>' + p('M2 11l5-6 4 5 5-7')],
  ['', 'Graphique en courbes et histogramme groupé', r(3, 9, 3, 7, G) + r(8, 7, 3, 9, G) + r(13, 10, 3, 6, G) + p('M2 7l5-3 5 2 4-4')],
  ['', 'Graphique en cascade', r(2, 10, 3, 6) + r(6, 6, 3, 4, G) + r(10, 3, 3, 3) + r(14, 3, 3, 13, G)],
  ['', 'Entonnoir', r(2, 2, 14, 3) + r(4, 6, 10, 3, G) + r(6, 10, 6, 3) + r(7.5, 14, 3, 3, G)],
  ['', 'Nuage de points', '<g fill="#4a90d9"><circle cx="5" cy="12" r="2"/><circle cx="10" cy="7" r="2.5"/></g><circle cx="14" cy="11" r="1.6" fill="#605e5c"/>'],
  ['', 'Graphique en secteurs', '<circle cx="9" cy="9" r="7" fill="#4a90d9"/><path d="M9 9V2a7 7 0 0 1 6 10z" fill="#605e5c"/>'],
  ['', 'Graphique en anneau', '<circle cx="9" cy="9" r="5.5" fill="none" stroke="#4a90d9" stroke-width="3.5"/><path d="M9 3.5a5.5 5.5 0 0 1 5 8" fill="none" stroke="#605e5c" stroke-width="3.5"/>'],
  ['', 'Treemap', r(2, 2, 8, 14) + r(11, 2, 5, 8, G) + r(11, 11, 5, 5, '#9cc4ea')],
  ['', 'Jauge', p('M3 13a6 6 0 0 1 12 0') + p('M9 13l3-4', G)],
  ['carte', 'Carte', `<rect x="1.5" y="4" width="15" height="10" fill="#fff" stroke="${G}"/><text x="9" y="12" font-size="7" font-weight="700" text-anchor="middle" fill="#2b6cb0">123</text>`],
  ['', 'Indicateur de performance clé', `<rect x="1.5" y="3" width="15" height="12" fill="#fff" stroke="${G}"/><path d="M4 11l3-5 3 5z" fill="#2e8b57"/><path d="M10 7l2.5 4L15 7z" fill="#c0392b"/>`],
  ['segment', 'Segment', `<rect x="2" y="2" width="12" height="12" fill="#fff" stroke="${G}"/>${p('M4 5h2M4 8h2M4 11h2M8 5h4')}<path d="M8 9h9l-3.5 4v3.5l-2-1V13z" fill="#4a90d9"/>`],
  ['table', 'Table', `<rect x="2" y="3" width="14" height="12" fill="#fff" stroke="${G}"/>${r(2, 3, 14, 3, G)}${p('M2 9h14M2 12h14M7 6v9M12 6v9', G)}`],
  ['', 'Matrice', `<rect x="2" y="3" width="14" height="12" fill="#fff" stroke="${G}"/>${r(2, 3, 14, 3)}${r(2, 3, 5, 12)}${p('M7 9h9M7 12h9M12 6v9', G)}`],
  ['', 'Influenceurs clés', p('M3 4h8M3 9h5M3 14h10', G) + '<g fill="#4a90d9"><circle cx="13" cy="4" r="2"/><circle cx="10" cy="9" r="2"/><circle cx="15" cy="14" r="2"/></g>'],
  ['', 'Arborescence hiérarchique', p('M6 9h3M9 4v10M9 4h3M9 14h3', G) + r(2, 7, 4, 4) + r(12, 2, 4, 4) + r(12, 12, 4, 4)],
  ['', 'Obtenir plus de visuels', '<g fill="#605e5c"><circle cx="4" cy="9" r="1.5"/><circle cx="9" cy="9" r="1.5"/><circle cx="14" cy="9" r="1.5"/></g>']
];

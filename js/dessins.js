// Dessins « à la gouache » : aplats, liseré décalé, grain au pinceau sec et traits par-dessus.
const R = '#c4260f', O = '#ea6527', J = '#f9c433', P = '#f6a6bc', B = '#2539c2', V = '#1f4b2d', L = '#8a9a3a', C = '#fdf3e4', N = '#1d1a3b';
let ids = 0;

// Points semés de plus en plus serrés vers un bord : sens = [x, y] de -1 à 1
function grain([x, y, w, h], [sx, sy], couleur, n = 230, graine = 7) {
  let a = graine * 7919, d = '';
  const h1 = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  for (let i = 0; i < n * 4 && n > 0; i++) {
    const u = h1(), v = h1(), t = (sx ? (sx > 0 ? u : 1 - u) : 0.5) * (sy ? (sy > 0 ? v : 1 - v) : 0.5) * (sx && sy ? 1 : 2);
    if (h1() < t ** 2.6) { d += `M${(x + u * w).toFixed(1)} ${(y + v * h).toFixed(1)}h.01`; n--; }
  }
  return `<path d="${d}" stroke="${couleur}" stroke-width="1.15" stroke-linecap="round" fill="none"/>`;
}
const trait = (d, c, l = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${l}" stroke-linecap="round" stroke-linejoin="round"/>`;
const plein = (d, c) => `<path d="${d}" fill="${c}"/>`;
const rond = (x, y, r, c) => plein(`M${x - r} ${y}C${x - r * 1.02} ${y - r * 1.36} ${x + r * 0.96} ${y - r * 1.3} ${x + r} ${y - r * 0.04}C${x + r * 1.04} ${y + r * 1.32} ${x - r * 0.98} ${y + r * 1.36} ${x - r} ${y}Z`, c);
// Une pièce : liseré décalé, aplat, puis grain et traits découpés dans la forme
function piece(d, c, { bord, dx = -2, dy = 1.4, g, dans = '' } = {}) {
  const id = `d${++ids}`;
  return `${bord ? `<path d="${d}" fill="${bord}" transform="translate(${dx} ${dy})"/>` : ''}<path d="${d}" fill="${c}"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${g ? grain(...g) : ''}${dans}</g>`;
}
const etoile = (x, y, r, c, tour = 0, creux = 0.46) => plein([...Array(10)].map((_, i) => { const q = (i % 2 ? r * creux : r * (1 + (i % 4 ? -0.07 : 0.06))), t = tour - Math.PI / 2 + i * Math.PI / 5; return `${i ? 'L' : 'M'}${(x + q * Math.cos(t)).toFixed(1)} ${(y + q * Math.sin(t)).toFixed(1)}`; }).join('') + 'Z', c);
const feuilleA = (x, y, angle, l, c, veine, g) => `<g transform="translate(${x} ${y}) rotate(${angle})">${piece(`M0 0C${l * 0.2} ${-l * 0.42} ${l * 0.75} ${-l * 0.36} ${l} ${-l * 0.02}C${l * 0.7} ${l * 0.34} ${l * 0.24} ${l * 0.3} 0 0Z`, c, { g: g && [[0, -l * 0.4, l, l * 0.8], [1, 0], g, 60, Math.round(l + angle * angle)], dans: trait(`M2 0L${l * 0.8} 0M${l * 0.3} 0l${l * 0.12} ${-l * 0.14}M${l * 0.3} 0l${l * 0.12} ${l * 0.13}M${l * 0.52} 0l${l * 0.12} ${-l * 0.12}M${l * 0.52} 0l${l * 0.12} ${l * 0.11}`, veine, 1.4) })}</g>`;

const D = {
  tasse: () => plein('M10 87C26 81 72 80 88 86C74 97 28 98 10 87Z', J) + trait('M22 89C38 93 60 93 76 88', O, 2)
    + trait('M73 50C95 43 97 68 69 71', P, 7.5) + trait('M78 50C89 48 90 63 76 66', R, 1.6)
    + piece('M15 42C34 46 60 46 77 41C79 63 69 85 47 86C26 86 14 66 15 42Z', P, { bord: C, g: [[15, 42, 64, 44], [-1, 1], R, 260], dans: trait('M12 60l7 7 7-8 7 8 7-8 7 8 7-8 7 8 7-8 7 8 7-8', B, 3) + trait('M22 74h.01M32 77h.01M42 78h.01M52 78h.01M62 75h.01M20 53h.01M33 54h.01M46 54h.01M59 54h.01M71 52h.01', J, 4) })
    + plein('M15 42C24 34 68 33 77 41C68 48 26 49 15 42Z', O) + trait('M27 41C38 38 54 38 64 41', J, 1.8)
    + trait('M34 29C27 21 41 17 34 7M48 27C41 18 56 14 48 3M61 29C55 21 68 18 62 9', C, 3.2),
  theiere: () => trait('M70 46C93 34 96 72 70 73', R, 6.5) + piece('M27 56C15 56 16 44 6 39L4 44C11 52 12 68 30 71Z', R, {})
    + piece('M23 56C22 34 74 32 75 55C77 79 66 88 49 88C32 89 23 78 23 56Z', B, { bord: J, g: [[22, 38, 54, 50], [1, 1], P, 230], dans: trait('M18 58l8 8 8-9 8 9 8-9 8 9 8-9 8 9 8-9', J, 2.8) + [31, 45, 59].map(x => etoile(x + 2, 77, 4.5, P)).join('') })
    + plein('M34 40C38 29 60 28 65 39C55 44 44 44 34 40Z', P) + rond(49, 27, 5, R) + trait('M41 37C47 34 53 34 58 37', R, 1.8),
  oiseau: () => trait('M42 78l-3 15M39 93l-7 1M39 93l6 2M55 77l1 16M56 93l-6 1M56 93l7 1', R, 2.6)
    + piece('M22 58L1 40C5 51 1 60 5 74C12 74 20 70 27 66Z', R, { dans: trait('M6 48L20 59M7 58L20 62M8 68L20 65', J, 1.8) })
    + piece('M17 58C22 40 42 39 52 38C54 20 82 16 86 34C89 46 83 53 81 60C75 80 46 87 30 77C21 71 16 66 17 58Z', B, { bord: J, g: [[17, 34, 68, 48], [-1, 1], P, 210], dans: trait('M60 68h.01M67 62h.01M69 71h.01M61 58h.01M73 54h.01M54 75h.01', J, 3) })
    + piece('M28 55C38 44 58 46 62 58C54 73 37 72 28 55Z', J, { g: [[28, 46, 34, 26], [-1, 0], O, 90], dans: trait('M37 52C41 57 41 61 40 66M45 50C49 56 49 62 47 68M53 51C56 56 56 60 55 65', R, 2) })
    + plein('M85 30L99 37L85 42Z', O) + rond(73, 32, 5, C) + rond(74, 32, 2.4, N) + trait('M66 19l-3-9M72 17l1-10M79 19l5-8', R, 2.8),
  soleil: () => [...Array(14)].map((_, i) => `<g transform="rotate(${i * 25.7 + (i % 3) * 3} 50 50)">${plein(i % 2 ? 'M45 20L50 7L55 20Z' : 'M44 21L49 1L56 21Z', i % 2 ? P : O)}</g>`).join('')
    + piece('M21 50C19 12 80 10 79 49C80 90 22 90 21 50Z', J, { bord: C, dx: -1.5, g: [[21, 21, 58, 58], [1, 1], O, 300], dans: trait('M31 58h.01M34 62h.01M29 63h.01M69 57h.01M66 62h.01M71 62h.01', R, 2.6) })
    + trait('M36 46c2-5 7-5 9 0M56 46c2-5 7-5 9 0', B, 3) + trait('M40 60C45 68 56 68 61 59', R, 3.2),
  feuille: () => trait('M47 97C50 70 45 44 55 12', R, 3.4) + feuilleA(54, 16, -78, 17, V, J) + feuilleA(51, 34, -28, 36, V, J, L) + feuilleA(50, 40, 208, 37, B, P, P) + feuilleA(49, 55, -14, 40, L, V, V) + feuilleA(48, 61, 197, 38, V, J, L) + feuilleA(48, 77, 2, 33, V, P, L) + feuilleA(48, 82, 176, 31, O, J, R),
  etoile: () => piece('M51 4L62 34L95 33L69 54L81 87L51 68L22 90L32 56L4 38L38 36Z', J, { bord: P, dx: -3, dy: 2, g: [[4, 30, 92, 60], [1, 1], O, 330], dans: trait('M51 14v9M85 36l-8 2M74 77l-5-6M29 80l5-7M14 40l8 1', R, 2.6) })
    + etoile(50, 51, 15, O, 0.1, 0.6) + trait('M50 43v15M43 49l14 5M57 47l-13 8', J, 2.2),
  telephone: () => piece('M22 46C32 36 68 36 78 46C82 60 90 76 88 88C64 93 36 93 12 88C11 76 19 60 22 46Z', B, { bord: J, g: [[12, 40, 76, 50], [1, 1], P, 260], dans: trait('M18 83l6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5 6 5 6-5', J, 2.2) })
    + piece('M8 40C4 12 96 10 92 39C86 46 76 45 71 40C70 31 30 31 29 41C24 46 14 46 8 40Z', R, { g: [[8, 15, 84, 30], [-1, 1], O, 200], dans: trait('M24 26C40 19 60 19 76 26', P, 2.2) })
    + rond(50, 60, 16, C) + trait([...Array(9)].map((_, i) => { const t = i * 0.62 - 2.2; return `M${(50 + 10.5 * Math.cos(t)).toFixed(1)} ${(60 + 10.5 * Math.sin(t)).toFixed(1)}h.01`; }).join(''), R, 4) + rond(50, 60, 4, J),
  bulle: () => piece('M34 38C34 22 95 20 94 46C94 62 86 66 78 68L84 84L64 70C44 71 33 62 34 38Z', B, { g: [[34, 25, 60, 46], [1, 1], P, 200], dans: trait('M62 46h18M60 55h13', J, 3) })
    + piece('M5 32C5 8 64 6 65 31C66 52 50 56 34 55L17 70L20 53C10 50 5 44 5 32Z', P, { bord: R, g: [[5, 12, 60, 44], [-1, 1], R, 190], dans: trait('M18 27C24 22 29 32 35 27C41 22 46 32 53 26M20 39C26 35 30 43 36 39', R, 3) }),
  colis: () => piece('M12 39C36 43 64 43 88 38C87 56 88 74 86 90C62 94 36 94 14 90C13 74 14 56 12 39Z', O, { bord: J, g: [[12, 38, 76, 54], [-1, 1], R, 330], dans: plein('M42 38L58 38L59 95L43 95Z', J) + trait('M46 48l4 5 5-5M46 60l4 5 5-5M46 72l4 5 5-5M46 84l4 5 5-5', R, 2.2) + etoile(27, 72, 8, P) + trait('M66 80h13M67 73h9', C, 2.6) })
    + piece('M7 27C34 23 66 22 93 26L92 41C64 45 34 45 8 42Z', R, { dans: plein('M42 20L59 20L58 46L43 46Z', P) + trait('M14 36l5-5 5 5 5-5 5 5M64 36l5-5 5 5 5-5 5 5 5-5', J, 2.2) }) + trait('M50 24C34 4 26 22 50 24C66 3 76 20 50 24', B, 4),
  barres: () => piece('M10 90C9 78 10 70 11 62L27 61C28 72 27 82 28 90Z', P, { dans: trait('M9 70l5 4 5-4 5 4 5-4M9 80l5 4 5-4 5 4 5-4', R, 2.2) })
    + piece('M32 90C31 74 32 58 33 44L49 45C49 62 50 76 49 90Z', B, { g: [[32, 44, 18, 46], [0, 1], P, 130], dans: trait('M41 52h.01M41 60h.01M41 68h.01', J, 5) })
    + piece('M54 90C53 70 54 48 55 31L71 30C72 52 71 72 72 90Z', J, { bord: O, g: [[54, 30, 18, 60], [1, 1], O, 170], dans: trait('M53 42l20-6M53 54l20-6M53 66l20-6M53 78l20-6', R, 2.2) })
    + piece('M76 90C75 64 76 36 77 13L93 14C93 40 94 66 93 90Z', R, { g: [[76, 13, 18, 77], [-1, 1], O, 150] }) + etoile(85, 26, 6, J) + etoile(85, 44, 5, P) + trait('M4 93C30 90 68 95 97 92', V, 3.4),
  maison: () => piece('M19 46L81 45C82 62 81 78 82 93L18 93C18 76 20 62 19 46Z', C, { g: [[18, 46, 64, 47], [1, 1], O, 170], dans: trait('M20 48V93M80 48V93M19 66H81M36 46V66M64 46V66M20 65L35 48M80 65L65 48M66 67L80 92', V, 3.6) })
    + piece('M6 50C20 34 36 18 50 5C65 18 80 33 95 49C66 54 34 54 6 50Z', R, { bord: J, dy: 3, dx: 0, g: [[6, 6, 88, 46], [1, 1], O, 260], dans: trait('M28 44c4 5 8 5 11 0c4 5 8 5 11 0c4 5 8 5 11 0c4 5 8 5 11 0M39 31c4 5 8 5 11 0c4 5 8 5 11 0', P, 2.4) })
    + piece('M42 93C42 82 41 72 50 71C60 72 59 82 59 93Z', B, {}) + rond(55, 84, 1.7, J) + plein('M43 50H57V62H43Z', J) + trait('M50 50V62M43 56H57', B, 2) + trait('M24 86l5-7 5 7M27 88v5', L, 2.6),
  cible: () => piece('M8 54C6 12 86 8 86 53C88 98 10 100 8 54Z', R, { bord: P, g: [[8, 16, 80, 78], [-1, 1], O, 240] }) + rond(47, 54, 28, C) + rond(47, 54, 20, B) + trait('M31 50C33 40 44 36 52 38', P, 2.2) + rond(47, 54, 9, J)
    + trait('M48 53L84 17', V, 4) + plein('M79 21L82 7L93 1L92 10L99 11L91 21Z', J) + trait('M83 17l8-9', R, 2),
  enveloppe: () => piece('M7 28C36 24 66 24 94 27C93 46 94 64 92 80C64 84 34 84 9 81C8 62 8 46 7 28Z', P, { bord: B, dx: 2.5, dy: 3, g: [[7, 26, 86, 56], [-1, 1], R, 300], dans: trait('M8 80L38 54M92 79L63 54', R, 2.6) })
    + piece('M7 28C36 24 66 24 94 27C80 42 66 54 51 62C35 54 20 42 7 28Z', R, { g: [[7, 26, 86, 36], [1, -1], O, 150], dans: trait('M20 31l5 6 6-7 6 7 6-7 6 7 6-7 6 7 6-7 6 7 5-6', J, 2.2) }) + etoile(51, 59, 11, J, 0.1),
  crayon: () => `<g transform="rotate(42 50 50)">${piece('M38 16L62 15L63 70L38 71Z', J, { bord: O, dx: -3, dy: 0, g: [[38, 15, 25, 56], [1, 1], O, 200], dans: trait('M46 18V70M55 18V70', O, 2) + trait('M37 30l5 5 5-5 5 5 5-5 6 5', B, 2.4) })}${piece('M38 71L63 70L51 97Z', P, {})}${plein('M46 87L56 86L51 98Z', B)}${piece('M38 16C37 0 63 -1 62 15Z', R, {})}${trait('M38 18L62 17', C, 3)}</g>` + trait('M60 90C68 84 72 96 80 90C86 86 88 92 94 89', R, 3),
  fleur: () => trait('M50 50C54 66 46 80 51 98', V, 3.6) + feuilleA(50, 84, -28, 28, V, J) + feuilleA(49, 76, 206, 27, L, V) + [...Array(11)].map((_, i) => `<g transform="rotate(${i * 32.7} 50 36)">${piece('M46 27C40 14 44 3 50 3C57 3 59 15 54 27Z', C, { g: [[42, 14, 16, 14], [0, 1], P, 26, i + 3] })}</g>`).join('') + rond(50, 36, 12, J) + trait('M45 33h.01M51 30h.01M56 35h.01M48 39h.01M54 41h.01', O, 3),
  citron: () => piece('M6 40C10 88 88 92 95 36C66 42 34 44 6 40Z', J, { bord: O, dy: 3, dx: 0 }) + plein('M14 45C22 80 80 80 87 42C62 47 38 48 14 45Z', C)
    + piece('M18 48C22 60 28 66 34 70L47 49C38 50 28 50 18 48Z', J, { g: [[18, 46, 30, 26], [-1, 1], O, 60] }) + piece('M50 49L39 72C46 76 56 76 63 72L54 49Z', J, { g: [[38, 48, 26, 28], [0, 1], O, 60] }) + piece('M57 49C66 48 74 47 83 45C80 58 74 66 67 70Z', J, { g: [[56, 45, 28, 26], [1, 1], O, 60] })
    + feuilleA(48, 40, -62, 32, V, J) + feuilleA(46, 40, 214, 26, L, V),
  mini: () => etoile(50, 50, 42, 'currentColor', 0.15, 0.42)
};
export const dessin = (nom, classe = '') => `<svg class="dessin ${classe}" viewBox="-4 -4 108 108" aria-hidden="true">${(D[nom] || D.etoile)()}</svg>`;
export const NOMS = Object.keys(D);

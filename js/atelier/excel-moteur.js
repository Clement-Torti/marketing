// Moteur de calcul d'Excel en français : analyse, évaluation, formats, réécriture des références. Aucun accès au DOM.
export class Err { constructor(t) { this.t = t; } toString() { return this.t; } }
export const ERR = Object.fromEntries(Object.entries({ DIV: '#DIV/0!', NA: '#N/A', NOM: '#NOM?', VAL: '#VALEUR!', REF: '#REF!', NUM: '#NOMBRE!', NUL: '#NUL!', PROP: '#PROPAGATION!' }).map(([k, t]) => [k, new Err(t)]));
const rate = e => { throw e; };

// ----- Adresses (lignes et colonnes comptées à partir de 1) -----
export const lettre = n => { let s = ''; while (n > 0) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };
export const numCol = s => [...s.toUpperCase()].reduce((t, c) => t * 26 + c.charCodeAt(0) - 64, 0);
export const adr = (r, c) => lettre(c) + r;
export const deAdr = a => { const m = a.match(/^([A-Z]+)(\d+)$/i); return [+m[2], numCol(m[1])]; };
const MAXL = 1048576, MAXC = 16384;

// ----- Nombres, dates, saisie -----
export const serie = (a, m, j) => Date.UTC(a, m - 1, j) / 864e5 + 25569;
export const deSerie = n => { const d = new Date(Math.round((Math.floor(n) - 25569) * 864e5)); return { a: d.getUTCFullYear(), m: d.getUTCMonth() + 1, j: d.getUTCDate(), s: d.getUTCDay() }; };
const NB = /^[-+]?(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+|\d+)?(?:,\d*)?$/;
export function lireDate(t, sep = '[/-]') {
  const m = t.match(new RegExp(`^(\\d{1,2})${sep}(\\d{1,2})(?:${sep}(\\d{4}|\\d{2}))?$`)); if (!m) return null;
  const a = m[3] ? (m[3].length === 2 ? +m[3] + (+m[3] < 30 ? 2000 : 1900) : +m[3]) : new Date().getFullYear(), n = serie(a, +m[2], +m[1]), d = deSerie(n);
  return d.j === +m[1] && d.m === +m[2] ? n : null;
}
// Ce qu'Excel comprend quand on tape une valeur : { v, n?, d? } (n : format appliqué, d : décimales)
export function saisie(t) {
  const s = t.trim(); if (!s) return { v: t === '' ? null : t };
  if (/^(vrai|faux)$/i.test(s)) return { v: /^v/i.test(s) };
  const m = s.match(/^(.*?)[ \u00a0\u202f]?([%€])$/), x = m ? m[1] : s;
  if (/\d/.test(x) && NB.test(x)) { const v = +x.replace(/[ \u00a0\u202f]/g, '').replace(',', '.'), d = x.includes(',') ? 2 : 0; return !m ? { v } : m[2] === '%' ? { v: +(v / 100).toPrecision(15), n: 'pct', d } : { v, n: 'euro', d }; }
  if (/^[-+]?\d+(,\d+)?E[-+]?\d+$/i.test(s)) return { v: +s.replace(',', '.') };
  const j = lireDate(s); if (j !== null) return { v: j, n: 'date' };
  const h = s.match(/^(\d{1,2}):(\d{2})$/); if (h && +h[1] < 24 && +h[2] < 60) return { v: (+h[1] * 60 + +h[2]) / 1440, n: 'heure' };
  return { v: t };
}
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MC = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'], dd = n => String(n).padStart(2, '0');
const arrondi = (x, d) => { const p = 10 ** d, y = Math.abs(x) * p; return Math.sign(x) * Math.round(+(y.toPrecision(15))) / p; };
export const fixe = (x, d, mil) => { let s = Math.abs(arrondi(x, d)).toFixed(d).replace('.', ','); if (mil) s = s.replace(/^\d+/, e => e.replace(/\B(?=(\d{3})+$)/g, '\u00a0')); return (arrondi(x, d) < 0 ? '-' : '') + s; };
export function general(x, place = 11) {
  x = +x.toPrecision(15); const e = Math.abs(x);
  if (e && (e >= 1e11 || e < 1e-9)) return x.toExponential(5).replace(/\.?0+e/, 'e').replace('.', ',').replace(/e([-+])(\d)$/, 'E$10$2').replace('e', 'E');
  const ent = String(Math.trunc(e)).length + (x < 0 ? 1 : 0); return String(+x.toFixed(Math.min(Math.max(place - ent - 1, 0), 10))).replace('.', ',');
}
export function dateTexte(n, f) {
  if (n < 0) return '########';
  const d = deSerie(n), h = Math.round((n % 1) * 1440);
  return f.replace(/a{4}|a{2}|j{1,4}|m{1,4}|h{1,2}/gi, x => { const l = x.length; switch (x[0].toLowerCase()) { case 'a': return l > 2 ? d.a : dd(d.a % 100); case 'j': return l > 3 ? JOURS[d.s] : l === 3 ? JOURS[d.s].slice(0, 3) : l === 2 ? dd(d.j) : d.j; case 'h': return dd(Math.floor(h / 60)); default: return /h:/i.test(f) && l === 2 && !/j/i.test(f) ? dd(h % 60) : l > 3 ? MOIS[d.m - 1] : l === 3 ? MC[d.m - 1] : l === 2 ? dd(d.m) : d.m; } });
}
export const DEC = { nb: 2, euro: 2, compta: 2, pct: 0, mil: 2, sci: 2 };
// Texte affiché dans la cellule ; place : largeur disponible pour le format Standard
export function affiche(v, c = {}, place) {
  if (v === null || v === undefined) return '';
  if (v instanceof Err) return v.t;
  if (typeof v === 'boolean') return v ? 'VRAI' : 'FAUX';
  if (typeof v === 'string') return v;
  const d = c.d ?? DEC[c.n];
  switch (c.n) {
    case 'nb': return fixe(v, d, c.sep);
    case 'euro': return fixe(v, d, true) + '\u00a0€';
    case 'compta': return arrondi(v, d) === 0 ? '-\u00a0\u00a0\u00a0€\u00a0' : fixe(v, d, true) + '\u00a0€\u00a0';
    case 'mil': return arrondi(v, d) === 0 ? '-\u00a0\u00a0\u00a0' : fixe(v, d, true) + '\u00a0\u00a0\u00a0';
    case 'pct': return fixe(v * 100, d) + '%';
    case 'date': return dateTexte(v, 'jj/mm/aaaa');
    case 'longue': return dateTexte(v, 'jjjj j mmmm aaaa');
    case 'heure': return dateTexte(v, 'hh:mm') + ':00';
    case 'sci': return v.toExponential(d).replace('.', ',').replace(/e([-+])(\d)$/, 'E$10$2').replace('e', 'E');
    case 'frac': { const e = Math.trunc(v), r = Math.abs(v - e); let m = [0, 1]; for (let q = 1; q < 10; q++) { const p = Math.round(r * q); if (Math.abs(r - p / q) < Math.abs(r - m[0] / m[1]) - 1e-9) m = [p, q]; } return m[0] === 0 ? String(e) : m[0] === m[1] ? String(e + 1) : `${e || ''} ${m[0]}/${m[1]}`.trim(); }
    default: return general(v, place);
  }
}

// ----- Lecture d'une formule -----
const REF = /(?:(?:'((?:[^']|'')+)'|([\p{L}_][\p{L}\d_.]*))!)?(\$?[A-Z]{1,3}\$?[1-9]\d{0,6}(?::\$?[A-Z]{1,3}\$?[1-9]\d{0,6})?|\$?[A-Z]{1,3}:\$?[A-Z]{1,3}|\$?[1-9]\d{0,6}:\$?[1-9]\d{0,6})(?![\p{L}\d_.(!])/yiu;
const JETONS = [['esp', /\s+/y], ['txt', /"(?:[^"]|"")*"/y], ['err', /#(?:DIV\/0!|N\/A|NOM\?|VALEUR!|REF!|NOMBRE!|NUL!|PROPAGATION!)/y], ['ref', REF], ['nb', /\d+(?:,\d*)?(?:E[-+]?\d+)?|,\d+/yi], ['fn', /[\p{L}_][\p{L}\d_.]*(?=\s*\()/yu], ['nom', /[\p{L}_\\][\p{L}\d_.]*/yu], ['op', /<>|<=|>=|[-+*/^&=<>%]/y], ['(', /\(/y], [')', /\)/y], [';', /;/y]];
// Découpe le texte (avec son signe =) ; un caractère inconnu donne un jeton « ? »
export function jetons(f) {
  const l = []; let i = 0;
  if (f[0] === '=') { l.push({ t: '=', v: '=', d: 0, f: 1 }); i = 1; }
  boucle: while (i < f.length) {
    for (const [t, re] of JETONS) { re.lastIndex = i; const m = re.exec(f); if (m) { l.push({ t, v: m[0], d: i, f: i + m[0].length }); i += m[0].length; continue boucle; } }
    l.push({ t: '?', v: f[i], d: i, f: ++i });
  }
  return l;
}
export function lireRef(t) {
  REF.lastIndex = 0; const m = REF.exec(t); if (!m) return null;
  const un = x => { const k = x.match(/^(\$?)([A-Z]*)(\$?)(\d*)$/i); return k[2] ? { ac: !!k[1], c: numCol(k[2]), ar: !!k[3], r: k[4] ? +k[4] : null } : { ac: false, c: null, ar: !!(k[1] || k[3]), r: +k[4] }; };
  let [a, b] = m[3].split(':').map(un); const plage = !!b; b ||= { ...a };
  const R = { feuille: m[1]?.replace(/''/g, "'") ?? m[2] ?? null, a, b, plage, genre: a.r === null ? 'col' : a.c === null ? 'lig' : 'cel' };
  return R;
}
export const nomFeuille = n => /^[\p{L}_][\p{L}\d_.]*$/u.test(n) && !/^[A-Z]{1,3}\d+$/i.test(n) ? n : `'${n.replace(/'/g, "''")}'`;
export const ecrireRef = R => { const un = x => `${x.c === null ? '' : (x.ac ? '$' : '') + lettre(x.c)}${x.r === null ? '' : (x.ar ? '$' : '') + x.r}`; return (R.feuille !== null ? nomFeuille(R.feuille) + '!' : '') + un(R.a) + (R.plage ? ':' + un(R.b) : ''); };
const bornes = R => ({ r1: Math.min(R.a.r ?? 1, R.b.r ?? MAXL), r2: R.genre === 'col' ? MAXL : Math.max(R.a.r, R.b.r), c1: Math.min(R.a.c ?? 1, R.b.c ?? MAXC), c2: R.genre === 'lig' ? MAXC : Math.max(R.a.c, R.b.c) });
export { bornes as bornesRef };

export class ErreurFormule extends Error { constructor(type, plus) { super(type); this.type = type; this.plus = plus; } }
const arbres = new Map();
export function analyser(f) {
  if (arbres.has(f)) return arbres.get(f);
  const l = jetons(f).filter(x => x.t !== 'esp' && x.t !== '='); let i = 0;
  const voir = v => l[i] && (l[i].t === 'op' || '();'.includes(l[i].t)) && l[i].v === v, mal = () => { throw new ErreurFormule('syntaxe'); };
  const bin = (ops, sous) => () => { let g = sous(); while (l[i]?.t === 'op' && ops.includes(l[i].v)) { const o = l[i++].v; g = { o, g, d: sous() }; } return g; };
  const base = () => {
    const x = l[i++]; if (!x) mal();
    if (x.t === 'nb') return { v: +x.v.replace(',', '.') };
    if (x.t === 'txt') return { v: x.v.slice(1, -1).replace(/""/g, '"') };
    if (x.t === 'err') return { v: Object.values(ERR).find(e => e.t === x.v) };
    if (x.t === 'ref') return { ref: lireRef(x.v) };
    if (x.t === 'nom') return /^vrai$/i.test(x.v) ? { v: true } : /^faux$/i.test(x.v) ? { v: false } : { nom: x.v };
    if (x.t === '(') { const e = comp(); if (!voir(')')) mal(); i++; return e; }
    if (x.t === 'fn') {
      i++; const args = [];
      if (voir(')')) i++; else for (; ;) { if (voir(';') || voir(')')) args.push({ v: null, vide: true }); else args.push(comp()); if (voir(';')) { i++; continue; } if (voir(')')) { i++; break; } mal(); }
      const nom = x.v.toUpperCase(), F = FN[nom];
      if (F) { if (args.length < F.min) throw new ErreurFormule('peu', nom); if (args.length > F.max) throw new ErreurFormule('trop', nom); }
      return { fn: nom, args };
    }
    mal();
  };
  const post = () => { let e = base(); while (voir('%')) { i++; e = { o: '%', g: e }; } return e; };
  const neg = () => { if (voir('-')) { i++; return { o: 'neg', g: neg() }; } if (voir('+')) { i++; return neg(); } return post(); };
  const comp = bin(['=', '<>', '<', '>', '<=', '>='], bin(['&'], bin(['+', '-'], bin(['*', '/'], bin(['^'], neg)))));
  const e = comp(); if (i < l.length) mal();
  if (arbres.size > 5000) arbres.clear(); arbres.set(f, e); return e;
}

// ----- Valeurs composées -----
class Zone { constructor(f, b) { this.f = f; Object.assign(this, b); } get seule() { return this.r1 === this.r2 && this.c1 === this.c2; } }
class Tab { constructor(l) { this.l = l; } }
const bas = s => s.toLocaleLowerCase('fr'), ordre = new Intl.Collator('fr', { sensitivity: 'accent' });
export const comparer = (a, b) => { const g = x => typeof x === 'number' ? 0 : typeof x === 'string' ? 1 : 2; if (a === null) a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : 0; if (b === null) b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : 0; return g(a) !== g(b) ? g(a) - g(b) : typeof a === 'string' ? (bas(a) === bas(b) ? 0 : ordre.compare(a, b) || (bas(a) < bas(b) ? -1 : 1)) : +(+a).toPrecision(15) - +(+b).toPrecision(15); };
const num = x => { if (x instanceof Err) rate(x); if (typeof x === 'number') return x; if (x === null || x === undefined) return 0; if (typeof x === 'boolean') return +x; const s = saisie(x); return typeof s.v === 'number' ? s.v : rate(ERR.VAL); };
const txt = x => x instanceof Err ? rate(x) : affiche(x, {}, 20);
const log = x => { if (x instanceof Err) rate(x); if (typeof x === 'string') return /^vrai$/i.test(x) ? true : /^faux$/i.test(x) ? false : rate(ERR.VAL); return !!x; };
const joker = s => { let r = ''; for (let i = 0; i < s.length; i++) { const c = s[i]; r += c === '~' && '*?~'.includes(s[i + 1] || ' ') ? '\\' + s[++i] : c === '*' ? '[^]*' : c === '?' ? '[^]' : c.replace(/[.+^${}()|[\]\\/]/g, '\\$&'); } return r; };
export function critere(c) {
  if (c === null || c === undefined) c = 0;
  if (typeof c !== 'string') return v => typeof v === typeof c ? comparer(v, c) === 0 : typeof v === 'string' && typeof c === 'number' && saisie(v).v === c;
  const [, op = '', x] = c.match(/^(<=|>=|<>|=|<|>)?([^]*)$/), s = saisie(x);
  if (x === '') return op === '<>' ? v => v !== null : op === '=' ? v => v === null : op ? () => false : v => v === null || v === '';
  if (typeof s.v === 'number') { const n = s.v, eg = v => typeof v === 'number' ? comparer(v, n) === 0 : typeof v === 'string' && saisie(v).v === n; return op === '' || op === '=' ? eg : op === '<>' ? v => !eg(v) : v => typeof v === 'number' && { '<': v < n, '>': v > n, '<=': v <= n, '>=': v >= n }[op]; }
  if (typeof s.v === 'boolean') return v => (v === s.v) !== (op === '<>');
  const re = new RegExp('^' + joker(x) + '$', 'iu'), eg = v => v instanceof Err ? v.t === x.toUpperCase() : typeof v === 'string' && re.test(v);
  return op === '' || op === '=' ? eg : op === '<>' ? v => !eg(v) : v => typeof v === 'string' && { '<': comparer(v, x) < 0, '>': comparer(v, x) > 0, '<=': comparer(v, x) <= 0, '>=': comparer(v, x) >= 0 }[op];
}

// ----- Évaluation -----
class Calcul {
  constructor(S) { this.S = S; this.taille = S.feuilles.map(f => { let r = 1, c = 1; for (const a in f.cellules) { const [x, y] = deAdr(a); if (x > r) r = x; if (y > c) c = y; } return [r, c]; }); this.noms = new Map(S.feuilles.map((f, i) => [bas(f.nom), i])); this.prop = new Map(); this.boucle = false; this.lancer(); }
  lancer() {
    for (let k = 0; k < 4; k++) {
      this.vals = new Map(); this.neuf = new Map(); this.cours = new Set();
      this.S.feuilles.forEach((f, i) => { for (const a in f.cellules) if (f.cellules[a].f) this.val(i, ...deAdr(a)); });
      const pareil = this.neuf.size === this.prop.size && [...this.neuf].every(([k, v]) => this.prop.has(k) && Object.is(this.prop.get(k).v, v.v)); this.prop = this.neuf; if (pareil) break;
    }
  }
  val(f, r, c) {
    const k = `${f}!${r},${c}`; if (this.vals.has(k)) return this.vals.get(k);
    const x = this.S.feuilles[f].cellules[adr(r, c)];
    if (!x?.f) return (x?.v ?? this.prop.get(k)?.v) ?? null;
    if (this.cours.has(k)) { this.boucle = true; return 0; }
    this.cours.add(k); let v;
    try {
      v = this.eval(analyser(x.f), { f, r, c });
      if (v instanceof Zone) v = v.seule ? this.val(v.f, v.r1, v.c1) : new Tab(this.mat(v));
      if (v instanceof Tab) v = this.propager(v.l, f, r, c);
      if (v === null || v === undefined) v = 0;
      if (typeof v === 'number' && !Number.isFinite(v)) v = ERR.NUM;
    } catch (e) { if (e instanceof Err) v = e; else if (e instanceof ErreurFormule) v = ERR.NOM; else throw e; }
    this.cours.delete(k); this.vals.set(k, v); return v;
  }
  propager(l, f, r, c) {
    if (!l.length) return ERR.VAL;
    if (l.length === 1 && l[0].length === 1) return l[0][0];
    const C = this.S.feuilles[f].cellules;
    for (let i = 0; i < l.length; i++) for (let j = 0; j < l[i].length; j++) if (i || j) { const x = C[adr(r + i, c + j)]; if (x && (x.f || (x.v ?? null) !== null)) return ERR.PROP; }
    l.forEach((z, i) => z.forEach((v, j) => { if (i || j) this.neuf.set(`${f}!${r + i},${c + j}`, { v: v ?? 0, de: adr(r, c) }); })); return l[0][0];
  }
  // Tableau de valeurs ; les colonnes entières s'arrêtent à la dernière ligne remplie
  mat(x) { if (x instanceof Tab) return x.l; if (!(x instanceof Zone)) return [[x]]; const [R, C] = this.taille[x.f], r2 = Math.max(Math.min(x.r2, R + 200, x.r2 === MAXL ? R : MAXL), x.r1), c2 = Math.max(x.c2 === MAXC ? C : x.c2, x.c1), l = []; for (let r = x.r1; r <= r2; r++) { const z = []; for (let c = x.c1; c <= c2; c++) z.push(this.val(x.f, r, c)); l.push(z); } return l; }
  un(x, o) { if (x instanceof Zone) { if (x.seule) return this.val(x.f, x.r1, x.c1); return new Tab(this.mat(x)); } return x; }
  op(o, a, b) {
    if (a instanceof Err) return a; if (b instanceof Err) return b;
    try {
      switch (o) {
        case '&': return txt(a) + txt(b); case '%': return num(a) / 100; case 'neg': return -num(a);
        case '+': return +(num(a) + num(b)).toPrecision(15); case '-': { const x = num(a), y = num(b), z = x - y; return Math.abs(z) < 1e-15 * Math.max(Math.abs(x), Math.abs(y)) * 4 ? 0 : +z.toPrecision(15); }
        case '*': return +(num(a) * num(b)).toPrecision(15); case '/': { const y = num(b); num(a); return y === 0 ? ERR.DIV : num(a) / y; } case '^': { const z = num(a) ** num(b); return Number.isFinite(z) ? z : ERR.NUM; }
        default: { const d = comparer(a ?? null, b ?? null); return { '=': d === 0, '<>': d !== 0, '<': d < 0, '>': d > 0, '<=': d <= 0, '>=': d >= 0 }[o]; }
      }
    } catch (e) { if (e instanceof Err) return e; throw e; }
  }
  // Applique une opération cellule par cellule quand un des termes est une plage
  large(f, ...xs) { if (!xs.some(x => x instanceof Tab)) return f(...xs); const L = Math.max(...xs.map(x => x instanceof Tab ? x.l.length : 1)), C = Math.max(...xs.map(x => x instanceof Tab ? x.l[0].length : 1)), l = []; for (let i = 0; i < L; i++) { const z = []; for (let j = 0; j < C; j++) z.push(f(...xs.map(x => !(x instanceof Tab) ? x : (x.l[x.l.length === 1 ? 0 : i]?.[x.l[0].length === 1 ? 0 : j]) === undefined ? ERR.NA : x.l[x.l.length === 1 ? 0 : i][x.l[0].length === 1 ? 0 : j]))); l.push(z); } return new Tab(l); }
  eval(n, o) {
    if ('v' in n) return n.v instanceof Err ? rate(n.v) : n.v;
    if (n.nom) rate(ERR.NOM);
    if (n.ref) { const i = n.ref.feuille === null ? o.f : this.noms.get(bas(n.ref.feuille)); if (i === undefined) rate(ERR.REF); return new Zone(i, bornes(n.ref)); }
    if (n.o) { const a = this.un(this.eval(n.g, o)), b = n.d ? this.un(this.eval(n.d, o)) : null, v = this.large((x, y) => this.op(n.o, x, y), a, b); return v instanceof Err ? rate(v) : v; }
    const F = FN[n.fn]; if (!F) rate(ERR.NOM);
    if (F.brut) return F.f(n.args, this, o);
    const a = n.args.map(x => x.vide ? null : this.eval(x, o));
    if (F.lib) return F.f(a, this, o, n.args);
    // Fonctions simples : arguments scalaires, étendues à une plage si besoin
    const s = a.map(x => this.un(x)), g = (...x) => { try { const e = x.find(y => y instanceof Err); return e || F.f(x, this, o); } catch (e) { if (e instanceof Err) return e; throw e; } };
    const v = this.large(g, ...s); return v instanceof Err ? rate(v) : v;
  }
  sc(x) { const v = this.un(x); if (v instanceof Tab) return v.l[0][0]; return v instanceof Err ? rate(v) : v ?? null; }
  nums(a) { const l = []; for (const x of a) if (x instanceof Zone || x instanceof Tab) { for (const z of this.mat(x)) for (const v of z) if (v instanceof Err) rate(v); else if (typeof v === 'number') l.push(v); } else l.push(num(x)); return l; }
  plat(x) { return this.mat(x).flat(); }
  // Couples (plage, critère) ; renvoie les positions retenues
  retenir(a) { let R = null, forme = ''; for (let i = 0; i < a.length; i += 2) { const p = this.plat(a[i]), t = this.critVal(a[i + 1]); if (forme === '') forme = p.length; else if (forme !== p.length) rate(ERR.VAL); R = p.map((v, k) => (R ? R[k] : true) && t(v)); } return R; }
  critVal(x) { const v = this.un(x); return critere(v instanceof Tab ? v.l[0][0] : v); }
  // Plage à additionner : même taille que la plage du critère, à partir de son coin
  calque(s, p) { if (!(s instanceof Zone)) return this.plat(s); const m = this.mat(p), h = m.length, w = m[0].length; return this.mat(new Zone(s.f, { r1: s.r1, c1: s.c1, r2: s.r1 + h - 1, c2: s.c1 + w - 1 })).flat(); }
}
const somme = l => +l.reduce((a, b) => a + b, 0).toPrecision(15), garder = (vals, R) => { const l = []; vals.forEach((v, i) => { if (R[i]) { if (v instanceof Err) rate(v); if (typeof v === 'number') l.push(v); } }); return l; };
const ent = x => Math.trunc(num(x));
const chercher = (v, l, mode, sens = 1) => {
  // mode 0 exact (jokers), -1 exact ou plus petit, 1 exact ou plus grand, 2 jokers, 'v' dichotomie comme RECHERCHEV sans FAUX
  if (mode === 'v') { let a = 0, b = l.length - 1, k = -1; while (a <= b) { let m = (a + b) >> 1; let q = m; while (q <= b && (typeof l[q] !== typeof v)) q++; if (q > b) { b = m - 1; continue; } if (comparer(l[q], v) <= 0) { k = q; a = q + 1; } else b = m - 1; } return k; }
  const re = typeof v === 'string' && mode === 2 && /[*?~]/.test(v) ? new RegExp('^' + joker(v) + '$', 'iu') : null, N = l.length;
  for (let i = 0; i < N; i++) { const k = sens < 0 ? N - 1 - i : i, x = l[k]; if (re ? typeof x === 'string' && re.test(x) : x !== null && typeof x === typeof v && comparer(x, v) === 0) return k; }
  if (mode === 1 || mode === -1) { let m = -1; l.forEach((x, k) => { if (typeof x === typeof v && comparer(x, v) * mode > 0 && (m < 0 || comparer(x, l[m]) * mode < 0)) m = k; }); return m; }
  return -1;
};
const stats = { 1: l => l.length ? somme(l) / l.length : ERR.DIV, 2: l => l.length, 4: l => l.length ? Math.max(...l) : 0, 5: l => l.length ? Math.min(...l) : 0, 6: l => l.reduce((a, b) => a * b, 1), 9: somme };

export const FN = {};
// nom, nombre d'arguments, aide affichée, description, fonction, options
const def = (nom, min, max, args, desc, f, o = {}) => { FN[nom] = { min, max, args, desc, f, ...o }; }, L = { lib: true }, I = Infinity;
def('SOMME', 1, I, 'nombre1; [nombre2]; ...', 'Calcule la somme des nombres dans une plage de cellules', (a, K) => somme(K.nums(a)), L);
def('MOYENNE', 1, I, 'nombre1; [nombre2]; ...', 'Renvoie la moyenne (espérance arithmétique) des arguments', (a, K) => { const l = K.nums(a); return l.length ? somme(l) / l.length : rate(ERR.DIV); }, L);
def('MIN', 1, I, 'nombre1; [nombre2]; ...', 'Renvoie la valeur minimale d’une série de valeurs', (a, K) => { const l = K.nums(a); return l.length ? Math.min(...l) : 0; }, L);
def('MAX', 1, I, 'nombre1; [nombre2]; ...', 'Renvoie la valeur la plus grande d’une série de valeurs', (a, K) => { const l = K.nums(a); return l.length ? Math.max(...l) : 0; }, L);
def('MEDIANE', 1, I, 'nombre1; [nombre2]; ...', 'Renvoie la valeur médiane', (a, K) => { const l = K.nums(a).sort((x, y) => x - y), m = l.length >> 1; return !l.length ? rate(ERR.NUM) : l.length % 2 ? l[m] : (l[m - 1] + l[m]) / 2; }, L);
def('PRODUIT', 1, I, 'nombre1; [nombre2]; ...', 'Multiplie les nombres donnés comme arguments', (a, K) => stats[6](K.nums(a)), L);
def('NB', 1, I, 'valeur1; [valeur2]; ...', 'Compte le nombre de cellules contenant des nombres', (a, K) => a.reduce((t, x) => t + (x instanceof Zone || x instanceof Tab ? K.plat(x).filter(v => typeof v === 'number').length : typeof x === 'number' || (typeof x === 'string' && typeof saisie(x).v === 'number') ? 1 : 0), 0), L);
def('NBVAL', 1, I, 'valeur1; [valeur2]; ...', 'Compte le nombre de cellules non vides', (a, K) => a.reduce((t, x) => t + K.plat(x).filter(v => v !== null).length, 0), L);
def('NB.VIDE', 1, 1, 'plage', 'Compte le nombre de cellules vides', ([x], K) => K.plat(x).filter(v => v === null || v === '').length, L);
def('NB.SI', 2, 2, 'plage; critère', 'Détermine le nombre de cellules non vides répondant à la condition', ([p, c], K) => { const g = K.un(c); if (g instanceof Tab) { const l = K.plat(p); return new Tab(g.l.map(z => z.map(v => l.filter(critere(v)).length))); } return K.plat(p).filter(critere(g)).length; }, L);
def('NB.SI.ENS', 2, I, 'plage_critères1; critères1; ...', 'Compte les cellules spécifiées par un ensemble de conditions ou de critères', (a, K) => K.retenir(a).filter(Boolean).length, L);
def('SOMME.SI', 2, 3, 'plage; critère; [somme_plage]', 'Additionne des cellules spécifiées selon un certain critère', ([p, c, s], K) => { const l = K.calque(s ?? p, p), g = K.un(c), un = v => { const t = critere(v); return somme(garder(l, K.plat(p).map(t))); }; return g instanceof Tab ? new Tab(g.l.map(z => z.map(un))) : un(g); }, L);
def('SOMME.SI.ENS', 3, I, 'somme_plage; plage_critères1; critères1; ...', 'Additionne les cellules indiquées par un ensemble de conditions ou de critères', ([s, ...a], K) => somme(garder(K.calque(s, a[0]), K.retenir(a))), L);
def('MOYENNE.SI', 2, 3, 'plage; critère; [plage_moyenne]', 'Détermine la moyenne des cellules satisfaisant une condition', ([p, c, s], K) => { const l = garder(K.calque(s ?? p, p), K.plat(p).map(K.critVal(c))); return l.length ? somme(l) / l.length : rate(ERR.DIV); }, L);
def('MOYENNE.SI.ENS', 3, I, 'plage_moyenne; plage_critères1; critères1; ...', 'Détermine la moyenne des cellules répondant à plusieurs conditions', ([s, ...a], K) => { const l = garder(K.calque(s, a[0]), K.retenir(a)); return l.length ? somme(l) / l.length : rate(ERR.DIV); }, L);
def('MAX.SI.ENS', 3, I, 'max_plage; plage_critères1; critères1; ...', 'Renvoie la valeur maximale parmi les cellules qui remplissent les critères', ([s, ...a], K) => stats[4](garder(K.calque(s, a[0]), K.retenir(a))), L);
def('MIN.SI.ENS', 3, I, 'min_plage; plage_critères1; critères1; ...', 'Renvoie la valeur minimale parmi les cellules qui remplissent les critères', ([s, ...a], K) => stats[5](garder(K.calque(s, a[0]), K.retenir(a))), L);
def('SOUS.TOTAL', 2, I, 'no_fonction; réf1; ...', 'Renvoie un sous-total dans une liste, sans les lignes masquées par un filtre', ([n, ...a], K) => {
  const k = ent(K.sc(n)), g = k > 100 ? k - 100 : k, l = []; if (!stats[g] && g !== 3) rate(ERR.VAL);
  for (const z of a) { if (!(z instanceof Zone)) rate(ERR.VAL); const F = K.S.feuilles[z.f]; K.mat(z).forEach((x, i) => { const r = z.r1 + i; if (F.filtrees?.includes(r) || (k > 100 && F.masquees?.includes(r))) return; x.forEach((v, j) => { if (/SOUS\.TOTAL\(/i.test(F.cellules[adr(r, z.c1 + j)]?.f || '')) return; if (v instanceof Err && g !== 3 && g !== 2) rate(v); l.push(v); }); }); }
  if (g === 3) return l.filter(v => v !== null).length; const v = stats[g](l.filter(x => typeof x === 'number')); return v instanceof Err ? rate(v) : v;
}, L);
def('SOMMEPROD', 1, I, 'matrice1; [matrice2]; ...', 'Renvoie la somme des produits des plages ou matrices correspondantes', (a, K) => { const m = a.map(x => K.plat(x)); if (m.some(x => x.length !== m[0].length)) rate(ERR.VAL); return somme(m[0].map((_, i) => m.reduce((p, x) => { const v = x[i]; if (v instanceof Err) rate(v); return p * (typeof v === 'number' ? v : 0); }, 1))); }, L);
def('GRANDE.VALEUR', 2, 2, 'matrice; k', 'Renvoie la k-ième plus grande valeur', ([p, k], K) => K.nums([p]).sort((x, y) => y - x)[ent(K.sc(k)) - 1] ?? rate(ERR.NUM), L);
def('PETITE.VALEUR', 2, 2, 'matrice; k', 'Renvoie la k-ième plus petite valeur', ([p, k], K) => K.nums([p]).sort((x, y) => x - y)[ent(K.sc(k)) - 1] ?? rate(ERR.NUM), L);
def('RANG', 2, 3, 'nombre; référence; [ordre]', 'Renvoie le rang d’un nombre dans une liste', ([n, p, o], K) => { const x = num(K.sc(n)), l = K.nums([p]); if (!l.includes(x)) rate(ERR.NA); return 1 + l.filter(v => o && K.sc(o) ? v < x : v > x).length; }, L);
def('SI', 1, 3, 'test_logique; [valeur_si_vrai]; [valeur_si_faux]', 'Vérifie si la condition est respectée et renvoie une valeur si le résultat est VRAI, une autre s’il est FAUX', ([t, a, b], K, o) => {
  const x = K.un(K.eval(t, o)), v = (n, d) => n === undefined ? d : n.vide ? 0 : K.eval(n, o);
  if (x instanceof Tab) return K.large((q, p, r) => q instanceof Err ? q : log(q) ? p : r, x, K.un(v(a, true)), K.un(v(b, false)));
  return log(x ?? null) ? v(a, true) : v(b, false);
}, { brut: true });
def('SI.CONDITIONS', 2, I, 'test_logique1; valeur_si_vrai1; ...', 'Vérifie si une ou plusieurs conditions sont remplies et renvoie la valeur de la première condition VRAI', (a, K, o) => { for (let i = 0; i < a.length; i += 2) { if (log(K.sc(K.eval(a[i], o)))) return a[i + 1] ? K.eval(a[i + 1], o) : rate(ERR.NA); } rate(ERR.NA); }, { brut: true });
def('SIERREUR', 2, 2, 'valeur; valeur_si_erreur', 'Renvoie valeur_si_erreur si l’expression est une erreur, et l’expression elle-même sinon', ([a, b], K, o) => { let v; try { v = K.un(K.eval(a, o)); } catch (e) { if (!(e instanceof Err)) throw e; v = e; } const s = () => b.vide ? '' : K.un(K.eval(b, o)); return v instanceof Err ? s() : v instanceof Tab ? new Tab(v.l.map(z => z.map(x => x instanceof Err ? s() : x))) : v; }, { brut: true });
def('SI.NON.DISP', 2, 2, 'valeur; valeur_si_na', 'Renvoie la valeur spécifiée si l’expression donne #N/A', ([a, b], K, o) => { try { const v = K.sc(K.eval(a, o)); return v; } catch (e) { if (e === ERR.NA) return K.eval(b, o); throw e; } }, { brut: true });
const logiques = (a, K) => { const l = []; for (const x of a) if (x instanceof Zone || x instanceof Tab) { for (const v of K.plat(x)) if (v instanceof Err) rate(v); else if (v !== null && typeof v !== 'string') l.push(!!v); } else l.push(log(x)); return l.length ? l : rate(ERR.VAL); };
def('ET', 1, I, 'valeur_logique1; [valeur_logique2]; ...', 'Vérifie si tous les arguments sont VRAI', (a, K) => logiques(a, K).every(Boolean), L);
def('OU', 1, I, 'valeur_logique1; [valeur_logique2]; ...', 'Vérifie si au moins un argument est VRAI', (a, K) => logiques(a, K).some(Boolean), L);
def('NON', 1, 1, 'valeur_logique', 'Inverse la valeur logique de l’argument', ([x]) => !log(x));
def('VRAI', 0, 0, '', 'Renvoie la valeur logique VRAI', () => true); def('FAUX', 0, 0, '', 'Renvoie la valeur logique FAUX', () => false);
const est = (nom, desc, t) => def(nom, 1, 1, 'valeur', desc, ([a], K, o) => { let v; try { v = K.un(K.eval(a, o)); } catch (e) { if (!(e instanceof Err)) throw e; v = e; } return K.large(x => t(x ?? null), v); }, { brut: true });
est('ESTNA', 'Vérifie si la valeur est #N/A', v => v === ERR.NA); est('ESTERREUR', 'Vérifie si la valeur est une erreur', v => v instanceof Err); est('ESTVIDE', 'Vérifie si la cellule est vide', v => v === null); est('ESTNUM', 'Vérifie si la valeur est un nombre', v => typeof v === 'number'); est('ESTTEXTE', 'Vérifie si la valeur est du texte', v => typeof v === 'string');
def('NA', 0, 0, '', 'Renvoie l’erreur #N/A', () => ERR.NA);
def('ARRONDI', 2, 2, 'nombre; no_chiffres', 'Arrondit un nombre au nombre de chiffres indiqué', ([x, d]) => arrondi(num(x), ent(d)));
def('ARRONDI.SUP', 2, 2, 'nombre; no_chiffres', 'Arrondit un nombre en s’éloignant de zéro', ([x, d]) => { const p = 10 ** ent(d), n = num(x); return Math.sign(n) * Math.ceil(+(Math.abs(n) * p).toPrecision(15)) / p; });
def('ARRONDI.INF', 2, 2, 'nombre; no_chiffres', 'Arrondit un nombre en tendant vers zéro', ([x, d]) => { const p = 10 ** ent(d), n = num(x); return Math.sign(n) * Math.floor(+(Math.abs(n) * p).toPrecision(15)) / p; });
def('ENT', 1, 1, 'nombre', 'Arrondit un nombre à l’entier immédiatement inférieur', ([x]) => Math.floor(num(x)));
def('ABS', 1, 1, 'nombre', 'Renvoie la valeur absolue d’un nombre', ([x]) => Math.abs(num(x)));
def('RACINE', 1, 1, 'nombre', 'Donne la racine carrée d’un nombre', ([x]) => num(x) < 0 ? ERR.NUM : Math.sqrt(num(x)));
def('PUISSANCE', 2, 2, 'nombre; puissance', 'Renvoie la valeur du nombre élevé à une puissance', ([x, y]) => num(x) ** num(y));
def('MOD', 2, 2, 'nombre; diviseur', 'Renvoie le reste d’une division', ([x, y]) => num(y) === 0 ? ERR.DIV : num(x) - num(y) * Math.floor(num(x) / num(y)));
const vecteur = (z, K) => { const m = K.mat(z); return m.length === 1 ? m[0] : m.map(x => x[0]); };
const pourChaque = (v, K, f) => { const x = K.un(v); if (x instanceof Tab) return new Tab(x.l.map(z => z.map(q => { try { return f(q); } catch (e) { if (e instanceof Err) return e; throw e; } }))); return x instanceof Err ? rate(x) : f(x ?? null); };
def('RECHERCHEV', 3, 4, 'valeur_cherchée; table_matrice; no_index_col; [valeur_proche]', 'Cherche une valeur dans la première colonne à gauche d’un tableau, puis renvoie une valeur dans la même ligne à partir d’une colonne spécifiée', ([v, t, c, p], K, o, brut) => {
  if (!(t instanceof Zone || t instanceof Tab)) rate(ERR.VAL);
  const m = K.mat(t), k = ent(K.sc(c)), proche = brut.length < 4 ? true : brut[3].vide ? false : log(K.sc(p)); if (k < 1) rate(ERR.VAL); if (k > (t instanceof Zone ? t.c2 - t.c1 + 1 : m[0].length)) rate(ERR.REF);
  return pourChaque(v, K, x => { const i = x === null ? -1 : chercher(x, m.map(z => z[0]), proche ? 'v' : 2); if (i < 0) rate(ERR.NA); const y = m[i][k - 1]; return y instanceof Err ? rate(y) : y ?? 0; });
}, L);
def('RECHERCHEH', 3, 4, 'valeur_cherchée; tableau; no_index_lig; [valeur_proche]', 'Cherche une valeur dans la première ligne d’un tableau', ([v, t, c, p], K, o, brut) => { const m = K.mat(t), i = chercher(K.sc(v), m[0], brut.length < 4 || (!brut[3].vide && log(K.sc(p))) ? 'v' : 2), k = ent(K.sc(c)); if (i < 0) rate(ERR.NA); return m[k - 1] ? m[k - 1][i] ?? 0 : rate(ERR.REF); }, L);
def('RECHERCHEX', 3, 6, 'valeur_cherchée; tableau_recherche; tableau_renvoyé; [si_non_trouvé]; [mode_correspondance]; [mode_recherche]', 'Recherche une correspondance dans une plage et renvoie l’élément correspondant dans un second tableau', ([v, l, r, s, m, q], K, o, brut) => {
  const A = vecteur(l, K), M = K.mat(r), col = K.mat(l).length > 1 || M.length === A.length; if ((col ? M.length : M[0].length) < A.length && !(r instanceof Zone && r.r2 === MAXL)) rate(ERR.VAL);
  return pourChaque(v, K, x => { const i = chercher(x, A, m ? ent(K.sc(m)) : 0, q ? ent(K.sc(q)) : 1); if (i < 0) { if (brut[3] && !brut[3].vide) return K.sc(s); rate(ERR.NA); } const z = col ? M[i] : M.map(y => y[i]), y = z?.[0]; return z && z.length > 1 ? new Tab(col ? [z] : z.map(e => [e])) : y instanceof Err ? rate(y) : y ?? 0; });
}, L);
def('INDEX', 2, 3, 'matrice; no_lig; [no_col]', 'Renvoie une valeur ou la référence de la cellule à l’intersection d’une ligne et d’une colonne', ([t, l, c], K) => { const m = K.mat(t); let i = ent(K.sc(l)), j = c === undefined || c === null ? (m.length === 1 ? (([i, c] = [1, i]), c) : 1) : ent(K.sc(c)); if (i === 0) return new Tab(m.map(z => [z[j - 1]])); if (j === 0) return new Tab([m[i - 1] || rate(ERR.REF)]); if (!m[i - 1] || j > m[0].length || i < 0) rate(ERR.REF); const y = m[i - 1][j - 1]; return y instanceof Err ? rate(y) : y ?? 0; }, L);
def('EQUIV', 2, 3, 'valeur_cherchée; tableau_recherche; [type]', 'Renvoie la position d’une valeur dans une liste', ([v, l, t], K, o, brut) => { const m = brut.length < 3 ? 1 : ent(K.sc(t)); const A = vecteur(l, K); return pourChaque(v, K, x => { const i = m === 0 ? chercher(x, A, 2) : m > 0 ? chercher(x, A, 'v') : chercher(x, A, 1); return i < 0 ? rate(ERR.NA) : i + 1; }); }, L);
def('UNIQUE', 1, 3, 'matrice; [by_col]; [exactly_once]', 'Renvoie les valeurs uniques d’une plage ou d’un tableau', ([t], K) => { const vu = new Set(); return new Tab(K.mat(t).filter(z => { const k = z.map(v => typeof v + bas(String(v))).join('\u0001'); return !vu.has(k) && vu.add(k); }).map(z => z.map(v => v ?? 0))); }, L);
def('FILTRE', 2, 3, 'tableau; inclure; [si_vide]', 'Filtre une plage ou un tableau', ([t, c, v], K) => { const q = K.un(c), T = q instanceof Tab ? q.l.flat() : [q], m = K.mat(t).filter((_, i) => { if (T[i] instanceof Err) rate(T[i]); return T[i]; }); return m.length ? new Tab(m.map(z => z.map(x => x ?? 0))) : v !== undefined ? K.sc(v) : rate(ERR.VAL); }, L);
def('TRIER', 1, 4, 'tableau; [index_tri]; [ordre_tri]; [par_col]', 'Trie une plage ou un tableau', ([t, i, s], K) => { const k = i ? ent(K.sc(i)) - 1 : 0, d = s ? ent(K.sc(s)) : 1; return new Tab(K.mat(t).slice().sort((a, b) => comparer(a[k], b[k]) * d)); }, L);
def('GAUCHE', 1, 2, 'texte; [no_car]', 'Extrait le(s) premier(s) caractère(s) à l’extrême gauche d’une chaîne de texte', ([t, n], K) => txt(t).slice(0, n === undefined ? 1 : num(n) < 0 ? rate(ERR.VAL) : ent(n)));
def('DROITE', 1, 2, 'texte; [no_car]', 'Extrait les derniers caractères de la fin d’une chaîne de texte', ([t, n]) => { const k = n === undefined ? 1 : ent(n), s = txt(t); return k < 0 ? rate(ERR.VAL) : k === 0 ? '' : s.slice(-k); });
def('STXT', 3, 3, 'texte; no_départ; no_car', 'Renvoie un nombre déterminé de caractères d’une chaîne de texte à partir de la position indiquée', ([t, d, n]) => ent(d) < 1 || ent(n) < 0 ? rate(ERR.VAL) : txt(t).substr(ent(d) - 1, ent(n)));
def('NBCAR', 1, 1, 'texte', 'Renvoie le nombre de caractères contenus dans une chaîne de texte', ([t]) => txt(t).length);
def('SUPPRESPACE', 1, 1, 'texte', 'Supprime tous les espaces d’une chaîne de texte, sauf les espaces simples entre les mots', ([t]) => txt(t).replace(/ +/g, ' ').replace(/^ | $/g, ''));
def('MAJUSCULE', 1, 1, 'texte', 'Convertit une chaîne de texte en majuscules', ([t]) => txt(t).toLocaleUpperCase('fr')); def('MINUSCULE', 1, 1, 'texte', 'Convertit une chaîne de texte en minuscules', ([t]) => txt(t).toLocaleLowerCase('fr'));
def('NOMPROPRE', 1, 1, 'texte', 'Met en majuscule la première lettre de chaque mot et en minuscules toutes les autres', ([t]) => txt(t).toLocaleLowerCase('fr').replace(/\p{L}+/gu, m => m[0].toLocaleUpperCase('fr') + m.slice(1)));
def('CNUM', 1, 1, 'texte', 'Convertit une chaîne textuelle représentant un nombre en un nombre', ([t]) => typeof t === 'boolean' ? rate(ERR.VAL) : num(t));
def('SUBSTITUE', 3, 4, 'texte; ancien_texte; nouveau_texte; [no_position]', 'Remplace des caractères dans un texte', ([t, a, b, n]) => { const s = txt(t), x = txt(a); if (!x) return s; if (n === undefined) return s.split(x).join(txt(b)); let k = 0; return s.split(x).reduce((g, m) => g + (++k === ent(n) ? txt(b) : x) + m); });
const pos = (t, s, d, i) => { const k = d === undefined ? 1 : ent(d), re = i ? new RegExp(joker(txt(t)), 'iu') : null, S = txt(s).slice(k - 1), p = i ? S.search(re) : S.indexOf(txt(t)); return p < 0 ? rate(ERR.VAL) : p + k; };
def('CHERCHE', 2, 3, 'texte_cherché; texte; [no_départ]', 'Renvoie la position d’un texte, sans distinguer majuscules et minuscules', ([t, s, d]) => pos(t, s, d, true)); def('TROUVE', 2, 3, 'texte_cherché; texte; [no_départ]', 'Renvoie la position d’un texte, en distinguant majuscules et minuscules', ([t, s, d]) => pos(t, s, d, false));
def('REPT', 2, 2, 'texte; no_fois', 'Répète un texte un certain nombre de fois', ([t, n]) => txt(t).repeat(ent(n)));
def('CONCAT', 1, I, 'texte1; ...', 'Concatène une liste ou une plage de chaînes de texte', (a, K) => a.map(x => K.plat(x).map(txt).join('')).join(''), L); def('CONCATENER', 1, I, 'texte1; [texte2]; ...', 'Assemble plusieurs chaînes de texte en une seule', (a) => a.map(txt).join(''));
def('JOINDRE.TEXTE', 3, I, 'délimiteur; ignorer_vide; texte1; ...', 'Concatène une liste ou une plage de chaînes de texte à l’aide d’un délimiteur', ([d, v, ...a], K) => { const t = a.flatMap(x => K.plat(x).map(txt)); return (log(K.sc(v)) ? t.filter(x => x !== '') : t).join(txt(K.sc(d))); }, L);
def('TEXTE', 2, 2, 'valeur; format_texte', 'Convertit une valeur en texte dans un format de nombre spécifique', ([v, f]) => { const s = txt(f); if (typeof v === 'string' && typeof saisie(v).v !== 'number') return v; const n = num(v); if (/[jma]/i.test(s)) return dateTexte(n, s); const m = s.match(/^([^0#]*)([#0 \u00a0]*?0?)(,(0+))?(\s*%)?([^0#%]*)$/); if (!m) return general(n); return m[1].replace(/"/g, '') + fixe(m[5] ? n * 100 : n, m[4]?.length || 0, /#[ \u00a0]#/.test(m[2])) + (m[5] || '') + m[6].replace(/["\\]/g, ''); });
const auj = K => { if (K.S.aujourdhui) { const [a, m, j] = K.S.aujourdhui.split('-'); return serie(+a, +m, +j); } const d = new Date(); return serie(d.getFullYear(), d.getMonth() + 1, d.getDate()); };
def('AUJOURDHUI', 0, 0, '', 'Renvoie la date du jour au format de date', (a, K) => auj(K)); def('MAINTENANT', 0, 0, '', 'Renvoie la date du jour et l’heure', (a, K) => { const d = new Date(); return auj(K) + (d.getHours() * 60 + d.getMinutes()) / 1440; });
const jr = x => { const n = num(x); return n < 0 ? rate(ERR.NUM) : deSerie(n); };
def('JOURS', 2, 2, 'date_fin; date_début', 'Calcule le nombre de jours entre les deux dates', ([a, b]) => Math.floor(num(a)) - Math.floor(num(b)));
def('JOUR', 1, 1, 'numéro_de_série', 'Donne le jour du mois', ([x]) => jr(x).j); def('MOIS', 1, 1, 'numéro_de_série', 'Donne le mois, un nombre de 1 à 12', ([x]) => jr(x).m); def('ANNEE', 1, 1, 'numéro_de_série', 'Renvoie l’année d’une date', ([x]) => jr(x).a);
def('JOURSEM', 1, 2, 'numéro_de_série; [type_retour]', 'Renvoie un chiffre entre 1 et 7 désignant le jour de la semaine', ([x, t]) => { const s = jr(x).s; return t !== undefined && ent(t) === 2 ? (s + 6) % 7 + 1 : s + 1; });
def('DATE', 3, 3, 'année; mois; jour', 'Renvoie un numéro qui représente une date', ([a, m, j]) => serie(ent(a), ent(m), ent(j)));
def('FIN.MOIS', 2, 2, 'date_départ; mois', 'Renvoie le numéro de série du dernier jour du mois', ([d, m]) => { const x = jr(d); return serie(x.a, x.m + ent(m) + 1, 0); });
def('MOIS.DECALER', 2, 2, 'date_départ; mois', 'Renvoie la date située un nombre de mois avant ou après', ([d, m]) => { const x = jr(d), f = deSerie(serie(x.a, x.m + ent(m) + 1, 0)).j; return serie(x.a, x.m + ent(m), Math.min(x.j, f)); });
def('LIGNE', 0, 1, '[référence]', 'Donne le numéro de ligne d’une référence', ([x], K, o) => x instanceof Zone ? x.r1 : o.r, L); def('COLONNE', 0, 1, '[référence]', 'Renvoie le numéro de colonne d’une référence', ([x], K, o) => x instanceof Zone ? x.c1 : o.c, L);

// ----- Accès : un calcul par version du classeur (S.rev augmente à chaque modification) -----
const caches = new WeakMap();
export function calcul(S) { let k = caches.get(S); if (!k || k.rev !== S.rev) { const c = new Calcul(S); k = { rev: S.rev, c }; caches.set(S, k); } return k.c; }
export const maj = S => { S.rev = (S.rev || 0) + 1; };
export const valeur = (S, f, r, c) => calcul(S).val(f, r, c);
// Évalue une formule comme si elle était en (r, c), sans l'écrire : aperçus, mise en forme conditionnelle, vérifications
export function evaluer(S, formule, f = 0, r = 1, c = 1) { const K = calcul(S); try { let v = K.eval(analyser(formule[0] === '=' ? formule : '=' + formule), { f, r, c }); if (v instanceof Zone) v = v.seule ? K.val(v.f, v.r1, v.c1) : new Tab(K.mat(v)); return v instanceof Tab ? v.l[0][0] : v ?? 0; } catch (e) { if (e instanceof Err) return e; if (e instanceof ErreurFormule) return ERR.NOM; throw e; } }

// ----- Réécriture des références -----
const reecrire = (f, fn) => { let s = '', i = 0; for (const j of jetons(f)) if (j.t === 'ref') { const x = fn(lireRef(j.v), j.v); s += f.slice(i, j.d) + x; i = j.f; } return s + f.slice(i); };
// Recopie d'une cellule à une autre : seules les références sans $ bougent
export const decaler = (f, dr, dc) => reecrire(f, (R, t) => { for (const x of [R.a, R.b]) { if (x.r !== null && !x.ar) x.r += dr; if (x.c !== null && !x.ac) x.c += dc; } if ([R.a, R.b].some(x => (x.r !== null && x.r < 1) || (x.c !== null && x.c < 1))) return '#REF!'; return ecrireRef(R); });
// Insertion (n > 0) ou suppression (n < 0) de lignes ou de colonnes à partir de pos ; ici : la formule est-elle sur la feuille touchée ?
export const inserer = (f, ici, feuille, axe, pos, n) => reecrire(f, (R, t) => {
  if (R.feuille === null ? !ici : bas(R.feuille) !== bas(feuille)) return t;
  const k = axe === 'l' ? 'r' : 'c', a = R.a, b = R.plage ? R.b : R.a; if (a[k] === null) return t;
  if (n > 0) { if (a[k] >= pos) a[k] += n; if (R.plage && b[k] >= pos) b[k] += n; }
  else { const fin = pos - n - 1, dA = a[k] >= pos && a[k] <= fin, dB = b[k] >= pos && b[k] <= fin; if (dA && dB) return '#REF!'; a[k] = dA ? pos : a[k] > fin ? a[k] + n : a[k]; if (R.plage) b[k] = dB ? pos - 1 : b[k] > fin ? b[k] + n : b[k]; }
  return ecrireRef(R);
});
// Couper-coller : les formules qui pointent sur les cellules déplacées les suivent
export const suivre = (f, ici, feuille, b, dr, dc) => reecrire(f, (R, t) => { if (R.feuille === null ? !ici : bas(R.feuille) !== bas(feuille)) return t; const z = bornes(R); if (z.r1 < b.r1 || z.r2 > b.r2 || z.c1 < b.c1 || z.c2 > b.c2) return t; for (const x of [R.a, R.b]) { x.r += dr; x.c += dc; } return ecrireRef(R); });
export const renommer = (f, avant, apres) => reecrire(f, (R, t) => { if (R.feuille === null || bas(R.feuille) !== bas(avant)) return t; R.feuille = apres; return ecrireRef(R); });
// F4 : fait tourner les $ de la référence au curseur
export function tourner(f, curseur) {
  const j = jetons(f).find(x => x.t === 'ref' && curseur >= x.d && curseur <= x.f); if (!j) return null;
  const R = lireRef(j.v), a = R.a, m = R.genre === 'cel' ? (a.ac && a.ar ? [0, 1] : a.ar ? [1, 0] : a.ac ? [0, 0] : [1, 1]) : [!a.ac, !a.ar].map(Number);
  for (const x of [R.a, R.b]) { x.ac = !!m[0]; x.ar = !!m[1]; }
  const t = ecrireRef(R); return { f: f.slice(0, j.d) + t + f.slice(j.f), curseur: j.d + t.length, d: j.d };
}
// Format repris par une formule tapée dans une cellule Standard
export function formatDe(S, f, formule, r, c) {
  let e; try { e = analyser(formule); } catch { return {}; }
  const de = n => {
    if (n.ref) { const z = bornes(n.ref), i = n.ref.feuille === null ? f : S.feuilles.findIndex(x => bas(x.nom) === bas(n.ref.feuille)), x = S.feuilles[i]?.cellules[adr(z.r1, z.c1)]; let y = x; for (let k = 0; !y?.n && n.ref.plage && k < 3; k++) y = S.feuilles[i]?.cellules[adr(z.r1 + k, z.c1)]; return y?.n && y.n !== 'texte' ? { n: y.n, d: y.d, sep: y.sep } : {}; }
    if (n.fn) return ['AUJOURDHUI', 'DATE', 'FIN.MOIS', 'MOIS.DECALER'].includes(n.fn) ? { n: 'date' } : ['SOMME', 'MOYENNE', 'MIN', 'MAX', 'ARRONDI', 'SOUS.TOTAL'].includes(n.fn) ? de(n.args[n.fn === 'SOUS.TOTAL' ? 1 : 0]) : {};
    if (n.o === '+' || n.o === '-') { const a = de(n.g), b = de(n.d); return a.n === 'date' && b.n === 'date' ? {} : a.n ? a : b; }
    if (n.o === '*') { const a = de(n.g), b = de(n.d); return a.n === 'date' || b.n === 'date' ? {} : [a, b].find(x => x.n && x.n !== 'pct') || (a.n && b.n ? a : {}); }
    if (n.o === 'neg') return de(n.g);
    return {};
  };
  return de(e);
}

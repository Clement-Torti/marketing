// Audience de la boutique Brumelle, jour par jour. Seules les personnes qui ont accepté les cookies sont mesurées : environ 65 % des visites.
const J = 864e5, D = s => Date.parse(s + 'T00:00:00Z');
export const jour = (s, n) => new Date(D(s) + n * J).toISOString().slice(0, 10), ecart = (a, b) => Math.round((D(b) - D(a)) / J);
export const DEBUT = '2027-01-01', HIER = '2027-05-24', AUJ = '2027-05-25';
export const TEST = { du: '2027-05-11', au: '2027-05-24' };
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
export const court = s => `${+s.slice(8)} ${MOIS[s.slice(5, 7) - 1]}`;
export const plage = p => p.du === p.au ? `${court(p.du)} ${p.du.slice(0, 4)}` : `${p.du.slice(0, 7) === p.au.slice(0, 7) ? +p.du.slice(8) : court(p.du)} – ${court(p.au)} ${p.au.slice(0, 4)}`;
export const avant = (p, mode) => mode === 'annee' ? { du: (p.du.slice(0, 4) - 1) + p.du.slice(4), au: (p.au.slice(0, 4) - 1) + p.au.slice(4) } : { du: jour(p.du, -ecart(p.du, p.au) - 1), au: jour(p.du, -1) };

export const CANAUX = ['Recherche naturelle', 'Accès direct', 'Réseaux sociaux (recherche naturelle)', 'E-mail', 'Recherche sponsorisée', 'Réseaux sociaux payants'];
// Taux d'engagement, durée (s), événements par session, panier moyen (€)
const PROFIL = [[.64, 62, 5.2, 19.4], [.58, 48, 4.6, 20.1], [.41, 24, 3.1, 17.3], [.71, 70, 5.9, 19.9], [.66, 58, 5.1, 19.7], [.32, 15, 2.6, 15.7]];
// Sessions et achats par canal, pour chaque tranche de dates
const TRANCHES = [
  ['2027-01-01', '2027-01-31', [2320, 1193, 1484, 742, 195, 0], [47, 32, 19, 40, 10, 0]], ['2027-02-01', '2027-02-28', [2263, 1129, 1451, 645, 188, 0], [41, 27, 18, 32, 9, 0]],
  ['2027-03-01', '2027-03-31', [2154, 1097, 1419, 613, 200, 0], [38, 25, 17, 30, 10, 0]], ['2027-04-01', '2027-04-26', [1740, 894, 1174, 503, 161, 0], [31, 21, 14, 24, 8, 0]],
  ['2027-04-27', '2027-05-10', [860, 490, 462, 262, 94, 0], [18, 11, 4, 13, 6, 0]], ['2027-05-11', '2027-05-24', [752, 470, 372, 318, 296, 287], [17, 11, 3, 19, 13, 3]]];
const SEMAINE = [1, 1.06, 1.02, 1, .93, .9, 1.12];
// Répartit un total entier sur n jours, toujours de la même façon
function repartir(total, n, g) {
  const p = Array.from({ length: n }, (_, i) => SEMAINE[(i + 1) % 7] * (1 + .16 * Math.sin((i + 1) * 12.9 * (g + 1)))), s = p.reduce((a, b) => a + b, 0), r = p.map(x => Math.floor(total * x / s));
  p.map((x, i) => [total * x / s - r[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, total - r.reduce((a, b) => a + b, 0)).forEach(([, i]) => r[i]++);
  return r;
}
const JOURS = {};
for (const [a, b, ses, ach] of TRANCHES) { const n = ecart(a, b) + 1; CANAUX.forEach((c, k) => { const s = repartir(ses[k], n, k), v = repartir(ach[k], n, k + 7); for (let i = 0; i < n; i++) (JOURS[jour(a, i)] ||= [])[k] = [s[i], v[i]]; }); }

const vide = () => ({ ses: 0, eng: 0, sec: 0, evt: 0, ach: 0, ca: 0 });
const ajout = (o, k, [s, v]) => { const p = PROFIL[k]; o.ses += s; o.eng += s * p[0]; o.sec += s * p[1]; o.evt += s * p[2]; o.ach += v; o.ca += v * p[3]; };
const arrondir = o => { for (const k of ['eng', 'evt']) o[k] = Math.round(o[k]); o.ca = Math.round(o.ca * 100) / 100; return o; };
export function serie(p, k, cle = 'ses') { const l = []; for (let d = p.du; d <= p.au; d = jour(d, 1)) { const o = vide(); if (JOURS[d]) (k === undefined ? CANAUX.map((_, i) => i) : [k]).forEach(i => ajout(o, i, JOURS[d][i])); l.push(o[cle]); } return l; }
export const trafic = p => CANAUX.map((nom, k) => { const o = vide(); for (let d = p.du; d <= p.au; d = jour(d, 1)) if (JOURS[d]) ajout(o, k, JOURS[d][k]); return { nom, ...arrondir(o) }; });

// Pages : vues par session selon le canal, vues par personne, durée moyenne (s), événements par vue
const PAGES = [['/', [.38, .62, .3, .15, .25, .18], 1.4, 21, 2.1], ['/verveine-menthe', [.22, .16, .2, .42, .62, .78], 1.3, 47, 2.6], ['/recettes/infusion-glacee', [.31, .05, .36, .38, .03, .12], 1.1, 96, 3.2], ['/nuit-calme', [.2, .16, .12, .1, .34, .03], 1.3, 44, 2.5], ['/tisane-des-vosges', [.15, .13, .1, .08, .08, .02], 1.2, 39, 2.4], ['/livraison', [.05, .05, .03, .06, .08, .03], 1.1, 27, 1.6], ['/panier', [.09, .1, .04, .18, .13, .03], 1.6, 52, 2.8], ['/commande/confirmation', null, 1, 18, 3]];
export const pages = p => { const T = trafic(p); return PAGES.map(([nom, c, vpu, sec, ev]) => { const vues = c ? Math.round(T.reduce((s, t, k) => s + t.ses * c[k], 0)) : T.reduce((s, t) => s + t.ach, 0), u = Math.round(vues / vpu); return { nom, vues, uti: u, sec: sec * u, evt: Math.round(vues * ev), ach: c ? 0 : vues, ca: 0 }; }); };
export const seriePage = (p, k) => { const c = PAGES[k][1]; if (!c) return serie(p, undefined, 'ach'); const l = CANAUX.map((_, i) => serie(p, i)); return l[0].map((_, j) => l.reduce((s, x, i) => s + x[j] * c[i], 0)); };
export const somme = l => l.reduce((s, x) => { for (const k in x) if (k !== 'nom') s[k] = (s[k] || 0) + x[k]; return s; }, {});

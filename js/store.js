// État de l'apprenante, enregistré dans ce navigateur (et dans Google Sheets si js/sync.js est connecté).
const CLE = 'brumelle.v1';
const vide = () => ({
  v: 1, prenom: '', fait: {}, pos: {}, diag: {}, autoeval: {}, cartes: {}, manques: {}, travaux: {}, candidatures: {}, outils: {}, notes: {},
  attente: [], histo: [], examens: {}, revues: {}, plan: {}, sauvegarde: null, visite: null
});

export let S = charger();
export let stockageOk = true;

function charger() {
  try { return Object.assign(vide(), JSON.parse(localStorage.getItem(CLE) || '{}')); }
  catch { return vide(); }
}
let avertir = () => { };
export const surChangement = f => { avertir = f; };
export function garder() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); stockageOk = true; }
  catch { stockageOk = false; }
  avertir();
}
export function exporter() {
  S.sauvegarde = jour(); garder();
  return JSON.stringify(S, null, 1);
}
export const importer = texte => remplacer(JSON.parse(texte));
export function remplacer(d) {
  const objet = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const modele = vide();
  if (!objet(d) || d.v !== 1) throw new Error('format');
  for (const k in modele) {
    if (!(k in d)) continue;
    if (objet(modele[k]) !== objet(d[k])) throw new Error('format');
    if (Array.isArray(modele[k]) && !Array.isArray(d[k])) throw new Error('format');
    modele[k] = d[k];
  }
  S = modele; garder();
}
export function effacer() { S = vide(); garder(); }

// Dates locales au format AAAA-MM-JJ
export function jour(plus = 0, base) {
  const d = base ? new Date(base + 'T12:00') : new Date();
  d.setDate(d.getDate() + plus);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export const ecart = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
export const enLettres = j => new Date(j + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

// ---------- Répétition espacée : FSRS-5, paramètres par défaut, 90 % de rétention visée ----------
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const borne = (x, a, b) => Math.min(b, Math.max(a, x));
const D0 = g => W[4] - Math.exp(W[5] * (g - 1)) + 1;

// g : 1 oublié, 2 difficile, 3 bien, 4 facile
export function noter(c, g, auj = jour()) {
  if (!c.S) { c.S = W[g - 1]; c.D = borne(D0(g), 1, 10); }
  else {
    const t = Math.max(0, ecart(c.vu, auj));
    const R = Math.pow(1 + 19 / 81 * t / c.S, -0.5);
    if (t === 0) c.S *= Math.exp(W[17] * (g - 3 + W[18]));
    else if (g === 1) c.S = Math.min(c.S, W[11] * c.D ** -W[12] * ((c.S + 1) ** W[13] - 1) * Math.exp(W[14] * (1 - R)));
    else c.S *= 1 + Math.exp(W[8]) * (11 - c.D) * c.S ** -W[9] * (Math.exp(W[10] * (1 - R)) - 1) * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1);
    const d = c.D - W[6] * (g - 3) * (10 - c.D) / 9;
    c.D = borne(W[7] * D0(4) + (1 - W[7]) * d, 1, 10);
  }
  c.S = borne(c.S, 0.1, 365);
  c.vu = auj; c.n = (c.n || 0) + 1;
  c.due = jour(g === 1 ? 1 : borne(Math.round(c.S), 1, 120), auj);
  S.revues[auj] = (S.revues[auj] || 0) + 1;
  garder();
}
export function ajouterCarte(id, extra) {
  if (!S.cartes[id]) S.cartes[id] = { due: jour(1), ...extra };
}
// 20 cartes par jour au maximum : après une absence, le retard s'étale tout seul.
export const PAR_JOUR = 20;
export function cartesDues() {
  const auj = jour();
  const l = Object.keys(S.cartes).filter(i => S.cartes[i].due <= auj).sort((a, b) => S.cartes[a].due < S.cartes[b].due ? -1 : 1);
  return { total: l.length, liste: l.slice(0, Math.max(0, PAR_JOUR - (S.revues[auj] || 0))) };
}

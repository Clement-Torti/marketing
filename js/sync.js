// Synchronisation avec Google Sheets (apps-script/Code.gs).
// L'adresse /exec est saisie par l'utilisatrice et reste dans ce navigateur.
import { S, garder, remplacer, surChangement } from './store.js';

const CLE = 'brumelle.sync';
const ADRESSE = /^https:\/\/script\.google\.com\/(macros|a\/macros\/[^/\s]+|a\/[^/\s]+\/macros)\/s\/[\w-]+\/exec$/;
let c = {}, minuterie, enCours = null, change = 0, recu = null, delai = 4000;
try { c = JSON.parse(localStorage.getItem(CLE) || '{}'); } catch { /* première visite */ }
delete c.cle;
const noter = () => { try { localStorage.setItem(CLE, JSON.stringify(c)); } catch { /* stockage indisponible */ } };

export const etat = { texte: '', erreur: '', suivre() { } };
const dire = (texte, erreur = '') => { etat.texte = texte; etat.erreur = erreur; etat.suivre(); };
export const connecte = () => !!c.url;
export const aChoisi = () => !!(c.url || c.sans);
export const sansCompte = () => { c = { sans: true }; noter(); dire(''); };
export const oublier = () => { clearTimeout(minuterie); c = {}; recu = null; localStorage.removeItem(CLE); dire(''); };

const MESSAGES = {
  clave: 'Votre feuille utilise l’ancien script, avec une clé. Remplacez-le par la nouvelle version de Code.gs.',
  ocupado: 'La feuille est occupée. Nouvel essai dans un instant.',
  tamano: 'Vos données sont trop volumineuses pour la feuille.',
  reseau: 'La feuille ne répond pas. Vérifiez la connexion, l’adresse, et l’accès « Tout le monde » dans Apps Script.'
};
const message = code => MESSAGES[code] || 'La feuille a renvoyé une erreur. Vos progrès restent dans ce navigateur.';

async function appeler(cfg, corps, options = {}) {
  let r;
  try {
    // Texte simple et sans cookies : évite la requête préalable que Apps Script ne gère pas.
    r = await fetch(cfg.url, { method: 'POST', body: JSON.stringify(corps), credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(20000), ...options });
    r = await r.json();
  } catch { throw new Error('reseau'); }
  if (!r.ok && r.error !== 'conflicto') throw new Error(r.error);
  return r;
}

export async function connecter(url) {
  url = url.trim();
  if (!ADRESSE.test(url)) return 'Cette adresse n’est pas complète. Elle commence par https://script.google.com/ et se termine par /exec.';
  try {
    const cfg = { url, version: 0, sale: true };
    const r = await appeler(cfg, { accion: 'cargar' });
    if (r.estado) remplacer(fusion(S, r.estado));
    c = { ...cfg, version: r.version }; noter();
    await envoyer();
    return '';
  } catch (e) { return message(e.message); }
}

// À l'ouverture : on attend la feuille un court moment, puis on continue avec la copie locale.
export async function demarrer() {
  if (!connecte()) return;
  dire('Synchronisation…');
  const lecture = appeler(c, { accion: 'cargar' }).then(r => {
    if (r.version !== c.version) recu = r;
    dire('Synchronisé'); if (c.sale) programmer();
  }).catch(e => dire('Non synchronisé', message(e.message)));
  await Promise.race([lecture, new Promise(f => setTimeout(f, 7000))]);
}

// Appelé entre deux pages, jamais pendant une saisie.
export function integrer() {
  if (!recu) return;
  const r = recu; recu = null;
  try {
    if (r.estado) remplacer(c.sale ? fusion(S, r.estado) : r.estado);
    c.version = r.version; noter();
    if (c.sale) programmer(0);
  } catch { dire('Non synchronisé', message('formato')); }
}

function programmer(ms = delai) { clearTimeout(minuterie); minuterie = setTimeout(envoyer, ms); }

export function envoyer(options) {
  clearTimeout(minuterie);
  if (!connecte() || !c.sale || recu) return Promise.resolve();
  if (enCours) return enCours;
  const n = change, cfg = c;
  dire('Synchronisation…');
  enCours = appeler(cfg, { accion: 'guardar', version: cfg.version, estado: S }, options).then(r => {
    if (cfg !== c) return;
    if (r.error === 'conflicto') { recu = r; dire('Nouveaux progrès reçus'); return; }
    c.version = r.version; if (n === change) c.sale = false; noter();
    delai = 4000; dire('Synchronisé'); if (c.sale) programmer();
  }).catch(e => {
    if (cfg !== c) return;
    dire('Non synchronisé', message(e.message));
    delai = Math.min(delai * 2, 300000); programmer();
  }).finally(() => { enCours = null; });
  return enCours;
}
export async function maintenant() {
  if (enCours) await enCours;
  delai = 4000; c.sale = true; await envoyer();
  if (recu) { integrer(); await envoyer(); }
}

surChangement(() => { change++; if (connecte()) { if (!c.sale) { c.sale = true; noter(); } programmer(); } });
addEventListener('online', () => envoyer());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'hidden') return;
  // keepalive laisse finir l'envoi si l'onglet se ferme, avec une limite de 64 Ko.
  envoyer({ keepalive: new Blob([JSON.stringify(S)]).size < 55000 });
});

// ---------- Fusion de deux appareils : on garde le plus avancé ----------
export function fusion(a, b) {
  const r = { ...b, ...a }, cles = k => [...new Set([...Object.keys(a[k] || {}), ...Object.keys(b[k] || {})])];
  const par = (k, f) => { r[k] = {}; for (const i of cles(k)) { const x = a[k]?.[i], y = b[k]?.[i]; r[k][i] = x === undefined ? y : y === undefined ? x : f(x, y); } };
  par('fait', (x, y) => x < y ? x : y);
  par('pos', Math.max); par('revues', Math.max);
  for (const i of Object.keys(r.pos)) if (r.fait[i]) delete r.pos[i];
  par('diag', (x, y) => y); par('manques', x => x);
  par('autoeval', x => x); par('plan', (x, y) => x || y);
  par('cartes', (x, y) => (x.vu || '') === (y.vu || '') ? ((x.n || 0) >= (y.n || 0) ? x : y) : (x.vu || '') > (y.vu || '') ? x : y);
  par('examens', (x, y) => x.acquis !== y.acquis ? (x.acquis ? x : y) : x.date >= y.date ? x : y);
  const poids = t => JSON.stringify([t.v1, t.v2, t.champs]).length;
  par('travaux', (x, y) => !!x.v2 !== !!y.v2 ? (x.v2 ? x : y) : x.date !== y.date ? (x.date > y.date ? x : y) : poids(x) >= poids(y) ? x : y);
  par('notes', (x, y) => (x.maj || '') >= (y.maj || '') ? x : y);
  par('candidatures', (x, y) => (x.maj || '') >= (y.maj || '') ? x : y);
  par('outils', (x, y) => ({ vu: x.vu > y.vu ? x.vu : y.vu, seule: x.seule > y.seule ? x.seule : y.seule }));
  r.attente = [...new Set([...(a.attente || []), ...(b.attente || [])])];
  const vus = new Set();
  r.histo = [...(a.histo || []), ...(b.histo || [])].filter(h => { const k = JSON.stringify([h.date, h.titre, h.retour]); return !vus.has(k) && vus.add(k); }).sort((x, y) => x.date < y.date ? 1 : x.date > y.date ? -1 : 0).slice(0, 60);
  r.prenom = a.prenom || b.prenom || ''; r.visite = a.visite || b.visite || null;
  r.sauvegarde = [a.sauvegarde, b.sauvegarde].filter(Boolean).sort().at(-1) || null;
  return r;
}

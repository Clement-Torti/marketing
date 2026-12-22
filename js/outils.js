export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Typographie française : espaces insécables
export const typo = s => String(s ?? '')
  .replace(/ ([:;?!»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
  .replace(/(\d) (?=\d{3}(\D|$))/g, '$1\u202f').replace(/(\d) h\b/g, '$1\u00a0h');
export const esc = s => typo(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const brut = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ligne = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/==(.+?)==/g, '<mark>$1</mark>');

// Mini-format des leçons : « ## titre », « - liste », « > exemple », **gras**, ==surligné==
export const md = t => [].concat(t).map(b => {
  if (b.startsWith('## ')) return `<h3>${ligne(b.slice(3))}</h3>`;
  if (b.startsWith('- ')) return `<ul>${b.split('\n').map(l => `<li>${ligne(l.slice(2))}</li>`).join('')}</ul>`;
  if (b.startsWith('> ')) return `<aside class="postit">${b.split('\n').map(l => `<p>${ligne(l.replace(/^> /, ''))}</p>`).join('')}</aside>`;
  return `<p>${ligne(b)}</p>`;
}).join('');

export const norm = s => String(s).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[’']/g, ' ').replace(/[^a-z0-9%€+=:;()]+/g, ' ').trim();
export const mots = s => (s.trim().match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu) || []).length;

export function melanger(l) {
  const a = [...l];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// « 1 468,50 € », « 1468.5 » ou « 1.468 » : renvoie les lectures possibles
export function nombres(s) {
  const t = String(s).replace(/[\s\u00a0\u202f€%]|cmd-?/gi, '').replace(/^\+/, '');
  if (!t) return [];
  const l = [Number(t.replace(',', '.'))];
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) l.push(Number(t.replace(/[.,]/g, '')));
  return l.filter(Number.isFinite);
}

export function telecharger(nom, contenu, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([contenu], { type }));
  a.download = nom; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
export async function copier(texte, source) {
  try { await navigator.clipboard.writeText(texte); return 'Copié. Collez-le dans votre IA.'; }
  catch { getSelection().selectAllChildren(source); return 'Texte sélectionné : faites Cmd + C ou Ctrl + C.'; }
}

// Voix française du navigateur
let voix = [];
const synth = window.speechSynthesis;
const lireVoix = () => { voix = (synth?.getVoices() || []).filter(v => /^fr[-_]FR/i.test(v.lang)); };
lireVoix(); synth?.addEventListener?.('voiceschanged', lireVoix);
export const voixOk = () => voix.length > 0;
export function dire(texte, vitesse = 0.95) {
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = 'fr-FR'; u.rate = vitesse;
  u.voice = voix.find(v => /premium|enhanced|google|natural/i.test(v.name)) || voix.find(v => /thomas|am[ée]lie|audrey/i.test(v.name)) || voix[0] || null;
  synth.speak(u);
}
export const taire = () => synth?.cancel();

const forme = {
  tasse: '<path d="M14 26h30v12a13 13 0 0 1-13 13h-4a13 13 0 0 1-13-13z"/><path d="M44 30h4a6 6 0 0 1 0 12h-5M23 19c-3-4 3-6 0-10M33 19c-3-4 3-6 0-10" fill="none"/>',
  oiseau: '<path d="M10 36c0-12 9-18 18-18 7 0 11 4 12 9l10 3-9 4c-1 10-8 16-17 16-8 0-14-5-14-14z"/><path d="M20 34c5 6 11 6 15 1" fill="none"/><circle cx="33" cy="26" r="1.6" fill="currentColor"/>',
  soleil: '<circle cx="30" cy="30" r="11"/><path d="M30 8v6M30 46v6M8 30h6M46 30h6M14.500 14.500l4 4M41.500 41.500l4 4M45.500 14.500l-4 4M18.500 41.500l-4 4" fill="none"/>',
  feuille: '<path d="M12 48C8 24 24 10 50 10c0 26-12 42-34 38"/><path d="M12 50c8-14 16-22 28-30" fill="none"/>',
  etoile: '<path d="M30 8l6.500 14.500L52 24 40.500 34.500 44 50 30 42 16 50l3.500-15.500L8 24l15.500-1.500z"/>'
};
export const gommette = (nom, couleur) => `<svg class="gommette ${couleur}" viewBox="0 0 60 60" aria-hidden="true"><g stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round">${forme[nom]}</g></svg>`;

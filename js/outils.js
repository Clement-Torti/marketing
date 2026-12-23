export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Typographie française : espaces insécables
export const typo = s => String(s ?? '')
  .replace(/ ([:;?!»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
  .replace(/(\d) (?=\d{3}(\D|$))/g, '$1\u202f').replace(/(\d) h\b/g, '$1\u00a0h');
export const esc = s => typo(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const brut = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// [[mot|définition]] : définition à toucher
export const riche = s => esc(s).replace(/\[\[(.+?)\|(.+?)\]\]/g, '<button type="button" class="mot" aria-expanded="false">$1</button><span class="def" hidden> ($2)</span>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/==(.+?)==/g, '<mark>$1</mark>');

// Mini-format des leçons : « ## titre », « - liste », « > exemple », **gras**, ==surligné==
export const md = t => [].concat(t).map(b => {
  if (b.startsWith('## ')) return `<h3>${riche(b.slice(3))}</h3>`;
  if (b.startsWith('- ')) return `<ul>${b.split('\n').map(l => `<li>${riche(l.slice(2))}</li>`).join('')}</ul>`;
  if (b.startsWith('> ')) return `<aside class="postit">${b.split('\n').map(l => `<p>${riche(l.replace(/^> /, ''))}</p>`).join('')}</aside>`;
  return `<p>${riche(b)}</p>`;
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
// Formules de tableur : les signes comptent (<, >, $), pas les espaces, la casse, la forme des guillemets ni le séparateur
export const estFormule = s => /^=|\$[A-Z]|^[A-Z]+\d+:/.test(s);
const formule = s => s.replace(/[“”«»]/g, '"').replace(/[’']/g, '').replace(/\s/g, '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/,/g, ';').replace(/^=/, '');
export function memeFormule(v, r) {
  const nu = s => s.replace(/\$/g, ''), l = r.map(formule), t = formule(v);
  // Si la liste admet la formule avec et sans $, les formes mixtes conviennent aussi
  return l.includes(t) || l.some(x => x.includes('$') && l.includes(nu(x)) && nu(x) === nu(t));
}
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
export function dire(texte, vitesse = 0.92, ton = 1, langue = 'fr') {
  if (!synth) return;
  synth.cancel();
  if (!texte) return;
  const u = new SpeechSynthesisUtterance(texte);
  u.lang = langue === 'es' ? 'es-ES' : 'fr-FR'; u.rate = vitesse; u.pitch = ton;
  if (langue === 'es') u.voice = synth.getVoices().find(v => /^es[-_]ES/i.test(v.lang)) || synth.getVoices().find(v => /^es/i.test(v.lang)) || null;
  else u.voice = voix.find(v => /premium|enhanced|google|natural/i.test(v.name)) || voix.find(v => /thomas|am[ée]lie|audrey/i.test(v.name)) || voix[0] || null;
  synth.speak(u);
}
export const taire = () => synth?.cancel();

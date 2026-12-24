// Bloc-notes flottant : une note par séance, plus une note générale. Il reste ouvert d'une page à l'autre.
import { S, garder } from './store.js';
import { $, esc, brut } from './outils.js';
import { dessin } from './dessins.js';

const z = document.createElement('div'); z.className = 'n-flottant'; z.hidden = true;
z.innerHTML = `<section class="n-bloc" role="dialog" aria-label="Mes notes" hidden><header><b>Mes notes</b><button type="button" class="n-fermer" aria-label="Fermer les notes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>
  <label class="petit" for="n-choix">Page du carnet</label><select id="n-choix"></select><textarea aria-label="Votre note" placeholder="Noms, chiffres, dates, qui fait quoi…"></textarea>
  <footer><span class="petit" role="status"></span><button type="button" class="n-copier">Copier</button></footer></section>
  <button type="button" class="n-ouvrir" aria-expanded="false" aria-label="Ouvrir mes notes" title="Mes notes">${dessin('crayon')}</button>`;
document.body.append(z);
const bloc = $('.n-bloc', z), bouton = $('.n-ouvrir', z), choix = $('select', z), texte = $('textarea', z), dit = $('[role=status]', z);
let titres = () => '', ici = 'general', page = 'general';

const nom = id => id === 'general' ? 'Notes générales' : titres(id) || 'Ancienne séance';
function peindre() {
  const l = [...new Set([page, ici, 'general', ...Object.keys(S.notes).filter(i => S.notes[i].t)])];
  choix.innerHTML = l.map(i => `<option value="${brut(i)}" ${i === page ? 'selected' : ''}>${esc(nom(i))}${i === ici && i !== 'general' ? ' (en cours)' : ''}</option>`).join('');
  const t = S.notes[page]?.t || ''; if (texte.value !== t) texte.value = t;
  dit.textContent = '';
}
// À chaque changement de page : le carnet s'ouvre sur la note de la séance en cours
export function situer(id, titre, visible) {
  titres = titre; z.hidden = !visible;
  const neuf = id || 'general'; if (neuf !== ici) page = neuf; ici = neuf; peindre();
}
function ouvrir(o) {
  bloc.hidden = !o; bouton.setAttribute('aria-expanded', o); bouton.setAttribute('aria-label', o ? 'Fermer mes notes' : 'Ouvrir mes notes');
  if (o) { peindre(); recadrer(); texte.focus({ preventScroll: true }); texte.setSelectionRange(texte.value.length, texte.value.length); } else bouton.focus({ preventScroll: true });
}
bouton.onclick = () => ouvrir(bloc.hidden);
$('.n-fermer', z).onclick = () => ouvrir(false);
bloc.onkeydown = ev => { if (ev.key === 'Escape') { ev.stopPropagation(); ouvrir(false); } };
choix.onchange = () => { page = choix.value; peindre(); texte.focus({ preventScroll: true }); };
texte.oninput = () => {
  // Une note vidée reste datée : l'autre ordinateur saura qu'elle a été effacée
  S.notes[page] = { t: texte.value, maj: new Date().toISOString() }; garder(); dit.textContent = 'Enregistré';
};
$('.n-copier', z).onclick = async () => {
  if (!texte.value.trim()) { dit.textContent = 'Rien à copier'; return; }
  try { await navigator.clipboard.writeText(texte.value); dit.textContent = 'Copié'; } catch { texte.select(); dit.textContent = 'Texte sélectionné : Ctrl + C, ou Cmd + C sur Mac'; }
};

// Déplacer le bloc par son bandeau, sans jamais le perdre hors de l'écran
let dx = 0, dy = 0;
const poser = () => { bloc.style.translate = `${dx}px ${dy}px`; };
function recadrer() {
  if (bloc.hidden) return;
  const r = bloc.getBoundingClientRect();
  dx += Math.max(0, 8 - r.left) - Math.max(0, r.right - innerWidth + 8); dy += Math.max(0, 8 - r.top) - Math.max(0, r.bottom - innerHeight + 8); poser();
}
const tete = $('header', bloc);
tete.onpointerdown = ev => {
  if (ev.target.closest('button')) return;
  ev.preventDefault(); const x = ev.clientX - dx, y = ev.clientY - dy; tete.setPointerCapture(ev.pointerId);
  tete.onpointermove = m => { dx = m.clientX - x; dy = m.clientY - y; poser(); };
  tete.onpointerup = tete.onpointercancel = () => { tete.onpointermove = null; recadrer(); };
};
addEventListener('resize', recadrer);
// En plein écran, seul l'élément agrandi s'affiche : le carnet s'y installe, puis revient
document.addEventListener('fullscreenchange', () => { (document.fullscreenElement || document.body).append(z); recadrer(); });

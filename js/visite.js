// Visite guidée du site : à la première ouverture, puis sur demande depuis « Réglages ».
// Une étape : p (page où elle se passe), c (élément éclairé), t (texte), va (elle clique sur c pour aller à cette page).
import { S, garder, jour } from './store.js';
import { $, $$, riche, brut } from './outils.js';
import { dessin } from './dessins.js';

const PREMIERE = '#/seance/m0s1';
const menu = h => `.menu a[href="#/${h}"]`;
const ETAPES = [
  { p: '#/', titre: 'Bienvenue !', prenom: true, t: 'Je vous montre comment vous allez travailler ici. Cela prend environ trois minutes.' },
  { p: '#/', titre: 'Une journée type', schema: [['soleil', 'Ouvrir « Aujourd’hui »', 'votre séance vous attend'], ['crayon', 'Relire votre fiche', 'dix secondes ou plus'], ['tasse', 'Faire la séance', 'environ 40 minutes'], ['etoile', 'Revoir vos cartes', 'les jours suivants']], t: 'Une séance à la fois, le jour que vous voulez. Une pause ne fait rien perdre.' },
  { p: '#/', c: '.affiche', t: '**Votre point de départ.** Cette page s’ouvre à chaque visite et propose toujours la bonne séance. Un seul bouton à retenir : « Commencer la séance ».' },
  { p: '#/', c: '.semaine', t: 'Voici les séances suivantes. Elles prennent leurs couleurs quand vous les terminez.' },
  { p: '#/', c: '.suites section', t: '**Mes rappels.** Quelques cartes, seulement pour ce qu’il faut savoir par cœur. Elles reviennent juste avant que vous les oubliiez.' },
  { p: '#/', c: menu('parcours'), va: '#/parcours', t: 'Voyons tout le programme. **Cliquez sur « Parcours ».**' },
  { p: '#/parcours', c: '.modules>li', t: 'Le programme compte **dix modules**. Après le module 5, vous êtes prête pour un premier poste. Suivez l’ordre proposé : chaque séance utilise les précédentes.' },
  { p: '#/parcours', c: '.sousmenu a[href="#/parcours/fiches"]', va: '#/parcours/fiches', t: 'Vos résumés sont juste à côté. **Cliquez sur « Mes fiches ».**' },
  { p: '#/parcours/fiches', c: '.galerie li', t: 'Une **fiche** par thème. À la fin de chaque séance, un bloc s’y ajoute. Au début de la suivante, vous la relisez.' },
  { p: '#/parcours/fiches', c: menu('outils'), va: '#/outils', t: 'Maintenant, les logiciels du bureau. **Cliquez sur « Outils ».**' },
  { p: '#/outils', c: '.at-liste', t: 'Excel, Outlook, SAP… Ce sont des **simulations** : un curseur vous guide, puis vous refaites les gestes seule. Vous ne pouvez rien casser. Les séances vous y emmènent au bon moment.' },
  { p: '#/outils', c: menu('tutrice'), va: '#/tutrice', t: 'Et si vous avez une question ? **Cliquez sur « Tutrice ».**' },
  { p: '#/tutrice', c: '.demandes', schema: [['bulle', 'Copier', 'le message préparé ici'], ['enveloppe', 'Coller', 'dans votre IA'], ['feuille', 'Rapporter', 'sa réponse sur le site']], t: 'Votre **tutrice** est une IA. Elle corrige vos textes, explique et joue des rôles. Le site prépare le message, vous faites l’aller-retour.' },
  { p: '#/tutrice', c: menu('bureau'), t: '**Bureau** : les messages et fichiers que vous recevez chez Brumelle, et vos réponses.' },
  { p: '#/tutrice', c: menu('lexique'), t: '**Lexique** : tous les mots appris, avec un exemple et la prononciation.' },
  { p: '#/tutrice', c: menu('portfolio'), t: '**Portfolio** : vos meilleurs travaux et votre CV, à montrer en entretien.' },
  { p: '#/tutrice', c: menu('candidatures'), t: '**Candidatures** : les vraies offres qui vous intéressent, et où vous en êtes. Vous commencerez dès le module 1.' },
  { p: '#/tutrice', c: menu('reglages'), t: '**Réglages** : votre prénom, l’enregistrement de vos progrès, et cette visite si vous voulez la revoir.' },
  { p: '#/tutrice', c: menu(''), va: '#/', t: 'Vous connaissez la maison. **Cliquez sur « Aujourd’hui »** pour revenir au départ.' },
  { p: '#/', c: '.affiche .btn', va: PREMIERE, t: 'Entrons dans la première séance. **Cliquez sur le bouton.**' },
  { p: PREMIERE, c: '.phases', t: 'Une séance avance toujours de la même façon : **rappel, leçon, mission, tutrice, bilan**. Cette barre montre où vous êtes, et un clic sur un trait vous y emmène.' },
  { p: PREMIERE, c: '.pied', t: 'Quand une étape est faite, **« Continuer »** s’active. Vous pouvez vous arrêter à tout moment : le site garde votre place.' },
  { p: PREMIERE, c: '.n-ouvrir', t: '**Votre bloc-notes.** Ouvrez-le quand vous voulez, surtout pendant un appel ou une réunion. Chaque séance a sa page, et tout est enregistré.' },
  { p: PREMIERE, titre: 'À vous de jouer', fin: true, t: 'Répondez toujours **avant** de regarder la solution, même si vous hésitez. Se tromper ici ne coûte rien, et c’est ainsi que l’on retient.' }
];

let active = null;
export const enCours = () => !!active;
// Première fois : rien n'est commencé et la visite n'a jamais été vue ni passée
export const aProposer = () => !active && !S.visite && !Object.keys(S.fait).length && !Object.values(S.pos).some(n => n > 0);

export function visiter(rafraichir = () => { }) {
  if (active) return;
  const revue = !!S.fait.m0s1 || !!S.visite;
  const z = document.createElement('div'); z.className = 'visite';
  z.innerHTML = `<div class="v-trou" hidden></div><div class="at-souris" hidden><svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><path d="M4 2l15 11.500-6.600.9L16 21.500l-3 1.400-3.500-7.200L4 20z" fill="#fff" stroke="#1d1a3b" stroke-width="1.700" stroke-linejoin="round"/></svg><i></i></div><div class="v-bulle" role="dialog" aria-label="Visite du site" tabindex="-1"></div>`;
  document.body.append(z);
  const trou = $('.v-trou', z), souris = $('.at-souris', z), bulle = $('.v-bulle', z);
  let k = -1, tour = 0, occupe = false;
  active = z;

  const ici = () => location.hash || '#/';
  const cible = () => { const c = ETAPES[k]?.c; return c ? $$(c).find(x => x.getClientRects().length) : null; };
  const pause = ms => new Promise(f => setTimeout(f, ms));

  async function aller(n) {
    k = n; const t = ++tour, e = ETAPES[k];
    souris.hidden = true; occupe = true;
    if (ici() !== e.p) location.hash = e.p;
    // Certaines pages se chargent un instant après le changement d'adresse
    for (let i = 0; i < 50 && t === tour; i++) { await pause(i ? 80 : 30); if (!e.c || cible()) break; }
    if (t !== tour) return;
    occupe = false; peindre(e);
    const c = cible();
    if (c) {
      const r = c.getBoundingClientRect(), haut = r.height > innerHeight * .5;
      if (c.closest('.n-flottant')) scrollTo(0, 0);
      else if (c.closest('.menu')) { scrollTo(0, 0); c.scrollIntoView({ block: 'nearest', inline: 'center' }); }
      else scrollTo(0, Math.max(0, r.top + scrollY - (haut ? 90 : (innerHeight - r.height) / 2)));
    }
    placer();
    $('.fort', bulle)?.focus({ preventScroll: true });
    if (e.va && c) inviter(t);
  }

  function peindre(e) {
    bulle.classList.toggle('centre', !e.c);
    bulle.innerHTML = `${e.titre ? `<h2>${riche(e.titre)}</h2>` : ''}<p>${riche(e.t)}</p>
      ${e.schema ? `<ol class="v-schema">${e.schema.map(([d, a, b]) => `<li>${dessin(d)}<span><b>${riche(a)}</b>${riche(b)}</span></li>`).join('')}</ol>` : ''}
      ${e.prenom ? `<label for="v-pre">Votre prénom, si vous voulez</label><input id="v-pre" value="${brut(S.prenom)}" autocomplete="given-name" maxlength="40">` : ''}
      <div class="v-pied"><progress max="${ETAPES.length}" value="${k + 1}" aria-label="Avancement de la visite"></progress>${e.fin ? '' : '<button type="button" data-v="passer">Passer la visite</button>'}${k ? '<button type="button" data-v="avant">Retour</button>' : ''}${e.va ? '<button type="button" class="fort" data-v="montrer">Montrez-moi</button>' : `<button type="button" class="fort" data-v="suite">${e.fin ? revue ? 'Terminer' : 'Commencer ma première séance' : k ? 'Continuer' : 'Commencer la visite'}</button>`}</div>`;
  }

  // Le trou éclaire la cible ; la bulle se pose là où elle la cache le moins
  function placer() {
    const c = cible(); trou.hidden = false;
    if (!c) { Object.assign(trou.style, { left: '50%', top: '40%', width: 0, height: 0 }); trou.classList.add('vide'); bulle.style.left = bulle.style.top = ''; return; }
    trou.classList.remove('vide');
    const r = c.getBoundingClientRect(), m = 7, W = document.documentElement.clientWidth, H = innerHeight;
    const g = Math.max(4, r.left - m), h = Math.max(4, r.top - m), d = Math.min(W - 4, r.right + m), b = Math.min(H - 4, r.bottom + m);
    Object.assign(trou.style, { left: `${g}px`, top: `${h}px`, width: `${Math.max(0, d - g)}px`, height: `${Math.max(0, b - h)}px` });
    const w = bulle.offsetWidth, l = bulle.offsetHeight, bx = x => Math.min(Math.max(x, 12), W - w - 12), by = y => Math.min(Math.max(y, 12), H - l - 12);
    const lieux = [[bx(g), by(b + 16)], [bx(d + 16), by(h)], [bx(g), by(h - l - 16)], [bx(g - w - 16), by(h)], [bx(W), by(H)]];
    const cache = ([x, y]) => Math.max(0, Math.min(x + w, d) - Math.max(x, g)) * Math.max(0, Math.min(y + l, b) - Math.max(y, h));
    const [x, y] = lieux.reduce((a, z) => cache(z) < cache(a) - 1 ? z : a);
    bulle.style.left = `${x}px`; bulle.style.top = `${y}px`;
  }

  // Le curseur va de la bulle à l'élément à cliquer
  async function inviter(t, ms = 900) {
    await pause(320); const c = cible(); if (t !== tour || !c) return;
    const r = c.getBoundingClientRect(), b = bulle.getBoundingClientRect();
    souris.hidden = false; souris.style.transition = 'none'; souris.style.transform = `translate(${b.left + b.width / 2}px,${b.top + b.height / 2}px)`; souris.getBoundingClientRect();
    souris.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.3,1)`; souris.style.transform = `translate(${r.left + r.width / 2}px,${r.top + r.height / 2}px)`;
    await pause(ms + 40); if (t !== tour) return;
    souris.classList.remove('appel'); souris.getBoundingClientRect(); souris.classList.add('appel');
  }
  async function montrer() {
    const t = tour; occupe = true; $('.fort', bulle).disabled = true;
    await inviter(t, 700); if (t !== tour) return;
    souris.classList.add('bas'); await pause(380); souris.classList.remove('bas'); if (t === tour) aller(k + 1);
  }

  function quitter(fini) {
    tour++; active = null; z.remove();
    document.removeEventListener('click', filtrer, true); document.removeEventListener('keydown', touche, true);
    removeEventListener('hashchange', garde); removeEventListener('resize', placer); removeEventListener('scroll', placer, true);
    S.visite = jour(); garder();
    if (!fini || revue) location.hash = '#/';
    if (ici() === '#/') rafraichir(); else $('#page h1')?.focus({ preventScroll: true });
    if (fini && !revue) scrollTo(0, 0);
  }

  // Pendant la visite, seuls la bulle et l'élément à cliquer répondent
  function filtrer(ev) {
    if (z.contains(ev.target)) return;
    ev.preventDefault(); ev.stopPropagation();
    if (occupe) return;
    if (ETAPES[k].va && cible()?.contains(ev.target)) return aller(k + 1);
    bulle.classList.remove('coucou'); bulle.getBoundingClientRect(); bulle.classList.add('coucou');
  }
  function touche(ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); return quitter(); }
    if (ev.key !== 'Tab') return;
    const l = [...$$('input,button:not(:disabled)', bulle)], c = !occupe && ETAPES[k].va && cible(); if (c) l.push(c);
    const i = l.indexOf(document.activeElement); ev.preventDefault();
    l[(i + (ev.shiftKey ? -1 : 1) + l.length) % l.length]?.focus({ preventScroll: true });
  }
  // Le bouton « précédent » du navigateur ne doit pas perdre la visite
  const garde = () => { if (ici() !== ETAPES[k].p) location.replace(ETAPES[k].p); };

  bulle.onclick = ev => {
    const v = ev.target.closest('[data-v]')?.dataset.v; if (!v) return;
    if (v === 'passer') return quitter();
    if (v === 'avant') return aller(k - 1);
    if (occupe) return;
    if (v === 'montrer') return montrer();
    if (ETAPES[k].prenom) { S.prenom = $('#v-pre', bulle).value.trim(); garder(); rafraichir(); }
    if (ETAPES[k].fin) return quitter(true);
    aller(k + 1);
  };
  bulle.onkeydown = ev => { if (ev.key === 'Enter' && ev.target.matches('input')) { ev.preventDefault(); $('.fort', bulle).click(); } };
  document.addEventListener('click', filtrer, true); document.addEventListener('keydown', touche, true);
  addEventListener('hashchange', garde); addEventListener('resize', placer); addEventListener('scroll', placer, true);
  aller(0);
}

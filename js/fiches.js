// Fiches récapitulatives « à la main » : un petit bloc dessiné par séance, regroupés par thème (data/mX.json, clé « fiches »)
import { $, $$, esc, typo } from './outils.js';
import { dessin } from './dessins.js';

// ==jaune== ~~rose~~ ^^bleu^^ surlignent ; ((entouré)) ; __souligné__ ; **gras**
const enc = '<svg class="rond" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M58 4C28 0 3 8 3 21C3 34 30 38 55 37C82 36 98 29 97 18C96 7 70 1 38 5" vector-effect="non-scaling-stroke"/></svg>';
const main = s => esc(typo(s)).replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/~~(.+?)~~/g, '<mark class="r">$1</mark>').replace(/\^\^(.+?)\^\^/g, '<mark class="b">$1</mark>').replace(/\(\((.+?)\)\)/g, `<span class="entoure">$1${enc}</span>`).replace(/__(.+?)__/g, '<u>$1</u>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const fleche = '<svg class="fl" viewBox="0 0 40 24" aria-hidden="true"><path d="M3 13C12 8 22 9 35 12M26 4C29 8 32 10 36 12C32 14 28 17 26 21"/></svg>';
const liste = l => `<ul>${l.map(x => `<li>${main(x)}</li>`).join('')}</ul>`;
const deux = x => { const [a, ...b] = x.split('|'); return `<b>${main(a)}</b>${b.length ? `<span>${main(b.join('|'))}</span>` : ''}`; };

const K = {
  points: b => liste(b.items),
  etapes: b => `<ol class="etapes">${b.items.map((x, i) => `<li>${i ? fleche : ''}<div>${deux(x)}</div></li>`).join('')}</ol>`,
  versus: b => `<div class="versus${b.neutre ? ' neutre' : ''}">${[b.a, b.b].map((c, i) => `<div class="${i ? 'oui' : 'non'}"><h4>${b.neutre ? '' : `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${i ? 'M3 13C6 15 8 18 10 21C13 13 17 7 22 3' : 'M4 4C9 9 14 14 20 21M20 4C14 9 9 15 4 20'}"/></svg>`}${main(c.t)}</h4>${liste(c.items)}</div>`).join('')}</div>`,
  formule: b => `${[].concat(b.f).map(f => `<p class="formule">${main(f)}</p>`).join('')}${b.ex ? `<p class="ex">${main(b.ex)}</p>` : ''}`,
  mots: b => `<dl>${b.items.map(([m, s]) => `<div><dt>${main(m)}</dt><dd>${main(s)}</dd></div>`).join('')}</dl>`,
  bulle: b => b.items.map((x, i) => `<p class="parole${i % 2 ? ' d' : ''}">${main(x)}</p>`).join(''),
  arbre: b => `<div class="arbre"><p>${main(b.centre)}</p><ul>${b.items.map(x => `<li>${deux(x)}</li>`).join('')}</ul></div>`,
  entonnoir: b => `<ol class="enton">${b.items.map((x, i) => `<li style="--w:${100 - i * (56 / Math.max(1, b.items.length - 1))}%">${deux(x)}</li>`).join('')}</ol>`,
  tableau: b => `<table><thead><tr>${b.tetes.map(x => `<th>${main(x)}</th>`).join('')}</tr></thead><tbody>${b.lignes.map(l => `<tr>${l.map(x => `<td>${main(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
};
const ENCRES = ['bleu', 'rouge', 'vert', 'orange'];

// jusqua : dernière séance vue (les blocs suivants restent à venir) ; neuf : bloc qui vient d'être ajouté ; liens : renvoi vers les séances
export function rendre(f, { jusqua, neuf, liens, titre = 'h2' } = {}) {
  const n = jusqua ? f.blocs.findIndex(b => b.s === jusqua) + 1 : f.blocs.length, vus = f.blocs.slice(0, n), reste = f.blocs.length - n;
  return `<article class="memo ${f.couleur}"><header>${dessin(f.dessin)}<${titre}>${esc(typo(f.titre))}</${titre}></header><div class="mblocs">${vus.map((b, i) => `<section class="bloc k-${b.k} e-${ENCRES[i % 4]}${b.s === neuf ? ' neuf' : ''}">${b.d ? dessin(b.d) : ''}<h3>${main(b.t)}</h3>${K[b.k](b)}${b.n ? `<p class="marge">${main(b.n)}</p>` : ''}${liens ? `<a class="renvoi" href="#/seance/${b.s}">Voir la séance</a>` : ''}</section>`).join('')}</div>${reste ? `<p class="suite">À compléter : encore ${reste === 1 ? 'une séance' : `${reste} séances`} sur ce thème.</p>` : ''}</article>`;
}

const CACHER = 'Cacher les mots surlignés', MONTRER = 'Tout remontrer';
// Se tester : les mots surlignés se couvrent, un clic découvre
export function brancherCache(zone) {
  const b = $('.cacher', zone), m = $('.memo', zone); if (!b || !m) return;
  b.onclick = () => { const c = m.classList.toggle('cache'); b.textContent = c ? MONTRER : CACHER; b.setAttribute('aria-pressed', c); $$('mark', m).forEach(x => { x.classList.remove('vu'); if (c) { x.tabIndex = 0; x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'Mot caché'); } else { x.removeAttribute('tabindex'); x.removeAttribute('role'); x.removeAttribute('aria-label'); } }); };
  const voir = ev => { const x = ev.target.closest('mark'); if (x && m.classList.contains('cache')) { x.classList.add('vu'); x.removeAttribute('aria-label'); } };
  m.addEventListener('click', voir); m.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { if (ev.target.matches('mark')) ev.preventDefault(); voir(ev); } });
}
export const boutonCache = `<button type="button" class="btn clair cacher" aria-pressed="false">${CACHER}</button>`;

// Relecture avant une séance : la suite s'ouvre après dix secondes
export const ATTENTE = 10;
export function relecture(page, f, jusqua, suite) {
  page.innerHTML = `<h1 tabindex="-1">On relit la fiche en cours</h1><p class="chapo">Lisez-la, puis cachez les mots surlignés et essayez de les redire.</p>${rendre(f, { jusqua })}<div class="pied">${boutonCache}<span class="petit" role="status"></span><button class="btn grand suiv" disabled></button></div>`;
  brancherCache(page);
  const b = $('.suiv', page); let r = ATTENTE;
  const dire = () => { b.disabled = r > 0; b.textContent = r > 0 ? `Encore ${r} s` : 'Commencer la séance'; };
  const t = setInterval(() => { r--; dire(); if (r <= 0) clearInterval(t); }, 1000);
  dire(); b.onclick = suite;
  return () => clearInterval(t);
}
// Un crayon écrit le bloc ligne par ligne, puis le surligneur passe et les mots importants s'entourent. Un clic termine tout de suite.
const crayon = '<svg class="crayon" viewBox="0 0 46 46" aria-hidden="true"><path d="M2 44L6 31L33 4L42 13L15 40Z" fill="#f9c433" stroke="#1f1a3d" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 9L33 4L42 13L37 18Z" fill="#f6a6bc" stroke="#1f1a3d" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 31L15 40L2 44Z" fill="#fff1dc" stroke="#1f1a3d" stroke-width="2.5" stroke-linejoin="round"/><path d="M2 44L4 38L8 42Z" fill="#1f1a3d"/></svg>';
function ecrire(memo, premier) {
  const bloc = $('.neuf', memo);
  if (!bloc?.animate || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const UNITES = 'h3,h4,li,td,th,p,dl>div', lignes = $$(UNITES, bloc).filter(x => !x.querySelector(UNITES));
  const marques = $$('mark', bloc), ronds = $$('.rond path', bloc), image = $(':scope>.dessin', bloc), anims = [];
  // « backwards » : chaque élément reste invisible jusqu'à son tour
  const jouer = (x, k, delay, duration, easing = 'ease-in-out') => anims.push(x.animate(k, { delay, duration, easing, fill: 'backwards' }));
  // Position dans le bloc à plat : offsetLeft/Top ignorent les rotations et l'animation d'arrivée
  const place = x => { let l = 0, t = 0, e = x; while (e && e !== bloc) { l += e.offsetLeft; t += e.offsetTop; e = e.offsetParent; } return [l, t, x.offsetWidth, x.offsetHeight]; };
  const cadre = m => `inset(-12px ${m} -12px -12px)`;
  if (premier) jouer($('header', memo), [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 0, 600);
  const debut = premier ? 900 : 750, pas = Math.min(480, 3600 / lignes.length), points = [];
  lignes.forEach((x, i) => {
    const t = debut + i * pas, [l, h, w, ht] = place(x);
    jouer(x, [{ clipPath: cadre('100%') }, { clipPath: cadre('-12px') }], t, pas * .85);
    points.push([t, l, h + ht], [t + pas * .85, l + w, h + ht]);
  });
  let t = debut + lignes.length * pas + 100;
  const pm = Math.min(260, 1200 / Math.max(1, marques.length));
  marques.forEach((x, i) => jouer(x, [{ backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }], t + i * pm, pm * 1.2, 'ease-out'));
  t += marques.length * pm + 100;
  ronds.forEach((x, i) => jouer(x, [{ strokeDasharray: '900', strokeDashoffset: '900' }, { strokeDasharray: '900', strokeDashoffset: '0' }], t + i * 200, 650));
  if (image) jouer(image, [{ opacity: 0, transform: 'scale(.3) rotate(-30deg)' }, { opacity: 1, transform: 'scale(1.15) rotate(6deg)', offset: .7 }, { opacity: 1, transform: 'none' }], t, 500);
  bloc.insertAdjacentHTML('beforeend', crayon);
  const c = $('.crayon', bloc), duree = points.at(-1)[0] - debut + 350, pos = ([, x, y]) => `translate(${x}px,${y - 46}px)`;
  const trajet = c.animate([...points.map(p => ({ offset: (p[0] - debut) / duree, transform: pos(p), opacity: 1 })), { offset: 1, transform: `${pos(points.at(-1))} translate(40px,-30px) rotate(25deg)`, opacity: 0 }], { delay: debut, duration: duree, fill: 'both' });
  anims.push(trajet); trajet.onfinish = () => c.remove();
  memo.addEventListener('click', () => anims.forEach(a => a.finish()), { once: true });
}
// Fin de séance : le nouveau bloc rejoint la fiche
export function complement(page, f, id) {
  const premier = f.blocs[0].s === id;
  page.innerHTML = `<h1 tabindex="-1">${premier ? 'Une nouvelle fiche commence' : 'Votre fiche s’enrichit'}</h1><p class="chapo">${premier ? 'Nouveau thème, nouvelle fiche.' : 'Le bloc de cette séance vient de s’ajouter.'} Vous la relirez au début de la prochaine séance.</p>${rendre(f, { jusqua: id, neuf: id })}<div class="pied"><a class="btn clair" href="#/parcours/fiches">Toutes mes fiches</a><a class="btn grand" href="#/">Terminer</a></div>`;
  $('.neuf', page)?.scrollIntoView({ block: 'nearest' }); ecrire($('.memo', page), premier);
}
export function galerie(modules, contenus) {
  return modules.map((x, i) => { const l = contenus[x.id]?.fiches || []; return l.length ? `<section class="galerie"><h2>${esc(x.titre)}</h2><p class="petit">Module ${i}, ${l.length} fiche${l.length > 1 ? 's' : ''}</p><ul>${l.map(f => `<li><a href="#/fiche/${f.id}"><div class="apercu" inert aria-hidden="true">${rendre(f, { titre: 'p' })}</div><b>${esc(typo(f.titre))}</b></a></li>`).join('')}</ul></section>` : ''; }).join('');
}

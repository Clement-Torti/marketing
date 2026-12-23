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
// Fin de séance : le nouveau bloc rejoint la fiche
export function complement(page, f, id) {
  const premier = f.blocs[0].s === id;
  page.innerHTML = `<h1 tabindex="-1">${premier ? 'Une nouvelle fiche commence' : 'Votre fiche s’enrichit'}</h1><p class="chapo">${premier ? 'Nouveau thème, nouvelle fiche.' : 'Le bloc de cette séance vient de s’ajouter.'} Vous la relirez au début de la prochaine séance.</p>${rendre(f, { jusqua: id, neuf: id })}<div class="pied"><a class="btn clair" href="#/parcours/fiches">Toutes mes fiches</a><a class="btn grand" href="#/">Terminer</a></div>`;
  $('.neuf', page)?.scrollIntoView({ block: 'nearest' });
}
export function galerie(modules, contenus) {
  return modules.map((x, i) => { const l = contenus[x.id]?.fiches || []; return l.length ? `<section class="galerie"><h2>${esc(x.titre)}</h2><p class="petit">Module ${i}, ${l.length} fiche${l.length > 1 ? 's' : ''}</p><ul>${l.map(f => `<li><a href="#/fiche/${f.id}"><div class="apercu" inert aria-hidden="true">${rendre(f, { titre: 'p' })}</div><b>${esc(typo(f.titre))}</b></a></li>`).join('')}</ul></section>` : ''; }).join('');
}

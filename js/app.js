import { S, garder, stockageOk, exporter, importer, effacer, jour, ecart, enLettres, cartesDues, ajouterCarte } from './store.js';
import { $, $$, typo, riche, esc, brut, norm, dire, taire, telecharger } from './outils.js';
import { dessin } from './dessins.js';
import { A, quiz, carteFaces, editerCV, apercuCV, tableauNiveaux } from './activites.js';
import { editerCandidatures } from './simulateurs.js';
import { ROLES, promptRole, blocIA, rendreRetour } from './tutrice.js';

import { rendre, relecture, complement, galerie, brancherCache, boutonCache } from './fiches.js';
import * as sync from './sync.js';
import { visiter, aProposer } from './visite.js';
import { situer } from './notes.js';

const page = $('#page');
let modules, contenus = {}, menage = [];

const PHASES = [['rappel', 'Rappel', 8], ['lecon', 'Leçon', 9], ['mission', 'Mission', 14], ['tutrice', 'Tutrice', 7], ['bilan', 'Bilan', 2]];
const seances = () => modules.map(x => contenus[x.id]).filter(Boolean).flatMap(m => m.seances.map(s => ({ s, m })));
const carte = id => { for (const m of Object.values(contenus)) { const c = m.cartes.find(c => c.id === id); if (c) return c; } };
const finModule = m => m.seances.every(s => S.fait[s.id]) ? m.seances.map(s => S.fait[s.id]).sort().at(-1) : null;
const pret = m => modules.find(x => x.id === m.id);

function etatModule(x) {
  const m = contenus[x.id]; if (!m) return { t: 'En préparation' };
  const ex = S.examens[x.id], fin = finModule(m), n = m.seances.filter(s => S.fait[s.id]).length;
  if (ex?.acquis) return { t: `Acquis, confirmé ${enLettres(ex.date)}`, c: 'acquis' };
  if (!fin) return { t: n ? `${n} séance${n > 1 ? 's' : ''} sur ${m.seances.length}` : 'À commencer' };
  const le = ex ? jour(7, ex.date) : jour(30, fin);
  return le <= jour() ? { t: 'Examen de mémoire disponible', examen: true } : { t: `Terminé. Examen de mémoire ${enLettres(le)}` };
}

// ---------- Aujourd'hui ----------
function accueil() {
  const tout = seances(), suite = tout.find(x => !S.fait[x.s.id]), auj = jour();
  const faitAuj = tout.filter(x => S.fait[x.s.id] === auj).at(-1);
  const dues = cartesDues().liste.length;
  const m = (suite || tout.at(-1)).m, mod = pret(m);
  const x = suite || tout.at(-1), s = x.s, i = m.seances.indexOf(s);
  const enCours = S.pos[s.id] > 0;
  const examen = modules.find(y => etatModule(y).examen);
  const alerte = !stockageOk ? '<p>Ce navigateur n’enregistre pas vos progrès. Quittez la navigation privée ou libérez de l’espace.</p>'
    : sync.etat.erreur ? `<p>${esc(sync.etat.erreur)} <a href="#/reglages">Voir les réglages</a></p>`
    : !sync.connecte() && Object.keys(S.fait).length >= 2 && (!S.sauvegarde || ecart(S.sauvegarde, auj) >= 7) ? '<p>Vos progrès n’existent que dans ce navigateur. <a href="#/reglages">Faire une copie de sauvegarde</a></p>' : '';
  const sem = Math.floor(i / 5), dernier = [...Object.values(S.fait), ...Object.keys(S.revues)].filter(d => typeof d === 'string').sort().at(-1), absence = dernier ? ecart(dernier, auj) : 0;
  const semaine = m.seances.slice(sem * 5, sem * 5 + 5).map(y => { const ok = S.fait[y.id], ouvert = ok || y === s; const dans = `${dessin(y.gommette)}<b>Séance ${m.seances.indexOf(y) + 1}</b><span>${esc(y.titre)}</span>${ok ? '<em>Terminée</em>' : ''}`; return `<li class="${ok ? 'ok' : y === s && suite ? 'ici' : 'apres'}">${ouvert ? `<a href="#/seance/${y.id}">${dans}</a>` : `<div>${dans}</div>`}</li>`; }).join('');
  page.innerHTML = `
  ${alerte ? `<aside class="postit large">${alerte}</aside>` : ''}
  <section class="affiche ${s.couleur}">
    <div class="mots"><p class="salut">Bonjour${S.prenom ? ` ${brut(S.prenom)}` : ''} ! Nous sommes ${esc(enLettres(auj))}.</p>
      <h1 tabindex="-1">${suite ? esc(s.titre) : 'Parcours terminé !'}</h1>
      <p class="resume">${suite ? esc(s.resume) : 'Continuez vos cartes chaque jour : c’est ce qui garde vos acquis.'}</p>
      <a class="btn grand" href="${suite ? `#/seance/${s.id}` : '#/portfolio'}">${!suite ? 'Voir mes travaux' : enCours ? 'Reprendre la séance' : faitAuj ? 'Prendre de l’avance' : 'Commencer la séance'}</a>
      ${suite ? `<p class="duree">Séance ${i + 1} sur ${m.seances.length} du module, environ 40 minutes</p>` : ''}</div>
    ${scene(s.gommette)}
  </section>
  ${faitAuj && suite ? '<p class="chapo">C’est fait pour aujourd’hui. Une nuit entre deux séances aide à retenir.</p>' : absence >= 4 && suite ? `<p class="chapo">Vous revoilà ! Rien à rattraper : la séance vous a attendue. ${dues ? 'Commencez par vos cartes, elles réveillent la mémoire.' : 'Reprenez où vous en étiez.'}</p>` : ''}
  <section><h2>${esc(mod.titre)}, séances ${sem * 5 + 1} à ${Math.min(sem * 5 + 5, m.seances.length)}</h2><ol class="semaine">${semaine}</ol></section>
  <div class="suites">
    <section><h2>Mes rappels</h2><p>${dues ? `<strong>${dues} carte${dues > 1 ? 's' : ''}</strong> à revoir aujourd’hui.` : 'Aucune carte à revoir aujourd’hui.'}</p>${dues ? '<a class="btn clair" href="#/reviser">Réviser mes cartes</a>' : ''}</section>
    ${S.attente.length ? `<section><h2>Corrections en attente</h2><ul class="liens">${S.attente.map(id => { const z = etape(id); return z ? `<li><a href="#/correction/${id}">${esc(z.e.titre)}</a></li>` : ''; }).join('')}</ul></section>` : ''}
    ${examen ? `<section><h2>Examen de mémoire</h2><p>${esc(examen.titre)}</p><a class="btn clair" href="#/examen/${examen.id}">Passer l’examen</a></section>` : ''}
  </div>`;
}
// Un grand dessin et ses compagnons
const COMPAGNONS = { tasse: ['citron', 'fleur'], oiseau: ['telephone', 'enveloppe'], soleil: ['crayon', 'citron'], feuille: ['colis', 'tasse'], etoile: ['crayon', 'maison'], telephone: ['enveloppe', 'bulle'], crayon: ['etoile', 'enveloppe'], bulle: ['fleur', 'telephone'], theiere: ['citron', 'fleur'], maison: ['fleur', 'etoile'], enveloppe: ['crayon', 'etoile'], fleur: ['citron', 'tasse'], citron: ['theiere', 'fleur'], cible: ['etoile', 'crayon'], barres: ['cible', 'crayon'], colis: ['enveloppe', 'maison'] };
const scene = nom => `<div class="scene" aria-hidden="true">${dessin(nom, 'g')}${(COMPAGNONS[nom] || ['fleur', 'citron']).map((n, i) => dessin(n, 'c' + (i + 1))).join('')}${[1, 2, 3, 4].map(i => dessin('mini', 'e' + i)).join('')}</div>`;
function etape(id) { for (const { s, m } of seances()) { const e = s.etapes.find(e => e.id === id); if (e) return { e, s, m }; } }

// ---------- Fiches récapitulatives ----------
const fiches = () => modules.flatMap(m => contenus[m.id]?.fiches || []);
const ficheDe = id => fiches().find(f => f.blocs.some(b => b.s === id));
// La fiche en cours : celle de la dernière séance terminée, sinon celle de la séance qui précède
function enCoursAvant(id) {
  const l = seances().map(x => x.s.id), avant = l.slice(0, l.indexOf(id));
  const s = avant.filter(x => S.fait[x]).sort((a, b) => S.fait[a] < S.fait[b] ? -1 : S.fait[a] > S.fait[b] ? 1 : l.indexOf(a) - l.indexOf(b)).at(-1) || avant.at(-1);
  const f = s && ficheDe(s); return f && { f, s };
}
const sousmenu = ici => `<nav class="sousmenu" aria-label="Parcours"><a href="#/parcours" ${ici ? '' : 'aria-current="page"'}>Les séances</a><a href="#/parcours/fiches" ${ici ? 'aria-current="page"' : ''}>Mes fiches</a></nav>`;
function pageFiches() {
  page.innerHTML = `<h1 tabindex="-1">Mes fiches</h1>${sousmenu(1)}<p class="chapo">L’essentiel de chaque thème sur une page. Une fiche se complète séance après séance, et vous la relisez au début de la suivante. Elles sont toutes ouvertes.</p>${galerie(modules, contenus)}`;
}
function fiche(id) {
  const l = fiches(), i = l.findIndex(f => f.id === id), f = l[i]; if (!f) return introuvable();
  page.innerHTML = `<p class="petit"><a href="#/parcours/fiches">Toutes mes fiches</a></p>${rendre(f, { liens: true, titre: 'h1' })}<div class="pied">${i ? `<a class="btn clair" href="#/fiche/${l[i - 1].id}">Fiche précédente</a>` : ''}${boutonCache}${l[i + 1] ? `<a class="btn clair" href="#/fiche/${l[i + 1].id}">Fiche suivante</a>` : ''}</div>`;
  $('.memo h1', page).tabIndex = -1; brancherCache(page);
}

// ---------- Séance ----------
function seance(id) {
  const x = seances().find(x => x.s.id === id); if (!x) return introuvable();
  const { s, m } = x; let n = Math.min(S.pos[id] || 0, s.etapes.length - 1);
  const faites = new Set([...s.etapes.keys()].filter(k => k < n || S.fait[id]));
  const aller = k => {
    nettoyer(); n = k; S.pos[id] = k; garder();
    const e = s.etapes[n], ordre = PHASES.map(p => p[0]), ici = ordre.indexOf(e.phase);
    page.innerHTML = `<div class="seance ${s.couleur}"><nav class="phases" aria-label="Étapes de la séance">${PHASES.map((p, i) => {
      const l = s.etapes.map((z, k) => ({ z, k })).filter(x => x.z.phase === p[0]); if (!l.length) return '';
      return `<div style="flex:${p[2] + 5}" class="${i === ici ? 'ici' : ''}"><div class="pas">${l.map(({ z, k }) => `<button type="button" data-k="${k}" class="${k === n ? 'ici' : faites.has(k) ? 'ok' : ''}" title="${esc(z.titre)}" aria-label="Étape ${k + 1} : ${esc(z.titre)}" ${k === n ? 'aria-current="step"' : ''}></button>`).join('')}</div><button type="button" class="nom" data-k="${l[0].k}"><b>${p[1]}</b><span>${p[2]} min</span></button></div>`;
    }).join('')}</nav>
      <p class="petit fil">${esc(s.titre)}, étape ${n + 1} sur ${s.etapes.length}</p><div class="titre"><h1 tabindex="-1">${esc(e.titre)}</h1>${dessin({ rappel: 'fleur', lecon: 'crayon', mission: s.gommette, tutrice: 'bulle', bilan: 'soleil' }[e.phase])}</div><div class="act"></div>
      <div class="pied"><button class="btn clair prec" ${n ? '' : 'hidden'}>Étape précédente</button><span class="petit pourquoi" role="status"></span><button class="btn clair tard" hidden>Garder pour demain</button><button class="btn grand suiv" disabled>Continuer</button></div></div>`;
    const suiv = $('.suiv', page), pq = $('.pourquoi', page);
    
    $('.prec', page).onclick = () => aller(n - 1);
    suiv.onclick = () => aller(n + 1);
    $$('.phases [data-k]', page).forEach(b => b.onclick = () => aller(+b.dataset.k));
    monter($('.act', page), e, {
      module: m, seance: s, carte,
      ok: focus => { faites.add(n); suiv.disabled = false; pq.textContent = ''; if (focus) suiv.focus({ preventScroll: true }); },
      attendre: t => { suiv.disabled = true; pq.textContent = t; },
      plusTard: f => { const b = $('.tard', page); b.hidden = !f; b.onclick = () => { f(); aller(n + 1); }; },
      finir: () => {
        $('.prec', page).hidden = true; const f = ficheDe(id);
        if (!f) { suiv.outerHTML = '<a class="btn grand" href="#/">Terminer</a>'; return; }
        suiv.disabled = false; pq.textContent = ''; suiv.textContent = 'Compléter ma fiche'; suiv.onclick = () => { nettoyer(); complement(page, f, id); haut(); };
      }
    });
    haut();
  };
  const memo = S.pos[id] === undefined && !S.fait[id] && enCoursAvant(id);
  if (memo) menage.push(relecture(page, memo.f, memo.s, () => aller(0))); else aller(n);
}
// Sur ordinateur, un exercice lié à un logiciel s'ouvre dedans ; sur petit écran, il garde sa forme simple
const grand = () => innerWidth >= 1000;
function monter(el, e, ctx) { A[e.outil && grand() ? 'outil' : e.type](el, e, { nettoyer: f => menage.push(f), ok() { }, attendre() { }, plusTard() { }, finir() { }, carte, tout: seances, ...ctx }); }
function nettoyer() { taire(); menage.splice(0).forEach(f => f()); }
function haut() { scrollTo(0, 0); $('h1', page)?.focus({ preventScroll: true }); }

function correction(id) {
  const x = etape(id); if (!x) return introuvable();
  page.innerHTML = `<h1 tabindex="-1">${esc(x.e.titre)}</h1><div class="act"></div>`;
  monter($('.act', page), x.e, { module: x.m, seance: x.s });
}
function reviser() {
  page.innerHTML = '<h1 tabindex="-1">Mes cartes du jour</h1><div class="act"></div><div class="pied"><a class="btn clair" href="#/">Retour à aujourd’hui</a></div>';
  monter($('.act', page), { type: 'cartes' }, {});
}

// ---------- Parcours ----------
// Estimation honnête, calculée sur les quatre dernières semaines
function rythme(tout) {
  const dates = tout.map(x => S.fait[x.s.id]).filter(Boolean).sort(), auj = jour(); if (dates.length < 4) return '';
  const jours = Math.max(7, Math.min(28, ecart(dates[0], auj) + 1)), n = dates.filter(d => ecart(d, auj) < jours).length;
  const reste = tout.filter(x => +x.m.id.slice(1) <= 5 && !S.fait[x.s.id]).length, parSem = n / jours * 7;
  const fait = `Vous avez terminé ${dates.length} séances sur ${tout.length}.`;
  if (!reste || !n) return `<p class="petit rythme">${fait}</p>`;
  const quand = new Date(jour(Math.ceil(reste / parSem * 7)) + 'T12:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return `<p class="petit rythme">${fait} Ces dernières semaines : environ ${Math.max(1, Math.round(parSem))} par semaine. À ce rythme, vous finirez le module 5 vers ${quand}.</p>`;
}
function parcours(vue) {
  if (vue === 'fiches') return pageFiches();
  const tout = seances();
  page.innerHTML = `<h1 tabindex="-1">Mon parcours</h1>${sousmenu(0)}<p class="chapo">Dix modules, ${tout.length} séances, à votre rythme : aucun jour n’est imposé, et une pause ne fait rien perdre. Après le module 5, vous êtes prête pour un premier poste. Un module devient « acquis » si vous vous en souvenez encore 30 jours après. L’ordre proposé est conseillé, mais toutes les séances sont ouvertes.</p>${rythme(tout)}
  <ol class="modules">${modules.map((x, i) => {
    const m = contenus[x.id], e = etatModule(x), c = ['bleu', 'jaune', 'rouge', 'rose', 'vert', 'orange'][i % 6], d = ['tasse', 'telephone', 'bulle', 'colis', 'barres', 'maison', 'cible', 'enveloppe', 'crayon', 'etoile'][i];
    return `<li class="${m ? '' : 'futur'}"><div class="vignette ${c}">${dessin(d)}</div><div><p class="petit">Module ${i}${m ? `. ${m.seances.length} séances` : ''}</p><h2>${esc(x.titre)}</h2><p>${esc(x.but)}</p><p><strong>À la fin :</strong> ${esc(x.livrable)}</p>
      <p class="tampon ${e.c || ''}">${esc(e.t)}</p>${e.examen ? `<a class="btn" href="#/examen/${x.id}">Passer l’examen</a>` : ''}
      ${m ? `<details ${m.seances.some(s => !S.fait[s.id]) && (i === 0 || finModule(contenus[modules[i - 1].id])) ? 'open' : ''}><summary>${m.seances.length} séances</summary><ul class="liens">${m.seances.map((s, k) => `<li><a href="#/seance/${s.id}">${k + 1}. ${esc(s.titre)}</a>${S.fait[s.id] ? ' (terminée)' : ''}${k % 5 === 4 && k + 1 < m.seances.length ? '</li><li class="saut-sem">' : ''}</li>`).join('')}</ul></details>${m.fiches?.length ? `<details><summary>${m.fiches.length} fiche${m.fiches.length > 1 ? 's' : ''} pour réviser</summary><ul class="liens">${m.fiches.map(f => `<li><a href="#/fiche/${f.id}">${esc(f.titre)}</a></li>`).join('')}</ul></details>` : ''}${finModule(m) && m.competences ? `<details><summary>Mon point de départ</summary>${tableauNiveaux(m)}</details>` : ''}` : ''}</div></li>`;
  }).join('')}</ol>`;
}
function examen(id) {
  const x = modules.find(m => m.id === id), m = contenus[id];
  if (!m || !etatModule(x).examen) return introuvable('Cet examen n’est pas encore ouvert.');
  page.innerHTML = `<h1 tabindex="-1">Examen de mémoire</h1><p class="chapo">${esc(x.titre)}. ${m.examen.length} questions, sans vos notes. Il faut 80 % pour valider.</p><div class="act"></div>`;
  quiz($('.act', page), m.examen, { cle: 'examen', reprise: false, fin: (j, n, rates) => {
    const acquis = j / n >= 0.8;
    S.examens[id] = { acquis, note: j / n, date: jour() };
    rates.forEach(q => { ajouterCarte(q.c); Object.assign(S.cartes[q.c], { due: jour(1), ex: 1 }); }); garder();
    $('.act', page).innerHTML = `<div class="verdict ${acquis ? 'juste' : 'faux'}"><b>${j} sur ${n}.</b> ${acquis ? 'Ce module est acquis : vous vous en souvenez vraiment.' : `Les ${n - j} points oubliés reviennent dans vos cartes dès demain. Nouvel essai dans une semaine.`}</div><a class="btn" href="#/parcours">Voir mon parcours</a>`;
  } });
}

// ---------- Bureau ----------
function bureau() {
  const recus = seances().flatMap(({ s }) => s.etapes.filter(e => e.document || e.documents || e.type === 'tableur' || (e.type === 'ecoute' && e.texte)).flatMap(e => e.documents ? e.documents.map(d => ({ s, e: { ...e, document: d, documents: null } })) : [{ s, e }])).filter(x => S.fait[x.s.id] || (S.pos[x.s.id] || 0) >= x.s.etapes.findIndex(z => z.id === x.e.id) && S.pos[x.s.id] !== undefined);
  const vus = new Set();
  const l = recus.filter(x => { const k = x.e.document?.objet || x.e.id; return !vus.has(k) && vus.add(k); });
  const envois = Object.entries(S.travaux).filter(([k, t]) => k !== 'cv' && t.v1);
  page.innerHTML = `<h1 tabindex="-1">Le bureau Brumelle</h1><p class="chapo">Tout ce que vous recevez et envoyez pendant les missions se range ici.</p>
  <div class="bureau"><section><h2>Reçus</h2>${l.length ? l.map(({ s, e }) => e.document ? message(e.document.de, e.document.objet, e.document.texte) : e.type === 'ecoute' ? message(e.de || 'Message vocal', e.titre, S.fait[s.id] ? e.texte : 'La transcription apparaît quand la séance est terminée.') : `<article class="mail"><header><b>Claire Muller</b><span>${esc(e.titre)}</span></header><p><button class="btn clair" data-csv="${e.id}">Télécharger ${esc(e.fichier)}</button></p></article>`).join('') : '<p>Votre boîte est vide. Le premier message arrive pendant votre première séance.</p>'}</section>
  <section><h2>Envoyés</h2>${envois.length ? envois.map(([, t]) => message('Vous', t.nom, t.v2 || t.v1)).join('') : '<p>Vos réponses apparaîtront ici après votre première mission.</p>'}</section></div>
  <section class="equipe"><h2>L’équipe</h2><dl><div><dt>Claire Muller</dt><dd>Responsable commerciale et marketing. Elle aime les réponses courtes, avec des chiffres.</dd></div><div><dt>Karim Haddad</dt><dd>Commercial, France et Espagne. Il lit ses messages entre deux rendez-vous.</dd></div><div><dt>Inès Roth</dt><dd>Logistique. Donnez-lui toujours la référence, la quantité et la date.</dd></div></dl></section>`;
  $$('[data-csv]', page).forEach(b => b.onclick = () => { const { e } = etape(b.dataset.csv); telecharger(e.fichier, '\ufeff' + [e.colonnes, ...e.lignes].map(l => l.join(';')).join('\r\n'), 'text/csv;charset=utf-8'); });
}
const message = (de, objet, texte) => `<details class="mail"><summary><b>${esc(de)}</b><span>${esc(objet)}</span></summary>${texte.split('\n\n').map(p => `<p>${riche(p).replace(/\n/g, '<br>')}</p>`).join('')}</details>`;

// ---------- Tutrice ----------
function tutrice(id) {
  const r = ROLES.find(r => r.id === id);
  if (r) {
    page.innerHTML = `<p class="petit"><a href="#/tutrice">Toutes les demandes</a></p><h1 tabindex="-1">${esc(r.nom)}</h1><p class="chapo">${esc(r.aide)}</p><form><label for="dem">${esc(r.champ)}</label><textarea id="dem" rows="6" class="ecrire" placeholder="${brut(r.ex)}"></textarea><button class="btn">Préparer le message</button><p class="souci" role="status"></p></form><div class="ia"></div>`;
    $('form', page).onsubmit = ev => {
      ev.preventDefault(); const t = $('#dem', page).value;
      if (!t.trim()) { $('.souci', page).textContent = 'Écrivez d’abord votre demande.'; return; }
      $('.souci', page).textContent = '';
      blocIA($('.ia', page), { prompt: promptRole(r, t), criteres: r.corr?.criteres, titre: r.nom, sansRetour: !r.corr, exercices: r.id === 'exercices' });
      $('.ia', page).scrollIntoView({ behavior: 'smooth' });
    };
    return;
  }
  page.innerHTML = `<h1 tabindex="-1">Ma tutrice</h1><p class="chapo">Choisissez ce dont vous avez besoin. La plateforme prépare le message, vous le collez dans votre IA, puis vous rapportez la réponse.</p>
  <ul class="demandes">${ROLES.map((r, i) => `<li class="${['bleu', 'jaune', 'rose', 'rouge', 'vert', 'orange', 'bleu'][i]}"><a href="#/tutrice/${r.id}">${dessin(['feuille', 'crayon', 'enveloppe', 'bulle', 'cible', 'barres', 'maison'][i])}<b>${esc(r.nom)}</b><span>${esc(r.aide)}</span></a></li>`).join('')}</ul>
  <h2>Corrections reçues</h2>${S.histo.length ? S.histo.map(h => `<details class="mail"><summary><b>${esc(h.titre)}</b><span>${esc(enLettres(h.date))}</span></summary>${rendreRetour({ ...h.retour, cartes: [] }, h.criteres)}</details>`).join('') : '<p>Vos corrections s’enregistreront ici.</p>'}`;
}

// ---------- Lexique ----------
function lexique() {
  // Tous les mots des séances terminées, même ceux qui n'ont pas de carte à réviser
  const vus = new Set(), mots = Object.values(contenus).flatMap(m => m.cartes).filter(c => c.t && (S.fait[c.s] || S.cartes[c.id]) && !vus.has(c.t) && vus.add(c.t)).map(c => ({ c })).sort((a, b) => a.c.t.replace(/^(une?|la|le) /, '').localeCompare(b.c.t.replace(/^(une?|la|le) /, ''), 'fr'));
  page.innerHTML = `<h1 tabindex="-1">Mon lexique</h1><p class="chapo">${mots.length ? `${mots.length} mots et expressions rencontrés jusqu’ici.` : 'Les mots de chaque séance s’ajoutent ici quand vous la terminez.'}</p>${mots.length ? `<label for="ch">Chercher un mot</label><input id="ch" type="search" autocomplete="off"><dl class="lexique">${mots.map(({ c }) => `<div data-m="${brut(norm(c.t + ' ' + c.def))}"><dt>${esc(c.t)} <button class="son" aria-label="Écouter « ${brut(c.t)} »"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/></svg></button></dt><dd>${esc(c.def)}<br><em>${esc(c.ex)}</em></dd></div>`).join('')}</dl><p class="rien" hidden>Aucun mot trouvé.</p>` : ''}`;
  $$('.son', page).forEach((b, i) => b.onclick = () => dire(`${mots[i].c.t}. ${mots[i].c.ex}`));
  const ch = $('#ch', page);
  if (ch) ch.oninput = () => { let n = 0; $$('.lexique > div', page).forEach(d => { d.hidden = !d.dataset.m.includes(norm(ch.value)); if (!d.hidden) n++; }); $('.rien', page).hidden = n > 0; };
}

// ---------- Portfolio ----------
function portfolio() {
  const l = Object.entries(S.travaux).filter(([k, t]) => k !== 'cv' && t.v1);
  page.innerHTML = `<h1 tabindex="-1">Mon portfolio</h1><p class="chapo">Vos travaux, avant et après correction. En entretien, précisez que Brumelle est une entreprise fictive.</p>
  ${l.map(([, t]) => `<article class="travail"><h2>${esc(t.nom)}</h2><p class="tampon ${t.v2 ? 'acquis' : ''}">${t.v2 ? 'Version 2' : 'Version 1, à corriger'}</p><div class="versions"><details ${t.v2 ? '' : 'open'}><summary>Version 1</summary><p class="texte">${brut(t.v1)}</p></details>${t.v2 ? `<div><p class="texte">${brut(t.v2)}</p></div>` : ''}</div></article>`).join('') || (S.travaux.cv ? '' : '<p>Votre premier travail arrivera ici pendant votre première séance.</p>')}
  ${S.travaux.cv ? '<article class="travail"><h2>Mon CV</h2><div class="zone-cv"></div></article>' : ''}
  ${S.plan.objectif ? `<article class="travail"><h2>Mon plan</h2><dl class="plan"><div><dt>Objectif de la première partie</dt><dd>${brut(S.plan.objectif)}</dd></div><div><dt>Mon moment pour étudier</dt><dd>${brut(S.plan.moment)}</dd></div><div><dt>Si je rate un jour</dt><dd>${brut(S.plan.si)}</dd></div></dl></article>` : ''}`;
  if (S.travaux.cv) editerCV($('.zone-cv', page));
}

// ---------- Connexion à Google Sheets ----------
const champsSync = `<label for="adr">Adresse de la feuille</label><input id="adr" type="url" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec"><p class="souci" role="alert"></p><button class="btn grand">Connecter</button>`;
function brancherSync(form, apres) {
  form.onsubmit = async ev => {
    ev.preventDefault();
    const b = $('.btn', form), souci = $('.souci', form); b.disabled = true; b.textContent = 'Connexion…'; souci.textContent = '';
    const erreur = await sync.connecter($('#adr', form).value);
    if (!form.isConnected) return;
    if (erreur) { souci.textContent = erreur; b.disabled = false; b.textContent = 'Connecter'; } else apres();
  };
}
function bienvenue() {
  page.innerHTML = `<div class="accueil"><div><h1 tabindex="-1">Bienvenue chez Brumelle</h1><p class="chapo">Avant de commencer, reliez le site à votre feuille Google. Vos progrès y seront enregistrés et vous les retrouverez sur un autre ordinateur.</p>
  <form class="connexion">${champsSync}</form><p class="petit">L’adresse reste dans ce navigateur. Vous ne la saisirez qu’une fois.</p><p><button class="btn clair sans">Continuer sans feuille Google</button></p></div><div class="semis" aria-hidden="true">${['theiere', 'fleur', 'oiseau', 'citron', 'tasse', 'feuille', 'enveloppe', 'soleil', 'maison'].map(n => dessin(n)).join('')}</div></div>`;
  brancherSync($('form', page), router);
  $('.sans', page).onclick = () => { sync.sansCompte(); router(); };
}

// ---------- Réglages ----------
function reglages() {
  page.innerHTML = `<h1 tabindex="-1">Réglages</h1>
  <section><h2>Mon prénom</h2><label for="pre">Il s’affiche sur la page d’accueil</label><input id="pre" value="${brut(S.prenom)}" autocomplete="given-name"></section>
  <section><h2>Visite du site</h2><p>Trois minutes pour revoir les pages et la façon de travailler.</p><button class="btn clair revoir">Revoir la visite</button></section>
  <section><h2>Ma feuille Google</h2>${sync.connecte() ? `<p>${esc(sync.etat.erreur || 'Vos progrès, vos textes et votre CV sont enregistrés dans votre feuille Google.')}</p><button class="btn synchro">Synchroniser maintenant</button> <button class="btn clair deco">Déconnecter ce navigateur</button><p role="status" class="etat-sync"></p>` : `<form class="connexion">${champsSync}</form>`}</section>
  <section><h2>Copie dans un fichier</h2><p>${sync.connecte() ? 'Une sécurité de plus, si vous le souhaitez.' : 'Vos progrès n’existent que dans ce navigateur. Téléchargez une copie chaque semaine et gardez-la dans un dossier sûr.'} Le fichier contient aussi votre CV.</p><p>${S.sauvegarde ? `Dernière copie : ${esc(enLettres(S.sauvegarde))}.` : 'Aucune copie pour le moment.'}</p>
  <button class="btn exp">Télécharger une copie</button> <label class="btn clair fichier">Restaurer une copie<input type="file" accept=".json,application/json"></label><p role="status" class="etat"></p></section>
  <section><h2>Recommencer à zéro</h2><p>Efface vos progrès, vos travaux et votre CV dans ce navigateur, et le déconnecte. Votre feuille Google n’est pas modifiée.</p><button class="btn clair eff">Tout effacer</button></section>`;
  const etat = $('.etat', page);
  $('.revoir', page).onclick = () => visiter(router);
  if (sync.connecte()) {
    $('.synchro', page).onclick = async ev => { ev.target.disabled = true; await sync.maintenant(); if (!ev.target.isConnected) return; ev.target.disabled = false; $('.etat-sync', page).textContent = sync.etat.erreur || 'Tout est synchronisé.'; };
    $('.deco', page).onclick = () => { if (confirm('Déconnecter ce navigateur ? Vos progrès restent ici et dans la feuille Google.')) { sync.oublier(); sync.sansCompte(); reglages(); } };
  } else brancherSync($('.connexion', page), reglages);
  $('#pre', page).oninput = ev => { S.prenom = ev.target.value.trim().slice(0, 40); garder(); };
  $('.exp', page).onclick = () => { telecharger(`brumelle-${jour()}.json`, exporter(), 'application/json'); etat.textContent = 'Copie téléchargée.'; };
  $('[type=file]', page).onchange = async ev => {
    const f = ev.target.files[0]; if (!f) return;
    try { const t = await f.text(); if (Object.keys(S.fait).length && !confirm('Remplacer les progrès actuels par cette copie ?')) return; importer(t); reglages(); $('.etat', page).textContent = 'Copie restaurée.'; }
    catch { etat.textContent = 'Ce fichier n’est pas une copie valide. Rien n’a changé.'; }
  };
  $('.eff', page).onclick = () => { if (confirm('Effacer définitivement tous vos progrès et vos travaux ?')) { sync.oublier(); effacer(); location.hash = '#/'; } };
}
function introuvable(t = 'Cette page n’existe pas.') { page.innerHTML = `<h1 tabindex="-1">Page introuvable</h1><p>${esc(t)}</p><a class="btn" href="#/">Retour à aujourd’hui</a>`; }

// Espaces insécables dans les textes écrits directement dans le code
const finesse = r => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { if (t.parentElement?.closest('textarea,pre,.texte,.cv')) continue; const v = typo(t.data); if (v !== t.data) t.data = v; } };
new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && finesse(n)))).observe(page, { childList: true, subtree: true });

function candidatures() {
  page.innerHTML = '<h1 tabindex="-1">Mes candidatures</h1><p class="chapo">Chaque offre, ce qu’elle demande, et où vous en êtes. Pensez à relancer après dix jours sans réponse.</p><div class="cands"></div>';
  editerCandidatures($('.cands', page));
}

function outils(id, tuto) { page.innerHTML = '<p>Un instant…</p>'; const ici = page.firstChild; import('./atelier/index.js').then(async m => { if (!ici.isConnected) return; await m.pageOutils(page, id, tuto, f => menage.push(f)); document.title = `${$('h1', page)?.textContent || 'Outils'} | Brumelle`; haut(); }).catch(e => { console.error(e); introuvable('Ce logiciel ne s’ouvre pas. Rechargez la page.'); }); }

const ROUTES = { outils, candidatures, '': accueil, seance, fiche, correction, reviser, parcours, examen, bureau, tutrice, lexique, portfolio, reglages };
// Seul l'essentiel se révise : les anciennes cartes en trop sortent des rappels (une question d'examen oubliée y reste)
function alleger() {
  const l = Object.keys(S.cartes).filter(id => id.startsWith('q-') || (carte(id) && !carte(id).memo && !S.cartes[id].ex));
  if (l.length) { l.forEach(id => delete S.cartes[id]); garder(); }
}
const titreSeance = id => seances().find(x => x.s.id === id)?.s.titre;
function router() {
  nettoyer();
  if (!sync.aChoisi()) { situer('', titreSeance, false); bienvenue(); document.title = 'Bienvenue | Brumelle'; haut(); return; }
  sync.integrer(); alleger();
  const [r, a, b] = location.hash.replace(/^#\/?/, '').split('/');
  $$('.menu a').forEach(x => { const h = x.getAttribute('href').slice(2), ici = h === r || (h === 'parcours' && r === 'fiche') || (h === '' && ['seance', 'reviser', 'correction'].includes(r)); ici ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'); });
  (Object.hasOwn(ROUTES, r) ? ROUTES[r] : introuvable)(a, b);
  situer(r === 'seance' && titreSeance(a) ? a : '', titreSeance, true);
  document.title = `${(r ? $('h1', page)?.textContent : '') || 'Aujourd’hui'} | Brumelle`;
  $('.menu [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  haut();
  if (!r && aProposer()) visiter(router);
}

page.addEventListener('click', ev => { const b = ev.target.closest('.mot'); if (b) { const d = b.nextElementSibling; d.hidden = !d.hidden; b.setAttribute('aria-expanded', !d.hidden); } });

try {
  const lire = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.json(); };
  modules = await lire('data/modules.json');
  await Promise.all(modules.filter(m => m.pret).map(async m => { contenus[m.id] = await lire(`data/${m.id}.json`); }));
  const voyant = $('#synchro'); sync.etat.suivre = () => { voyant.textContent = sync.etat.texte; };
  if (sync.connecte()) page.innerHTML = '<p>Récupération de vos progrès…</p>';
  await sync.demarrer();
  addEventListener('hashchange', router);
  router();
  navigator.storage?.persist?.();
} catch (err) {
  console.error(err);
  page.innerHTML = '<h1>Le site ne s’ouvre pas</h1><p>Vérifiez votre connexion, puis rechargez la page.</p>';
}

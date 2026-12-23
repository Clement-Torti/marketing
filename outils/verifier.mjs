// Vérifie les modules : node outils/verifier.mjs [m2 m3 …]
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const lire = f => JSON.parse(fs.readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
const mods = lire('modules'), cible = process.argv.slice(2);
const mots = s => (s.trim().match(/[\p{L}\p{N}]+(?:[-’'][\p{L}\p{N}]+)*/gu) || []).length;
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%€+=:;()]+/g, ' ').trim();
const COUL = ['bleu', 'rose', 'rouge', 'jaune', 'vert', 'orange'], GOM = ['tasse', 'theiere', 'oiseau', 'soleil', 'feuille', 'etoile', 'telephone', 'bulle', 'colis', 'barres', 'maison', 'cible', 'enveloppe', 'crayon', 'fleur', 'citron'];
const PH = ['rappel', 'lecon', 'mission', 'tutrice', 'bilan'];
const dossier = new URL('../js/atelier/', import.meta.url), cacheF = {};
const fichiers = o => cacheF[o] ||= fs.readdirSync(dossier).filter(f => f.startsWith(o)).map(f => fs.readFileSync(new URL(f, dossier), 'utf8'));
// Fiches : un bloc par séance, court, et relu chaque fois que la séance change (node outils/verifier.mjs --fiches-relues m3s2 …)
const EMP = new URL('empreintes.json', import.meta.url), empreintes = fs.existsSync(EMP) ? JSON.parse(fs.readFileSync(EMP, 'utf8')) : {}, relues = cible[0] === '--fiches-relues' ? cible.splice(0).slice(1) : null;
const empreinte = (m, s) => createHash('sha1').update(JSON.stringify([s.titre, s.etapes, m.cartes.filter(c => c.s === s.id).map(({ memo, ...c }) => c)])).digest('hex').slice(0, 10);
const FK = { points: b => b.items, etapes: b => b.items, bulle: b => b.items, entonnoir: b => b.items, arbre: b => [b.centre, ...b.items], versus: b => [b.a.t, b.b.t, ...b.a.items, ...b.b.items], formule: b => [].concat(b.f, b.ex || []), mots: b => b.items.flat(), tableau: b => [...b.tetes, ...b.lignes.flat()] };
function controlerFiches(m, E, W) {
  const vus = new Map(), ordre = m.seances.map(s => s.id);
  for (const f of m.fiches || []) {
    if (!f.id || !f.titre || !COUL.includes(f.couleur) || !GOM.includes(f.dessin)) E(f.id, 'fiche : id, titre, couleur ou dessin');
    if (f.blocs.length < 2 || f.blocs.length > 7) W(f.id, `${f.blocs.length} blocs`);
    const rang = f.blocs.map(b => ordre.indexOf(b.s)); if (rang.some((r, i) => i && r <= rang[i - 1])) E(f.id, 'blocs dans le désordre');
    for (const b of f.blocs) {
      const ou = `${f.id}/${b.s}`; if (!ordre.includes(b.s)) { E(ou, 'séance inconnue'); continue; }
      if (vus.has(b.s)) E(ou, 'séance déjà résumée'); vus.set(b.s, f.id);
      if (!FK[b.k] || !b.t) { E(ou, `forme inconnue ${b.k}`); continue; }
      if (b.d && !GOM.includes(b.d)) E(ou, `dessin inconnu ${b.d}`);
      if (b.k === 'tableau' && b.lignes.some(l => l.length !== b.tetes.length)) E(ou, 'ligne de tableau incomplète');
      const l = [b.t, ...FK[b.k](b), b.n || ''], t = l.join(' '); if (l.some(x => typeof x !== 'string')) E(ou, 'texte attendu');
      const n = mots(t); if (n > 58) E(ou, `trop long (${n} mots)`); else if (n > 48) W(ou, `un peu long (${n} mots)`);
      if (!/==.+?==|~~.+?~~|\^\^.+?\^\^/.test(t)) W(ou, 'rien de surligné'); for (const c of ['==', '~~', '^^', '((', '__']) if (l.some(x => (x.split(c).length - 1) % 2 && c !== '((')) E(ou, `signe ${c} non fermé`);
    }
  }
  for (const s of m.seances) {
    if (!vus.has(s.id)) { E(s.id, 'aucune fiche ne résume cette séance'); continue; }
    const v = empreinte(m, s); if (relues && (!relues.length || relues.includes(s.id))) empreintes[s.id] = v;
    else if (empreintes[s.id] !== v) E(s.id, `la séance a changé : relire son bloc dans ${vus.get(s.id)}, puis « --fiches-relues ${s.id} »`);
  }
}
let erreurs = 0; const ids = new Map(), travaux = new Map(), cartes = new Map();
for (const mod of mods) {
  if (!fs.existsSync(new URL(`../data/${mod.id}.json`, import.meta.url))) continue;
  const montrer = !cible.length || cible.includes(mod.id);
  const E = (ou, t) => { if (montrer) { erreurs++; console.log(`ERREUR ${ou}: ${t}`); } }, W = (ou, t) => { if (montrer) console.log(`  avis ${ou}: ${t}`); };
  const m = lire(mod.id), types = {}; let qcm = 0, longue = 0;
  const seul = (carte, id, ou) => { if (carte.has(id)) E(ou, `identifiant déjà utilisé : ${id} (${carte.get(id)})`); carte.set(id, ou); };
  const question = (q, ou) => {
    if (!q.q || !q.e) E(ou, 'question sans texte ou sans explication');
    if (!q.o === !q.r) E(ou, `il faut « o » ou « r » : ${q.q}`);
    if (q.o) { if (q.o.length < 3 || new Set(q.o.map(norm)).size !== q.o.length) E(ou, `options trop peu nombreuses ou identiques : ${q.q}`); qcm++; if (q.o[0].length > Math.max(...q.o.slice(1).map(x => x.length)) * 1.25) longue++; }
    if (q.r && !Array.isArray(q.r)) E(ou, 'r doit être une liste');
  };
  const champs = (l, ou) => l.forEach(c => { if (!c.l || (!c.r && !c.o && c.n === undefined)) E(ou, `champ incomplet ${c.l}`); if (c.o && new Set(c.o).size < 3) E(ou, `liste trop courte ${c.l}`); });
  const FORME = {
    info: (e, ou) => { if (!Array.isArray(e.texte)) E(ou, 'texte doit être une liste'); else { const n = mots(e.texte.join(' ')); if (n > 330) W(ou, `leçon longue (${n} mots)`); if (!e.texte.some(t => t.startsWith('> '))) W(ou, 'pas d’exemple (« > »)'); e.texte.forEach(t => { if (/^(- |> )/.test(t) && t.split('\n').some(l => !l.startsWith(t.slice(0, 2)))) E(ou, 'liste ou exemple : chaque ligne doit commencer pareil'); if (/\n/.test(t) && !/^(- |> )/.test(t)) E(ou, 'retour à la ligne dans un paragraphe'); }); } },
    quiz: (e, ou) => e.q.forEach(q => question(q, ou)), melange() { }, cartes() { }, autoeval() { }, cv() { }, plan() { },
    ecoute: (e, ou) => { if (!e.texte || !e.consigne) E(ou, 'texte ou consigne'); e.q.forEach(q => question(q, ou)); },
    dictee: (e, ou) => { if (!e.phrases?.length) E(ou, 'phrases'); },
    tri: (e, ou) => { e.items.forEach(x => { if (!(x.c in e.cats) || !x.t || !x.e) E(ou, `élément incorrect : ${x.t}`); }); e.cats.forEach((c, i) => { if (!e.items.some(x => x.c === i)) W(ou, `catégorie vide : ${c}`); }); },
    ordre: (e, ou) => { if (!(e.items?.length >= 4) || !e.e) E(ou, 'items (4 au moins) ou explication'); },
    libre: (e, ou) => { if (!e.reponse || !e.consigne) E(ou, 'consigne ou reponse'); },
    tableur: (e, ou) => { e.lignes.forEach(l => { if (l.length !== e.colonnes.length || l.some(x => typeof x !== 'string')) E(ou, `ligne incorrecte : ${l}`); if (l.some(x => x.includes(';'))) E(ou, 'pas de « ; » dans les cellules'); }); e.champs.forEach(c => { if (typeof c.r !== 'number' || typeof c.tol !== 'number' || !c.e) E(ou, `champ : r et tol numériques, e obligatoire (${c.l})`); if (c.pieges?.some(p => Math.abs(p.v - c.r) <= c.tol || !p.m)) E(ou, `piège identique à la réponse (${c.l})`); }); },
    redaction: (e, ou) => { for (const k of ['travail', 'nom', 'consigne', 'min', 'max', 'verifs', 'modele']) if (!e[k]) E(ou, `manque ${k}`); if (typeof e.depart !== 'string') E(ou, 'manque depart'); seul(travaux, e.travail, ou); const n = mots(e.modele) - mots(e.depart); if (n < e.min || n > e.max) E(ou, `le modèle a ${n} mots, attendu ${e.min} à ${e.max}`); if (!e.modele.startsWith(e.depart.trim().split('\n')[0].trim())) W(ou, 'le modèle ne commence pas comme « depart »'); },
    tutrice: (e, ou) => { if (e.travail !== 'cv' && !travaux.has(e.travail)) E(ou, `travail inconnu avant cette étape : ${e.travail}`); if (!e.sujet || !(Object.keys(e.criteres || {}).length >= 3) || Object.keys(e.criteres).some(k => !/^[a-z_]+$/.test(k))) E(ou, 'sujet, ou 3 critères aux clés simples'); },
    oral: (e, ou) => { if (!e.modele || !e.grille?.length || !e.consigne) E(ou, 'consigne, modele, grille'); },
    jeu: (e, ou) => { if (!e.situation) E(ou, 'situation'); }, candidature: (e, ou) => { if (!e.consigne) E(ou, 'consigne'); },
    appel: (e, ou) => { if (!e.qui || !(e.tours?.length >= 3)) E(ou, 'qui, ou 3 tours au moins'); e.tours.forEach(t => question({ q: t.dit || '(début)', o: t.o, e: t.e }, ou)); if (e.travail) { if (!e.nom) E(ou, 'nom'); seul(travaux, e.travail, ou); } if (e.fiche) champs(e.fiche, ou); },
    fiche: (e, ou) => { if (!e.consigne || !e.ecran || !(e.document || e.documents)) E(ou, 'consigne, ecran, document'); champs(e.champs, ou); },
    erreurs: (e, ou) => { const n = (e.texte.match(/\{\{[^{}|]+\|[^{}|]+\|[^{}|]+\}\}/g) || []).length; if (n < 3 || e.texte.split('{{').length - 1 !== n) E(ou, `erreurs mal écrites (${n})`); if (/\{\{[^|]*\n\n/.test(e.texte)) E(ou, 'erreur sur deux paragraphes'); },
    planning: (e, ou) => { const cap = e.cases.map(c => c.cap); e.taches.forEach(t => { if (!t.ok?.length || t.ok.some(k => !(k in cap)) || !t.e || !(t.d > 0)) E(ou, `tâche : ${t.t}`); }); const libre = (i, r) => i === e.taches.length || e.taches[i].ok.some(k => r[k] >= e.taches[i].d - 1e-9 && libre(i + 1, r.map((x, j) => j === k ? x - e.taches[i].d : x))); if (!libre(0, cap)) E(ou, 'planning impossible'); },
    segment: (e, ou) => { e.lignes.forEach(l => { if (l.length !== e.colonnes.length || l.some(x => typeof x !== 'string')) E(ou, `ligne : ${l}`); e.colonnes.forEach((c, i) => { if (c.num && !Number.isFinite(+l[i])) E(ou, `nombre attendu (point décimal, sans espace) : ${l[i]}`); }); }); const g = (l, f) => f.op === '=' ? norm(l[f.c]) === norm(f.v) : f.op === '!=' ? norm(l[f.c]) !== norm(f.v) : f.op === '>=' ? +l[f.c] >= +f.v : +l[f.c] <= +f.v; const n = e.lignes.filter(l => e.solution.every(f => g(l, f))).length; if (n < 2 || n === e.lignes.length) E(ou, `la solution donne ${n} clients`); e.solution.forEach((f, i) => { if (e.lignes.filter(l => e.solution.every((h, j) => j === i || g(l, h))).length === n) W(ou, `le filtre ${i + 1} ne change rien`); }); if (!e.objectif || !e.e) E(ou, 'objectif, e'); },
    budget: (e, ou) => { const max = Math.sqrt(e.total * e.leviers.reduce((s, l) => s + l.k ** 2, 0)); if (max < e.objectif * 1.04) E(ou, `objectif trop haut (maximum ${max.toFixed(1)})`); if (Math.max(...e.leviers.map(l => l.k * Math.sqrt(e.total))) >= e.objectif) W(ou, 'un seul levier suffit'); if (!e.resultat || !e.e || e.leviers.some(l => !l.note)) E(ou, 'resultat, e, note'); },
    outil: (e, ou) => { if (!e.tuto && !e.mission) E(ou, 'tuto ou mission'); },
    bilan: (e, ou) => { if (!(e.points?.length >= 3)) E(ou, 'trois points'); }
  };
  controlerFiches(m, E, W);
  for (const s of m.seances) {
    seul(ids, s.id, s.id);
    if (!COUL.includes(s.couleur) || !GOM.includes(s.gommette) || !s.resume || !s.titre) E(s.id, 'couleur, gommette, resume ou titre');
    if (s.etapes.at(-1).type !== 'bilan') E(s.id, 'la séance doit finir par un bilan');
    if (s.id !== 'm0s1' && s.etapes[0].type !== 'cartes') E(s.id, 'la séance doit commencer par les cartes');
    let p = 0; const n = m.cartes.filter(c => c.s === s.id).length; if (n > 6) W(s.id, `${n} entrées de lexique`);
    const par = m.cartes.filter(c => c.s === s.id && c.memo).length; if (par > 2) E(s.id, `${par} cartes à mémoriser, deux au maximum`);
    const nb = s.etapes.filter(e => e.type !== 'outil').length; if (nb < 6 || nb > 10) W(s.id, `${nb} étapes`);
    for (const e of s.etapes) {
      const ou = `${s.id}/${e.id}`; seul(ids, e.id, ou); types[e.type] = (types[e.type] || 0) + 1;
      if (!FORME[e.type]) { E(ou, `type inconnu ${e.type}`); continue; }
      if (e.outil && !fichiers(e.outil).some(t => t.includes(`'${e.tuto}'`) || t.includes(`'${e.mission || e.id}'`) || t.includes(`\n  ${e.mission || e.id}: {`)) && !['segment', 'appel'].includes(e.type)) E(ou, `introuvable dans ${e.outil} : ${e.tuto || e.mission || e.id}`);
      if (!e.titre || !PH.includes(e.phase)) E(ou, 'titre ou phase');
      if (PH.indexOf(e.phase) < p && e.phase !== 'mission') E(ou, 'ordre des phases'); p = Math.max(p, PH.indexOf(e.phase));
      for (const d of [].concat(e.document || [], e.documents || [])) if (!d.de || !d.objet || !d.texte) E(ou, 'document : de, objet, texte');
      try { FORME[e.type](e, ou); } catch (x) { E(ou, x.message); }
      const brut = JSON.stringify(e); if (/\p{L}'\p{L}/u.test(brut)) W(ou, 'apostrophe droite, utiliser ’'); if (/—/.test(brut)) W(ou, 'tiret long');
    }
  }
  m.cartes.forEach(c => { seul(cartes, c.id, c.id); if (!m.seances.some(s => s.id === c.s)) E(c.id, 'séance inconnue'); if (!(c.t && c.def && c.ex) && !(c.q && c.a)) E(c.id, 'carte incomplète'); });
  if (m.examen.length < 10) E(mod.id, 'examen : 10 questions au moins');
  m.examen.forEach(q => { question(q, 'examen'); if (!m.cartes.some(c => c.id === q.c)) E('examen', `carte inconnue ${q.c}`); });
  if (montrer) console.log(`${mod.id}: ${m.seances.length} séances, ${m.cartes.length} entrées de lexique dont ${m.cartes.filter(c => c.memo).length} cartes à mémoriser, QCM où la bonne réponse est nettement plus longue : ${Math.round(longue / qcm * 100)} % (viser moins de 35 %)\n   ${Object.entries(types).map(([k, v]) => `${k} ${v}`).join(', ')}`);
}
console.log(erreurs ? `${erreurs} erreur(s)` : 'OK'); process.exitCode = erreurs ? 1 : 0;
if (relues) fs.writeFileSync(EMP, JSON.stringify(empreintes, null, 1) + '\n');

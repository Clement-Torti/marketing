// Réunions de Teams : écran d'accueil, scène, barre d'outils, sous-titres, partage d'écran
import { ico } from './base.js';
import { I } from './teams-donnees.js';


const REAC = ['👍', '❤️', '👏', '😂', '😮'];
const pause = ms => new Promise(f => setTimeout(f, ms));

export function vueReunion({ app, S, mettre, txt, av, nomDe, court, plus, peindre, info, vueMessages, conv, composeur, vueSugg, D, ouvrirFiche, nouvelleConv, lue, dire, taire }) {
  const R = app.querySelector('.reu'), $ = s => R.querySelector(s);
  R.innerHTML = '<div class="accueilr"></div><div class="dedans"><p class="rtitre"></p><div class="rbarre"></div><div class="rcorps"><div class="rgauche"><div class="scene"></div><div class="cc" aria-live="polite"></div><div class="rsugg"></div></div><aside class="rpan"><header></header><div class="rfil"></div><div class="rhote"></div></aside></div><div class="rmenu"></div></div>';
  let menu = '', tour = 0, vols = [];
  const r = () => S.reunion;

  const silhouette = () => '<svg class="sil" viewBox="0 0 100 60" aria-hidden="true"><circle cx="50" cy="24" r="11"/><path d="M24 62c2-18 14-24 26-24s24 6 26 24z"/></svg>';
  const tuile = (i, x) => { const g = S.gens[i], moi = i === 'MO', cam = moi ? x.camera : g.camera, mic = moi ? x.micro : !g.muet, leve = moi ? x.main : g.main; return `<div class="tuile ${x.parole?.de === i ? 'parle' : ''} ${leve ? 'leve' : ''} ${moi ? 'soi' : ''}" style="--c:${g.c}">${cam ? silhouette() : av(i, 72, false)}<p>${leve ? '<span class="mainl">✋</span>' : ''}${txt(nomDe(i))}${mic ? '' : ico(I.micoff, 14)}</p>${moi && vols.length ? `<span class="vol">${vols.at(-1)}</span>` : ''}</div>`; };
  const contenu = f => f.id === 'ecran' ? `<div class="bureau">${S.fenetres.map((w, k) => `<div class="fenetre f${k}">${fenetre(w)}</div>`).join('')}</div>` : `<div class="fenetre seule">${fenetre(f)}</div>`;
  const fenetre = w => `<header style="background:${w.c}">${txt(w.nom)}</header><table>${w.lignes.map((l, k) => `<tr class="${k ? '' : 't'}">${l.map(v => `<td>${txt(v)}</td>`).join('')}</tr>`).join('')}</table>`;
  const bt = (a, i, n, plusC = '', t = n) => `<button data-a="${a}" class="${plusC}" title="${t}">${typeof i === 'string' && i.length < 4 ? `<span>${i}</span>` : ico(i, 20)}<small>${n}</small></button>`;

  function vueAccueil(x) {
    return `<div class="pre"><h2>${txt(x.titre)}</h2><div class="prec"><div class="apercu">${x.camera ? silhouette() : `<p>${av('MO', 80, false)}</p><small>Votre caméra est désactivée</small>`}<footer><button data-a="camera" class="bascule ${x.camera ? 'oui' : ''}" aria-pressed="${x.camera}">${ico(x.camera ? I.cam : I.camoff)}<i></i><span>Caméra</span></button><button data-a="rien">${ico(I.vue, 16)}Filtres d’arrière-plan</button></footer></div>
      <div class="audio"><div class="choixa oui"><p>${ico(I.ecran)}<b>Audio de l’ordinateur</b><i class="rd"></i></p><button data-a="micro" class="bascule ${x.micro ? 'oui' : ''}" aria-pressed="${x.micro}">${ico(x.micro ? I.mic : I.micoff)}<i></i><span>Micro</span></button></div><button class="choixa" data-a="rien"><p>${ico(I.tel)}<b>Audio du téléphone</b><i class="rd"></i></p></button><button class="choixa" data-a="rien"><p>${ico(I.gens)}<b>Audio de la salle</b><i class="rd"></i></p></button><button class="choixa" data-a="rien"><p>${ico(I.son)}<b>Ne pas utiliser l’audio</b><i class="rd"></i></p></button></div></div>
      <div class="bts2"><button class="gris" data-a="annulerr">Annuler</button><button class="fort" data-a="entrer">Rejoindre maintenant</button></div></div>`;
  }
  const MENUS = {
    reagir: () => `<div class="menur rea">${REAC.map(e => `<button data-a="rreac" data-e="${e}">${e}</button>`).join('')}</div>`,
    plus: x => `<div class="menur">${[['rien', I.reglages, 'Paramètres de l’appareil'], ['rien', I.cam, 'Effets vidéo et paramètres'], ['rien', I.stop, 'Enregistrer et transcrire'], ['sstitres', I.cc, x.sstitres ? 'Masquer les sous-titres' : 'Sous-titres'], ['rien', I.agenda, 'Informations sur la réunion'], ['rien', I.tel, 'Pavé de numérotation']].map(([a, i, n]) => `<button data-a="${a}">${ico(i)}<span>${n}</span></button>`).join('')}</div>`,
    vue: () => `<div class="menur">${[['rien', I.vue, 'Galerie'], ['rien', I.gens, 'Orateur'], ['rien', I.ecran, 'Plein écran']].map(([a, i, n]) => `<button data-a="${a}">${ico(i)}<span>${n}</span></button>`).join('')}</div>`,
    partage: x => `<div class="menur part"><h4>Partager du contenu</h4><button data-a="inclure" class="bascule ${x.son ? 'oui' : ''}" aria-pressed="${!!x.son}"><i></i><span>Inclure le son</span></button><div class="deux"><button data-a="partager" data-f="ecran">${ico(I.ecran, 30)}<span>Écran</span></button><button data-a="fenetres" class="${x.voirF ? 'oui' : ''}">${ico(I.vue, 30)}<span>Fenêtre</span></button></div>${x.voirF ? `<div class="fens">${S.fenetres.map(w => `<button data-a="partager" data-f="${w.id}"><i style="--c:${w.c}">${w.app[0]}</i><span>${txt(w.nom)}</span></button>`).join('')}</div>` : ''}<button data-a="rien">${ico(I.ecrire)}<span>Microsoft Whiteboard</span></button><button data-a="rien">${ico(I.fichier)}<span>PowerPoint Live</span></button></div>`
  };
  function peindreR() {
    const x = r(); R.hidden = !x; if (!x) { menu = ''; composeur.lire('reu') && composeur.fermer('reu'); return; }
    const pre = x.phase === 'avant'; $('.accueilr').hidden = !pre; $('.dedans').hidden = pre;
    if (pre) return mettre($('.accueilr'), vueAccueil(x));
    const f = x.partage && (x.partage.id === 'ecran' ? { id: 'ecran', nom: 'Écran 1' } : S.fenetres.find(w => w.id === x.partage.id)), tous = [...x.gens, 'MO'];
    mettre($('.rtitre'), `${txt(x.titre)} <small>| Microsoft Teams</small>`);
    mettre($('.rbarre'), `<time class="duree"></time><span></span>${bt('panneau', I.bulle, 'Conversation', `${x.panneau === 'conv' ? 'oui' : ''} ${conv(x.conv)?.nonlu ? 'pt' : ''}`)}${bt('participants', I.gens, 'Participants', x.panneau === 'gens' ? 'oui' : '')}${bt('main', I.main, x.main ? 'Baisser' : 'Lever', x.main ? 'oui' : '', x.main ? 'Baisser la main (Ctrl+Maj+K)' : 'Lever la main (Ctrl+Maj+K)')}${bt('mreagir', I.sourire, 'Réagir', menu === 'reagir' ? 'oui' : '')}${bt('mvue', I.vue, 'Affichage', menu === 'vue' ? 'oui' : '')}${bt('rnotes', I.notes, 'Notes', x.panneau === 'notes' ? 'oui' : '')}${bt('mplus', I.points, 'Autres', menu === 'plus' ? 'oui' : '', 'Autres actions')}<u></u>${bt('camera', x.camera ? I.cam : I.camoff, 'Caméra', '', 'Caméra (Ctrl+Maj+O)')}${bt('micro', x.micro ? I.mic : I.micoff, 'Micro', x.micro ? 'actif' : '', x.micro ? 'Désactiver le micro (Ctrl+Maj+M)' : 'Activer le micro (Ctrl+Maj+M)')}${x.partage ? bt('arreter', I.stop, 'Arrêter le partage', 'rouge') : bt('mpartage', I.partage, 'Partager', menu === 'partage' ? 'oui' : '', 'Partager du contenu')}<button class="quitter" data-a="quitter">${ico(I.raccroche, 20)}Quitter</button>`);
    mettre($('.scene'), f ? `<div class="partage"><div class="presb">${ico(I.ecran, 16)}Vous partagez : ${txt(f.nom)}<button data-a="arreter">Arrêter le partage</button></div>${contenu(f)}</div><div class="cote">${tous.map(i => tuile(i, x)).join('')}</div>` : `<div class="gal n${tous.length}">${tous.map(i => tuile(i, x)).join('')}</div>`);
    const l = x.paroles.slice(-3); $('.cc').hidden = !x.sstitres;
    mettre($('.cc'), `<header>Sous-titres (français)<button data-a="sstitres" title="Désactiver les sous-titres">${ico(I.croix, 16)}</button></header>${l.map(p => `<p>${av(p.de, 24, false)}<span><b>${txt(nomDe(p.de))}</b>${txt(p.t)}</span></p>`).join('') || '<p><span>Les paroles s’afficheront ici.</span></p>'}`); $('.cc').scrollTop = 1e5;
    const d = D(); mettre($('.rsugg'), d?.mode !== 'reunion' ? '' : d.fini ? '<div class="sugg"><p class="bilan"><b>La réunion est terminée.</b> Saluez l’équipe, puis cliquez sur <b>Quitter</b>, en haut à droite.</p></div>' : vueSugg());
    // Panneau de droite
    const P = $('.rpan'), k = x.panneau, c = conv(x.conv); P.hidden = !k;
    mettre($('.rpan header'), `<b>${{ conv: 'Conversation de la réunion', gens: 'Participants', notes: 'Notes' }[k] || ''}</b><button class="ic" data-a="fermerp" title="Fermer">${ico(I.croix)}</button>`);
    const fil = $('.rfil'), change = mettre(fil, k === 'conv' ? vueMessages(c) : k === 'gens' ? `<p class="part">Dans cette réunion (${tous.length})</p>${['MO', ...x.gens].map(i => `<div class="pers">${av(i, 32, false)}<span>${txt(nomDe(i))}<small>${i === 'CM' ? 'Organisateur' : ''}</small></span>${(i === 'MO' ? x.main : S.gens[i].main) ? '✋' : ''}${ico((i === 'MO' ? x.micro : !S.gens[i].muet) ? I.mic : I.micoff, 16)}</div>`).join('')}` : k === 'notes' ? '<textarea data-champ="notes" placeholder="Prenez des notes…" aria-label="Notes"></textarea>' : '');
    if (change && k === 'notes') $('.rfil textarea').value = S.notes; if (change) fil.scrollTop = 1e5;
    $('.rhote').hidden = k !== 'conv'; if (k === 'conv') { const b = composeur.ouvrir(c.id, { conv: c }); if (b.el.parentNode !== $('.rhote')) $('.rhote').replaceChildren(b.el); }
    mettre($('.rmenu'), menu ? MENUS[menu](x) : ''); const M = $('.rmenu > *'), b = menu && $(`.rbarre [data-a=m${menu}]`);
    if (M && b) { const A = R.getBoundingClientRect(), q = b.getBoundingClientRect(); M.style.left = `${Math.max(6, Math.min(q.left - A.left + q.width / 2 - M.offsetWidth / 2, A.width - M.offsetWidth - 8))}px`; M.style.top = `${q.bottom - A.top + 6}px`; }
    temps();
  }
  const temps = () => { const t = $('.duree'); if (t && r()?.debut) { const s = Math.floor((Date.now() - r().debut) / 1000); t.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; } };

  // ----- Parole : une réplique peut contenir plusieurs voix (« C’est Claire. … C’est Inès. … ») -----
  function voix(t, defaut) {
    const l = []; let de = defaut;
    for (const p of t.split(/(?=C’est \p{Lu}[\p{L}]+\. )/u)) { const q = p.match(/^C’est (\p{Lu}[\p{L}]+)\. /u), i = q && Object.keys(S.gens).find(g => court(g) === q[1]); if (i) de = i; const s = (i ? p.slice(q[0].length) : p).trim(); if (s) l.push({ de, t: s }); }
    return l;
  }
  async function parler(lignes, { debit = 0.92, ton, redite } = {}) {
    const t = ++tour, vif = () => t === tour && r()?.phase === 'dedans';
    for (const p of lignes) {
      if (!vif()) return; const x = r(); x.parole = p; if (!redite) x.paroles.push(p); peindre();
      try { dire(p.t, debit, (ton || 1) * (S.gens[p.de].ton || 1)); } catch { /* pas de voix */ }
      await pause(600); const s = window.speechSynthesis; let n = 0;
      if (s?.speaking || s?.pending) while (vif() && (s.speaking || s.pending) && n++ < 300) await pause(200); else await pause(Math.min(p.t.length * 45, 6000));
    }
    if (vif()) { r().parole = null; peindre(); }
  }
  const evenement = quand => { const x = r(); for (const e of (x.deroule || []).filter(d => d.quand === quand && !d.fait)) { e.fait = true; plus(() => { if (r()?.id === x.id && r().phase === 'dedans') parler([].concat(e.dit).map(t => ({ de: e.de, t }))); }, e.apres ?? 1200); } };
  const redire = lent => { const d = D(), t = d?.tours[d.k]; if (t?.dit) parler(voix(t.dit, d.de), { debit: lent ? 0.7 : d.debit, ton: d.ton, redite: true }); };
  const reprendre = () => { const d = D(), t = d?.tours[d.k]; if (t?.dit && !d.fini) parler(voix(t.dit, d.de), { debit: d.debit, ton: d.ton }); };

  const creer = (e, plusR) => ({ id: e.id, titre: e.titre, conv: e.conv, gens: e.avec, phase: 'avant', micro: e.micro ?? true, camera: e.camera ?? false, main: false, leve: false, panneau: '', sstitres: false, sstitresVus: false, partage: null, partages: [], paroles: [], reactions: [], deroule: e.deroule, ...plusR });
  function entrer() { const x = r(); x.phase = 'dedans'; x.debut = Date.now(); evenement('entree'); peindre(); if (D()?.mode === 'reunion') { if (D().phase === 'attente') D().phase = 'choix'; reprendre(); } }
  const ACT = {
    entrer, annulerr: () => { S.reunion = null; peindre(); },
    camera: () => { r().camera = !r().camera; peindre(); }, micro: () => { r().micro = !r().micro; if (D()) D().avis = ''; if (r().micro && r().phase === 'dedans') evenement('micro'); peindre(); },
    main: () => { const x = r(); x.main = !x.main; if (x.main) { x.leve = true; evenement('main'); } peindre(); },
    mreagir: () => { menu = menu === 'reagir' ? '' : 'reagir'; peindre(); }, mplus: () => { menu = menu === 'plus' ? '' : 'plus'; peindre(); }, mvue: () => { menu = menu === 'vue' ? '' : 'vue'; peindre(); }, mpartage: () => { r().voirF = false; menu = menu === 'partage' ? '' : 'partage'; peindre(); },
    rreac: b => reaction(b.dataset.e), sstitres: () => { const x = r(); x.sstitres = !x.sstitres; if (x.sstitres) x.sstitresVus = true; menu = ''; peindre(); },
    panneau: b => { const x = r(); if (b?.dataset?.k === '') { if (!x) return true; menu = ''; return true; } x.panneau = x.panneau === 'conv' ? '' : 'conv'; if (x.panneau) lue(conv(x.conv)); menu = ''; peindre(); composeur.focus(x.conv); },
    participants: () => { r().panneau = r().panneau === 'gens' ? '' : 'gens'; menu = ''; peindre(); }, rnotes: () => { r().panneau = r().panneau === 'notes' ? '' : 'notes'; menu = ''; peindre(); }, fermerp: () => { r().panneau = ''; peindre(); },
    inclure: () => { r().son = !r().son; peindre(); }, fenetres: () => { r().voirF = !r().voirF; peindre(); },
    partager: b => { const x = r(); x.partage = { id: b.dataset.f }; x.partages.push(b.dataset.f); menu = ''; evenement('partage'); evenement('partage-' + b.dataset.f); peindre(); }, arreter: () => { r().partage = null; peindre(); },
    quitter: () => {
      const x = r(), d = D(); tour++; taire(); S.finies.push({ id: x.id, conv: x.conv, leve: x.leve, main: x.main, micro: x.micro, partages: x.partages, sstitres: x.sstitresVus, reactions: x.reactions }); S.reunion = null; menu = '';
      if (d?.mode === 'reunion' && !d.fini) { S.finies.pop(); info('La réunion continue sans vous. Rejoignez-la pour finir la discussion.'); } else if (d?.mode === 'reunion' && d.fiche && !d.rendu) ouvrirFiche(); else info('Vous avez quitté la réunion.');
      peindre();
    }
  };
  function reaction(e) { const x = r(); x.reactions.push(e); vols.push(e); menu = ''; peindre(); plus(() => { vols.shift(); peindre(); }, 2500); }
  return {
    peindre: peindreR, temps, redire, reprendre, reaction,
    jeParle(t) { tour++; taire(); r().paroles.push({ de: 'MO', t }); r().parole = { de: 'MO', t }; plus(() => { if (r()?.parole?.de === 'MO') { r().parole = null; peindre(); } }, 1800); },
    avant(e) { const c = conv(e.conv); if (!c) nouvelleConv({ id: e.conv, type: 'groupe', nom: e.titre, gens: [...e.avec], messages: [], nonlu: 0 }); S.reunion = creer(e); },
    appel(c, video) { S.reunion = creer({ id: 'appel-' + c.id, titre: 'Appel avec ' + (c.nom || c.gens.map(nomDe).join(', ')), conv: c.id, avec: c.gens }, { camera: video, phase: 'dedans', debut: Date.now(), deroule: [{ quand: 'entree', de: c.gens[0], dit: 'Oui, allô ? Je t’écoute.' }] }); evenement('entree'); },
    action(a, b) { if (!r() && a !== 'panneau') return false; if (a === 'rien') { menu = ''; return false; } if (!ACT[a]) return false; if (!['mreagir', 'mplus', 'mvue', 'mpartage', 'inclure', 'fenetres'].includes(a) && menu) menu = ''; ACT[a](b); return true; }
  };
}

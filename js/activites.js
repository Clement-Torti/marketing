// Chaque activité reçoit (el, e, ctx) et appelle ctx.ok() quand on peut continuer.
import { S, garder, jour, enLettres, noter, cartesDues, ajouterCarte } from './store.js';
import { $, $$, esc, brut, md, norm, mots, melanger, nombres, telecharger, riche, estFormule, memeFormule } from './outils.js';
import { documents, verdict, boutonsVoix, brancherVoix } from './communs.js';
import { SIM } from './simulateurs.js';
import { dessin } from './dessins.js';
import { promptCorrection, blocIA } from './tutrice.js';

const diag = (id, s, ok) => { if (s && !S.diag[id]) { S.diag[id] = { s, ok: !!ok }; garder(); } };
export function carteFaces(id, ctx) {
  const perso = S.cartes[id], c = ctx.carte(id);
  if (perso?.r) return { r: perso.r, v: perso.v };
  if (!c) return null;
  return c.t ? { r: c.def, v: c.t, ex: c.ex, mot: true } : { r: c.q, v: c.a };
}

// ---------- Quiz (réutilisé par l'écoute et l'examen) ----------
export function quiz(el, liste, { cle, diagnostic, reprise = true, suivi, fin }) {
  const file = liste.map((q, i) => ({ q, i, neuf: true }));
  let justes = 0; const rates = [];
  const suivante = () => {
    const x = file.shift();
    if (!x) return fin(justes, liste.length, rates);
    const { q, i, neuf } = x;
    const faits = liste.length - file.filter(f => f.neuf).length;
    el.innerHTML = `<form class="question"><p class="petit">${neuf ? `Question ${faits} sur ${liste.length}` : 'On y revient'}</p><fieldset><legend>${esc(q.q)}</legend>${q.dit ? boutonsVoix() : ''}${q.o
      ? `<div class="choix">${melanger(q.o.map((o, n) => [o, n])).map(([o, n]) => `<button type="button" data-n="${n}">${esc(o)}</button>`).join('')}</div>`
      : `<div class="saisie"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Votre réponse"><button class="btn">Vérifier</button></div>`}</fieldset><div role="status"></div></form>`;
    const f = $('form', el);
    f.onsubmit = ev => ev.preventDefault();
    if (q.dit) brancherVoix(f, () => q.dit);
    const juger = ok => {
      if (neuf) { if (ok) justes++; else rates.push(q); if (diagnostic) diag(`${cle}.${i}`, q.s, ok); if (suivi) { const k = q.cle || `${cle}.${i}`; if (ok) delete S.manques[k]; else S.manques[k] = 1; garder(); } }
      if (!ok && reprise) file.push({ q, i, neuf: false });
      $$('button,input', f).forEach(b => b.disabled = true);
      $('[role=status]', f).innerHTML = verdict(ok, (!ok && q.r ? `Réponse : ${q.r[0]}. ` : '') + q.e) + `<button type="button" class="btn suite">${file.length ? 'Question suivante' : 'Terminer'}</button>`;
      $('.suite', f).onclick = suivante; $('.suite', f).focus({ preventScroll: true });
    };
    if (q.o) $$('.choix button', f).forEach(b => b.onclick = () => {
      const ok = b.dataset.n === '0';
      b.classList.add(ok ? 'juste' : 'faux'); $('[data-n="0"]', f).classList.add('juste'); juger(ok);
    });
    else {
      const inp = $('input', f);
      f.onsubmit = ev => { ev.preventDefault(); if (inp.value.trim() && !inp.disabled) juger(q.r.some(estFormule) ? memeFormule(inp.value, q.r) : q.r.some(r => q.exact ? r === inp.value.replace(/\s/g, '').toLowerCase() : norm(r) === norm(inp.value))); };
      if (faits > 1 || !neuf) inp.focus({ preventScroll: true });
    }
  };
  suivante();
}

export const A = {
  // Logiciel simulé, chargé à la demande
  outil(el, e, ctx) {
    if (innerWidth < 1000) {
      el.innerHTML = '<p class="souci">Ce tutoriel a besoin d’un écran d’ordinateur. Vous le retrouverez dans la section « Outils ».</p>';
      return ctx.ok();
    }
    el.innerHTML = `${e.contexte || (e.type === 'outil' && e.consigne) ? `<p>${riche(e.contexte || e.consigne)}</p>` : ''}${documents(e)}`;
    import('./atelier/index.js').then(m => m.etapeOutil(el, e, ctx)).catch(x => {
      console.error(x); el.insertAdjacentHTML('beforeend', '<p class="souci">Le logiciel ne s’est pas ouvert. Rechargez la page, ou passez à la suite.</p>'); ctx.ok();
    });
  },
  ...SIM,
  // Questions tirées des séances déjà terminées, les plus anciennes d'abord
  melange(el, e, ctx) {
    const poids = Object.fromEntries(ctx.tout().map(({ s, m }) => [s.id, m.id]));
    const reserve = melanger(ctx.tout().filter(({ s }) => S.fait[s.id] && s.id !== ctx.seance?.id).flatMap(({ s }) => s.etapes.filter(x => x.type === 'quiz' && !x.document && !x.documents).flatMap(x => x.q.map((q, i) => ({ ...q, s: undefined, cle: `${x.id}.${i}`, seance: s.id })))));
    // Les questions manquées reviennent ici en premier, au lieu de devenir des cartes
    const par = {}; reserve.sort((a, b) => (S.manques[a.cle] || 0) - (S.manques[b.cle] || 0)).forEach(q => (par[poids[q.seance]] ||= []).push(q));
    const tas = Object.values(par), choix = reserve.filter(q => S.manques[q.cle]).slice(0, Math.ceil((e.n || 8) / 2)); choix.forEach(q => { const t = par[poids[q.seance]]; t.splice(t.indexOf(q), 1); });
    while (choix.length < (e.n || 8) && tas.some(t => t.length)) for (const t of tas) if (t.length && choix.length < (e.n || 8)) choix.push(t.pop());
    if (!choix.length) { el.innerHTML = '<p>Rien à mélanger pour le moment.</p>'; return ctx.ok(); }
    el.innerHTML = '<p>Des questions de toutes vos séances, dans le désordre. C’est plus difficile, et c’est pour cela que ça marche.</p><div class="zone"></div>';
    quiz($('.zone', el), melanger(choix), { cle: 'mel', suivi: true, fin: (j, n) => { $('.zone', el).innerHTML = `<div class="verdict juste"><b>${j} sur ${n} du premier coup.</b> ${j === n ? 'Votre mémoire tient bon.' : 'Les questions manquées reviendront dans un prochain mélange.'}</div>`; ctx.ok(true); } });
  },

  info(el, e, ctx) { el.innerHTML = `<div class="lecture-page">${md(e.texte)}</div>`; ctx.ok(); },

  autoeval(el, e, ctx) {
    const c = ctx.module.competences;
    el.innerHTML = `<p>${esc(e.consigne)}</p><div class="echelles">${Object.entries(c).map(([k, v]) => `<fieldset><legend>${esc(v.nom)}</legend><div>${['Perdue', 'Hésitante', 'À l’aise', 'Très à l’aise'].map((t, i) => `<label><input type="radio" name="${k}" value="${i + 1}" ${S.autoeval[k] === i + 1 ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`).join('')}</div>`;
    const maj = () => { if (Object.keys(c).every(k => S.autoeval[k])) ctx.ok(); };
    el.onchange = ev => { S.autoeval[ev.target.name] = +ev.target.value; garder(); maj(); };
    maj();
  },

  quiz(el, e, ctx) {
    el.innerHTML = `${e.intro ? `<p>${esc(e.intro)}</p>` : ''}${documents(e)}<div class="zone"></div>`;
    quiz($('.zone', el), e.q, { cle: e.id, diagnostic: e.diag, suivi: !e.document && !e.documents, fin: (j, n) => { $('.zone', el).innerHTML = `<div class="verdict juste"><b>${j} sur ${n} du premier coup.</b> ${j === n ? 'Rien à ajouter.' : 'Les questions manquées reviendront dans un prochain mélange.'}</div>`; ctx.ok(true); } });
  },

  ecoute(el, e, ctx) {
    el.innerHTML = `<p>${esc(e.consigne)}</p>${boutonsVoix()}<label for="notes" class="petit">Vos notes</label><textarea id="notes" rows="3" class="ecrire"></textarea><div class="zone"></div>`;
    brancherVoix(el, () => e.texte);
    quiz($('.zone', el), e.q, { cle: e.id, diagnostic: e.diag, fin: (j, n) => {
      $('.zone', el).innerHTML = `<div class="verdict juste"><b>${j} sur ${n} du premier coup.</b> Réécoutez maintenant en suivant le texte.</div><aside class="postit"><p>${esc(e.texte)}</p></aside>`; ctx.ok(true); } });
  },

  dictee(el, e, ctx) {
    let n = 0;
    const une = () => {
      const p = e.phrases[n];
      el.innerHTML = `<p>${esc(e.consigne)}</p><p class="petit">Phrase ${n + 1} sur ${e.phrases.length}</p>${boutonsVoix()}<form><label for="dic" class="petit">Ce que vous entendez</label><textarea id="dic" rows="2" class="ecrire" spellcheck="false"></textarea><button class="btn">Vérifier</button><div role="status"></div></form>`;
      brancherVoix(el, () => p);
      $('form', el).onsubmit = ev => {
        ev.preventDefault();
        const dit = $('#dic', el).value; if (!dit.trim()) return;
        const { html, taux } = comparer(p, dit);
        diag(`${e.id}.${n}`, 'oral', taux >= 0.8);
        $('form .btn', el).disabled = true; $('#dic', el).readOnly = true;
        $('[role=status]', el).innerHTML = `<div class="verdict ${taux === 1 ? 'juste' : 'faux'}"><b>${taux === 1 ? 'Tous les mots y sont.' : `${Math.round(taux * 100)} % des mots reconnus.`}</b><p class="dictee">${html}</p>${taux < 1 ? '<small>Les mots surlignés manquent ou s’écrivent autrement.</small>' : ''}</div>${n + 1 < e.phrases.length ? '<button type="button" class="btn suite">Phrase suivante</button>' : ''}`;
        n++;
        const s = $('.suite', el); if (s) { s.onclick = une; s.focus({ preventScroll: true }); } else ctx.ok(true);
      };
    };
    une();
  },

  tri(el, e, ctx) {
    const items = melanger(e.items.map((x, i) => ({ ...x, i })));
    el.innerHTML = `<p>${esc(e.consigne)}</p><form class="tri">${items.map(x => `<fieldset><legend>${md(x.t)}</legend><div class="cases">${e.cats.map((c, k) => `<label><input type="radio" name="t${x.i}" value="${k}"><span>${esc(c)}</span></label>`).join('')}</div><div class="avis"></div></fieldset>`).join('')}<button class="btn">Vérifier</button><p class="souci" role="status"></p></form>`;
    $('form', el).onsubmit = ev => {
      ev.preventDefault();
      const rep = items.map(x => $(`input[name=t${x.i}]:checked`, el));
      if (rep.some(r => !r)) { $('.souci', el).textContent = 'Placez d’abord tous les éléments.'; return; }
      let j = 0;
      $$('fieldset', el).forEach((f, k) => {
        const x = items[k], ok = +rep[k].value === x.c; if (ok) j++;
        diag(`${e.id}.${x.i}`, e.skill, ok);
        $('.avis', f).innerHTML = verdict(ok, `${ok ? '' : `Plutôt « ${e.cats[x.c]} ». `}${x.e}`);
        $$('input', f).forEach(i => i.disabled = true);
      });
      $('form > .btn', el).disabled = true;
      $('.souci', el).className = 'bravo'; $('.bravo', el).textContent = `${j} sur ${items.length}. Lisez les explications avant de continuer.`; ctx.ok(true);
    };
  },

  ordre(el, e, ctx) {
    let reste = melanger(e.items.map((_, i) => i)), mis = [];
    if (reste.every((x, i) => x === i)) reste.reverse();
    const peindre = msg => {
      el.innerHTML = `<p>${esc(e.consigne)}</p><ol class="pile">${mis.map((i, k) => `<li><button data-m="${k}" aria-label="Retirer : ${esc(e.items[i])}">${esc(e.items[i])}</button></li>`).join('') || '<li class="attend">Les blocs choisis apparaîtront ici.</li>'}</ol><div class="blocs">${reste.map(i => `<button data-r="${i}">${esc(e.items[i])}</button>`).join('')}</div><div role="status">${msg || ''}</div>`;
      $$('[data-r]', el).forEach(b => b.onclick = () => { reste = reste.filter(x => x !== +b.dataset.r); mis.push(+b.dataset.r); reste.length ? peindre() : verifier(); });
      $$('[data-m]', el).forEach(b => b.onclick = () => { reste.push(...mis.splice(+b.dataset.m, 1)); peindre(); });
    };
    const verifier = () => {
      const bon = mis.every((x, i) => x === i);
      if (bon) { peindre(verdict(true, e.e)); $$('button', el).forEach(b => b.disabled = true); return ctx.ok(true); }
      const n = mis.findIndex((x, i) => x !== i);
      reste = melanger(mis.splice(n)); peindre(verdict(false, n ? `Les ${n > 1 ? `${n} premiers blocs sont bien placés` : 'premier bloc est bien placé'}. Reprenez à partir de là.`.replace('Les premier', 'Le premier') : 'Ce n’est pas le premier bloc. Demandez-vous ce qui doit venir avant tout le reste.'));
    };
    peindre();
  },

  tableur(el, e, ctx) {
    // Une colonne est numérique si la plupart de ses cellules remplies sont des nombres
    const nombre = i => { const v = e.lignes.map(l => l[i]).filter(Boolean); return v.filter(x => /^-?[\d\s\u00a0\u202f]+([.,]\d+)?\s*[€%]?$/.test(x)).length > v.length / 2; };
    const xl = innerWidth >= 1000;
    const csv = '\ufeff' + [e.colonnes, ...e.lignes].map(l => l.join(';')).join('\r\n');
    el.innerHTML = `<p>${esc(e.consigne)}</p>${xl ? '<p class="petit">Travaillez directement dans la feuille ci-dessous, puis reportez vos résultats en bas de page. Vous pouvez aussi utiliser le vrai Excel.</p><div class="at-hote"></div>' : ''}<button class="btn clair dl">Télécharger ${esc(e.fichier)}</button>
      <div class="defile" tabindex="0" role="region" aria-label="Tableau des commandes" ${xl ? 'hidden' : ''}><table><thead><tr>${e.colonnes.map((c, i) => `<th${nombre(i) ? ' class="n"' : ''}>${esc(c)}</th>`).join('')}</tr></thead><tbody>${e.lignes.map(l => `<tr>${l.map((c, i) => `<td${nombre(i) ? ' class="n"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="champs">${e.champs.map((c, i) => `<form data-i="${i}"><label for="ch${i}">${esc(c.l)}</label><div class="saisie">${c.prefixe ? `<span>${c.prefixe}</span>` : ''}<input id="ch${i}" inputmode="decimal" autocomplete="off">${c.u ? `<span>${c.u}</span>` : ''}<button class="btn">Vérifier</button></div><div role="status"></div></form>`).join('')}</div>`;
    if (xl) import('./atelier/index.js').then(m => m.excelLibre($('.at-hote', el), e, ctx)).catch(x => { console.error(x); $('.at-hote', el).remove(); $('.defile', el).hidden = false; });
    $('.dl', el).onclick = () => telecharger(e.fichier, csv, 'text/csv;charset=utf-8');
    let finis = 0;
    $$('.champs form', el).forEach(f => {
      const c = e.champs[f.dataset.i]; let essais = 0;
      f.onsubmit = ev => {
        ev.preventDefault();
        const v = nombres($('input', f).value), st = $('[role=status]', f);
        if (!v.length) { st.innerHTML = '<p class="souci">Écrivez un nombre.</p>'; return; }
        const pres = r => v.some(x => Math.abs(x - r) <= (r === c.r ? c.tol : 0.6 * Math.min(1, Math.abs(r) / 10)));
        const ok = pres(c.r); essais++;
        if (essais === 1 && e.diag) diag(`${e.id}.${f.dataset.i}`, 'chiffres', ok);
        if (ok || essais === 3) {
          st.innerHTML = verdict(ok, c.e); $$('input,button', f).forEach(b => b.disabled = true);
          if (++finis === e.champs.length) ctx.ok(true);
        } else st.innerHTML = verdict(false, c.pieges?.find(p => pres(p.v))?.m || (essais === 1 ? 'Vérifiez les lignes utilisées, puis réessayez.' : 'Encore un essai avant l’explication.'));
      };
    });
  },

  libre(el, e, ctx) {
    el.innerHTML = `<p>${esc(e.consigne)}</p><form><textarea rows="4" class="ecrire" aria-label="Votre réponse"></textarea><button class="btn">Comparer</button></form><div role="status"></div>`;
    $('form', el).onsubmit = ev => {
      ev.preventDefault();
      if (!$('textarea', el).value.trim()) { $('[role=status]', el).innerHTML = '<p class="souci">Écrivez au moins un mot, même si vous n’êtes pas sûre.</p>'; return; }
      $('[role=status]', el).innerHTML = `<aside class="postit"><p><strong>À comparer avec votre réponse.</strong> ${esc(e.reponse)}</p></aside>`;
      $('.btn', el).disabled = true; ctx.ok(true);
    };
  },

  redaction(el, e, ctx) {
    const t = S.travaux[e.travail] ||= { nom: e.nom, module: ctx.module.id, v1: e.depart, date: jour() };
    const fige = !!t.v2;
    el.innerHTML = `${documents(e)}<p>${riche(e.consigne)}</p>${e.aide ? `<aside class="postit"><p>${riche(e.aide)}</p></aside>` : ''}${e.amorces && !fige ? `<details><summary>Besoin d’un début de phrase ?</summary><div class="amorces">${e.amorces.map(a => `<button type="button">${esc(a)}</button>`).join('')}</div></details>` : ''}
      <label for="texte" class="petit">${fige ? 'Votre version 1 (la version 2 est dans le portfolio)' : 'Votre version 1, enregistrée automatiquement'}</label><textarea id="texte" rows="12" class="ecrire" ${fige ? 'readonly' : ''}>${brut(t.v1)}</textarea><p class="petit compte" role="status"></p>
      <fieldset class="verifs"><legend>Relisez-vous</legend>${e.verifs.map(v => `<label><input type="checkbox"><span>${esc(v)}</span></label>`).join('')}</fieldset>
      <button class="btn clair voir">J’ai fini : voir un exemple</button><div class="modele"></div>`;
    const compter = () => {
      const n = Math.max(0, mots($('#texte', el).value) - mots(e.depart));
      $('.compte', el).textContent = `${n} mot${n > 1 ? 's' : ''}, objectif : ${e.min} à ${e.max}`;
      return n;
    };
    const maj = () => { if (compter() >= e.min * 0.7 && $$('.verifs input', el).every(c => c.checked)) ctx.ok(); else ctx.attendre('Atteignez la longueur demandée et cochez votre relecture.'); };
    $('#texte', el).oninput = ev => { t.v1 = ev.target.value; t.date = jour(); garder(); maj(); };
    $('.verifs', el).onchange = maj;
    $$('.amorces button', el).forEach((b, i) => b.onclick = () => { const z = $('#texte', el); z.setRangeText(e.amorces[i].replace('…', '') + ' ', z.selectionStart, z.selectionEnd, 'end'); z.focus(); z.dispatchEvent(new Event('input', { bubbles: true })); });
    $('.voir', el).onclick = () => {
      $('.modele', el).innerHTML = compter() < e.min * 0.7 ? '<p class="souci" role="alert">Écrivez d’abord votre version : l’exemple vous aidera davantage ensuite.</p>'
        : `<article class="mail"><header><b>Un exemple parmi d’autres</b><span>Repérez une idée à reprendre, sans recopier.</span></header>${e.modele.split('\n\n').map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}</article>`;
    };
    if (fige) $$('.verifs input', el).forEach(c => c.checked = true);
    maj();
  },

  oral(el, e, ctx) {
    el.innerHTML = `<p>${esc(e.consigne)}</p><div class="micro"><button class="btn rec">Enregistrer</button><span class="petit" role="status">L’enregistrement reste sur cette page et disparaît quand vous la quittez.</span><div class="pistes"></div></div>
      <fieldset class="verifs"><legend>Réécoutez-vous et cochez ce qui est vrai</legend>${e.grille.map(v => `<label><input type="checkbox"><span>${esc(v)}</span></label>`).join('')}</fieldset>
      <details><summary>Écouter et lire un exemple</summary>${boutonsVoix()}<p>${esc(e.modele)}</p></details>
      <button class="btn clair fini">J’ai parlé à voix haute et je me suis évaluée</button>`;
    brancherVoix($('details', el), () => e.modele, 0.92, 1, e.langue);
    $('.fini', el).onclick = ev => { ev.target.disabled = true; ctx.ok(true); };
    let r, flux, prises = 0;
    const st = $('.micro [role=status]', el), b = $('.rec', el);
    ctx.nettoyer(() => { flux?.getTracks().forEach(t => t.stop()); $$('audio', el).forEach(a => URL.revokeObjectURL(a.src)); });
    b.onclick = async () => {
      if (r?.state === 'recording') return r.stop();
      try { flux = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch { st.textContent = 'Micro indisponible. Autorisez-le dans le navigateur, ou enregistrez-vous avec votre téléphone.'; return; }
      if (!el.isConnected || !$('.rec', el)) { flux.getTracks().forEach(t => t.stop()); return; }
      const bouts = []; r = new MediaRecorder(flux);
      r.ondataavailable = x => bouts.push(x.data);
      r.onstop = () => {
        flux.getTracks().forEach(t => t.stop()); b.textContent = 'Refaire une prise'; b.classList.remove('actif'); st.textContent = 'Écoutez-vous, puis refaites une prise pour améliorer un seul point.';
        const p = document.createElement('p'); p.innerHTML = `<span>Prise ${++prises}</span><audio controls></audio>`;
        $('audio', p).src = URL.createObjectURL(new Blob(bouts, { type: r.mimeType })); $('.pistes', el).append(p);
      };
      r.start(); b.textContent = 'Arrêter'; b.classList.add('actif'); st.textContent = 'Enregistrement en cours…';
    };
  },

  cartes(el, e, ctx) {
    const { liste, total } = cartesDues(); const file = liste.filter(i => carteFaces(i, ctx)).map(id => ({ id, neuf: true }));
    const n = file.length; let vues = 0;
    // Pas de carte ce jour-là : trois questions des séances passées réveillent quand même la mémoire
    if (!n && ctx.seance && !ctx.seance.etapes.some(x => x.type === 'melange') && Object.keys(S.fait).some(i => i !== ctx.seance.id)) return A.melange(el, { n: 3 }, ctx);
    const fin = () => {
      el.innerHTML = n ? `<div class="verdict juste"><b>${n} carte${n > 1 ? 's' : ''} revue${n > 1 ? 's' : ''}.</b> ${total > n ? `Les ${total - n} autres attendront demain : inutile de tout rattraper.` : 'Chacune reviendra juste avant que vous l’oubliiez.'}</div>`
        : `<div class="verdict juste"><b>Aucune carte à revoir aujourd’hui.</b> ${Object.keys(S.cartes).length ? 'Vos prochaines cartes arriveront dans les jours qui viennent.' : 'Les premières cartes arrivent le lendemain de votre première séance.'}</div>`;
      ctx.ok(true);
    };
    const suivante = () => {
      const x = file.shift(); if (!x) return fin();
      const f = carteFaces(x.id, ctx); if (x.neuf) vues++;
      el.innerHTML = `<p class="petit">${x.neuf ? `Carte ${vues} sur ${n}` : 'On y revient'}</p><form class="fiche"><p class="recto">${esc(f.r)}</p>${f.mot ? '<p class="petit">Quel mot ou quelle expression ?</p>' : ''}<div class="saisie"><input autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Votre réponse"><button class="btn">Retourner la carte</button></div><div class="dos" role="status"></div></form>`;
      const form = $('form', el); $('input', el).focus({ preventScroll: true });
      form.onsubmit = ev => {
        ev.preventDefault(); if ($('input', el).disabled) return;
        const rep = $('input', el).value.trim();
        const sans = s => norm(s).replace(/^(un|une|le|la|les|l|des) /, '');
        const pareil = rep && sans(rep) === sans(f.v);
        $$('input,button', form).forEach(b => b.disabled = true);
        $('.dos', el).innerHTML = `<p class="verso">${esc(f.v)}</p>${f.ex ? `<p>${esc(f.ex)}</p>` : ''}<p class="petit">${pareil ? (f.v.toLowerCase().includes(rep.toLowerCase()) ? 'Votre réponse est juste.' : `Vous avez écrit : ${esc(rep)}. C’est le bon mot, vérifiez les accents.`) : rep ? `Vous avez écrit : ${esc(rep)}` : 'Vous n’avez rien écrit.'} ${x.neuf ? 'Comment était-ce ?' : ''}</p>
          <div class="juger">${x.neuf ? ['Oublié', 'Difficile', 'Bien', 'Facile'].map((t, i) => `<button type="button" data-g="${i + 1}">${t}</button>`).join('') : '<button type="button" data-g="0">Continuer</button>'}</div>`;
        $$('.juger button', el).forEach(b => b.onclick = () => {
          const g = +b.dataset.g; if (g) { noter(S.cartes[x.id], g); if (g === 1) file.push({ id: x.id, neuf: false }); else if (S.cartes[x.id].une && g > 2) { delete S.cartes[x.id]; garder(); } }
          suivante();
        });
        $(`.juger [data-g="${x.neuf ? (pareil ? 3 : 1) : 0}"]`, el).focus({ preventScroll: true });
      };
    };
    suivante();
  },

  tutrice(el, e, ctx) {
    const t = S.travaux[e.travail];
    if (!t) { el.innerHTML = '<p>Le travail à corriger n’existe pas encore. Écrivez-le d’abord dans l’étape de rédaction, puis revenez ici.</p>'; return ctx.ok(); }
    el.innerHTML = `${e.premiere ? `<div class="lecture-page">${md(['La plateforme n’est pas reliée à une IA. ==C’est vous qui faites passer les messages== : vous copiez, vous collez, vous rapportez la réponse.', '> L’IA peut se tromper. Si une correction vous semble étrange, demandez-lui la règle ou un exemple. Et ne lui donnez jamais de vraies données de clients : ici, tout est fictif.'])}</div>` : ''}<div class="ia"></div><div class="v2"></div>`;
    const ecrireV2 = () => {
      if (e.travail === 'cv') { $('.v2', el).innerHTML = '<h3>Votre version 2</h3><p>Appliquez les corrections directement dans votre CV.</p>'; const z = document.createElement('div'); $('.v2', el).append(z); editerCV(z, () => { S.travaux.cv.v2 = texteCV(); garder(); ctx.ok(); }); ctx.ok(); return; }
      $('.v2', el).innerHTML = `<h3>Votre version 2</h3><p>Réécrivez avec l’indice et les corrections. C’est cette version qui entre dans votre portfolio.</p><label class="petit" for="v2">Version 2</label><textarea id="v2" rows="12" class="ecrire">${brut(t.v2 || t.v1)}</textarea><button class="btn">Enregistrer la version 2</button><p role="status" class="petit"></p>`;
      $('.v2 .btn', el).onclick = () => {
        const v = $('#v2', el).value;
        if (v.trim() === t.v1.trim()) { $('.v2 [role=status]', el).textContent = 'Le texte est identique à la version 1. Changez au moins une chose.'; return; }
        t.v2 = v; t.date = jour(); garder(); $('.v2 [role=status]', el).textContent = 'Version 2 enregistrée dans votre portfolio.'; ctx.ok(true);
      };
    };
    blocIA($('.ia', el), { prompt: promptCorrection(e, e.travail === 'cv' ? texteCV() : t.v1), criteres: e.criteres, titre: t.nom, surRetour: d => {
      t.retour = d; S.attente = S.attente.filter(a => a !== e.id); garder(); ctx.plusTard(null); ecrireV2();
    } });
    if (t.v2) ecrireV2();
    ctx.plusTard(() => { if (!S.attente.includes(e.id)) S.attente.push(e.id); garder(); });
  },

  cv(el, e, ctx) {
    S.travaux.cv ||= { nom: 'CV', module: ctx.module.id, champs: {}, date: jour() };
    editerCV(el, () => { S.travaux.cv.v1 = texteCV(); garder(); const c = S.travaux.cv.champs; if (c.titre && c.profil && c.experience && c.langues) ctx.ok(); else ctx.attendre('Remplissez au moins le poste, le profil, l’expérience et les langues.'); });
  },

  plan(el, e, ctx) {
    const p = S.plan;
    el.innerHTML = `<p>Voici ce que montrent vos premières séances. Ce n’est pas une note : c’est le point de départ de votre parcours.</p>${tableauNiveaux(ctx.module)}
      <form class="engagement"><h3>Vos trois décisions</h3>
      <label for="p1">Mon objectif à la fin du module 5</label><input id="p1" name="objectif" value="${brut(p.objectif)}" placeholder="Passer un entretien de 20 minutes en français">
      <label for="p2">Mon moment pour étudier</label><input id="p2" name="moment" value="${brut(p.moment)}" placeholder="Après le café, à 9 h, dans la cuisine">
      <label for="p3">Si je rate un jour, alors…</label><input id="p3" name="si" value="${brut(p.si)}" placeholder="je fais seulement mes cartes le lendemain matin"></form>`;
    const maj = () => { if (p.objectif && p.moment && p.si) ctx.ok(); else ctx.attendre('Complétez vos trois décisions.'); };
    $('form', el).onsubmit = ev => ev.preventDefault();
    el.oninput = ev => { p[ev.target.name] = ev.target.value.trim(); p.date = jour(); garder(); maj(); };
    maj();
  },

  bilan(el, e, ctx) {
    el.innerHTML = `<p>Sans revenir en arrière : écrivez trois choses que vous voulez encore savoir dans un mois.</p><form><textarea rows="4" class="ecrire" aria-label="Trois choses à retenir"></textarea><button class="btn">Terminer la séance</button><p class="souci" role="status"></p></form>`;
    $('form', el).onsubmit = ev => {
      ev.preventDefault();
      if (mots($('textarea', el).value) < 3) { $('.souci', el).textContent = 'Écrivez au moins quelques mots de mémoire.'; return; }
      const premiere = !S.fait[ctx.seance.id];
      const nouvelles = ctx.module.cartes.filter(c => c.memo && c.s === ctx.seance.id && !S.cartes[c.id]);
      nouvelles.forEach(c => ajouterCarte(c.id));
      if (premiere) S.fait[ctx.seance.id] = jour();
      delete S.pos[ctx.seance.id]; garder();
      el.innerHTML = `<div class="fin"><div class="trophee ${ctx.seance.couleur}">${dessin(ctx.seance.gommette)}</div><div><h3>À comparer avec vos trois idées</h3><ul>${e.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul></div></div>
        ${nouvelles.length ? `<p>À savoir par cœur : ${nouvelles.map(c => `<strong>${esc(c.t || c.q)}</strong>`).join(' et ')}. ${nouvelles.length > 1 ? 'Ces cartes reviendront' : 'Cette carte reviendra'} à partir de ${esc(enLettres(jour(1)))}.</p>` : ''}`;
      ctx.finir();
    };
  }
};

// ---------- CV ----------
const CV = [['nom', 'Nom et prénom', 1], ['contact', 'Ville, téléphone, e-mail', 1], ['titre', 'Poste visé', 1, 'Assistante commerciale bilingue français-espagnol'], ['profil', 'Profil en deux phrases', 3, 'Diplômée en marketing, je parle espagnol de naissance…'], ['experience', 'Expérience', 6, 'Créatrice de contenu, entreprise, dates\n- Créé …\n- Suivi …'], ['formation', 'Formation', 3, 'Diplôme (titre original), établissement, pays, année'], ['langues', 'Langues', 3, 'Espagnol : langue maternelle\nFrançais : B1, en progression'], ['outils', 'Outils', 2, 'Canva, Excel (bases)…']];
export function texteCV() {
  const c = S.travaux.cv?.champs || {};
  return CV.filter(x => !['nom', 'contact'].includes(x[0]) && c[x[0]]).map(x => `${x[1].toUpperCase()}\n${c[x[0]]}`).join('\n\n');
}
export function apercuCV() {
  const c = S.travaux.cv?.champs || {}, l = t => brut(t).replace(/^- (.*)$/gm, '<span class="puce">$1</span>').replace(/\n/g, '<br>');
  return `<article class="cv imprimable"><h2>${brut(c.nom) || 'Votre nom'}</h2><p>${brut(c.contact) || 'Ville, téléphone, e-mail'}</p><p class="poste">${brut(c.titre) || 'Poste visé'}</p>${CV.slice(3).filter(x => c[x[0]]).map(x => `<section><h3>${x[0] === 'profil' ? 'Profil' : x[1]}</h3><p>${l(c[x[0]])}</p></section>`).join('')}</article>`;
}
export function editerCV(el, maj) {
  const c = S.travaux.cv.champs ||= {};
  el.innerHTML = `<p>Remplissez chaque partie : le CV se construit à côté. Votre nom et vos coordonnées ne sont pas ajoutés au message pour l’IA.</p><div class="atelier"><form>${CV.map(([k, n, r, ph]) => `<label for="cv-${k}">${n}</label>${r > 1 ? `<textarea id="cv-${k}" name="${k}" rows="${r}" placeholder="${brut(ph)}">${brut(c[k])}</textarea>` : `<input id="cv-${k}" name="${k}" value="${brut(c[k])}" placeholder="${brut(ph)}">`}`).join('')}</form><div><div class="apercu">${apercuCV()}</div><button class="btn clair imp">Imprimer ou enregistrer en PDF</button></div></div>`;
  $('form', el).onsubmit = ev => ev.preventDefault();
  $('form', el).oninput = ev => { c[ev.target.name] = ev.target.value; S.travaux.cv.date = jour(); garder(); $('.apercu', el).innerHTML = apercuCV(); maj?.(); };
  $('.imp', el).onclick = () => print();
  maj?.();
}

// ---------- Niveaux de départ ----------
export function tableauNiveaux(module) {
  const ressenti = ['', 'Perdue', 'Hésitante', 'À l’aise', 'Très à l’aise'];
  return `<div class="niveaux">${Object.entries(module.competences).map(([k, v]) => {
    const l = Object.values(S.diag).filter(d => d.s === k); const t = l.length ? l.filter(d => d.ok).length / l.length : 0;
    const n = !l.length ? ['Pas encore mesuré', 'x'] : t >= 0.8 ? ['Déjà acquis', 'haut'] : t >= 0.5 ? ['À consolider', 'mi'] : ['À construire', 'bas'];
    return `<div><h3>${esc(v.nom)}</h3><div class="jauge" role="img" aria-label="${Math.round(t * 100)} % de réussite"><i class="${n[1]}" style="width:${Math.max(3, t * 100)}%"></i></div><p><strong>${n[0]}</strong>${l.length ? `, ${l.filter(d => d.ok).length} sur ${l.length}` : ''}${S.autoeval[k] ? `. Lundi, vous vous sentiez : ${ressenti[S.autoeval[k]].toLowerCase()}` : ''}.</p><p class="petit">${esc(v.suite)}</p></div>`;
  }).join('')}</div>`;
}

// Dictée : alignement mot à mot (plus longue sous-suite commune)
export function comparer(attendu, dit) {
  const a = attendu.match(/[\p{L}\p{N}]+/gu), b = dit.match(/[\p{L}\p{N}]+/gu) || [], bas = s => s.toLowerCase();
  const m = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) m[i][j] = bas(a[i]) === bas(b[j]) ? 1 + m[i + 1][j + 1] : Math.max(m[i + 1][j], m[i][j + 1]);
  const ok = new Set(); let i = 0, j = 0;
  while (i < a.length && j < b.length) { if (bas(a[i]) === bas(b[j])) { ok.add(i); i++; j++; } else if (m[i + 1][j] >= m[i][j + 1]) i++; else j++; }
  let n = 0;
  return { taux: ok.size / Math.max(a.length, b.length), html: attendu.replace(/[\p{L}\p{N}]+/gu, w => ok.has(n++) ? w : `<mark>${w}</mark>`) };
}

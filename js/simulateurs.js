// Simulateurs de bureau : téléphone, chat, fiches, chasse aux erreurs, planning, segments, budget, candidatures.
import { S, garder, jour, enLettres } from './store.js';
import { $, $$, esc, brut, riche, norm, melanger, nombres, dire, estFormule, memeFormule } from './outils.js';
import { dessin } from './dessins.js';
import { ROLES, promptRole, blocIA } from './tutrice.js';
import { verdict, documents, boutonsVoix, brancherVoix } from './communs.js';

// Une réponse libre est acceptée si elle contient l'une des réponses attendues, en mots entiers
const contient = (val, r) => {
  if (r.some(estFormule)) return memeFormule(val, r);
  const v = norm(val), chiffres = val.replace(/\D/g, '');
  return r.some(x => /^[\d\s]{8,}$/.test(x) ? chiffres === x.replace(/\D/g, '') : ` ${v} `.includes(` ${norm(x)} `));
};
// Champs à remplir : { l, r:[…] } texte, { l, n:188, tol, u } nombre, { l, o:[bonne, …] } liste. Deux essais.
function formulaire(el, champs, bouton, fin) {
  const listes = champs.map(c => c.o && melanger(c.o));
  el.innerHTML = `<form class="ecran">${champs.map((c, i) => `<div><label for="f${i}">${esc(c.l)}</label><div class="saisie">${c.o ? `<select id="f${i}"><option value="">Choisir…</option>${listes[i].map(o => `<option>${esc(o)}</option>`).join('')}</select>` : `<input id="f${i}" autocomplete="off">`}${c.u ? `<span>${esc(c.u)}</span>` : ''}</div><div class="avis"></div></div>`).join('')}<button class="btn">${bouton}</button><p class="souci" role="status"></p></form>`;
  let essais = 0;
  $('form', el).onsubmit = ev => {
    ev.preventDefault();
    const z = champs.map((_, i) => $(`#f${i}`, el));
    if (z.some(x => !x.value.trim())) { $('.souci', el).textContent = 'Remplissez toutes les cases.'; return; }
    essais++; let faux = 0;
    champs.forEach((c, i) => {
      if (z[i].disabled) return;
      const v = z[i].value;
      const ok = c.o ? norm(v) === norm(c.o[0]) : c.n !== undefined ? nombres(v).some(x => Math.abs(x - c.n) <= (c.tol ?? 0.01)) : contient(v, c.r);
      if (!ok) faux++;
      const attendu = c.o ? c.o[0] : c.n !== undefined ? `${String(c.n).replace('.', ',')}${c.u ? ' ' + c.u : ''}` : c.r[0];
      $$('.avis', el)[i].innerHTML = ok ? verdict(true, c.e || '') : verdict(false, essais > 1 ? `Réponse : ${attendu}. ${c.e || ''}` : 'Vérifiez dans vos notes ou dans le document.');
      if (ok || essais > 1) z[i].disabled = true;
    });
    if (!faux || essais > 1) { $('form > .btn', el).disabled = true; $('.souci', el).textContent = ''; fin(z.map(x => x.value)); }
    else $('.souci', el).textContent = `${faux} case${faux > 1 ? 's' : ''} à revoir. Encore un essai.`;
  };
}

export const SIM = {
  // Téléphone ou chat (e.chat) : l'interlocuteur parle, on choisit la meilleure réponse
  appel(el, e, ctx) {
    const chat = !!e.chat, fil = []; let premier = 0;
    el.innerHTML = `${e.intro ? `<p>${riche(e.intro)}</p>` : ''}<div class="ligne ${chat ? 'chat' : ''}"><div class="combine sonne">${dessin(chat || e.reunion ? 'bulle' : 'telephone')}<div><p>${chat ? 'Nouveau message' : e.reunion ? 'Réunion en ligne' : e.sortant ? 'Vous appelez' : 'Appel entrant'}</p><b>${esc(e.qui)}</b></div><button class="btn">${chat ? 'Ouvrir' : e.reunion ? 'Rejoindre' : e.sortant ? 'Appeler' : 'Décrocher'}</button></div></div>
      <ol class="fil" aria-label="Conversation"></ol><div class="zone"></div>${e.fiche ? '<label for="bloc" class="petit">Votre bloc-notes : vous en aurez besoin à la fin</label><textarea id="bloc" rows="3" class="ecrire"></textarea>' : ''}`;
    const z = $('.zone', el), debit = (e.debit || 0.92);
    const ecrire = (moi, t) => { fil.push(`${moi ? 'Moi' : e.qui.split(',')[0]} : ${t}`); $('.fil', el).insertAdjacentHTML('beforeend', `<li class="${moi ? 'moi' : ''}"><p>${esc(t)}</p></li>`); };
    const tour = k => {
      const t = e.tours[k]; if (!t) return fin();
      if (chat && t.dit) ecrire(false, t.dit);
      z.innerHTML = `${t.dit && !chat ? `${boutonsVoix()}<details><summary>Lire ce qui est dit</summary><p>${esc(t.dit)}</p></details>` : ''}<p class="consigne">${t.dit ? (chat ? 'Que répondez-vous ?' : 'Répondez d’abord à voix haute, puis choisissez la meilleure réponse.') : (chat ? 'Vous écrivez en premier.' : 'Vous parlez en premier.')}</p><div class="choix">${melanger(t.o.map((o, i) => [o, i])).map(([o, i]) => `<button type="button" data-n="${i}">${esc(o)}</button>`).join('')}</div><div role="status"></div>`;
      if (t.dit && !chat) { brancherVoix(z, () => t.dit, debit, e.ton); dire(t.dit, debit, e.ton); }
      let rate = false;
      $$('.choix button', z).forEach(b => b.onclick = () => {
        if (b.dataset.n !== '0') { rate = true; b.disabled = true; b.classList.add('faux'); $('[role=status]', z).innerHTML = verdict(false, 'Imaginez la réaction de l’autre personne, puis essayez une autre réponse.'); return; }
        if (!rate) premier++;
        if (t.dit && !chat) ecrire(false, t.dit);
        ecrire(true, t.o[0]);
        z.innerHTML = `${verdict(true, t.e)}<button class="btn suite">${k + 1 < e.tours.length ? 'Continuer' : chat ? 'Terminer' : 'Raccrocher'}</button>`;
        $('.suite', z).onclick = () => tour(k + 1); $('.suite', z).focus({ preventScroll: true });
      });
    };
    const fin = () => {
      dire('');
      const bravo = `<p class="bravo">${premier} bonne${premier > 1 ? 's' : ''} réponse${premier > 1 ? 's' : ''} sur ${e.tours.length} du premier coup.</p>`;
      const ranger = notes => {
        if (e.travail) { const txt = `${notes ? notes + '\n\n' : ''}${fil.join('\n')}`; S.travaux[e.travail] = { nom: e.nom, module: ctx.module.id, v1: txt, v2: txt, date: jour() }; garder(); }
        ctx.ok(true);
      };
      if (!e.fiche) { z.innerHTML = bravo; return ranger(''); }
      z.innerHTML = `${bravo}<h3>Votre compte rendu</h3><p>Remplissez la fiche avec vos notes, sans relire la conversation.</p><div class="cr"></div>`;
      $('.fil', el).hidden = true;
      formulaire($('.cr', z), e.fiche, 'Vérifier la fiche', vals => { $('.fil', el).hidden = false; ranger(e.fiche.map((c, i) => `${c.l} : ${vals[i]}`).join('\n')); });
    };
    $('.combine .btn', el).onclick = ev => { ev.target.remove(); $('.combine', el).classList.remove('sonne'); tour(0); };
  },

  // Écran de logiciel : lire un document, saisir les bonnes informations
  fiche(el, e, ctx) {
    el.innerHTML = `<p>${riche(e.consigne)}</p>${documents(e)}<div class="logiciel"><p class="barre">${esc(e.ecran)}</p><div class="zone"></div></div>`;
    formulaire($('.zone', el), e.champs, e.bouton || 'Enregistrer', () => ctx.ok(true));
  },

  // Texte avec {{faux|juste|explication}} : toucher les erreurs
  erreurs(el, e, ctx) {
    const err = []; let id = 0, bruits = 0;
    const mot = (t, k) => t.split(/(\s+)/).map(m => /\S/.test(m) ? `<button type="button" ${k === undefined ? '' : `data-k="${k}"`}>${esc(m)}</button>` : ' ').join('');
    const corps = e.texte.split('\n\n').map(p => `<p>${p.split(/(\{\{.+?\}\})/).map(s => { const m = s.match(/^\{\{(.+?)\|(.+?)\|(.+?)\}\}$/); if (!m) return mot(s); err.push(m.slice(1)); return mot(m[1], id++); }).join('')}</p>`).join('');
    el.innerHTML = `<p>${riche(e.consigne)}</p>${documents(e)}<div class="chasse">${corps}</div><p class="bravo" role="status">0 erreur trouvée sur ${err.length}</p><ul class="trouvees"></ul><button class="btn clair montrer">Montrer le reste</button>`;
    const vus = new Set();
    const trouver = (k, aide) => {
      if (vus.has(k)) return; vus.add(k);
      $$(`[data-k="${k}"]`, el).forEach(b => b.classList.add(aide ? 'aide' : 'ok'));
      $('.trouvees', el).insertAdjacentHTML('beforeend', `<li><del>${esc(err[k][0])}</del> <ins>${esc(err[k][1])}</ins><small>${esc(err[k][2])}</small></li>`);
      $('.bravo', el).textContent = `${vus.size} erreur${vus.size > 1 ? 's' : ''} sur ${err.length}`;
      if (vus.size === err.length) { $('.montrer', el).hidden = true; ctx.ok(true); }
    };
    $('.chasse', el).onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.k !== undefined) return trouver(+b.dataset.k);
      bruits++; b.classList.add('non'); setTimeout(() => b.classList.remove('non'), 700);
      $('.bravo', el).textContent = `Rien à corriger ici. ${vus.size} sur ${err.length}${bruits > 5 ? '. Relisez lentement : chiffres, dates, noms, accords.' : ''}`;
    };
    $('.montrer', el).onclick = () => err.forEach((_, k) => trouver(k, true));
  },

  // Agenda : placer des tâches (durée d) dans des créneaux (capacité cap)
  planning(el, e, ctx) {
    let essais = 0;
    el.innerHTML = `<p>${riche(e.consigne)}</p>${documents(e)}<div class="creneaux">${e.cases.map(c => `<div><b>${esc(c.n)}</b><span></span><i><u></u></i></div>`).join('')}</div><form class="tri">${e.taches.map((t, i) => `<fieldset><legend>${riche(t.t)} <span class="petit">(${esc(String(t.d).replace('.', ','))} h)</span></legend><div class="cases">${e.cases.map((c, k) => `<label><input type="radio" name="p${i}" value="${k}"><span>${esc(c.n)}</span></label>`).join('')}</div><div class="avis"></div></fieldset>`).join('')}<button class="btn">Vérifier mon planning</button><p class="souci" role="status"></p></form>`;
    const lire = () => e.taches.map((_, i) => $(`input[name=p${i}]:checked`, el)?.value).map(v => v === undefined ? -1 : +v);
    const charge = v => e.cases.map((_, k) => e.taches.reduce((s, t, i) => s + (v[i] === k ? t.d : 0), 0));
    const maj = () => charge(lire()).forEach((h, k) => { const d = $$('.creneaux > div', el)[k], c = e.cases[k].cap; $('span', d).textContent = `${String(h).replace('.', ',')} h sur ${String(c).replace('.', ',')}`; $('u', d).style.width = `${Math.min(100, h / c * 100)}%`; d.classList.toggle('trop', h > c); });
    $('form', el).onchange = maj; maj();
    $('form', el).onsubmit = ev => {
      ev.preventDefault(); const v = lire(), s = $('.souci', el);
      if (v.includes(-1)) { s.textContent = 'Placez d’abord toutes les tâches.'; return; }
      essais++;
      const trop = charge(v).findIndex((h, k) => h > e.cases[k].cap), mal = e.taches.filter((t, i) => !t.ok.includes(v[i])).length, fini = (trop < 0 && !mal) || essais > 2;
      e.taches.forEach((t, i) => { const ok = t.ok.includes(v[i]); $$('.avis', el)[i].innerHTML = ok && !fini ? '' : verdict(ok, ok || fini ? `${ok ? '' : `Plutôt : ${t.ok.map(k => e.cases[k].n).join(' ou ')}. `}${t.e}` : 'Relisez les contraintes de cette tâche.'); });
      s.textContent = trop >= 0 ? `${e.cases[trop].n} est trop chargé. Déplacez une tâche moins urgente.` : mal && !fini ? `${mal} tâche${mal > 1 ? 's' : ''} à déplacer.` : '';
      if (fini) { $$('input', el).forEach(x => x.disabled = true); $('form > .btn', el).disabled = true; ctx.ok(true); }
    };
  },

  // Fichier clients : combiner des filtres pour obtenir la bonne liste
  segment(el, e, ctx) {
    const OPS = { '=': 'est', '!=': 'n’est pas', '>=': 'au moins', '<=': 'au plus' };
    const garde = (l, f) => { const a = l[f.c], b = f.v; if (f.op === '=') return norm(a) === norm(b); if (f.op === '!=') return norm(a) !== norm(b); return f.op === '>=' ? +a >= +b : +a <= +b; };
    const choisir = fs => e.lignes.filter(l => fs.every(f => garde(l, f)));
    let filtres = [], essais = 0;
    el.innerHTML = `<p>${riche(e.consigne)}</p>${documents(e)}<aside class="postit"><p><strong>Objectif.</strong> ${riche(e.objectif)}</p></aside><div class="filtres"></div><button class="btn clair plus">Ajouter un filtre</button><p class="bravo compte"></p><div class="defile" tabindex="0" role="region" aria-label="Clients"></div><button class="btn verif">Valider ce segment</button><div class="avis" role="status"></div>`;
    const table = () => {
      const l = choisir(filtres.filter(f => f.v !== '')); $('.compte', el).textContent = `${l.length} ligne${l.length > 1 ? 's' : ''} sur ${e.lignes.length}`;
      $('.defile', el).innerHTML = `<table><thead><tr>${e.colonnes.map(c => `<th>${esc(c.n)}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((x, i) => `<td${e.colonnes[i].num ? ' class="n"' : ''}>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    };
    const peindre = () => {
      $('.filtres', el).innerHTML = filtres.map((f, i) => { const c = e.colonnes[f.c]; return `<div data-i="${i}"><select aria-label="Colonne" data-k="c">${e.colonnes.map((x, k) => `<option value="${k}" ${k === f.c ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select><select aria-label="Condition" data-k="op">${Object.entries(OPS).filter(([o]) => c.num || o[0] !== '>' && o[0] !== '<').map(([o, t]) => `<option value="${o}" ${o === f.op ? 'selected' : ''}>${t}</option>`).join('')}</select>${c.num ? `<input type="number" aria-label="Valeur" data-k="v" value="${brut(f.v)}">` : `<select aria-label="Valeur" data-k="v"><option value="">Choisir…</option>${[...new Set(e.lignes.map(l => l[f.c]))].sort().map(v => `<option ${v === f.v ? 'selected' : ''}>${brut(v)}</option>`).join('')}</select>`}<button class="btn clair moins">Retirer</button></div>`; }).join('');
      table();
    };
    $('.plus', el).onclick = () => { if (filtres.length < 5) { filtres.push({ c: 0, op: '=', v: '' }); peindre(); } };
    $('.filtres', el).oninput = ev => { const f = filtres[ev.target.closest('[data-i]').dataset.i], k = ev.target.dataset.k; if (k === 'c') { f.c = +ev.target.value; f.op = e.colonnes[f.c].num ? '>=' : '='; f.v = ''; return peindre(); } f[k] = ev.target.value; table(); };
    $('.filtres', el).onclick = ev => { if (ev.target.matches('.moins')) { filtres.splice(ev.target.closest('[data-i]').dataset.i, 1); peindre(); } };
    $('.verif', el).onclick = () => {
      const a = choisir(filtres.filter(f => f.v !== '')), b = choisir(e.solution), ok = a.length === b.length && a.every(x => b.includes(x)); essais++;
      const trop = a.filter(x => !b.includes(x)).length, manque = b.filter(x => !a.includes(x)).length;
      if (ok || essais > 3) {
        if (!ok) { filtres = e.solution.map(f => ({ ...f })); peindre(); }
        $('.avis', el).innerHTML = verdict(ok, `${ok ? '' : 'Voici les filtres attendus. '}${e.e}`); $$('button,select,input', el).forEach(x => x.disabled = true); ctx.ok(true);
      } else $('.avis', el).innerHTML = verdict(false, `${trop ? `${trop} ligne${trop > 1 ? 's' : ''} en trop. ` : ''}${manque ? `${manque} ligne${manque > 1 ? 's' : ''} oubliée${manque > 1 ? 's' : ''}. ` : ''}Relisez l’objectif, critère par critère.`);
    };
    peindre();
  },

  // Répartir un budget : chaque levier rapporte de moins en moins (k × racine du montant)
  budget(el, e, ctx) {
    const pas = e.pas || e.total / 20;
    el.innerHTML = `<p>${riche(e.consigne)}</p>${documents(e)}<div class="leviers">${e.leviers.map((l, i) => `<div><label for="b${i}">${esc(l.n)}</label><p class="petit">${esc(l.note)}</p><input id="b${i}" type="range" min="0" max="${e.total}" step="${pas}" value="0"><output></output></div>`).join('')}</div><p class="bravo" role="status"></p><button class="btn">Valider mon budget</button><div class="avis" role="status"></div>`;
    let essais = 0;
    const v = () => e.leviers.map((_, i) => +$(`#b${i}`, el).value), eff = (x, i) => e.leviers[i].k * Math.sqrt(x);
    const maj = () => { const x = v(), t = x.reduce((a, b) => a + b, 0), r = Math.floor(x.reduce((a, b, i) => a + eff(b, i), 0)); x.forEach((b, i) => { $$('output', el)[i].textContent = `${b} €, soit environ ${Math.round(eff(b, i))} ${e.resultat}`; }); $('.bravo', el).textContent = `${t} € sur ${e.total} €. Résultat estimé : ${r} ${e.resultat}, objectif ${e.objectif}.`; $('.bravo', el).classList.toggle('souci', t > e.total); return [t, r]; };
    el.oninput = maj; maj();
    $('.btn', el).onclick = () => {
      const [t, r] = maj(), ok = t <= e.total && r >= e.objectif; essais++;
      if (ok || essais > 4) { $('.avis', el).innerHTML = verdict(ok, e.e); $$('input,.btn', el).forEach(x => x.disabled = true); ctx.ok(true); }
      else $('.avis', el).innerHTML = verdict(false, t > e.total ? 'Vous dépassez le budget.' : 'L’objectif n’est pas atteint. Observez ce que rapportent les 100 premiers euros de chaque levier, puis les suivants.');
    };
  },

  // Dialogue dans l'IA, avec bilan facultatif rapporté dans la plateforme
  jeu(el, e, ctx) {
    el.innerHTML = '<p>Parlez avec votre IA à la voix si elle le permet, sinon à l’écrit. Écrivez FIN pour recevoir votre bilan.</p><div class="ia"></div><button class="btn clair fini">J’ai terminé le dialogue</button>';
    const clore = () => { S.attente = S.attente.filter(a => a !== e.id); garder(); };
    blocIA($('.ia', el), { prompt: promptRole(ROLES.find(r => r.id === 'jeu'), e.situation), titre: e.titre, sansRetour: true, surRetour: () => { clore(); ctx.ok(true); } });
    $('.fini', el).onclick = ev => { ev.target.disabled = true; clore(); ctx.ok(true); };
    ctx.plusTard(() => { if (!S.attente.includes(e.id)) S.attente.push(e.id); garder(); });
  },

  candidature(el, e, ctx) {
    el.innerHTML = `<p>${riche(e.consigne)}</p><div class="cands"></div>`;
    editerCandidatures($('.cands', el), () => Object.values(S.candidatures).some(c => !c.retire && c.poste && c.entreprise) ? ctx.ok() : ctx.attendre('Notez au moins le poste et l’entreprise d’une offre.'));
    ctx.plusTard(() => { });
  }
};

const STATUTS = ['À préparer', 'Envoyée', 'Relancée', 'Entretien prévu', 'Refus', 'Acceptée'];
const CHAMPS = [['poste', 'Poste', 'Assistante commerciale bilingue espagnol'], ['entreprise', 'Entreprise et ville', ''], ['lien', 'Lien vers l’offre', 'https://…'], ['date', 'Date d’envoi', '']];
export function editerCandidatures(el, maj) {
  const sur = u => /^https?:\/\//i.test(u || '');
  const peindre = ouvert => {
    const l = Object.entries(S.candidatures).filter(([, c]) => !c.retire).reverse();
    el.innerHTML = `${l.map(([id, c]) => { const n = c.statut === 'Envoyée' && c.date ? Math.round((Date.now() - new Date(c.date + 'T12:00')) / 864e5) : 0; return `<details class="mail" data-id="${id}" ${id === ouvert ? 'open' : ''}><summary><b>${brut(c.poste) || 'Nouvelle offre'}</b><span>${[brut(c.entreprise), brut(c.statut)].filter(Boolean).join(', ')}${n >= 10 ? '. À relancer' : ''}</span></summary>
      ${CHAMPS.map(([k, n, ph]) => `<label for="${id}${k}">${n}</label><input id="${id}${k}" data-k="${k}" type="${k === 'date' ? 'date' : 'text'}" value="${brut(c[k])}" placeholder="${ph}">`).join('')}
      <label for="${id}st">Statut</label><select id="${id}st" data-k="statut">${STATUTS.map(s => `<option ${s === c.statut ? 'selected' : ''}>${s}</option>`).join('')}</select>
      <label for="${id}ai">Ce que l’offre demande et que j’ai déjà</label><textarea id="${id}ai" data-k="jai" rows="3">${brut(c.jai)}</textarea><label for="${id}mq">Ce qui me manque, et ma réponse en entretien</label><textarea id="${id}mq" data-k="manque" rows="3">${brut(c.manque)}</textarea>
      <p>${sur(c.lien) ? `<a href="${brut(c.lien)}" target="_blank" rel="noopener noreferrer">Voir l’offre</a> ` : ''}<button class="btn clair retirer">Retirer cette offre</button></p></details>`; }).join('') || '<p>Aucune offre pour le moment.</p>'}<button class="btn ajout">Ajouter une offre</button>`;
    $('.ajout', el).onclick = () => { const id = 'o' + Date.now().toString(36); S.candidatures[id] = { statut: STATUTS[0], maj: new Date().toISOString() }; garder(); peindre(id); $(`#${id}poste`, el).focus(); };
    maj?.();
  };
  el.oninput = ev => { const id = ev.target.closest('[data-id]')?.dataset.id; if (!id) return; Object.assign(S.candidatures[id], { [ev.target.dataset.k]: ev.target.value, maj: new Date().toISOString() }); garder(); maj?.(); };
  el.onclick = ev => { if (ev.target.matches('.retirer') && confirm('Retirer cette offre de votre liste ?')) { const id = ev.target.closest('[data-id]').dataset.id; S.candidatures[id] = { retire: true, maj: new Date().toISOString() }; garder(); peindre(); } };
  peindre();
}

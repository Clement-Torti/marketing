// Messagerie et agenda, sur le modèle d'Outlook (nouvelle version et version web)
// État : voir outlook-donnees.js. Toute boîte partielle ({ messages, evenements, agendas… }) est complétée par normaliser().
import { esc, racine, glisser, sansAccent } from './base.js';
import { i, ic, attr, avatar } from './outlook-icones.js';
import { normaliser, depart, plus, initiales, nomDe } from './outlook-donnees.js';
import { courrier } from './outlook-courrier.js';
import { calendrier } from './outlook-calendrier.js';
import { autres } from './outlook-autres.js';
import { tutoriels } from './outlook-tutoriels.js';
import { missions } from './outlook-missions.js';

async function monter(el, donnees, { change }) {
  const app = await racine(el, 'outlook'), S = normaliser(donnees), U = S.ui, t0 = Date.now();
  app.innerHTML = '<div class="fond"></div><div class="menus"></div><div class="toast" role="status" hidden></div>';
  const fond = app.querySelector('.fond'), menus = app.querySelector('.menus'), toast = app.querySelector('.toast'); let vif = true, tm;
  const K = {
    S, app, avant: null, vif: () => vif, peindre, maintenant: () => plus(S.maintenant, Math.floor((Date.now() - t0) / 60000)),
    dialogue(d) { U.dialogue = d; }, fermerMenu() { menus.textContent = ''; },
    toast(t, annulable) { toast.innerHTML = `<span>${esc(t)}</span>${annulable ? `<button type="button" ${attr('annuler')}>Annuler</button>` : ''}`; toast.hidden = false; clearTimeout(tm); tm = setTimeout(() => { toast.hidden = true; }, annulable ? 5000 : 2800); },
    liste: c => c === 'req' || c === 'opt' ? U.evt?.[c] || [] : M.brouillon()?.[c] || [], piece: () => M.brouillon(),
    // Un nom tapé en entier ou une adresse complète devient un destinataire
    valider() { for (const x of app.querySelectorAll('[data-f=dest]')) { const a = resoudre(x.value); if (a) { ajouter(x.dataset.cle, a); x.value = ''; } } },
    vueDest: (...a) => M.vueDest(...a)
  };
  const M = courrier(K), Cal = calendrier(K), Au = autres(K, M);
  const commun = {
    indispo: () => { K.toast('Non disponible dans la simulation'); return false; }, fermerdlg: v => { K.dialogue(null); U.plan = null; return v === 'objet' ? '[data-f=objet]' : ''; },
    module: v => { U.module = v; U.ruban = v === 'courrier' && U.compo ? 'message' : 'accueil'; U.apercuEvt = null; Cal.fermer(); U.recherche = ''; }, ruban: v => { U.ruban = v; },
    adddest: v => { const [c, a] = v.split('|'); ajouter(c, a); return U.dialogue ? '' : `[data-cle=${c}]`; }, otedest: v => { const [c, a] = v.split('|'), l = K.liste(c), k = l.indexOf(a); if (k >= 0) l.splice(k, 1); return `[data-cle=${c}]`; },
    chde: v => { chercher(`de:"${v}"`); }, chtout: v => { chercher(v); }, chmsg: v => { U.recherche = ''; U.module = 'courrier'; const m = M.msg(v); U.dossier = m.dossier; U.onglet = m.autre ? 'autre' : 'prio'; M.ouvrir(v); }, notifs: () => { K.toast('Aucune nouvelle notification'); return false; }
  };
  const A = { ...M.A, ...Cal.A, ...Au.A, ...commun }, F = { ...M.F, ...Cal.F, ...Au.F }, FORM = { ...M.FORM, ...Au.FORM };

  function chercher(q) { U.module = 'courrier'; U.recherche = q.trim(); U.filtre = ''; U.partout = false; U.ouvert = null; U.compo = null; U.coche = []; U.ruban = 'accueil'; }
  const resoudre = t => { t = t.trim().replace(/[;,]$/, ''); if (!t) return ''; const c = S.contacts.filter(x => sansAccent(x.n) === sansAccent(t) || x.a === t.toLowerCase()); return c.length === 1 ? c[0].a : M.ADRESSE.test(t) ? t.toLowerCase() : ''; };
  function ajouter(cle, a) { const l = K.liste(cle); if (a !== S.moi.a && !l.includes(a)) { l.push(a); if (U.evt && !U.evt.teamsVu) U.evt.teams = true; } U.erreur = ''; for (const x of app.querySelectorAll(`[data-f=dest][data-cle=${cle}]`)) x.value = ''; }
  const propositions = q => { q = sansAccent(q); return q ? S.contacts.filter(c => [c.n, c.a, c.s || ''].some(x => sansAccent(x).split(/[ .@,-]/).concat(sansAccent(x)).some(y => y.startsWith(q)))).slice(0, 6) : []; };
  function proposer(x) {
    const z = x.closest('.champ').querySelector('.sug'), l = propositions(x.value.trim()), b = x.closest('.champ').getBoundingClientRect(); z.hidden = !x.value.trim(); z.style.left = `${x.getBoundingClientRect().left - b.left}px`;
    z.innerHTML = l.map((c, k) => `<button type="button" class="${k ? '' : 'on'}" data-prop="${esc(c.a)}" ${attr('adddest', x.dataset.cle + '|' + c.a)}>${avatar(c.n, initiales(c.n))}<span><b>${esc(c.n)}</b><small>${esc(c.a)}</small></span></button>`).join('') || (M.ADRESSE.test(x.value.trim()) ? `<button type="button" class="on" ${attr('adddest', x.dataset.cle + '|' + x.value.trim().toLowerCase())}>${i('courrier')}<span>Utiliser cette adresse : ${esc(x.value.trim())}</span></button>` : '<p>Aucun résultat dans les contacts. Tapez l’adresse complète.</p>');
  }
  function proposerRech(x) {
    const z = app.querySelector('.sugr'), q = x.value.trim(); z.hidden = !q; if (!q) return; const av = U.recherche, op = U.partout, fl = U.filtre; U.recherche = q; U.partout = false; U.filtre = ''; const l = M.visibles().slice(0, 3); U.recherche = av; U.partout = op; U.filtre = fl;
    z.innerHTML = `<button type="button" ${attr('chtout', q)}>${i('loupe')}<span>Rechercher « ${esc(q)} »</span></button>${propositions(q).slice(0, 3).map(c => `<button type="button" ${attr('chde', c.n)}>${avatar(c.n, initiales(c.n))}<span><b>${esc(c.n)}</b><small>Messages de cette personne</small></span></button>`).join('')}${l.map(m => `<button type="button" ${attr('chmsg', m.id)}>${i('courrier')}<span><b>${esc(m.objet)}</b><small>${esc(nomDe(S, m.de))}</small></span></button>`).join('')}`;
  }

  // ----- Peindre : on refait l'écran en gardant le défilement et le focus -----
  const DEFIL = ['.msgs', '.lecture', '.dossiers', '.sem', '.pan', '.fics', '.gens', '.assist'];
  const cleDe = x => !x || x === app ? '' : x.dataset?.f ? `[data-f="${x.dataset.f}"]${x.dataset.cle ? `[data-cle="${x.dataset.cle}"]` : ''}${x.dataset.k ? `[data-k="${x.dataset.k}"]` : ''}` : x.dataset?.id ? `[data-id="${x.dataset.id}"]` : x.dataset?.a ? `[data-a="${x.dataset.a}"]${x.dataset.v != null ? `[data-v="${CSS.escape(x.dataset.v)}"]` : ''}` : '';
  let cle = '';
  function peindre(focus) {
    if (!vif) return; const actif = app.getRootNode().activeElement, vers = focus || cleDe(actif), sel = !focus && actif?.matches?.('input:not([type]),input[type=search],textarea') ? [actif.selectionStart, actif.selectionEnd, actif.value] : null;
    const cette = [U.module, U.dossier, U.ouvert, U.compo, U.vueCal, U.reglages, U.recherche].join(), d = DEFIL.map(s => app.querySelector(s)?.scrollTop); menus.textContent = ''; const saisis = [...app.querySelectorAll('[data-f=dest]')].filter(x => x.value).map(x => [x.dataset.cle, x.value]);
    const enc = { courrier: () => M.vue(), calendrier: () => Cal.vue(), contacts: () => Au.vueContacts(), taches: () => Au.vueTaches() }[U.module]();
    const rub = U.module === 'courrier' ? M.ruban() : U.ruban === 'affichage' ? Cal.rubanAffichage() : U.ruban === 'aide' ? M.ruban() : U.module === 'calendrier' ? Cal.ruban() : Au.rubans[U.module]();
    const ong = U.module === 'courrier' ? M.onglets() : [['accueil', 'Accueil'], ['affichage', 'Affichage'], ['aide', 'Aide']], D = U.dialogue;
    fond.innerHTML = `<header class="haut">${ic('gaufre', 'Lanceur d’applications', 'indispo')}<b>Outlook</b><form class="rech" data-form="rech" role="search">${i('loupe', 18)}<input type="text" data-f="rech" value="${esc(U.recherche)}" placeholder="Rechercher" aria-label="Rechercher" autocomplete="off">${U.recherche ? ic('croix', 'Quitter la recherche', 'effacerrech') : ''}<div class="sugr" hidden></div></form><span class="dh">${ic('teams', 'Réunion', 'indispo')}${ic('cloche', 'Notifications', 'notifs')}${ic('roue', 'Paramètres', 'reglages', 'liste')}${avatar(S.moi.n, initiales(S.moi.n))}</span></header>
      <div class="corpsapp"><nav class="rail" aria-label="Applications">${[['courrier', 'Courrier'], ['calendrier', 'Calendrier'], ['contacts', 'Contacts'], ['taches', 'To Do (tâches)']].map(([k, l]) => ic(k, l, 'module', k, U.module === k ? 'on' : '')).join('')}<hr>${ic('applis', 'Plus d’applications', 'indispo')}</nav>
      <div class="main"><div class="tabs" role="tablist">${ic('burger', 'Afficher ou masquer le volet de navigation', 'volet')}${ong.map(([k, l]) => `<button type="button" role="tab" aria-selected="${U.ruban === k}" class="${U.ruban === k ? 'on' : ''}" ${attr('ruban', k)}>${l}</button>`).join('')}</div><div class="ruban" role="toolbar" aria-label="Ruban">${rub}</div>${U.module === 'courrier' ? Au.bandeau() + M.recherche() : ''}
      <div class="zone ${U.module} ${U.densite} ${U.module === 'courrier' ? 'l-' + U.lecture : ''}">${enc}</div></div></div><div class="evt-zone">${U.module === 'calendrier' ? Cal.dessus() : ''}</div>${U.reglages ? Au.vueReglages() : ''}
      ${D ? `<div class="voile dlg">${D.k === 'confirmer' ? `<div class="fen pt" role="alertdialog" aria-label="${D.titre}"><header><b>${D.titre}</b></header><p>${D.texte}</p><footer>${D.b.map(([l, a, v], k) => `<button type="button" class="${k ? 'b' : 'fort'}" ${attr(a, v)}>${l}</button>`).join('')}</footer></div>` : M.FEN[D.k](D)}</div>` : ''}`;
    DEFIL.forEach((s, k) => { const x = app.querySelector(s); if (x && d[k] != null && (cette === cle || !['.msgs', '.lecture'].includes(s) || s === '.msgs' && cle.split(',')[1] === U.dossier)) x.scrollTop = d[k]; });
    if (d[3] == null) { const s = app.querySelector('.sem'); if (s) s.scrollTop = 48 * 7.9; } cle = cette;
    for (const p of app.querySelectorAll('[data-pos]')) { const [x, y] = p.dataset.pos.split(',').map(Number), W = app.clientWidth, Ht = app.clientHeight; p.style.left = `${Math.max(8, x + p.offsetWidth + 30 > W ? Math.min(x - p.offsetWidth - 24, W - p.offsetWidth - 8) : x + 24)}px`; p.style.top = `${Math.max(8, Math.min(y - 60, Ht - p.offsetHeight - 8))}px`; }
    for (const [c, t] of saisis) { const x = app.querySelector(`[data-f=dest][data-cle=${c}]`); if (x) x.value = t; }
    if (vers) { const x = [...app.querySelectorAll(vers)].find(z => z.getClientRects().length); x?.focus({ preventScroll: true }); if (sel && x?.value === sel[2]) try { x.setSelectionRange(sel[0], sel[1]); } catch { /* champ sans curseur */ } else if (focus && x?.matches('input,textarea')) try { x.setSelectionRange(x.value.length, x.value.length); } catch { /* idem */ } }
    change();
  }

  // ----- Menus -----
  function ouvrirMenu(nom, v, r, sous) {
    const h = M.MENUS[nom]?.(v); if (!h) return; const a = app.getBoundingClientRect(), m = document.createElement('div');
    if (sous) menus.querySelector('.sous')?.remove(); else menus.textContent = '';
    m.className = `menu ${sous ? 'sous' : ''}`; m.setAttribute('role', 'menu'); m.dataset.nom = nom; m.innerHTML = h; menus.append(m);
    let x = (sous ? r.right - 4 : r.left) - a.left, y = (sous ? r.top - 6 : r.bottom + 3) - a.top; if (x + m.offsetWidth > app.clientWidth - 6) x = sous ? r.left - a.left - m.offsetWidth + 4 : app.clientWidth - m.offsetWidth - 6; y = Math.max(6, Math.min(y, app.clientHeight - m.offsetHeight - 6));
    m.style.left = `${x}px`; m.style.top = `${y}px`; change();
  }
  const agir = (b, ev) => { const { a, v } = b.dataset; toastPeut(a); const r = A[a]?.(v, b, ev); if (r !== false) peindre(typeof r === 'string' ? r : ''); else K.fermerMenu(); };
  const toastPeut = a => { if (a !== 'annuler') return; toast.hidden = true; };

  app.addEventListener('mousedown', e => { if (e.target.closest('[data-cmd],.sug,.sugr')) e.preventDefault(); });
  app.addEventListener('click', e => {
    const x = e.target, b = x.closest('[data-a],[data-m],[data-sm],[data-cmd]'), co = x.closest('[data-coche]');
    if (co) { U.coche = co.checked ? [...U.coche, co.dataset.coche] : U.coche.filter(z => z !== co.dataset.coche); return peindre(); }
    if (x.closest('.texte a')) { e.preventDefault(); return K.toast('Les liens ne s’ouvrent pas dans la simulation'); }
    if (b?.disabled) return;
    if (b?.dataset.cmd) { const c = app.querySelector('.corps'); if (!c) return; if (app.getRootNode().activeElement !== c) c.focus(); document.execCommand('styleWithCSS', false, true); document.execCommand(b.dataset.cmd, false, b.dataset.v || null); F.corps('', c); return change(); }
    if (b?.dataset.sm) return ouvrirMenu(b.dataset.sm, b.dataset.v, b.getBoundingClientRect(), true);
    if (b?.dataset.m) { const deja = menus.querySelector('.menu')?.dataset.nom === b.dataset.m; if (deja) return K.fermerMenu(); return ouvrirMenu(b.dataset.m, b.dataset.v, b.getBoundingClientRect()); }
    K.fermerMenu(); if (!x.closest('.rech')) { const s = app.querySelector('.sugr'); if (s) s.hidden = true; }
    if (b) return agir(b, e);
    const m = x.closest('.msg[data-id]'), v = x.closest('[data-voir]');
    if (m) { if (e.ctrlKey || e.metaKey) { U.coche = U.coche.includes(m.dataset.id) ? U.coche.filter(z => z !== m.dataset.id) : [...U.coche, m.dataset.id]; } else { U.coche = []; M.ouvrir(m.dataset.id); } return peindre(U.compo ? '.corps' : `[data-id="${m.dataset.id}"]`); }
    if (v) { M.A.voir(v.dataset.voir); peindre(); }
  });
  app.addEventListener('mouseover', e => { const b = e.target.closest('.menu:not(.sous) .mi'); if (!b) return; if (b.dataset.sm) { if (menus.querySelector('.sous')?.dataset.nom !== b.dataset.sm) ouvrirMenu(b.dataset.sm, b.dataset.v, b.getBoundingClientRect(), true); } else menus.querySelector('.sous')?.remove(); });
  app.addEventListener('contextmenu', e => { const m = e.target.closest('.msg[data-id]'), d = e.target.closest('.dos[data-dossier]'); if (e.target.closest('.corps,input,textarea')) return; e.preventDefault(); if (m || d) ouvrirMenu(m ? 'ctx' : 'dossier', m?.dataset.id || d.dataset.dossier, { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY }); });
  app.addEventListener('input', e => { const t = e.target, f = t.dataset.f; if (f === 'dest') { if (/[;,]$/.test(t.value)) { const a = resoudre(t.value) || propositions(t.value.slice(0, -1).trim())[0]?.a; if (a) { ajouter(t.dataset.cle, a); return peindre(`[data-cle=${t.dataset.cle}]`); } } return proposer(t); } if (f === 'rech') return proposerRech(t); if (F[f] && !t.matches('select,input[type=checkbox],input[type=radio],input[type=date],input[type=time]')) F[f](t.value, t); if (f === 'police' || f === 'taille') return; });
  app.addEventListener('change', e => { const t = e.target, f = t.dataset.f; if (f === 'police' || f === 'taille') { const c = app.querySelector('.corps'); c?.focus(); document.execCommand(f === 'police' ? 'fontName' : 'fontSize', false, t.value); if (c) F.corps('', c); return; } if (F[f] && t.matches('select,input[type=checkbox],input[type=radio],input[type=date],input[type=time]') && F[f](t.value, t) === true) peindre(); });
  app.addEventListener('focusout', e => { const t = e.target; if (t.dataset?.f !== 'dest') return; const dans = e.relatedTarget?.closest?.('.sug'); setTimeout(() => { if (!t.isConnected || dans) return; const z = t.closest('.champ').querySelector('.sug'); if (app.getRootNode().activeElement !== t) z.hidden = true; }, 160); });
  app.addEventListener('paste', e => { if (e.target.closest('.corps')) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); } });
  app.addEventListener('submit', e => { e.preventDefault(); const f = e.target.dataset.form; if (f === 'rech') { const q = app.querySelector('[data-f=rech]').value; if (q.trim()) chercher(q); else M.A.effacerrech(); return peindre(); } peindre(FORM[f]?.() || ''); });
  app.addEventListener('keydown', e => {
    const t = e.target, f = t.dataset?.f, champ = t.matches('input,textarea,select,[contenteditable]');
    if (f === 'dest') {
      const z = t.closest('.champ').querySelector('.sug'), l = z.hidden ? [] : [...z.querySelectorAll('button')], k = l.findIndex(b => b.classList.contains('on'));
      if (['ArrowDown', 'ArrowUp'].includes(e.key) && l.length) { e.preventDefault(); l[k]?.classList.remove('on'); l[(k + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].classList.add('on'); return; }
      if ((e.key === 'Enter' || e.key === 'Tab') && t.value.trim()) { e.preventDefault(); if (l[k]) l[k].click(); return; } if (e.key === 'Enter') { e.preventDefault(); return; }
      if (e.key === 'Backspace' && !t.value) { K.liste(t.dataset.cle).pop(); return peindre(`[data-cle=${t.dataset.cle}]`); } if (e.key === 'Escape' && !z.hidden) { z.hidden = true; e.stopPropagation(); return; }
    }
    if (e.key === 'Escape') { if (menus.firstChild) return K.fermerMenu(); if (U.dialogue) K.dialogue(null); else if (U.reglages) A.fermerregl(); else if (U.evt) A.eignorer(); else if (U.apercuEvt) U.apercuEvt = null; else if (U.nouveauDossier) U.nouveauDossier = false; else if (U.recherche) A.effacerrech(); else return; return peindre(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && U.compo && !U.dialogue) { e.preventDefault(); M.A.envoyer(); return peindre(); }
    if (e.ctrlKey && e.key.toLowerCase() === 'e') { e.preventDefault(); return app.querySelector('[data-f=rech]').focus(); }
    if (e.key === 'Enter' && !champ && t.matches('[role=option],[role=treeitem],.ev,.carte.ferme,.dos')) { e.preventDefault(); return t.click(); }
    if (champ || U.dialogue || U.reglages || U.module !== 'courrier') return;
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); A.annuler(); return peindre(); }
    if (e.ctrlKey && e.key.toLowerCase() === 'r') { e.preventDefault(); const r = e.shiftKey ? A.repondretous() : A.repondre(); return peindre(r || ''); }
    if (e.ctrlKey && (e.key === 'q' || e.key === 'u')) { e.preventDefault(); A.basculelu(); return peindre(); }
    if (e.key === 'Delete') { M.supprimer(M.cibles()); return peindre(); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const l = [...app.querySelectorAll('.msg[data-id]')], k = l.findIndex(x => x.dataset.id === U.ouvert), n = l[Math.max(0, Math.min(l.length - 1, k + (e.key === 'ArrowDown' ? 1 : -1)))]; if (n) { e.preventDefault(); n.click(); } }
  });
  glisser(app, {
    debut: e => { const m = e.target.closest('.msg[data-id]'); return m && !e.target.closest('button,input') && !U.dialogue ? { el: m, id: m.dataset.id } : null; },
    survol: (q, z) => { app.querySelectorAll('.ici').forEach(x => x.classList.remove('ici')); z?.closest('.dos[data-dossier]')?.classList.add('ici'); },
    fin: (q, z) => { const d = z?.closest('.dos[data-dossier]')?.dataset.dossier; if (d) { if (['brouillons', 'envoyes'].includes(d)) K.toast('Ce dossier n’accepte pas les messages reçus'); else M.deplacer(U.coche.includes(q.id) ? M.cibles() : M.cibles(q.id), d); } peindre(); }
  });
  Cal.brancher(); peindre();
  return { etat: () => S, detruire() { vif = false; clearTimeout(tm); } };
}

export default { id: 'outlook', nom: 'Outlook', donnees: depart, monter, tutoriels, missions };

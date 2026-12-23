// Plateforme d'e-mails et d'automatisation, sur le modèle de Brevo
import { ico, racine, glisser } from './base.js';
import { editeur } from './brevo-mail.js';
import { automate, etape, toutes } from './brevo-auto.js';
import { vues } from './brevo-vues.js';
import { depart, etat0 } from './brevo-donnees.js';
import { tutoriels } from './brevo-tutos.js';
import { missions } from './brevo-missions.js';

const NAV = [['accueil', 'Accueil', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'],
  ['', 'CRM', ['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M5 20a7 7 0 0 1 14 0'], [['contacts', 'Contacts'], ['listes', 'Listes'], ['segments', 'Segments'], ['entreprises', 'Entreprises'], ['transactions', 'Transactions'], ['taches', 'Tâches']]],
  ['', 'Marketing', 'M4 10v4l10 4V6zM14 9a3 3 0 0 1 0 6M6 15l1 5h3l-1-4', [['campagnes', 'Campagnes'], ['autos', 'Automatisations'], ['modeles', 'Modèles'], ['formulaires', 'Formulaires'], ['statistiques', 'Statistiques']]],
  ['transactionnel', 'Transactionnel', 'M4 7h12l-3-3M20 17H8l3 3'], ['conversations', 'Conversations', 'M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z']];
const PLEIN = ['campagne', 'modele', 'editeur', 'auto'], MERE = { campagne: 'campagnes', rapport: 'campagnes', import: 'contacts' };

async function monter(el, donnees, { change }) {
  const app = await racine(el, 'brevo'), S = Object.assign(etat0(), donnees);
  S.vue = { page: 'accueil', ...donnees.vue };
  let bulle = null, minuteur;
  const x = {
    app, S, change, get V() { return S.vue; },
    aller(page, plus = {}) { S.vue = { page, ...plus }; mail.neuf(); peindre(); }, peindre,
    dire(t, k = '') { app.querySelector('.toast')?.remove(); bulle = `<div class="toast ${k}" role="status"></div>`; app.insertAdjacentHTML('beforeend', bulle); app.lastElementChild.textContent = t; clearTimeout(minuteur); minuteur = setTimeout(() => app.querySelector('.toast')?.remove(), 4200); },
    // Le message modifié : celui d'une campagne (version A ou B) ou d'une étape d'automatisation
    cibleMail(apercu) {
      const v = S.vue, c = v.cible || { t: 'camp', id: v.id };
      if (c.t === 'etape') { const a = S.autos.find(z => z.id === c.id), o = toutes(a.etapes).find(n => n.id === c.n); return { o, k: 'design', nom: `${a.nom} : ${o.nom || 'e-mail'}`, exp: S.compte.nom }; }
      const o = S.campagnes.find(z => z.id === c.id), k = c.v === 'B' || (apercu && v.verB && o.quoi === 'contenu') ? 'designB' : 'design'; return { o, k, nom: o.nom + (k === 'designB' ? ', version B' : ''), exp: o.nomExp };
    },
    ouvrirMail(c) { S.vue = { page: 'modele', cible: c, id: c.id }; const { o, k } = x.cibleMail(); mail.neuf(); if (o[k]?.length) S.vue.page = 'editeur'; peindre(); },
    poserDesign(d) { const v = S.vue, c = v.cible || { t: 'camp', id: v.id }; S.vue = { page: 'editeur', cible: c, id: v.id }; const { o, k } = x.cibleMail(); o[k] = d.map(b => ({ ...b })); mail.neuf(); peindre(); },
    quitterMail() { const c = S.vue.cible || { t: 'camp', id: S.vue.id }; if (c.t === 'etape') { S.vue = { page: 'auto', id: c.id }; const n = toutes(S.autos.find(z => z.id === c.id).etapes).find(z => z.id === c.n); S.vue.noeud = n.id; S.vue.f = structuredClone(n); } else S.vue = { page: 'campagne', id: c.id }; peindre(); },
    creerAuto(m) {
      const a = { id: 'A' + Math.random().toString(36).slice(2, 7), nom: { bienvenue: 'Message de bienvenue', panier: 'Panier abandonné' }[m] || 'Nouvelle automatisation', statut: 'brouillon', declencheur: null, etapes: [], entree: [], sortie: [], reentree: false, tests: [] };
      if (m === 'bienvenue') { a.declencheur = etape('liste'); a.etapes = [etape('email', { nom: 'E-mail de bienvenue' })]; }
      if (m === 'panier') { a.declencheur = etape('evt', { evt: 'panier' }); a.etapes = [etape('delai', { n: 4, unite: 'heures' }), etape('condition', { crit: 'commande', non: [etape('email', { nom: 'Relance panier' })] })]; }
      S.autos.unshift(a); x.aller('auto', { id: a.id });
    }
  };
  const V = vues(x), mail = editeur(x), auto = automate(x);
  const actions = { ...V.actions, ...mail.actions, ...auto.actions, aller: e => x.aller(e.dataset.v), indispo: () => x.dire('Non disponible dans la simulation'), fermer: () => { S.vue.modale = null; peindre(); }, voile: (e, ev) => { if (ev.target === e) actions.fermer(); }, pli: e => { const k = e.dataset.v; plis[k] = !plis[k]; peindre(); } };
  const plis = {};
  const nav = () => { const p = MERE[S.vue.page] || S.vue.page; return `<nav class="nav"><b class="marque">Brevo</b><div class="nav-l">${NAV.map(([k, n, i, l]) => l ? `<button data-a="pli" data-v="${n}" aria-expanded="${!plis[n]}">${ico(i, 18)}<span>${n}</span>${ico(plis[n] ? 'M9 6l6 6-6 6' : 'M6 9l6 6 6-6', 14)}</button>${plis[n] ? '' : l.map(([s, m]) => `<button class="sous ${p === s ? 'oui' : ''}" data-a="aller" data-v="${s}">${m}</button>`).join('')}` : `<button class="${p === k ? 'oui' : ''}" data-a="aller" data-v="${k}">${ico(i, 18)}<span>${n}</span></button>`).join('')}</div><button data-a="indispo">${ico('M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6', 18)}<span>Plus d’apps</span></button></nav>`; };
  const haut = () => `<div class="haut"><button class="rech" data-a="indispo">${ico(['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14', 'M20 20l-4-4'], 15)}Rechercher</button><span class="vide"></span><button class="btn" data-a="indispo">Utilisation et forfait</button><button class="ic" data-a="indispo" aria-label="Aide">${ico(['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0', 'M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.400-1 .8-1 1.700M12 17h.01'])}</button><button class="ic" data-a="indispo" aria-label="Notifications">${ico('M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4')}</button><button class="org" data-a="indispo"><i>${S.compte.nom[0]}</i>${S.compte.nom}</button></div>`;

  function peindre(focus) {
    // Repeindre sans perdre la saisie en cours ni la position dans la page
    const r = app.getRootNode(), a = r.activeElement, cle = a && app.contains(a) && ['f', 'b', 'q', 'col', 'a'].map(k => a.dataset[k] !== undefined ? `[data-${k}="${a.dataset[k]}"]${a.type === 'radio' ? `[value="${a.value}"]` : ''}` : '').find(Boolean), pos = a?.selectionStart;
    const defil = [...app.querySelectorAll('[data-defil]')].map(e => [e.dataset.defil, e.scrollTop, e.scrollLeft]), t = app.querySelector('.toast'), page = app.dataset.page; app.dataset.page = S.vue.page;
    const p = S.vue.page, corps = p === 'editeur' ? mail.vue() : p === 'auto' ? auto.vue() : V.pages[p]();
    app.innerHTML = (PLEIN.includes(p) ? `<div class="plein">${corps}</div>` : `${nav()}<div class="droite">${haut()}<main data-defil="main">${corps}</main></div>`) + (S.vue.modale ? V.modales[S.vue.modale]() : '');
    if (t) app.append(t);
    if (page === S.vue.page) for (const [k, y, g] of defil) { const e = app.querySelector(`[data-defil="${k}"]`); if (e) { e.scrollTop = y; e.scrollLeft = g; } }
    if (p === 'editeur') mail.apres();
    if (p === 'auto') { const c = app.querySelector('.canevas'); if (page !== p) c.scrollLeft = (c.scrollWidth - c.clientWidth) / 2; if (S.vue.sim) app.querySelector('.noeud.passe')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); app.querySelector('.journal li:last-child')?.scrollIntoView({ block: 'nearest' }); }
    const e = focus && app.querySelector(focus) || cle && app.querySelector(cle); if (e) { e.focus({ preventScroll: true }); if (!focus && pos != null) try { e.setSelectionRange(pos, pos); } catch { /* champ sans curseur */ } }
    change();
  }

  app.addEventListener('click', ev => {
    const p = S.vue.page;
    if (p === 'editeur' && !S.vue.modale && mail.clic(ev)) return;
    if (p === 'auto' && !S.vue.modale && !ev.target.closest('[data-a]') && auto.clic(ev)) return;
    const e = ev.target.closest('[data-a]');
    if (!e) { if (S.vue.menu || (S.vue.deroule && !ev.target.closest('.multi'))) { S.vue.menu = S.vue.deroule = null; peindre(); } return; }
    actions[e.dataset.a]?.(e, ev);
  });
  const saisie = ev => {
    const t = ev.target; if (t.dataset.nb !== undefined && /\D/.test(t.value)) t.value = t.value.replace(/\D/g, '');
    if (S.vue.page === 'editeur' && !S.vue.modale && mail.saisie(t)) return;
    if (S.vue.page === 'auto' && auto.saisie(t)) return;
    if (V.saisie(t)) return;
    const k = t.dataset.f; if (!k || !S.vue.f) return;
    S.vue.f[k] = t.type === 'checkbox' ? t.checked : t.value;
    app.querySelectorAll(`[data-miroir="${k}"]`).forEach(m => { m.textContent = t.value || m.dataset.vide; }); app.querySelectorAll(`[data-compte="${k}"]`).forEach(m => { m.textContent = `${t.value.length} caractères`; });
    if (t.matches('select,[type=radio],[data-repeint]')) { if (k === 'exp' && !S.vue.f.nomExp) S.vue.f.nomExp = S.expediteurs.find(z => z.email === t.value)?.nom || ''; peindre(); } else change();
  };
  app.addEventListener('input', saisie);
  app.addEventListener('keydown', ev => {
    const t = ev.target;
    if (S.vue.page === 'editeur' && !S.vue.modale && !app.getRootNode().activeElement && ev.key.length === 1 && !ev.ctrlKey && !ev.metaKey) mail.reprendre();
    if (ev.key === 'Escape') { if (S.vue.modale) { S.vue.modale = null; peindre(); } else if (S.vue.deroule || S.vue.menu) { S.vue.deroule = S.vue.menu = null; peindre(); } }
    else if (ev.key === 'Enter' && t.matches('input:not([type=checkbox]):not([type=radio])')) { const b = app.querySelector('.fen footer .fort') || t.closest('.sec,.tiroir,.cond')?.querySelector('.fort'); if (b) { ev.preventDefault(); b.click(); } }
    else if (ev.key === 'Enter' && t.dataset.tuile) { ev.preventDefault(); mail.inserer(t.dataset.tuile, 1e4); }
    else if ((ev.key === 'Enter' || ev.key === ' ') && t.matches('[role=button]')) { ev.preventDefault(); t.click(); }
    else if (S.vue.page === 'editeur' && !t.closest('[data-edit],input')) { if ((ev.ctrlKey || ev.metaKey) && ev.key === 'z') { ev.preventDefault(); actions['ed-annuler'](); } if (ev.key === 'Delete' && S.vue.bloc) actions['b-suppr'](); }
  });
  app.addEventListener('paste', ev => { if (ev.target.closest?.('[data-edit]')) { ev.preventDefault(); document.execCommand('insertText', false, ev.clipboardData.getData('text/plain')); } });
  for (const t of ['keyup', 'pointerup']) app.addEventListener(t, () => { if (S.vue.page === 'editeur') mail.retenir(); });
  // Un clic dans la barre de mise en forme ne doit pas vider la sélection du texte
  app.addEventListener('mousedown', ev => { if (ev.target.closest('.b-txt button')) ev.preventDefault(); });
  glisser(app, {
    debut: ev => { const t = ev.target; if (S.vue.modale) return null; const a = t.closest('[data-tuile]'), b = t.closest('[data-poignee]'), c = t.closest('[data-pal]'); return a ? { el: a, k: 't' } : b ? { el: b.closest('.bloc'), k: 'b' } : c ? { el: c, k: 'p' } : null; },
    survol: (q, z, e) => (q.k === 'p' ? auto : mail).survol(z, e),
    fin: (q, z, e) => {
      app.querySelectorAll('.ici').forEach(b => b.classList.remove('ici', 'dessous'));
      if (q.k === 'p') { const p = auto.pres(z, e), d = q.el.dataset.pal; if (p || z?.closest?.('.canevas')) auto.ajouter(d, p); return; }
      const i = mail.rang(z, e); if (i < 0) return; if (q.k === 't') mail.inserer(q.el.dataset.tuile, i); else mail.deplacer(q.el.dataset.bloc, i);
    }
  });
  peindre();
  return { etat: () => S, detruire() { clearTimeout(minuteur); } };
}
export default { id: 'brevo', nom: 'Brevo', donnees: depart, monter, tutoriels, missions };

// Fait tourner un logiciel simulé : libre, guidé pas à pas (tutoriel) ou en mission (objectifs à atteindre seule).
// Contrat d'un outil et d'une étape : voir docs/guide-outils.md
import { copie } from './base.js';
import { demontrer, viser } from './demo.js';

const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Sur Mac, les raccourcis courants s'annoncent avec Cmd (les autres gardent Ctrl, comme dans le logiciel)
const MAC = /Mac/.test(navigator.platform);
const touches = s => MAC ? s.replace(/Ctrl(\s?\+\s?)(?=(?:[ZCVSA]|Entrée|Maj\s?\+\s?[MOK])(?![A-Za-zÀ-ÿ]))/g, 'Cmd$1') : s;
const fmt = s => esc(touches(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<kbd>$1</kbd>');
const val = (x, ...a) => typeof x === 'function' ? x(...a) : x;

// options : { tuto } ou { mission } ou rien ; fini() est appelé à la réussite ; quitter() à la fermeture
export async function lancer(hote, outil, { tuto, mission, donnees, fini = () => { }, quitter } = {}) {
  hote.innerHTML = `<div class="at-boite"><div class="at-barre"><b>${esc(tuto?.titre || (mission ? 'Mission' : outil.nom))}</b><span class="at-ou" role="status"></span><i></i>
    ${tuto || mission ? '<button type="button" class="at-refaire">Recommencer</button>' : '<button type="button" class="at-refaire">Remettre à zéro</button>'}<button type="button" class="at-plein">Plein écran</button>${quitter ? '<button type="button" class="at-quitter">Quitter</button>' : ''}</div>
    <div class="at-objectifs" hidden></div><div class="at-scene"><div class="at-outil"></div></div><div class="at-cadre" hidden></div><div class="at-bulle" hidden></div><div class="at-souris" hidden><svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 2l15 11.500-6.600.9L16 21.500l-3 1.400-3.500-7.200L4 20z" fill="#fff" stroke="#1d1a3b" stroke-width="1.700" stroke-linejoin="round"/></svg><i></i><span></span></div></div>`;
  const boite = hote.firstChild, $ = s => boite.querySelector(s), scene = $('.at-scene'), bulle = $('.at-bulle'), cadre = $('.at-cadre'), souris = $('.at-souris');
  let app, instance, vivant = true, n = -1, phase = tuto ? 'guide' : mission ? 'defi' : 'libre', but = mission || null, minuteur, passage = false, aide = false, demo = false, tour = 0, libre = false;

  async function monter(d) {
    instance?.detruire?.();
    const neuf = document.createElement('div'); neuf.className = 'at-outil'; scene.replaceChildren(neuf);
    const saisie = document.activeElement, dehors = saisie?.matches?.('input,textarea,select') && !boite.contains(saisie);
    instance = await outil.monter(neuf, copie(val(d) ?? val(outil.donnees)), { change: () => verifier() });
    app = neuf.shadowRoot;
    // Un logiciel qui s'ouvre ne doit pas prendre le clavier à une réponse en cours d'écriture
    if (dehors) { const rendre = () => { if (boite.contains(document.activeElement)) saisie.focus({ preventScroll: true }); }; rendre(); requestAnimationFrame(rendre); }
    for (const t of ['click', 'input', 'change', 'keyup', 'pointerup']) app.addEventListener(t, () => setTimeout(verifier, 30));
  }
  const etat = () => instance.etat();
  const juste = f => { try { return !!f(etat(), app); } catch (e) { console.error(e); return false; } };
  const trouver = c => { try { const x = typeof c === 'function' ? c(app, etat()) : c && [...app.querySelectorAll(c)].find(z => z.getClientRects().length); return x || null; } catch { return null; } };

  // ----- Curseur animé : il se pose sur la cible à chaque étape, et refait le geste sur demande -----
  const aller = async ([x, y], ms = 650) => {
    const B = boite.getBoundingClientRect(), neuf = souris.hidden; if (neuf) { souris.hidden = false; souris.style.transition = 'none'; souris.style.transform = `translate(${B.width * .6}px,${B.height * .6}px)`; souris.getBoundingClientRect(); }
    souris.style.transition = `transform ${ms}ms cubic-bezier(.45,.05,.3,1)`; souris.style.transform = `translate(${x - B.left}px,${y - B.top}px)`;
    await new Promise(f => setTimeout(f, ms + 40));
  };
  async function inviter(k) {
    const t = ++tour; await new Promise(f => setTimeout(f, 260)); if (t !== tour || demo || phase !== 'guide' || n !== k) return;
    const c = trouver(tuto.etapes[k].cible); if (!c) { souris.hidden = true; return; }
    const r = c.getBoundingClientRect(), s = scene.getBoundingClientRect(); await aller([Math.min(r.left + Math.min(r.width / 2, 160), s.right - 20), Math.min(r.top + Math.min(r.height / 2, 60), s.bottom - 20)]);
    if (t !== tour || demo) return;
    souris.classList.add('appel'); setTimeout(() => { souris.classList.remove('appel'); if (t === tour && !demo) souris.hidden = true; }, 1500);
  }
  async function montrerGeste() {
    const k = n, t = ++tour; demo = true; bulle.classList.add('discret'); souris.classList.remove('appel');
    try { await demontrer(app, tuto.etapes[k].joue, { montrer: aller, clic: b => souris.classList.toggle('bas', b), dire: x => { souris.querySelector('span').textContent = x; }, vif: () => vivant && t === tour && boite.isConnected }); }
    catch (e) { console.warn('Démonstration', tuto.id, k + 1, e.message); }
    demo = false; bulle.classList.remove('discret'); souris.classList.remove('bas'); souris.querySelector('span').textContent = ''; if (t === tour) { souris.hidden = true; verifier(); }
  }

  // ----- Tutoriel -----
  function etape(k) {
    n = k; passage = false; aide = false; libre = false;
    if (n >= tuto.etapes.length) return tuto.defi ? proposerDefi() : terminer();
    const e = tuto.etapes[n];
    $('.at-ou').textContent = `Étape ${n + 1} sur ${tuto.etapes.length}`;
    e.debut?.(instance, app);
    peindre(); placer(true); inviter(k);
    if (!e.lire) setTimeout(verifier, 150);
  }
  function peindre(dit = '') {
    const e = tuto.etapes[n];
    bulle.hidden = false;
    bulle.innerHTML = `<p>${fmt(e.texte)}</p>${dit ? `<p class="at-dit">${fmt(dit)}</p>` : ''}${aide && e.astuce ? `<p class="at-astuce">${fmt(e.astuce)}</p>` : ''}
      <div>${n ? '<button type="button" data-g="avant" title="Relire l’étape précédente">Retour</button>' : ''}${e.astuce && !aide ? '<button type="button" data-g="aide">Un indice</button>' : ''}${e.lire ? '<button type="button" class="fort" data-g="suite">Continuer</button>' : e.joue ? '<button type="button" data-g="demo">Montrez-moi</button>' : '<button type="button" data-g="suite">Passer</button>'}</div>`;
  }
  bulle.onclick = ev => {
    const g = ev.target.closest('[data-g]')?.dataset.g; if (!g) return;
    if (g === 'suite') etape(n + 1);
    if (g === 'avant') relire(n - 1);
    if (g === 'aide') { aide = true; peindre(); placer(); }
    if (g === 'demo') montrerGeste();
    if (g === 'defi') commencerDefi();
    if (g === 'fin') terminer();
  };
  // L'élève peut déplacer la bulle ; elle reprend sa place à l'étape suivante
  bulle.onpointerdown = ev => {
    if (ev.target.closest('button') || phase !== 'guide') return;
    ev.preventDefault(); const x0 = ev.clientX - bulle.offsetLeft, y0 = ev.clientY - bulle.offsetTop; bulle.setPointerCapture(ev.pointerId);
    bulle.onpointermove = m => { libre = true; bulle.style.left = `${Math.min(Math.max(m.clientX - x0, 0), boite.clientWidth - bulle.offsetWidth)}px`; bulle.style.top = `${Math.min(Math.max(m.clientY - y0, 0), boite.clientHeight - bulle.offsetHeight)}px`; };
    bulle.onpointerup = bulle.onpointercancel = () => { bulle.onpointermove = null; };
  };
  // Relire ne défait pas le travail : on montre l'ancienne consigne, puis on revient
  function relire(k) {
    const e = tuto.etapes[k], ici = n; passage = true;
    bulle.innerHTML = `<p class="at-petit">Étape ${k + 1}, déjà faite</p><p>${fmt(e.texte)}</p><div><button type="button" class="fort">Revenir à l’étape ${ici + 1}</button></div>`;
    bulle.querySelector('button').onclick = ev => { ev.stopPropagation(); etape(ici); };
  }

  // ----- Mission ou défi : une liste d'objectifs, sans bulle -----
  function proposerDefi() {
    phase = 'attente'; tour++; souris.hidden = true; cadre.hidden = true; bulle.hidden = false; bulle.classList.add('centre');
    $('.at-ou').textContent = 'Partie guidée terminée';
    bulle.innerHTML = `<p><b>À vous, sans aide.</b></p><p>${fmt(tuto.fin || 'Vous avez vu tous les gestes. Refaites-les maintenant sur un nouveau cas : c’est ce qui les fixe en mémoire.')}</p><div><button type="button" data-g="fin">Plus tard</button><button type="button" class="fort" data-g="defi">Commencer</button></div>`;
  }
  async function commencerDefi() {
    but = tuto.defi; phase = 'defi'; bulle.hidden = true; bulle.classList.remove('centre');
    await monter(but.donnees ?? tuto.donnees); objectifs();
  }
  function objectifs() {
    const z = $('.at-objectifs'); z.hidden = false; cadre.hidden = true; bulle.hidden = true;
    const ok = but.objectifs.map(o => juste(o.verif)), tous = ok.every(Boolean);
    $('.at-ou').textContent = `${ok.filter(Boolean).length} objectif${ok.filter(Boolean).length > 1 ? 's' : ''} sur ${ok.length}`;
    const html = `<p>${fmt(but.consigne)}</p><ul>${but.objectifs.map((o, i) => `<li class="${ok[i] ? 'ok' : ''}">${fmt(o.t)}${o.aide && !ok[i] ? `<details><summary>Indice</summary>${fmt(o.aide)}</details>` : ''}</li>`).join('')}</ul>`;
    if (z.dataset.h !== html) { const ouverts = [...z.querySelectorAll('details')].map(d => d.open && d.textContent).filter(Boolean); z.innerHTML = html; z.dataset.h = html; z.querySelectorAll('details').forEach(d => { d.open = ouverts.includes(d.textContent); }); }
    if (tous && phase === 'defi') terminer(true);
  }
  function terminer(reussi) {
    phase = 'fin'; tour++; souris.hidden = true; cadre.hidden = true; bulle.hidden = false; bulle.classList.add('centre');
    $('.at-ou').textContent = 'Terminé';
    bulle.innerHTML = `<p><b>${reussi ? 'Mission réussie.' : 'Tutoriel terminé.'}</b></p><p>${fmt(but?.bravo || (reussi ? 'Tous les objectifs sont atteints.' : 'Vous pourrez refaire la partie sans aide quand vous voudrez.'))}</p><div><button type="button">Fermer</button></div>`;
    bulle.querySelector('button').onclick = ev => { ev.stopPropagation(); bulle.hidden = true; };
    fini({ defi: !!reussi });
  }

  function verifier() {
    if (!vivant || !instance || !boite.isConnected) return;
    if (phase === 'defi') return objectifs();
    if (phase !== 'guide' || passage || n < 0) return;
    const e = tuto.etapes[n]; if (!e || e.lire) return placer();
    if (demo) return placer();
    if (juste(e.verif)) {
      passage = true; cadre.classList.add('ok');
      setTimeout(() => { cadre.classList.remove('ok'); if (vivant && phase === 'guide') etape(n + 1); }, 420);
      return;
    }
    const err = (e.erreurs || []).find(x => juste(x.si)); if ((err?.dit || '') !== (bulle.querySelector('.at-dit')?.dataset.t || '')) { peindre(err?.dit); const d = bulle.querySelector('.at-dit'); if (d) d.dataset.t = err.dit; }
    placer();
  }

  // ----- Position de la bulle et du cadre autour de la cible -----
  function placer(defiler) {
    if (phase !== 'guide' || bulle.hidden) return;
    const e = tuto.etapes[n], c = trouver(e?.cible), B = boite.getBoundingClientRect(), s = scene.getBoundingClientRect();
    if (defiler && c) c.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const b = bulle.getBoundingClientRect(), W = b.width, H = b.height, r = c?.getBoundingClientRect();
    cadre.hidden = !r;
    if (r) Object.assign(cadre.style, { left: `${r.left - B.left - 4}px`, top: `${r.top - B.top - 4}px`, width: `${r.width + 8}px`, height: `${r.height + 8}px` });
    if (libre) return;
    // Positions possibles ; on garde celle qui cache le moins la cible et les éléments utiles à l'étape
    const bx = a => Math.min(Math.max(a, s.left + 8), s.right - W - 8), by = d => Math.min(Math.max(d, s.top + 8), s.bottom - H - 8);
    const utiles = [r, ...(e.joue || []).flatMap(([a, z, v]) => a === 'touche' || a === 'texte' || a === 'attendre' ? [] : [z, a === 'glisser' || a === 'etendre' ? v : null]).map(z => { try { return z && viser(app, z)?.getBoundingClientRect(); } catch { return null; } })].filter(Boolean);
    const cache = ([a, d]) => utiles.reduce((t, u, k) => { const w = Math.min(a + W, u.right) - Math.max(a, u.left), h = Math.min(d + H, u.bottom) - Math.max(d, u.top); return t + (w > 0 && h > 0 ? w * h / Math.min(u.width * u.height, W * H) * (k ? 1.5 : 1) : 0); }, 0);
    const place = r ? { bas: [bx(r.left), by(r.bottom + 14)], droite: [bx(r.right + 16), by(r.top)], haut: [bx(r.left), by(r.top - H - 14)], gauche: [bx(r.left - W - 16), by(r.top)] } : {};
    const liste = [place[e.place], place.bas, place.droite, place.haut, place.gauche, [bx(1e5), by(1e5)], [bx(0), by(1e5)], [bx(1e5), by(0)], [bx(0), by(0)], [bx(1e5), by((s.top + s.bottom - H) / 2)]].filter(Boolean);
    const [x, y] = liste.reduce((m, z) => cache(z) < cache(m) - 0.02 ? z : m);
    Object.assign(bulle.style, { left: `${x - B.left}px`, top: `${y - B.top}px` });
  }

  $('.at-plein').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else boite.requestFullscreen?.().catch(() => { }); };
  const recommencer = async () => {
    tour++; demo = false; souris.hidden = true; bulle.classList.remove('discret');
    phase = tuto ? 'guide' : mission ? 'defi' : 'libre'; but = mission || null; n = -1; bulle.hidden = true; bulle.classList.remove('centre'); cadre.hidden = true; $('.at-objectifs').hidden = true; $('.at-ou').textContent = '';
    await monter(mission?.donnees ?? tuto?.donnees ?? donnees);
    if (tuto) etape(0); else if (mission) objectifs();
  };
  $('.at-refaire').onclick = recommencer;
  if (quitter) $('.at-quitter').onclick = quitter;
  const suivre = () => { if (vivant) placer(); };
  addEventListener('resize', suivre); addEventListener('scroll', suivre, true);
  minuteur = setInterval(verifier, 600);
  await recommencer();
  return {
    detruire() { vivant = false; clearInterval(minuteur); removeEventListener('resize', suivre); removeEventListener('scroll', suivre, true); instance?.detruire?.(); },
    get instance() { return instance; }
  };
}

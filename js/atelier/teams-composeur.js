// Zones de saisie de Teams : mise en forme, mentions, fichiers, priorité, citation.
// Chaque zone est un élément conservé (avec son brouillon) que l'affichage replace dans son emplacement [data-hote].
import { ico, sansAccent } from './base.js';
import { I } from './teams-donnees.js';

const FORMATS = [['bold', '<b>G</b>', 'Gras (Ctrl+B)'], ['italic', '<i>I</i>', 'Italique (Ctrl+I)'], ['underline', '<u>S</u>', 'Souligné (Ctrl+U)'], ['strikeThrough', '<s>ab</s>', 'Barré'], 0, ['insertUnorderedList', ico('M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', 16), 'Liste à puces'], ['insertOrderedList', ico(['M10 6h10M10 12h10M10 18h10', 'M4 4.500l1.200-.5v4M3.800 14h2.400c0-1.500-2.400-1.500-2.400-3M3.800 11'], 16), 'Liste numérotée'], 0, ['removeFormat', ico('M6 5h12M12 5l-2 14M4 20L20 4', 16), 'Effacer la mise en forme']];
const GARDER = { B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', UL: 'ul', OL: 'ol', LI: 'li' };

export function composeurs(app, { gens, av, nomDe, vueCite, vueFichier, txt, envoyer, conv, statutDe }) {
  const tout = new Map(), root = app.getRootNode(), $ = (s, x = app) => x.querySelector(s);
  const poser = (noeud, k) => { const s = root.getSelection?.() || getSelection(); s.setBaseAndExtent(noeud, k, noeud, k); };
  // Position du curseur : chaque navigateur la donne autrement à l'intérieur d'un shadow DOM
  function portee(T) {
    let r = null; const s = root.getSelection?.() || getSelection();
    try { const c = !root.getSelection && s.getComposedRanges ? (s.getComposedRanges({ shadowRoots: [root] })[0] || null) : s.rangeCount ? s.getRangeAt(0) : null; if (c && T.contains(c.startContainer)) { r = document.createRange(); r.setStart(c.startContainer, c.startOffset); r.setEnd(c.endContainer, c.endOffset); } } catch { r = null; }
    return r;
  }
  const fin = T => { T.focus({ preventScroll: true }); poser(T, T.childNodes.length); };
  function lireTexte(T) {
    const mentions = []; let t = '';
    const f = n => {
      if (n.nodeType === 3) { t += n.data; return txt(n.data.replace(/\u00a0/g, ' ')); }
      if (n.nodeName === 'BR') { t += '\n'; return '<br>'; }
      if (n.dataset?.m) { mentions.push(n.dataset.m); t += n.textContent; return `<span class="mention">${txt(n.textContent)}</span>`; }
      const bloc = /^(DIV|P|LI)$/.test(n.nodeName); if (bloc && t && !t.endsWith('\n')) t += '\n';
      const h = [...n.childNodes].map(f).join(''), g = GARDER[n.nodeName];
      return g ? `<${g}>${h}</${g}>` : /^(DIV|P)$/.test(n.nodeName) && n !== T && n.previousSibling ? `<br>${h}` : h;
    };
    const h = [...T.childNodes].map(f).join('').replace(/(<br>|\s)+$/, '');
    return { t: t.replace(/\u00a0/g, ' ').trim(), h, mentions };
  }

  function creer(cle, { conv: c, canal, rep, edit } = {}) {
    const el = document.createElement('div'); el.className = `cp ${canal ? 'canal' : ''}`; el.dataset.cle = cle;
    const b = { cle, conv: c, canal, rep, edit, el, fichiers: [], importance: edit?.importance || '', cite: null, ouvert: !canal, noms: null, idx: 0 };
    const vide = rep ? 'Répondre' : 'Tapez un message';
    el.innerHTML = `${canal ? `<button class="demarrer" data-c="demarrer">${ico(I.neuf, 18)}Démarrer une publication</button>` : ''}<div class="cpst"></div><div class="boite"><div class="noms" role="listbox" hidden></div><div class="fmt" role="toolbar" hidden>${FORMATS.map(f => f ? `<button data-f="${f[0]}" title="${f[2]}">${f[1]}</button>` : '<u></u>').join('')}</div>${canal ? '<input class="objet" placeholder="Ajouter un objet" aria-label="Ajouter un objet">' : ''}<div class="avant"></div>
      <div class="lg"><div class="texte" contenteditable="true" role="textbox" aria-multiline="true" aria-label="${vide}" data-vide="${vide}" spellcheck="false"></div><div class="bts"><button data-c="format" title="Mise en forme">${ico(I.format)}</button><button data-a="menu" data-m="emoji" title="Emoji, GIF et autocollants">${ico(I.sourire)}</button><button data-a="menu" data-m="actions" title="Actions et applications">${ico(I.plus)}</button><u></u>${edit ? `<button data-c="annuler" title="Annuler">${ico(I.croix)}</button><button data-c="envoyer" class="envoi" title="Terminé">${ico(I.coche)}</button>` : canal ? '<button data-c="envoyer" class="publier">Publier</button>' : `<button data-c="envoyer" class="envoi" title="Envoyer (Ctrl+Entrée)">${ico(I.envoi)}</button>`}</div></div></div>`;
    b.T = $('.texte', el);
    if (edit) { b.T.innerHTML = edit.h || txt(edit.t).replace(/\n/g, '<br>'); b.T.querySelectorAll('.mention').forEach(x => { x.contentEditable = 'false'; x.dataset.m = Object.keys(gens).find(i => gens[i].nom === x.textContent) || ''; }); }
    tout.set(cle, b); dessiner(b); return b;
  }
  function dessiner(b) {
    const st = statutDe(b.conv), s = $('.cpst', b.el); s.innerHTML = st && !b.edit ? `<p>${av(b.conv.gens[0], 20)}${txt(st)}</p>` : '';
    $('.avant', b.el).innerHTML = `${b.importance ? `<p class="imp ${b.importance}">${ico(I.priorite, 14)}${b.importance === 'urgent' ? 'URGENT !' : 'IMPORTANT !'}<button data-c="standard" title="Supprimer">${ico(I.croix, 12)}</button></p>` : ''}${b.cite ? `<div class="citation">${vueCite(b.cite)}<button data-c="sanscite" title="Annuler la réponse">${ico(I.croix, 14)}</button></div>` : ''}${b.fichiers.map(n => vueFichier(n, true)).join('')}`;
    const u = b.importance === 'urgent'; b.el.classList.toggle('urgent', u); b.el.classList.toggle('important', b.importance === 'important'); b.el.classList.toggle('ferme', !b.ouvert);
    b.T.classList.toggle('vide', !b.T.textContent && !b.T.querySelector('li')); $('[data-c=envoyer]', b.el).classList.toggle('pret', !!b.T.textContent.trim() || b.fichiers.length > 0);
  }

  // ----- Mentions -----
  function chercherNoms(b) {
    b.r = portee(b.T) || b.r; let n = b.r?.collapsed && b.r.startContainer, k = b.r?.startOffset;
    if (n && n.nodeType !== 3) { const d = n.childNodes[k - 1]; n = d?.nodeType === 3 ? d : null; k = n?.data.length; }
    const m = n && n.data.slice(0, k).match(/(?:^|[\s\u00a0])@([\p{L}]{0,20}(?: \p{L}{0,20})?)$/u);
    if (!m) { b.noms = null; $('.noms', b.el).hidden = true; return; }
    const q = sansAccent(m[1]), c = b.conv || conv(), autres = Object.keys(gens).filter(i => i !== 'MO' && !gens[i].externe);
    const l = [...new Set([...(c?.gens || []), ...autres])].filter(i => gens[i].nom.split(' ').some(x => sansAccent(x).startsWith(q)) || sansAccent(gens[i].nom).startsWith(q)).map(i => ({ i, n: gens[i].nom, d: gens[i].role }));
    if (c && c.type !== 'direct' && 'tout le monde'.startsWith(q)) l.push({ i: 'TOUS', n: 'Tout le monde', d: `Notifier les ${c.gens.length + 1} membres` });
    b.noms = l.length ? l : null; b.ici = { n, de: k - m[1].length - 1, a: k }; b.idx = Math.min(b.idx, Math.max(l.length - 1, 0)); dessinerNoms(b);
  }
  function dessinerNoms(b) { const z = $('.noms', b.el); z.hidden = !b.noms; if (b.noms) z.innerHTML = `<h4>Suggestions</h4>${b.noms.map((x, k) => `<button data-nom="${x.i}" role="option" aria-selected="${k === b.idx}" class="${k === b.idx ? 'oui' : ''}">${x.i === 'TOUS' ? `<span class="av carre" style="--t:28px;--c:#5b5fc7"><b>${ico(I.gens, 16)}</b></span>` : av(x.i, 28)}<span>${txt(x.n)}<small>${txt(x.d)}</small></span></button>`).join('')}`; }
  function mentionner(b, i) {
    const { n, de, a } = b.ici; if (!n.isConnected) return; const s = document.createElement('span'); s.className = 'mention'; s.contentEditable = 'false'; s.dataset.m = i; s.textContent = i === 'TOUS' ? 'Tout le monde' : nomDe(i);
    const apres = n.splitText(de); apres.data = '\u00a0' + apres.data.slice(a - de).replace(/^[ \u00a0]/, ''); apres.before(s);
    b.noms = null; b.idx = 0; $('.noms', b.el).hidden = true; b.T.focus({ preventScroll: true }); poser(apres, 1); b.r = portee(b.T); dessiner(b);
  }

  function partir(b) {
    const x = lireTexte(b.T); if (!x.t && !b.fichiers.length) return;
    const objet = $('.objet', b.el)?.value.trim() || '';
    if (!envoyer(b.cle, { ...x, objet, importance: b.importance, fichiers: [...b.fichiers], cite: b.cite, conv: b.conv || conv() })) return;
    b.T.innerHTML = ''; b.fichiers = []; b.importance = ''; b.cite = null; b.r = null; const o = $('.objet', b.el); if (o) o.value = ''; dessiner(b);
    if (b.el.isConnected && b.ouvert) b.T.focus({ preventScroll: true });
  }
  const formater = (b, f) => { b.T.focus({ preventScroll: true }); if (b.r && b.T.contains(b.r.startContainer)) { const s = root.getSelection?.() || getSelection(); s.setBaseAndExtent(b.r.startContainer, b.r.startOffset, b.r.endContainer, b.r.endOffset); } document.execCommand(f); b.r = portee(b.T); dessiner(b); };
  const de = x => tout.get(x?.closest?.('.cp')?.dataset.cle);

  app.addEventListener('input', ev => { const b = de(ev.target); if (b && ev.target === b.T) { chercherNoms(b); dessiner(b); } });
  app.addEventListener('keyup', ev => { const b = de(ev.target); if (b && ev.target === b.T && !/^(Arrow(Up|Down)|Enter|Escape|Tab)$/.test(ev.key)) b.r = portee(b.T) || b.r; });
  app.addEventListener('paste', ev => { const b = de(ev.target); if (!b || !b.T.contains(ev.target)) return; ev.preventDefault(); document.execCommand('insertText', false, ev.clipboardData.getData('text/plain')); });
  // Les boutons de la zone ne doivent pas faire perdre la sélection du texte
  app.addEventListener('mousedown', ev => { const b = de(ev.target); if (b) { b.r = portee(b.T) || b.r; if (ev.target.closest('button')) ev.preventDefault(); } });

  return {
    a: cle => tout.has(cle), lire: cle => tout.get(cle),
    ouvrir(cle, o) { if (!tout.has(cle)) creer(cle, o); else dessiner(tout.get(cle)); return tout.get(cle); },
    fermer(cle) { tout.get(cle)?.el.remove(); tout.delete(cle); },
    reduire(cle) { const b = tout.get(cle); if (b) { b.ouvert = false; dessiner(b); } },
    placer() {
      app.querySelectorAll('[data-hote]').forEach(h => {
        let k = h.dataset.hote;
        if (k === 'pied') { const t = app._pied; k = t ? t() : ''; }
        const b = k && tout.get(k); if (!b) { h.replaceChildren(); return; }
        if (b.el.parentNode !== h || h.children.length > 1) h.replaceChildren(b.el);
      });
    },
    focus(cle) { const b = tout.get(cle); if (b?.el.isConnected && b.ouvert) fin(b.T); },
    citer(cle, id) { const b = tout.get(cle); if (b) { b.cite = id; dessiner(b); fin(b.T); } },
    joindre(cle, n) { const b = tout.get(cle); if (b && !b.fichiers.includes(n)) { b.fichiers.push(n); dessiner(b); } },
    priorite(cle, k) { const b = tout.get(cle); if (b) { b.importance = k; dessiner(b); } },
    inserer(cle, e) { const b = tout.get(cle); if (!b) return; b.T.focus({ preventScroll: true }); if (b.r && b.T.contains(b.r.startContainer)) poser(b.r.startContainer, b.r.startOffset); else poser(b.T, b.T.childNodes.length); document.execCommand('insertText', false, e); b.r = portee(b.T); dessiner(b); },
    clic(ev) {
      const b = de(ev.target); if (!b) return false;
      const n = ev.target.closest('[data-nom]'), f = ev.target.closest('[data-f]'), c = ev.target.closest('[data-c]')?.dataset.c, r = ev.target.closest('[data-a=retirer]');
      if (n) mentionner(b, n.dataset.nom); else if (f) formater(b, f.dataset.f); else if (r) { b.fichiers = b.fichiers.filter(x => x !== r.dataset.n); dessiner(b); }
      else if (c === 'envoyer') partir(b); else if (c === 'format') { const z = $('.fmt', b.el); z.hidden = !z.hidden; b.format = !z.hidden; b.T.focus({ preventScroll: true }); }
      else if (c === 'demarrer') { b.ouvert = true; dessiner(b); $('.objet', b.el).focus({ preventScroll: true }); }
      else if (c === 'standard') { b.importance = ''; dessiner(b); } else if (c === 'sanscite') { b.cite = null; dessiner(b); }
      else if (c === 'annuler') { this.fermer(b.cle); app._peindre?.(); }
      else return false;
      return true;
    },
    // Renvoie vrai si la touche a été traitée
    touche(ev) {
      const b = de(ev.target); if (!b) return false; const c = ev.ctrlKey || ev.metaKey, k = ev.key;
      if (ev.target !== b.T) { if (k === 'Enter' && ev.target.matches('.objet')) { ev.preventDefault(); b.T.focus(); return true; } return false; }
      if (b.noms) {
        if (k === 'ArrowDown' || k === 'ArrowUp') { ev.preventDefault(); b.idx = (b.idx + (k === 'ArrowDown' ? 1 : -1) + b.noms.length) % b.noms.length; dessinerNoms(b); return true; }
        if (k === 'Enter' || k === 'Tab') { ev.preventDefault(); mentionner(b, b.noms[b.idx].i); return true; }
        if (k === 'Escape') { b.noms = null; $('.noms', b.el).hidden = true; return true; }
      }
      const f = c && { b: 'bold', i: 'italic', u: 'underline' }[k.toLowerCase()]; if (f) { ev.preventDefault(); formater(b, f); return true; }
      if (k === 'Enter' && (c || !ev.shiftKey && !b.canal && !b.format)) { ev.preventDefault(); partir(b); return true; }
      if (k === 'Enter' && ev.shiftKey) { ev.preventDefault(); document.execCommand('insertLineBreak'); return true; }
      if (k === 'Escape' && (b.edit || b.rep)) { this.fermer(b.cle); app._peindre?.(); return true; }
      return false;
    }
  };
}

// Brevo : blocs d'e-mail, rendu, éditeur par glisser-déposer
import { esc, ico } from './base.js';

// ----- Images de la bibliothèque, dessinées ici -----
const svg = (b, h = 260) => `<svg viewBox="0 0 600 ${h}" width="100%" role="img" preserveAspectRatio="xMidYMid slice">${b}</svg>`;
const tasse = (x, y, c, t) => `<g transform="translate(${x} ${y})"><path d="M0 0h120v44a46 46 0 0 1-46 46H46A46 46 0 0 1 0 44z" fill="${c}"/><path d="M120 12h14a20 20 0 0 1 0 42h-16" fill="none" stroke="${c}" stroke-width="11"/><ellipse cx="60" cy="2" rx="60" ry="10" fill="${t}"/><path d="M36-18c-9-14 9-22 0-38M66-18c-9-14 9-22 0-38M94-18c-9-14 9-22 0-38" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
const boite = (x, y, c, n) => `<g transform="translate(${x} ${y})"><path d="M0 0h84v122H0z" fill="${c}"/><path d="M0 0l14-14h84L84 0zM84 0l14-14v122l-14 14z" fill="${c}" opacity=".72"/><path d="M10 34h64v48H10z" fill="#fffdf5"/><text x="42" y="55" font-size="11" text-anchor="middle" font-family="Georgia,serif" fill="#333">${n[0]}</text><text x="42" y="70" font-size="11" text-anchor="middle" font-family="Georgia,serif" fill="#333">${n[1] || ''}</text></g>`;
export const IMAGES = {
  logo: { nom: 'logo-brumelle.png', svg: svg('<text x="300" y="56" text-anchor="middle" font-size="44" font-family="Georgia,serif" fill="#24523b" letter-spacing="2">Brumelle</text><text x="300" y="82" text-anchor="middle" font-size="13" font-family="Georgia,serif" fill="#6b7f70" letter-spacing="4">INFUSIONS D’ALSACE</text>', 100) },
  soir: { nom: 'rituel-du-soir.jpg', svg: svg(`<path d="M0 0h600v260H0z" fill="#2f3a66"/><circle cx="486" cy="62" r="30" fill="#f6e3a1"/><path d="M0 206h600v54H0z" fill="#8a5a3c"/>${tasse(212, 118, '#f4efe4', '#c98f3d')}${boite(74, 86, '#5b6bb0', ['Nuit', 'calme'])}`) },
  boites: { nom: 'trois-boites.jpg', svg: svg(`<path d="M0 0h600v260H0z" fill="#e9efe2"/><path d="M0 206h600v54H0z" fill="#d6c7a8"/>${boite(110, 86, '#5b6bb0', ['Nuit', 'calme'])}${boite(246, 86, '#3f8f63', ['Verveine', 'menthe'])}${boite(382, 86, '#b5654a', ['Tisane', 'des Vosges'])}`) },
  glace: { nom: 'infusion-glacee.jpg', svg: svg(`<path d="M0 0h600v260H0z" fill="#dff1ea"/><path d="M0 210h600v50H0z" fill="#b9dccb"/><path d="M246 60h108l-13 156h-82z" fill="#cfe89b" opacity=".9"/><path d="M262 82h30v28h-30zM304 98h30v28h-30zM276 126h30v28h-30z" fill="#fff" opacity=".75"/><path d="M322 24l-22 132" stroke="#24523b" stroke-width="7"/><path d="M352 60c30-26 48-16 52 4-22 14-40 10-52-4z" fill="#3f8f63"/>`) },
  soleil: { nom: 'soleil-d-hiver.jpg', svg: svg(`<path d="M0 0h600v260H0z" fill="#fde7c4"/><path d="M0 206h600v54H0z" fill="#e9b872"/><circle cx="450" cy="140" r="56" fill="#f39a2d"/><circle cx="450" cy="140" r="44" fill="#fbd08a"/><path d="M450 96v88M406 140h88M419 109l62 62M481 109l-62 62" stroke="#f39a2d" stroke-width="5"/>${boite(120, 86, '#e2762c', ['Soleil', 'd’hiver'])}${tasse(250, 124, '#fff', '#e8912f')}`) }
};

// ----- Personnalisation : même écriture que dans l'outil réel -----
const VAR = /\{\{\s*contact\.(\w+)\s*(?:\|\s*default\s*:\s*(?:&quot;|["“”«])\s*(.*?)\s*(?:&quot;|["”“»])\s*)?\}\}/g;
const SI = /\{%\s*if\s+contact\.(\w+)\s*%\}(.*?)(?:\{%\s*else\s*%\}(.*?))?\{%\s*endif\s*%\}/gs;
export const variable = (a, d) => `{{ contact.${a}${d ? ` | default : "${d.replace(/"/g, '')}"` : ''} }}`;
export const remplir = (s, c = {}) => String(s || '').replace(SI, (_, a, o, n) => c[a] ? o : n || '').replace(VAR, (_, a, d) => esc(c[a] || '') || d || '');
const surligner = s => s.replace(VAR, m => `<span class="var">${m}</span>`);
export const texte = h => String(h || '').replace(/<br\s*\/?>|<\/(div|p)>|(?<=[^>\n])<div>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0|\u202f/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
export const html = t => esc(t).replace(/&quot;/g, '"').replace(/\n/g, '<br>');
// Tout le texte d'un message, tel que le lira un contact ; sans contact, le texte brut
export const lire = (d, c) => (d || []).map(b => { const t = b.type === 'bouton' ? b.t : texte(b.html); return c ? texte(remplir(html(t), c)) : t; }).filter(Boolean).join('\n');
export const desinscription = d => (d || []).some(b => b.type === 'pied' && b.lien);

let suite = 0;
const nid = () => 'b' + (++suite) + Math.random().toString(36).slice(2, 5);
export const bloc = (type, plus = {}) => ({ id: nid(), type, ...BLOCS[type].def(), ...plus });
const I = { t: 'M5 6h14M12 6v13', x: 'M4 6h16M4 11h16M4 16h10', im: ['M4 5h16v14H4z', 'M4 16l5-5 4 4 3-3 4 4', 'M15 9h.01'], b: ['M3 8h18v8H3z', 'M8 12h8'], s: 'M3 12h18M6 7h12M6 17h12', e: ['M12 4v16', 'M8 8l4-4 4 4M8 16l4 4 4-4'], p: ['M4 4h16v16H4z', 'M4 15h16'], r: ['M6 14a3 3 0 1 0 0-4 3 3 0 0 0 0 4', 'M18 8a3 3 0 1 0 0-4M18 20a3 3 0 1 0 0-4M8 11l8-4M8 13l8 4'], l: ['M4 6h16v12H4z', 'M8 15l3-6 2 4 1-2 2 4'], c: 'M9 8l-4 4 4 4M15 8l4 4-4 4', v: ['M4 5h16v14H4z', 'M10 9l5 3-5 3z'], pr: ['M5 8h14l-1 12H6z', 'M9 8a3 3 0 0 1 6 0'], n: 'M3 12h5M10 12h4M16 12h5' };
export const BLOCS = {
  titre: { n: 'Titre', i: I.t, def: () => ({ html: 'Votre titre', align: 'center', taille: 28, couleur: '#1b1b1b' }) },
  texte: { n: 'Texte', i: I.x, def: () => ({ html: 'Écrivez votre texte ici.', align: 'left', taille: 16, couleur: '#3b3b3b' }) },
  image: { n: 'Image', i: I.im, def: () => ({ img: '', alt: '', url: '', largeur: 100 }) },
  bouton: { n: 'Bouton', i: I.b, def: () => ({ t: 'Bouton', url: '', fond: '#1b1b1b', align: 'center', rayon: 6 }) },
  logo: { n: 'Logo', i: I.l, def: () => ({ img: 'logo', alt: 'Brumelle', url: '', largeur: 50 }) },
  separateur: { n: 'Séparateur', i: I.s, def: () => ({ couleur: '#d6d6d6', epais: 1 }) },
  espace: { n: 'Espacement', i: I.e, def: () => ({ h: 24 }) },
  social: { n: 'Réseaux sociaux', i: I.r, def: () => ({}) },
  pied: { n: 'Pied de page', i: I.p, def: () => ({ html: 'Brumelle, infusions, près de Strasbourg.<br>Vous recevez cet e-mail parce que vous êtes client ou abonné.', lien: true, mot: 'Se désinscrire', align: 'center', taille: 12, couleur: '#6b6b6b' }) },
  produit: { n: 'Produit', i: I.pr }, video: { n: 'Vidéo', i: I.v }, navigation: { n: 'Navigation', i: I.n }, code: { n: 'HTML', i: I.c }
};
const FONDS = ['#1b1b1b', '#0b996e', '#24523b', '#6358de', '#b5654a', '#e2762c'];

// Contenu d'un bloc. edit : zones de texte modifiables ; c : contact pour l'aperçu
export function rendreBloc(b, { edit, c } = {}) {
  const t = edit ? surligner(b.html || '') : remplir(b.html, c), st = `text-align:${b.align};font-size:${b.taille}px;color:${b.couleur}`;
  const ed = edit ? `contenteditable="true" spellcheck="false" data-edit="${b.id}" role="textbox" aria-label="${BLOCS[b.type].n}"` : '';
  if (b.type === 'titre') return `<div class="m-titre" style="${st}" ${ed}>${t}</div>`;
  if (b.type === 'texte') return `<div class="m-texte" style="${st}" ${ed}>${t}</div>`;
  if (b.type === 'image' || b.type === 'logo') return b.img ? `<div class="m-img" style="width:${b.largeur}%" title="${esc(b.alt)}">${IMAGES[b.img].svg}</div>` : `<div class="m-vide">${ico(I.im, 30)}${edit ? 'Sélectionnez une image dans le panneau de gauche' : 'Image manquante'}</div>`;
  if (b.type === 'bouton') return `<div style="text-align:${b.align}"><span class="m-btn" style="background:${b.fond};border-radius:${b.rayon}px" ${b.url ? `title="${esc(b.url)}"` : ''}>${edit ? surligner(esc(b.t)) : remplir(esc(b.t), c)}</span></div>`;
  if (b.type === 'separateur') return `<hr style="border:0;border-top:${b.epais}px solid ${b.couleur}">`;
  if (b.type === 'espace') return `<div style="height:${b.h}px"></div>`;
  if (b.type === 'social') return '<div class="m-social"><i>f</i><i>ig</i><i>in</i></div>';
  if (b.type === 'pied') return `<div class="m-pied" style="${st}"><div ${ed}>${t}</div>${b.lien ? `<u>${esc(b.mot)}</u>` : ''}</div>`;
  return '';
}
export const rendreMail = (d, c) => `<div class="mail">${(d || []).map(b => `<div class="m-bloc">${rendreBloc(b, { c })}</div>`).join('') || '<p class="m-vide">Cet e-mail est vide.</p>'}</div>`;

// ----- L'éditeur -----
export function editeur(x) {
  const { app, S } = x; let plage = null, passe = [], futur = [];
  const cible = () => x.cibleMail();                      // { o, k, nom } : objet qui porte le message, clé du design
  const D = () => { const c = cible(); return c.o[c.k] ||= []; };
  const choisi = () => D().find(b => b.id === x.V.bloc);
  const noter = () => { passe.push(JSON.stringify(D())); futur = []; if (passe.length > 40) passe.shift(); };
  const champ = (l, k, v, type = 'text', plus = '') => `<label class="ch">${l}<input data-b="${k}" ${type === 'number' ? 'type="text" inputmode="numeric" data-nb' : `type="${type}"`} value="${esc(v)}" ${plus}></label>`;
  const align = b => `<div class="ch">Alignement<div class="segs">${[['left', 'Gauche', 'M4 6h16M4 11h10M4 16h13'], ['center', 'Centre', 'M4 6h16M7 11h10M5 16h14'], ['right', 'Droite', 'M4 6h16M10 11h10M7 16h13']].map(([k, n, i]) => `<button data-a="b-align" data-v="${k}" class="${b.align === k ? 'oui' : ''}" title="${n}" aria-label="${n}">${ico(i, 16)}</button>`).join('')}</div></div>`;
  const couleurs = (b, k, l) => `<div class="ch">${l}<div class="coul">${FONDS.map(c => `<button data-a="b-coul" data-k="${k}" data-v="${c}" style="background:${c}" class="${b[k] === c ? 'oui' : ''}" aria-label="Couleur ${c}"></button>`).join('')}</div></div>`;
  const liens = b => `${champ('Lien', 'url', b.url, 'text', 'placeholder="https://" list="pages"')}<datalist id="pages">${(S.pages || []).map(p => `<option value="${esc(p)}">`).join('')}</datalist>`;
  function reglages(b) {
    const T = b.type;
    return `<div class="ed-tete"><button class="ic" data-a="b-fermer" aria-label="Retour aux blocs">${ico('M15 6l-6 6 6 6')}</button><b>${BLOCS[T].n}</b></div><div class="ed-regl">
      ${T === 'titre' || T === 'texte' ? `<p class="gris-t">Cliquez dans l’e-mail pour écrire. La barre au-dessus du bloc met en forme et ajoute une variable.</p>${align(b)}${champ('Taille du texte', 'taille', b.taille, 'number', 'min="10" max="60"')}${couleurs(b, 'couleur', 'Couleur du texte')}` : ''}
      ${T === 'bouton' ? champ('Texte du bouton', 't', b.t) + liens(b) + align(b) + couleurs(b, 'fond', 'Couleur du bouton') + champ('Arrondi des angles', 'rayon', b.rayon, 'number', 'min="0" max="30"') : ''}
      ${T === 'image' || T === 'logo' ? `<div class="ch">Bibliothèque de contenu<div class="biblio">${Object.entries(IMAGES).filter(([k]) => T === 'logo' ? k === 'logo' : k !== 'logo').map(([k, i]) => `<button data-a="b-img" data-v="${k}" class="${b.img === k ? 'oui' : ''}" title="${i.nom}">${i.svg}<small>${i.nom}</small></button>`).join('')}</div></div>${champ('Texte alternatif', 'alt', b.alt, 'text', 'placeholder="Décrivez l’image"')}<p class="gris-t">Lu quand l’image ne s’affiche pas, et par les lecteurs d’écran.</p>${liens(b)}${champ('Largeur (%)', 'largeur', b.largeur, 'number', 'min="10" max="100"')}` : ''}
      ${T === 'separateur' ? couleurs(b, 'couleur', 'Couleur') + champ('Épaisseur (px)', 'epais', b.epais, 'number', 'min="1" max="10"') : ''}${T === 'espace' ? champ('Hauteur (px)', 'h', b.h, 'number', 'min="4" max="120"') : ''}
      ${T === 'pied' ? `<label class="coche"><input type="checkbox" data-b="lien" ${b.lien ? 'checked' : ''}>Lien de désinscription</label><p class="gris-t">Obligatoire dans tout e-mail commercial. Le mot souligné sous le texte devient le lien.</p>${champ('Texte du lien', 'mot', b.mot)}${align(b)}` : ''}
      ${T === 'social' ? '<p class="gris-t">Les liens viennent du profil de votre marque.</p>' : ''}</div>`;
  }
  const poser = b => `<div class="bloc ${x.V.bloc === b.id ? 'sel' : ''}" data-bloc="${b.id}">${x.V.bloc === b.id ? `<div class="b-act"><button data-poignee title="Déplacer" aria-label="Déplacer le bloc">${ico('M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', 16)}</button><button data-a="b-haut" title="Monter" aria-label="Monter le bloc">${ico('M6 15l6-6 6 6', 16)}</button><button data-a="b-bas" title="Descendre" aria-label="Descendre le bloc">${ico('M6 9l6 6 6-6', 16)}</button><button data-a="b-copie" title="Dupliquer" aria-label="Dupliquer le bloc">${ico('M8 8h12v12H8zM4 16V4h12', 16)}</button><button data-a="b-suppr" title="Supprimer" aria-label="Supprimer le bloc">${ico('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', 16)}</button></div>` : ''}<div class="b-corps">${rendreBloc(b, { edit: true })}</div></div>`;
  function barreTexte() {
    const b = choisi(); if (!b || !['titre', 'texte', 'pied'].includes(b.type)) return '';
    return `<div class="b-txt"><button data-f-cmd="bold" title="Gras"><b>G</b></button><button data-f-cmd="italic" title="Italique"><i>I</i></button><button data-f-cmd="underline" title="Souligné"><u>S</u></button><button class="perso" data-f-perso title="Ajouter une variable">${ico(['M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8', 'M5 20a7 7 0 0 1 14 0'], 15)}Personnalisation</button>
      <div class="b-perso" hidden><label class="ch">Attribut du contact<select data-perso="a">${S.attributs.map(a => `<option>${a}</option>`).join('')}</select></label><label class="ch">Valeur par défaut<input data-perso="d" placeholder="Si l’attribut est vide"></label><button class="fort" data-f-inserer>Insérer</button></div></div>`;
  }
  function vue() {
    const V = x.V, c = cible(), b = choisi(), o = V.pan || 'contenu', sous = V.sous || 'blocs';
    return `<header class="plein-tete"><button class="ic" data-a="ed-quitter" aria-label="Retour">${ico('M15 6l-6 6 6 6')}</button><b class="nomc">${esc(c.nom)}</b><span class="vide"></span><button class="ic" data-a="ed-annuler" title="Annuler (Ctrl+Z)" ${passe.length ? '' : 'disabled'}>${ico('M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10')}</button><button class="ic" data-a="ed-refaire" title="Rétablir" ${futur.length ? '' : 'disabled'}>${ico('M15 7l5 5-5 5M20 12H10a5 5 0 0 0 0 10')}</button>
        <div class="segs"><button data-a="ed-ecran" data-v="" class="${V.mobile ? '' : 'oui'}" title="Ordinateur" aria-label="Ordinateur">${ico('M3 5h18v11H3zM9 20h6M12 16v4', 16)}</button><button data-a="ed-ecran" data-v="1" class="${V.mobile ? 'oui' : ''}" title="Mobile" aria-label="Mobile">${ico('M7 3h10v18H7zM11 18h2', 16)}</button></div>
        <button class="btn" data-a="apercu">Aperçu et test</button><button class="fort" data-a="ed-quitter">Enregistrer et quitter</button></header>
      <div class="ed"><aside class="ed-pan" data-defil="pan">${b ? reglages(b) : `<div class="onglets">${[['contenu', 'Contenu'], ['style', 'Style']].map(([k, n]) => `<button data-a="ed-pan" data-v="${k}" class="${o === k ? 'oui' : ''}">${n}</button>`).join('')}</div>${o === 'style' ? `<div class="ed-regl"><label class="ch">Couleur de fond<select data-s="fond">${[['#f4f2ec', 'Crème'], ['#ffffff', 'Blanc'], ['#eef4ea', 'Vert pâle'], ['#eceafb', 'Lilas']].map(([k, n]) => `<option value="${k}" ${(c.o.fond || '#f4f2ec') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="ch">Police<select data-s="police">${['Arial', 'Georgia', 'Verdana', 'Trebuchet MS'].map(p => `<option ${c.o.police === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label><p class="gris-t">Ces réglages s’appliquent à tout l’e-mail.</p></div>`
        : `<div class="pilules">${[['blocs', 'Blocs'], ['sections', 'Sections'], ['gardes', 'Enregistrés']].map(([k, n]) => `<button data-a="ed-sous" data-v="${k}" class="${sous === k ? 'oui' : ''}">${n}</button>`).join('')}</div>${sous === 'blocs' ? `<div class="tuiles">${Object.entries(BLOCS).map(([k, t]) => `<button data-tuile="${k}" title="Faites glisser ce bloc dans l’e-mail">${ico(t.i, 24)}${t.n}</button>`).join('')}</div>` : sous === 'sections' ? `<div class="sections">${Object.entries(SECTIONS).map(([k, [n]]) => `<button data-tuile="s:${k}">${n}</button>`).join('')}</div>` : '<p class="rien">Aucun bloc enregistré.</p>'}`}`}</aside>
      <div class="toile ${V.mobile ? 'mobile' : ''}" data-defil="toile" tabindex="-1" style="background:${c.o.fond || '#f4f2ec'};--police:${c.o.police || 'Arial'}">${barreTexte()}<div class="mail" data-mail>${D().map(poser).join('') || `<div class="depot">${ico('M12 5v14M5 12h14', 26)}<b>Faites glisser un bloc ici</b>pour commencer votre e-mail</div>`}</div></div></div>`;
  }
  const placerBarre = () => { const t = app.querySelector('.b-txt'), s = app.querySelector('.bloc.sel'), z = app.querySelector('.toile'); if (!t || !s) return; const m = s.offsetParent; t.style.top = `${Math.max(z.scrollTop + 4, s.offsetTop - 42)}px`; };
  // Sélectionner un bloc sans repeindre le texte : le curseur de l'élève reste en place
  function selectionner(id) {
    if (x.V.bloc === id) return;
    x.V.bloc = id; const garde = app.getRootNode().activeElement?.closest('[data-edit]');
    if (!garde) return x.peindre();
    app.querySelectorAll('.bloc').forEach(e => { const oui = e.dataset.bloc === id; e.classList.toggle('sel', oui); e.querySelector('.b-act')?.remove(); });
    const b = choisi(), t = document.createElement('template'); t.innerHTML = poser(b);
    app.querySelector(`[data-bloc="${id}"]`).prepend(t.content.querySelector('.b-act'));
    app.querySelector('.b-txt')?.remove(); app.querySelector('.toile').insertAdjacentHTML('afterbegin', barreTexte()); placerBarre();
    app.querySelector('.ed-pan').innerHTML = reglages(b); x.change();
  }
  const selection = () => { const r = app.getRootNode(); return r.getSelection ? r.getSelection() : document.getSelection(); };
  const retenir = () => { const s = selection(); if (s?.rangeCount) { const r = s.getRangeAt(0), e = (r.commonAncestorContainer.nodeType === 1 ? r.commonAncestorContainer : r.commonAncestorContainer.parentElement)?.closest('[data-edit]'); if (e) plage = { r: r.cloneRange(), id: e.dataset.edit }; } };
  const propre = h => h.replace(/<(?!\/?(b|strong|i|em|u|br|div)\b)[^>]*>/gi, '').replace(/<(\w+)\s[^>]*>/g, '<$1>');
  const inserer = (type, i) => {
    if (type.startsWith('s:')) { noter(); const l = SECTIONS[type.slice(2)][1](); D().splice(i, 0, ...l); x.V.bloc = null; return x.peindre(); }
    if (!BLOCS[type].def) return x.dire('Bloc non disponible dans la simulation');
    noter(); const b = bloc(type); D().splice(i, 0, b); x.V.bloc = b.id; x.peindre();
  };
  const deplacer = (id, i) => { const d = D(), de = d.findIndex(b => b.id === id); if (de < 0) return; noter(); const [b] = d.splice(de, 1); d.splice(i > de ? i - 1 : i, 0, b); x.peindre(); };
  const rang = (z, ev) => { const e = z?.closest?.('.bloc'); if (e) { const r = e.getBoundingClientRect(); return D().findIndex(b => b.id === e.dataset.bloc) + (ev.clientY >= r.top + r.height / 2 - 2 ? 1 : 0); } return z?.closest?.('.toile') ? D().length : -1; };
  return {
    vue, apres: placerBarre, inserer, rang, deplacer, neuf() { passe = []; futur = []; },
    survol(z, ev) { app.querySelectorAll('.ici').forEach(e => e.classList.remove('ici', 'dessous')); const i = rang(z, ev), l = app.querySelectorAll('.bloc'); if (i < 0) return; if (!l.length) app.querySelector('.depot')?.classList.add('ici'); else if (i < l.length) l[i].classList.add('ici'); else l[l.length - 1].classList.add('ici', 'dessous'); },
    clic(ev) {
      const t = ev.target;
      if (t.closest('[data-f-perso]')) { const p = app.querySelector('.b-perso'); p.hidden = !p.hidden; if (!p.hidden) p.querySelector('select').focus(); return true; }
      if (t.closest('[data-f-inserer]')) {
        const v = variable(app.querySelector('[data-perso=a]').value, app.querySelector('[data-perso=d]').value.trim()), e = app.querySelector(`[data-edit="${x.V.bloc}"]`), b = choisi(); noter();
        const s = document.createElement('span'); s.className = 'var'; s.textContent = v;
        if (plage && plage.id === b.id && e.contains(plage.r.startContainer)) { plage.r.deleteContents(); plage.r.insertNode(s); } else e.append(s);
        // Le curseur se place après la variable, dans un texte ordinaire
        const n = document.createTextNode('\u200b'); s.after(n); e.focus(); const r = document.createRange(); r.setStart(n, 1); r.collapse(true); const z = selection(); z.removeAllRanges(); z.addRange(r); retenir();
        b.html = propre(e.innerHTML).replace(/\u200b/g, ''); app.querySelector('.b-perso').hidden = true; x.change(); return true;
      }
      const m = t.closest('[data-f-cmd]'); if (m) { const e = app.querySelector(`[data-edit="${x.V.bloc}"]`); e.focus(); if (plage?.id === x.V.bloc) { const z = selection(); z.removeAllRanges(); z.addRange(plage.r); } document.execCommand(m.dataset.fCmd); choisi().html = propre(e.innerHTML); x.change(); return true; }
      const e = t.closest('.bloc'); if (e && !t.closest('[data-a]')) { selectionner(e.dataset.bloc); return true; }
      if (t.closest('[data-tuile]')) { x.dire('Faites glisser ce bloc dans l’e-mail'); return true; }
      if (t.closest('.toile') && !t.closest('.b-txt') && !t.closest('[data-a]') && x.V.bloc) { x.V.bloc = null; x.peindre(); return true; }
    },
    saisie(t) {
      if (t.dataset.edit) { const b = D().find(z => z.id === t.dataset.edit); if (!b.tape) { noter(); Object.defineProperty(b, 'tape', { value: 1, configurable: true, enumerable: false }); } b.html = propre(t.innerHTML).replace(/\u200b/g, ''); retenir(); placerBarre(); return x.change(), true; }
      if (t.dataset.s) { cible().o[t.dataset.s] = t.value; x.peindre(); return true; }
      if (t.dataset.b) { const b = choisi(), k = t.dataset.b; if (!b) return; b[k] = t.type === 'checkbox' ? t.checked : t.dataset.nb !== undefined ? +t.value || 0 : t.value; app.querySelector(`[data-bloc="${b.id}"] .b-corps`).innerHTML = rendreBloc(b, { edit: true }); x.change(); return true; }
    },
    retenir,
    // Reprend l’écriture là où le curseur était quand un clic ailleurs a retiré le focus
    reprendre() { const e = plage && plage.id === x.V.bloc && app.querySelector(`[data-edit="${plage.id}"]`); if (!e || !e.contains(plage.r.startContainer)) return; const r = plage.r; e.focus({ preventScroll: true }); const z = selection(); z.removeAllRanges(); z.addRange(r); },
    actions: {
      'b-fermer': () => { x.V.bloc = null; x.peindre(); },
      'b-align': e => { noter(); choisi().align = e.dataset.v; x.peindre(); }, 'b-coul': e => { noter(); choisi()[e.dataset.k] = e.dataset.v; x.peindre(); }, 'b-img': e => { noter(); choisi().img = e.dataset.v; x.peindre(); },
      'b-haut': () => { const i = D().indexOf(choisi()); if (i) deplacer(x.V.bloc, i - 1); }, 'b-bas': () => { const i = D().indexOf(choisi()); if (i < D().length - 1) deplacer(x.V.bloc, i + 2); },
      'b-copie': () => { noter(); const b = { ...choisi(), id: nid() }; D().splice(D().indexOf(choisi()) + 1, 0, b); x.V.bloc = b.id; x.peindre(); }, 'b-suppr': () => { noter(); D().splice(D().indexOf(choisi()), 1); x.V.bloc = null; x.peindre(); },
      'ed-pan': e => { x.V.pan = e.dataset.v; x.peindre(); }, 'ed-sous': e => { x.V.sous = e.dataset.v; x.peindre(); }, 'ed-ecran': e => { x.V.mobile = !!e.dataset.v; x.peindre(); },
      'ed-annuler': () => { if (!passe.length) return; const d = D(); futur.push(JSON.stringify(d)); d.splice(0, d.length, ...JSON.parse(passe.pop())); x.V.bloc = null; x.peindre(); },
      'ed-refaire': () => { if (!futur.length) return; const d = D(); passe.push(JSON.stringify(d)); d.splice(0, d.length, ...JSON.parse(futur.pop())); x.V.bloc = null; x.peindre(); },
      'ed-quitter': () => x.quitterMail()
    }
  };
}
const SECTIONS = {
  intro: ['Image, titre et texte', () => [bloc('image'), bloc('titre'), bloc('texte')]],
  appel: ['Texte et bouton', () => [bloc('texte'), bloc('bouton')]],
  fin: ['Séparateur et pied de page', () => [bloc('separateur'), bloc('pied')]]
};

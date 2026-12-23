// Messagerie et réunions d'équipe, sur le modèle du nouveau Microsoft Teams (vue combinée)
import { ico, racine, sansAccent } from './base.js';
import { typo, brut, norm, nombres, dire, taire } from '../outils.js';
import { I, PRESENCES, PRESENCE_AUTRES, depart, m as message, conv as nouvelleConv } from './teams-donnees.js';
import { composeurs } from './teams-composeur.js';
import { vueReunion } from './teams-reunion.js';
import { tutoriels, missions } from './teams-tutoriels.js';
export { depuisDialogue } from './teams-dialogue.js';

const RAPIDES = ['👍', '❤️', '😆', '😮'];
const EMOJIS = ['👍', '❤️', '😆', '😮', '😢', '😡', '🙂', '😉', '😊', '😅', '🤔', '🙏', '👏', '🎉', '✅', '👀', '🔥', '💡', '☕', '📦', '🚚', '📅', '📞', '👋'];
const heureNum = q => { const [h, n] = q.split(':'); return +h + n / 60; };

async function monter(el, S, { change }) {
  const app = await racine(el, 'teams');
  app.innerHTML = `<div class="haut"><span class="logo">T</span><button class="ic" data-a="rien" title="Précédent">${ico(I.avant)}</button><button class="ic" data-a="rien" title="Suivant">${ico(I.apres)}</button><div class="rech"><label>${ico(I.loupe, 16)}<input type="search" placeholder="Rechercher (Ctrl+Alt+E)" aria-label="Rechercher"></label><div class="res" hidden></div></div><button class="ic" data-a="menu" data-m="plus" title="Paramètres et plus">${ico(I.points)}</button><div data-z="profil"></div></div>
    <div class="corps"><nav class="rail" data-z="rail" aria-label="Applications"></nav><aside class="liste" data-z="liste"></aside><main><div data-z="tete"></div><div class="centre" data-z="centre"></div><div data-z="sugg"></div><div class="pied" data-hote="pied"></div></main></div>
    <div class="reu" hidden></div><div data-z="couche"></div><div class="bulles" role="status" aria-live="polite"></div>`;
  const root = app.getRootNode(), $ = s => app.querySelector(s), z = n => $(`[data-z="${n}"]`);
  const txt = s => brut(typo(s)), minuteurs = new Set();
  let vivant = true, menu = null, modale = null, tape = {}, numero = 0, cherche = '', trouve = '';
  const plus = (f, ms) => { const t = setTimeout(() => { minuteurs.delete(t); if (vivant) f(); }, ms); minuteurs.add(t); return t; };
  const mettre = (x, html) => { if (!x || x._h === html) return false; x.innerHTML = html; x._h = html; return true; };

  // ----- Aides sur l'état -----
  const conv = (id = S.conv) => S.convs.find(c => c.id === id);
  const nomDe = i => S.gens[i]?.nom || i, court = i => nomDe(i).split(' ')[0];
  const nomConv = c => c.nom || c.gens.map(nomDe).join(', ');
  const tous = c => c.messages.flatMap(x => [x, ...x.fil]);
  const trouver = id => { for (const c of S.convs) for (const x of c.messages) { if (x.id === id) return { c, x }; const y = x.fil.find(f => f.id === id); if (y) return { c, x: y, parent: x }; } return {}; };
  const heure = () => { const t = S.heure; let [h, n] = S.heure.split(':').map(Number); if (++n > 59) { n = 0; h++; } S.heure = `${String(h).padStart(2, '0')}:${String(n).padStart(2, '0')}`; return t; };
  const nouveau = () => `n${++numero}`;
  const presenceMoi = () => S.reunion?.phase === 'dedans' ? 'reunion' : S.moi.p;
  const pastille = p => `<i class="pr ${p}" title="${PRESENCE_AUTRES[p]}">${p === 'disponible' ? ico('M6 12.500l4 4 8-8', 8) : p === 'nepas' ? ico('M6 12h12', 8) : p === 'absent' || p === 'bientot' ? ico('M12 6v6l3 3', 8) : p === 'horsligne' ? ico('M8 8l8 8M16 8l-8 8', 8) : ''}</i>`;
  const av = (i, t = 32, pr = true) => { const g = S.gens[i] || { nom: i, c: '#666' }, n = g.nom.split(' '); return `<span class="av" style="--t:${t}px;--c:${g.c}"><b>${i === 'MO' ? 'MO' : (n[0][0] + (n[1]?.[0] || n[0][1])).toUpperCase()}</b>${pr ? pastille(i === 'MO' ? presenceMoi() : g.p) : ''}</span>`; };
  const avConv = (c, t = 32) => c.type === 'direct' ? av(c.gens[0], t) : c.type === 'soi' ? av('MO', t) : `<span class="av carre" style="--t:${t}px;--c:${c.type === 'canal' ? '#5b5fc7' : '#c4314b'}"><b>${c.type === 'canal' ? '#' : ico(I.gens, t * .55)}</b></span>`;
  const mention = t => t.replace(/@\[(\w+)\]/g, (_, i) => `<span class="mention ${i === 'MO' ? 'moi' : ''}">${txt(nomDe(i))}</span>`);
  const corpsMsg = x => x.h || mention(txt(x.t)).replace(/\n/g, '<br>');
  const plat = x => (x.supprime ? 'Ce message a été supprimé.' : x.t || (x.fichiers?.length ? x.fichiers[0] : '')).replace(/@\[(\w+)\]/g, (_, i) => nomDe(i));
  const sorte = n => n.split('.').pop();
  const vueFichier = (n, retirer) => `<button type="button" class="fic" data-a="apercu" data-n="${brut(n)}"><i class="${sorte(n)}">${{ xlsx: 'X', docx: 'W', pdf: 'PDF', pptx: 'P' }[sorte(n)] || ''}</i><span>${brut(n)}</span>${retirer ? `<em data-a="retirer" data-n="${brut(n)}" title="Supprimer la pièce jointe">${ico(I.croix, 14)}</em>` : ico(I.points, 16)}</button>`;

  // ----- Message : bulle (conversation) ou publication (canal) -----
  const vueReac = x => x.reac.length ? `<div class="reacs">${x.reac.map(r => `<button class="${r.qui.includes('MO') ? 'moi' : ''}" data-a="reagir" data-e="${r.e}" title="${r.qui.map(nomDe).join(', ')}">${r.e}<span>${r.qui.length}</span></button>`).join('')}</div>` : '';
  const vueBarre = x => `<div class="outils" role="toolbar" aria-label="Actions sur le message">${RAPIDES.map(e => `<button data-a="reagir" data-e="${e}" title="Réagir">${e}</button>`).join('')}<button data-a="menu" data-m="emoji" title="Plus de réactions">${ico(I.sourire)}</button><u></u><button data-a="citer" title="Répondre">${ico(I.citer)}</button>${x.de === 'MO' ? `<button data-a="modifier" title="Modifier">${ico(I.crayon)}</button>` : ''}<button data-a="menu" data-m="message" title="Plus d’options">${ico(I.points)}</button></div>`;
  const vueCite = id => { const { x } = trouver(id); return x ? `<button class="cite" data-a="aller" data-id="${id}"><b>${txt(nomDe(x.de))}</b> <small>${x.q}</small><span>${txt(plat(x)).slice(0, 160)}</span></button>` : ''; };
  const vueImp = x => x.importance ? `<p class="imp ${x.importance}">${ico(I.priorite, 14)}${x.importance === 'urgent' ? 'URGENT !' : 'IMPORTANT !'}</p>` : '';
  const interieur = x => x.supprime ? `<p class="sup">Ce message a été supprimé.${x.de === 'MO' ? ' <button data-a="retablir">Annuler</button>' : ''}</p>` : `${vueImp(x)}${x.objet ? `<h3>${txt(x.objet)}</h3>` : ''}${x.cite ? vueCite(x.cite) : ''}<div class="t">${corpsMsg(x)}</div>${(x.fichiers || []).map(n => vueFichier(n)).join('')}`;
  const vueBulle = (x, i, l) => {
    const moi = x.de === 'MO', p = l[i - 1], suiteDe = p && p.de === x.de && p.jour === x.jour && !x.apresTrait, der = moi && !l.slice(i + 1).some(y => y.de === 'MO');
    if (composeur.a('edit:' + x.id)) return `<div class="msg moi edition" data-id="${x.id}"><div data-hote="edit:${x.id}"></div></div>`;
    return `<div class="msg ${moi ? 'moi' : ''} ${suiteDe ? 'suite' : ''} ${trouve === x.id ? 'trouve' : ''}" data-id="${x.id}">${moi ? '' : suiteDe ? '<span class="vide"></span>' : av(x.de)}<div class="bloc"><p class="qui">${moi ? '' : `<b>${txt(nomDe(x.de))}</b> `}<time>${x.q}</time>${x.modifie ? ' Modifié' : ''}</p><div class="bul ${x.importance || ''}" tabindex="0">${interieur(x)}</div>${vueReac(x)}${x.supprime ? '' : vueBarre(x)}</div>${der && !x.supprime ? `<span class="recu" title="${x.vu ? 'Vu' : 'Envoyé'}">${ico(x.vu ? I.oeil : I.envoye, 14)}</span>` : ''}</div>`;
  };
  const vueMessages = c => {
    let j = ''; const l = c.messages;
    return `<div class="fil">${l.length ? '' : `<div class="debut">${avConv(c, 64)}<p>Vous commencez une nouvelle conversation avec ${txt(nomConv(c))}</p><small>Tapez votre premier message ci-dessous.</small></div>`}${l.map((x, i) => `${x.jour !== j ? (j = x.jour, `<p class="jour"><span>${j}</span></p>`) : ''}${c.trait === x.id ? '<p class="trait"><span>Dernière lecture</span></p>' : ''}${vueBulle(x, i, l)}`).join('')}${tape[c.id] ? `<div class="tape">${av(tape[c.id], 24, false)}<i></i><i></i><i></i><span>${txt(court(tape[c.id]))} est en train d’écrire…</span></div>` : ''}</div>`;
  };
  const vuePost = x => {
    const un = (y, rep) => composeur.a('edit:' + y.id) ? `<div class="msg edition" data-id="${y.id}"><div data-hote="edit:${y.id}"></div></div>` : `<div class="msg ${rep ? 'rep' : 'tetep'} ${trouve === y.id ? 'trouve' : ''}" data-id="${y.id}">${av(y.de, rep ? 24 : 32)}<div class="bloc"><p class="qui"><b>${txt(nomDe(y.de))}</b> <time>${y.jour === 'Aujourd’hui' ? '' : y.jour + ' '}${y.q}</time>${y.modifie ? ' Modifié' : ''}</p><div class="bul" tabindex="0">${interieur(y)}</div>${vueReac(y)}${y.supprime ? '' : vueBarre(y)}</div></div>`;
    return `<article class="post ${x.importance || ''}" data-post="${x.id}">${un(x)}${x.fil.length ? `<div class="reponses">${x.fil.map(y => un(y, 1)).join('')}</div>` : ''}${composeur.a('rep:' + x.id) ? `<div class="hrep" data-hote="rep:${x.id}"></div>` : `<button class="repondre" data-a="repondre">${ico(I.citer, 16)}Répondre</button>`}</article>`;
  };
  const vueCanal = c => `<div class="fil canal">${c.messages.map(vuePost).join('')}${tape[c.id] ? `<div class="tape">${av(tape[c.id], 24, false)}<i></i><i></i><i></i><span>${txt(court(tape[c.id]))} est en train d’écrire…</span></div>` : ''}</div>`;

  // ----- Colonne de gauche -----
  const ligne = c => {
    const d = c.messages.at(-1), n = c.nonlu > 0, men = n && c.messages.slice(-c.nonlu).some(x => /@\[MO\]/.test(x.t));
    return `<div class="lig ${c.type} ${S.vue === 'chat' && S.conv === c.id ? 'ici' : ''} ${n ? 'nonlu' : ''}" data-conv="${c.id}" data-a="ouvrir" role="button" tabindex="0">${c.type === 'canal' ? '' : avConv(c)}<span class="n"><b>${txt(nomConv(c))}${S.gens[c.gens[0]]?.externe && c.type === 'direct' ? ' <small>(Externe)</small>' : ''}</b>${c.type === 'canal' ? '' : `<em>${tape[c.id] ? 'Écrit…' : d ? txt((d.de === 'MO' && c.type !== 'soi' ? 'Vous : ' : c.type === 'groupe' ? court(d.de) + ' : ' : '') + plat(d)) : ''}</em>`}</span><span class="d">${d && c.type !== 'canal' ? `<time>${d.jour === 'Aujourd’hui' ? d.q : d.jour === 'Hier' ? 'Hier' : '25/01'}</time>` : ''}${c.sourdine ? ico(I.sourdine, 14) : ''}${men ? '<u class="arob">@</u>' : n ? '<u class="pt" title="Non lu"></u>' : ''}</span><button class="ic" data-a="menu" data-m="conv" title="Plus d’options">${ico(I.points, 16)}</button></div>`;
  };
  function vueListe() {
    if (S.vue === 'activite') return `<header><h1>Activité</h1></header><div class="defile">${activite().map(({ c, x, quoi }) => `<button class="lig act" data-a="aller" data-id="${x.id}">${av(quoi.de || x.de)}<span class="n"><b>${txt(quoi.t)}</b><em>${txt(nomConv(c))} : ${txt(plat(x))}</em></span><span class="d"><time>${x.q}</time></span></button>`).join('') || '<p class="rien">Aucune activité récente.</p>'}</div>`;
    if (S.vue === 'appels') return `<header><h1>Appels</h1></header><div class="defile"><h2>Numérotation abrégée</h2>${['CM', 'KH', 'IR', 'PW'].map(i => `<div class="lig">${av(i)}<span class="n"><b>${nomDe(i)}</b><em>${S.gens[i].role}</em></span><button class="ic vu" data-a="appel" data-qui="${i}" title="Appel audio">${ico(I.tel)}</button></div>`).join('')}</div>`;
    const f = S.filtre, garde = c => (!f || f === 'nonlu' && (c.nonlu || c.id === S.conv && c.gardee) || f === 'conv' && c.type !== 'canal' || f === 'canal' && c.type === 'canal') && !c.masquee;
    const v = S.convs.filter(garde), sec = (n, l) => l.length ? `<h2>${ico(I.bas, 12)}${n}</h2>${l.map(ligne).join('')}` : '';
    const tri = l => [...l].sort((a, b) => (b.ordre || 0) - (a.ordre || 0));
    const equipes = [...new Set(v.filter(c => c.type === 'canal').map(c => c.equipe))];
    return `<header><h1>Conversation</h1><button class="ic" data-a="menu" data-m="liste" title="Autres options de liste">${ico(I.points)}</button><button class="ic" data-a="loupe" title="Rechercher">${ico(I.loupe)}</button><button class="ic" data-a="neuf" title="Nouveau message">${ico(I.neuf)}</button></header>
      <div class="filtres">${[['nonlu', 'Non lu'], ['canal', 'Canaux'], ['conv', 'Conversations']].map(([k, n]) => `<button data-a="filtre" data-k="${k}" class="${f === k ? 'oui' : ''}" aria-pressed="${f === k}">${n}</button>`).join('')}</div>
      <div class="defile">${sec('Favoris', v.filter(c => c.favori))}${sec('Conversations', tri(v.filter(c => !c.favori && c.type !== 'canal')))}${equipes.length ? `<h2>${ico(I.bas, 12)}Équipes et canaux</h2>${equipes.map(e => `<p class="eq"><span class="av carre" style="--t:24px;--c:${e === 'Brumelle' ? '#5b5fc7' : '#0e700e'}"><b>${e[0]}</b></span>${txt(e)}</p>${v.filter(c => c.equipe === e).map(ligne).join('')}`).join('')}` : ''}${v.length ? '' : '<p class="rien">Vous êtes à jour. Aucun message non lu.</p>'}</div>`;
  }
  const activite = () => S.convs.flatMap(c => tous(c).flatMap(x => [...(/@\[MO\]/.test(x.t) ? [{ c, x, quoi: { t: `${court(x.de)} vous a mentionnée` } }] : []), ...(x.de === 'MO' ? x.reac.flatMap(r => r.qui.filter(q => q !== 'MO').map(q => ({ c, x, quoi: { de: q, t: `${court(q)} a réagi ${r.e} à votre message` } }))) : [])])).reverse();

  // ----- Centre : conversation, calendrier, OneDrive -----
  function vueTete() {
    if (S.vue === 'neuf') return `<div class="tete neuf"><label>À :</label>${S.neuf.map(i => `<span class="puce">${av(i, 20, false)}${txt(nomDe(i))}<button data-a="sansdest" data-qui="${i}" title="Supprimer">${ico(I.croix, 12)}</button></span>`).join('')}<input data-champ="dest" placeholder="${S.neuf.length ? '' : 'Entrez un nom, un e-mail, un groupe ou une étiquette'}" aria-label="À" autocomplete="off"></div>`;
    if (S.vue === 'calendrier') return `<div class="tete cal"><h1>Calendrier</h1><span></span><button class="gris" data-a="rien">Rejoindre avec un ID</button><button class="fort" data-a="rien">${ico(I.plus, 16)}Nouvelle réunion</button></div>`;
    if (S.vue === 'fichiers') return '<div class="tete"><h1>OneDrive</h1><span></span></div>';
    if (S.vue !== 'chat') return '';
    const c = conv(); if (!c) return '';
    const t = [['conv', c.type === 'canal' ? 'Publications' : 'Conversation'], ['fic', c.type === 'canal' ? 'Fichiers' : 'Partagé'], ...(S.dialogue?.fiche && S.dialogue.conv === c.id ? [['notes', 'Notes']] : [])];
    const g = c.type === 'direct' && S.gens[c.gens[0]];
    return `<div class="tete">${avConv(c)}<h1>${txt(nomConv(c))}${g?.externe ? ' <small>(Externe)</small>' : ''}</h1><div class="ong" role="tablist">${t.map(([k, n]) => `<button role="tab" data-a="onglet" data-k="${k}" aria-selected="${S.onglet === k}" class="${S.onglet === k ? 'oui' : ''}">${n}</button>`).join('')}<button class="ic" data-a="rien" title="Ajouter un onglet">${ico(I.plus, 16)}</button></div><span></span>${c.type === 'canal' || c.type === 'soi' ? '' : `<button class="ic" data-a="appel" data-video="1" title="Appel vidéo">${ico(I.cam)}</button><button class="ic" data-a="appel" title="Appel audio">${ico(I.tel)}</button>`}${c.type === 'soi' ? '' : `<button class="ic nb" data-a="menu" data-m="gens" title="Afficher et ajouter des participants">${ico(I.gens)}<small>${c.gens.length + 1}</small></button>`}<button class="ic" data-a="menu" data-m="conv" title="Plus d’options">${ico(I.points)}</button></div>`;
  }
  function vueCalendrier() {
    const H = 46, D = 8, noms = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], h = v => `${String(Math.floor(v)).padStart(2, '0')}:${v % 1 ? '30' : '00'}`, now = heureNum(S.heure);
    return `<div class="cal"><div class="calbar"><button class="gris" data-a="rien">Aujourd’hui</button><button class="ic" data-a="rien" title="Semaine précédente">${ico(I.avant)}</button><button class="ic" data-a="rien" title="Semaine suivante">${ico(I.apres)}</button><b>${S.mois}</b><span></span><button class="gris" data-a="rien">${ico(I.agenda, 16)}Semaine de travail</button></div>
      <div class="jours"><i></i>${noms.map((n, k) => `<div class="${k === S.auj ? 'auj' : ''}"><b>${S.semaine[k]}</b>${n}</div>`).join('')}</div>
      <div class="grille" style="height:${H * 10}px"><div class="hs">${Array.from({ length: 10 }, (_, k) => `<span style="top:${k * H}px">${D + k}:00</span>`).join('')}</div>${noms.map((_, k) => `<div class="col ${k === S.auj ? 'auj' : ''}">${k === S.auj ? `<hr style="top:${(now - D) * H}px">` : ''}${S.agenda.filter(e => e.j === k).map(e => `<div class="evt ${e.conv ? '' : 'sans'}" data-evt="${e.id}" data-a="menu" data-m="evt" role="button" tabindex="0" style="top:${(e.de - D) * H + 1}px;height:${Math.max((e.a - e.de) * H, 44) - 3}px"><b>${txt(e.titre)}</b><small>${e.lieu || 'Réunion Microsoft Teams'}</small>${enCours(e) ? '<button class="fort" data-a="rejoindre">Rejoindre</button>' : ''}<em class="sr">${h(e.de)}</em></div>`).join('')}</div>`).join('')}</div></div>`;
  }
  const enCours = e => e.conv && e.j === S.auj && !S.finies.some(f => f.id === e.id) && Math.abs(heureNum(S.heure) - e.de) < 0.6;
  const vueFichiers = (l, titre) => `<div class="fichiers"><h2>${titre}</h2>${l.length ? `<table><thead><tr><th>Nom</th><th>Modifié</th><th>Modifié par</th></tr></thead><tbody>${l.map(f => `<tr data-a="apercu" data-n="${brut(f.n)}" tabindex="0"><td><i class="${sorte(f.n)}">${{ xlsx: 'X', docx: 'W', pdf: 'PDF' }[sorte(f.n)]}</i>${brut(f.n)}</td><td>${f.q}</td><td>${txt(f.par)}</td></tr>`).join('')}</tbody></table>` : '<p class="rien">Les fichiers partagés ici apparaîtront dans cet onglet.</p>'}</div>`;
  function vueCentre() {
    if (S.vue === 'calendrier') return vueCalendrier();
    if (S.vue === 'fichiers') return vueFichiers(S.fichiers, 'Mes fichiers');
    if (S.vue === 'activite') return '<div class="accueil"><p>Sélectionnez une activité pour l’ouvrir.</p></div>';
    if (S.vue === 'appels') return `<div class="accueil">${ico(I.tel, 40)}<p>Choisissez une personne à appeler.</p></div>`;
    const c = S.vue === 'neuf' ? (S.neuf.length ? cible() : null) : conv();
    if (!c) return '<div class="accueil"></div>';
    if (S.vue === 'chat' && S.onglet === 'fic') return vueFichiers(tous(c).flatMap(x => (x.fichiers || []).map(n => ({ n, q: x.jour, par: nomDe(x.de) }))), 'Partagé');
    if (S.vue === 'chat' && S.onglet === 'notes') return `<div class="notes"><label for="nt">Vos notes : vous en aurez besoin pour le compte rendu</label><textarea id="nt" data-champ="notes" placeholder="Prenez des notes…"></textarea></div>`;
    return c.type === 'canal' ? vueCanal(c) : vueMessages(c);
  }

  // ----- Dialogue guidé : réponses suggérées au-dessus de la zone de saisie -----
  const D = () => S.dialogue;
  function vueSugg() {
    const d = D(); if (!d) return '';
    if (d.fini) return `<div class="sugg"><p class="bilan"><b>Conversation terminée.</b> ${d.premier} bonne${d.premier > 1 ? 's' : ''} réponse${d.premier > 1 ? 's' : ''} sur ${d.tours.length} du premier coup.</p></div>`;
    const t = d.tours[d.k]; if (!t || d.phase === 'attente') return '<div class="sugg attente"></div>';
    if (d.phase === 'explique') return `<div class="sugg"><p class="avis juste" role="status"><b>C’est juste.</b> ${txt(t.e)}</p><button class="fort" data-a="suite">${d.k + 1 < d.tours.length ? 'Continuer' : 'Terminer'}</button></div>`;
    const oral = d.mode === 'reunion';
    return `<div class="sugg"><p class="ques">${t.dit ? (oral ? 'Répondez d’abord à voix haute, puis choisissez ce que vous dites.' : 'Réponses suggérées') : (oral ? 'Vous parlez en premier.' : 'Vous écrivez en premier.')}${oral && t.dit ? `<button data-a="reecouter">${ico(I.son, 16)}Réécouter</button><button data-a="reecouter" data-lent="1">Plus lentement</button>` : ''}</p><div>${t.ordre.map(i => `<button data-a="choisir" data-n="${i}" ${d.faux.includes(i) ? 'disabled' : ''}>${txt(t.o[i])}</button>`).join('')}</div>${d.avis ? `<p class="avis faux" role="status">${txt(d.avis)}</p>` : ''}</div>`;
  }
  function choisir(n) {
    const d = D(), t = d.tours[d.k]; if (d.phase !== 'choix') return;
    if (d.mode === 'reunion' && !S.reunion?.micro) { d.avis = 'Personne ne vous entend : votre micro est coupé. Activez-le dans la barre du haut, puis choisissez.'; return peindre(); }
    if (n !== 0) { if (!d.faux.includes(n)) d.faux.push(n); d.avis = 'Pas encore. Imaginez la réaction de l’autre personne, puis essayez une autre réponse.'; return peindre(); }
    if (!d.faux.length) d.premier++;
    d.avis = ''; d.faux = []; d.phase = 'explique';
    if (t.dit) d.fil.push(`${d.nom} : ${t.dit}`); d.fil.push(`Moi : ${t.o[0]}`);
    if (d.mode === 'reunion') reu.jeParle(t.o[0]); else { const x = message('MO', t.o[0], heure(), { id: nouveau(), vu: false }); conv(d.conv).messages.push(x); plus(() => { x.vu = true; peindre(); }, 700); }
    peindre('bas'); (app.querySelector('.sugg [data-a=suite]'))?.focus({ preventScroll: true });
  }
  function suiteDialogue() {
    const d = D(); if (d.phase !== 'explique') return;
    if (d.k + 1 >= d.tours.length) { d.fini = true; if (d.mode === 'chat' && d.fiche) modale = { type: 'fiche' }; return peindre('bas'); }
    d.k++; d.phase = 'attente'; const t = d.tours[d.k];
    if (d.mode === 'reunion') { d.phase = 'choix'; peindre(); return reu.reprendre(); }
    if (!t.dit) { d.phase = 'choix'; return peindre('bas'); }
    ecrit(d.conv, d.de, t.dit, 900, () => { d.phase = 'choix'; });
  }
  function verifierFiche() {
    const d = D(), z = [...app.querySelectorAll('.fiche [data-f]')]; d.vals = z.map(x => x.value.trim());
    if (d.vals.some(v => !v)) { d.souci = 'Remplissez toutes les cases.'; return peindre(); }
    d.essais = (d.essais || 0) + 1;
    d.juge = d.fiche.map((c, i) => { const v = d.vals[i], n = ` ${norm(v)} `; return c.o ? v === c.o[0] : c.n !== undefined ? nombres(v).some(x => Math.abs(x - c.n) <= (c.tol ?? 0.01)) : c.r.some(r => n.includes(` ${norm(r)} `)); });
    const faux = d.juge.filter(x => !x).length;
    d.souci = faux && d.essais < 2 ? `${faux} case${faux > 1 ? 's' : ''} à revoir. Encore un essai.` : '';
    if (!faux || d.essais > 1) d.rendu = true;
    peindre();
  }
  const vueFiche = () => { const d = D(); return `<div class="voile"><div class="fen fiche" role="dialog" aria-modal="true" aria-label="Compte rendu"><h2>Compte rendu</h2><p>Remplissez la fiche avec vos notes, sans relire la conversation.</p>${S.notes ? `<p class="mesnotes"><b>Vos notes</b><br>${brut(S.notes).replace(/\n/g, '<br>')}</p>` : ''}${d.fiche.map((c, i) => { const j = d.juge?.[i], att = c.o ? c.o[0] : c.n !== undefined ? `${String(c.n).replace('.', ',')} ${c.u || ''}` : c.r[0], bl = d.rendu || j ? 'disabled' : ''; return `<label>${txt(c.l)}<span>${c.o ? `<select data-f="${i}" ${bl}><option value="">Choisir…</option>${c.ordre.map(k => `<option value="${brut(c.o[k])}" ${d.vals?.[i] === c.o[k] ? 'selected' : ''}>${txt(c.o[k])}</option>`).join('')}</select>` : `<input data-f="${i}" ${bl} autocomplete="off" value="${brut(d.vals?.[i] || '')}">`}${c.u ? `<em>${txt(c.u)}</em>` : ''}</span></label>${j === undefined ? '' : `<p class="avis ${j ? 'juste' : 'faux'}">${j ? `C’est juste. ${txt(c.e || '')}` : d.rendu ? `Réponse : ${txt(att)}. ${txt(c.e || '')}` : 'Vérifiez dans vos notes.'}</p>`}`; }).join('')}${d.souci ? `<p class="avis faux" role="status">${d.souci}</p>` : ''}<footer>${d.rendu ? '<button class="gris" data-a="fermer">Fermer</button>' : '<button class="fort" data-a="fiche">Enregistrer le compte rendu</button>'}</footer></div></div>`; };

  // ----- Menus et fenêtres -----
  const item = (a, i, t, plus = '') => `<button data-a="${a}" ${plus}>${i ? ico(i, 18) : '<s></s>'}<span>${t}</span></button>`;
  const MENUS = {
    plus: () => item('rien', I.reglages, 'Paramètres') + item('rien', I.agenda, 'Mode d’affichage') + item('rien', null, 'Raccourcis clavier') + item('rien', null, 'À propos'),
    liste: () => item('toutlu', I.oeil, 'Marquer tout comme lu') + item('rien', I.vue, 'Personnaliser l’affichage') + item('rien', I.plus, 'Nouvelle section') + item('rien', I.gens, 'Afficher toutes vos équipes et canaux'),
    conv: x => { const c = conv(x.conv); return item('marquer', I.oeil, c.nonlu ? 'Marquer comme lu' : 'Marquer comme non lu') + item('favori', I.epingle, c.favori ? 'Supprimer des favoris' : 'Ajouter aux favoris') + item('sourdine', I.sourdine, c.sourdine ? 'Activer les notifications' : 'Désactiver les notifications') + (c.type === 'canal' ? '' : item('masquer', I.croix, 'Masquer')); },
    message: x => { const { x: g } = trouver(x.id), moi = g.de === 'MO'; return item('citer', I.citer, 'Répondre') + item('transferer', I.transf, 'Transférer') + item('lien', I.lien, 'Copier le lien') + (moi ? item('modifier', I.crayon, 'Modifier') + item('supprimer', I.poubelle, 'Supprimer') : item('nonluici', I.oeil, 'Marquer comme non lu')) + item('rien', I.epingle, 'Épingler') + item('rien', I.son, 'Lecteur immersif'); },
    emoji: () => `<div class="emo">${EMOJIS.map(e => `<button data-a="emoji" data-e="${e}">${e}</button>`).join('')}</div>`,
    actions: () => `<h4>Actions et applications</h4>${item('menu', I.trombone, 'Joindre un fichier', 'data-m="joindre"')}${item('menu', I.priorite, 'Définir les options de remise', 'data-m="remise"')}${item('rien', I.agenda, 'Planifier l’envoi')}${item('rien', I.ecrire, 'Boucle')}${item('rien', I.vue, 'Sondages')}${item('rien', I.cam, 'Enregistrer un clip vidéo')}`,
    joindre: () => item('nuage', I.nuage, 'Joindre des fichiers cloud') + item('nuage', I.ecran, 'Charger à partir de cet appareil', 'data-local="1"'),
    remise: x => [['', 'Standard', ''], ['important', 'Important', 'Le message porte la mention IMPORTANT !'], ['urgent', 'Urgent', 'Notifie toutes les 2 minutes pendant 20 minutes']].map(([k, n, d]) => `<button data-a="remise" data-k="${k}" class="rm ${k}">${k ? ico(k === 'urgent' ? I.cloche : I.priorite, 18) : '<s></s>'}<span>${n}<small>${d}</small></span>${(composeur.lire(x.cle)?.importance || '') === k ? ico(I.coche, 16) : ''}</button>`).join(''),
    gens: x => { const c = conv(x.conv); return `<h4>Participants (${c.gens.length + 1})</h4>${['MO', ...c.gens].map(i => `<div class="pers">${av(i)}<span>${txt(nomDe(i))}<small>${txt(S.gens[i].role)}</small></span></div>`).join('')}${item('rien', I.gens, 'Ajouter des personnes')}`; },
    evt: x => { const e = S.agenda.find(a => a.id === x.evt), h = v => `${String(Math.floor(v)).padStart(2, '0')}:${v % 1 ? '30' : '00'}`; return `<div class="fiche-evt"><h3>${txt(e.titre)}</h3><p>${h(e.de)} - ${h(e.a)}</p><p>${e.lieu || 'Réunion Microsoft Teams'}</p><div>${e.avec.map(i => av(i, 28)).join('')}</div>${e.conv ? `<p class="bts"><button class="fort" data-a="rejoindre">Rejoindre</button><button class="gris" data-a="convevt">Conversation avec les participants</button></p>` : ''}</div>`; },
    profil: () => `<div class="profil"><p class="org">Brumelle</p><div class="pers">${av('MO', 48)}<span><b>Moi</b><small>moi@brumelle.exemple</small></span></div>${item('menu', null, `${pastille(presenceMoi())}${PRESENCES[presenceMoi()]}`, 'data-m="statut" class="st"')}${S.moi.message ? `<div class="msgst"><p>${txt(S.moi.message)}</p><button data-a="menu" data-m="msgstatut" title="Modifier le message de statut">${ico(I.crayon, 16)}</button><button data-a="effstatut" title="Supprimer le message de statut">${ico(I.poubelle, 16)}</button></div>` : item('menu', I.crayon, 'Définir un message de statut', 'data-m="msgstatut"')}${item('rien', I.gens, 'Se déconnecter')}</div>`,
    statut: () => Object.keys(PRESENCES).slice(0, 6).map(p => `<button data-a="statut" data-k="${p}" class="st"><s></s><span>${pastille(p)}${PRESENCES[p]}</span>${S.moi.p === p ? ico(I.coche, 16) : ''}</button>`).join('') + item('rien', I.agenda, 'Durée') + item('statut', I.citer, 'Réinitialiser le statut', 'data-k="disponible"'),
    msgstatut: () => `<form class="fst"><h4>Définir un message de statut</h4><textarea data-champ="msgst" rows="3" maxlength="280" placeholder="Tapez votre message de statut ici">${brut(S.moi.message)}</textarea><label><input type="checkbox" data-champ="affst" ${S.moi.affiche ? 'checked' : ''}> Afficher quand des personnes m’envoient un message</label><label class="l">Effacer le message de statut après<select data-champ="durst">${['Jamais', '1 heure', '4 heures', 'Aujourd’hui', 'Cette semaine', 'Personnalisé'].map(d => `<option ${d === (S.moi.duree || 'Aujourd’hui') ? 'selected' : ''}>${d}</option>`).join('')}</select></label><button class="fort">Terminé</button></form>`,
    dest: () => { const q = sansAccent($('[data-champ=dest]')?.value), l = Object.keys(S.gens).filter(i => i !== 'MO' && !S.neuf.includes(i) && sansAccent(S.gens[i].nom).includes(q)); return l.map(i => `<button class="pers" data-a="dest" data-qui="${i}">${av(i)}<span>${txt(nomDe(i))}<small>${txt(S.gens[i].role)}</small></span></button>`).join('') || '<p class="rien">Aucun résultat</p>'; }
  };
  const MODALES = {
    fiche: vueFiche,
    cloud: x => `<div class="voile" data-a="voile"><div class="fen cloud" role="dialog" aria-modal="true" aria-label="Fichiers"><h2>${x.local ? 'Cet appareil : Documents' : 'OneDrive : Mes fichiers'}</h2><div class="flist">${S.fichiers.map(f => `<label><input type="radio" name="f" value="${brut(f.n)}"><i class="${sorte(f.n)}">${{ xlsx: 'X', docx: 'W', pdf: 'PDF' }[sorte(f.n)]}</i><span>${brut(f.n)}</span><small>${f.q}</small></label>`).join('')}</div><footer><button class="gris" data-a="fermer">Annuler</button><button class="fort" data-a="joindre">Joindre</button></footer></div></div>`,
    apercu: x => { const f = S.fichiers.find(g => g.n === x.n); return `<div class="voile" data-a="voile"><div class="fen" role="dialog" aria-modal="true" aria-label="${brut(x.n)}"><h2>${brut(x.n)}</h2><table class="ap">${(f?.vue || [['Aperçu non disponible dans la simulation']]).map(l => `<tr>${l.map(v => `<td>${txt(v)}</td>`).join('')}</tr>`).join('')}</table><footer><button class="gris" data-a="fermer">Fermer</button></footer></div></div>`; },
    transferer: x => `<div class="voile" data-a="voile"><div class="fen" role="dialog" aria-modal="true" aria-label="Transférer ce message"><h2>Transférer ce message</h2><p class="mesnotes">${txt(plat(trouver(x.id).x))}</p>${S.convs.filter(c => c.type !== 'canal').map(c => `<button class="pers" data-a="vers" data-c="${c.id}">${avConv(c)}<span>${txt(nomConv(c))}</span></button>`).join('')}<footer><button class="gris" data-a="fermer">Annuler</button></footer></div></div>`
  };
  function vueCouche() { return (modale ? MODALES[modale.type](modale) : '') + (menu ? `<div class="menu m-${menu.type}" role="menu">${MENUS[menu.type](menu)}</div>` : ''); }
  function placerMenu() {
    const M = $('[data-z=couche] .menu'); if (!M || !menu) return;
    const A = app.getBoundingClientRect(), a = menu.r, w = M.offsetWidth, h = M.offsetHeight;
    let x = menu.droite ? a.right - w : a.left, y = a.bottom + 4; if (y + h > A.bottom - 6) y = a.top - h - 4;
    M.style.left = `${Math.min(Math.max(x - A.left, 6), A.width - w - 6)}px`; M.style.top = `${Math.min(Math.max(y - A.top, 6), Math.max(A.height - h - 6, 6))}px`;
  }

  // ----- Affichage -----
  const badge = () => S.convs.filter(c => c.nonlu && !c.sourdine && c.type !== 'canal').length;
  function peindre(ou) {
    if (!vivant) return;
    const fil = z('centre'), auBas = fil.scrollHeight - fil.scrollTop - fil.clientHeight < 60, dans = S.reunion?.phase, nb = badge();
    mettre(z('profil'), `<button class="moi" data-a="menu" data-m="profil" title="Votre profil">${av('MO', 32)}</button>`);
    mettre(z('rail'), [['activite', 'Activité', I.cloche], ['chat', 'Conversation', I.bulle], ['calendrier', 'Calendrier', I.agenda], ['appels', 'Appels', I.tel], ['fichiers', 'OneDrive', I.nuage]].map(([k, n, i]) => `<button data-a="vue" data-k="${k}" class="${S.vue === k || k === 'chat' && S.vue === 'neuf' ? 'ici' : ''}">${ico(i, 22)}<span>${n}</span>${k === 'chat' && nb ? `<u>${nb}</u>` : ''}</button>`).join('') + `<button data-a="rien" title="Afficher plus d’applications">${ico(I.points, 22)}</button><button data-a="rien">${ico(I.plusapp, 22)}<span>Applications</span></button>`);
    const y = z('liste').querySelector('.defile')?.scrollTop || 0; z('liste').hidden = S.vue === 'calendrier' || S.vue === 'fichiers';
    if (mettre(z('liste'), vueListe())) { const d = z('liste').querySelector('.defile'); if (d) d.scrollTop = y; }
    mettre(z('tete'), vueTete());
    const actif = root.activeElement, dansCp = actif?.closest('.cp'), change1 = mettre(fil, dans ? '' : vueCentre());
    if (change1 && S.onglet === 'notes') { const n = fil.querySelector('[data-champ=notes]'); if (n) n.value = S.notes; }
    const sg = z('sugg'), voir = D()?.mode === 'chat' && S.vue === 'chat' && S.conv === D().conv && S.onglet === 'conv'; const change2 = mettre(sg, voir ? vueSugg() : '');
    reu.peindre(); composeur.placer();
    if (dansCp && dansCp.isConnected && root.activeElement !== actif) composeur.focus(dansCp.dataset.cle);
    if (mettre(z('couche'), vueCouche()) || menu) placerMenu();
    if ((S.vue === 'chat' || S.vue === 'neuf') && (ou === 'bas' || (change1 || change2) && auBas && ou !== 'fixe')) fil.scrollTop = fil.scrollHeight;
    change();
  }

  // ----- Vie de la messagerie -----
  function lue(c) { if (c.nonlu) { c.trait = c.messages.at(-c.nonlu)?.id; c.gardee = true; } c.nonlu = 0; }
  function ouvrir(id) {
    const avant = conv(); if (avant && avant.id !== id) { delete avant.trait; delete avant.gardee; }
    S.vue = 'chat'; S.conv = id; S.onglet = 'conv'; menu = null; trouve = ''; const c = conv(); c.masquee = false; lue(c); app.querySelectorAll('.notif').forEach(b => b.dataset.c === id && b.remove());
    composeur.ouvrir(id, { conv: c, canal: c.type === 'canal' }); peindre('bas'); if (c.type !== 'canal' && !(D() && D().conv === id)) composeur.focus(id);
  }
  const aller = id => { const { c, x, parent } = trouver(id); if (!c) return; ouvrir(c.id); trouve = id; peindre('fixe'); $(`.msg[data-id="${parent ? parent.id : x.id}"]`)?.scrollIntoView({ block: 'center' }); };
  const visible = c => S.reunion?.phase === 'dedans' ? S.reunion.conv === c.id && S.reunion.panneau === 'conv' : S.vue === 'chat' && S.conv === c.id && S.onglet === 'conv';
  function recevoir(id, x, parent) {
    const c = conv(id); (parent ? trouver(parent).x.fil : c.messages).push(x); c.ordre = ++numero; c.masquee = false;
    if (!visible(c)) { c.nonlu++; if (!c.sourdine && S.moi.p !== 'nepas') bulle(`${av(x.de, 40)}<span><b>${txt(nomDe(x.de))}</b>${c.type === 'direct' ? '' : `<small>${txt(nomConv(c))}</small>`}<em>${txt(plat(x)).slice(0, 90)}</em></span>`, 5200, id); }
    peindre();
  }
  function ecrit(id, de, t, delai = 1300, fin, plusMsg = {}, parent) {
    tape[id] = de; peindre();
    plus(() => { delete tape[id]; fin?.(); recevoir(id, message(de, t, heure(), { id: nouveau(), ...plusMsg }), parent); }, delai);
  }
  // Réponses prévues dans les données : la première qui correspond au message envoyé
  function reagir(c, x, parent) {
    const lu = c.gens.some(i => ['disponible', 'occupe'].includes(S.gens[i]?.p));
    if (lu) plus(() => { x.vu = true; peindre(); }, 1100);
    const s = S.scripts.find(r => !r.fait && r.conv === c.id && (!r.si || r.si.test(x.t)) && (!r.dansFil || parent)); if (!s) return; s.fait = true;
    let t = 1500;
    if (s.reac) plus(() => { x.vu = true; x.reac.push({ e: s.reac[1], qui: [s.reac[0]] }); peindre(); }, t);
    for (const r of s.rep || []) { const d = Math.min(900 + r.t.length * 22, 2600); plus(() => { x.vu = true; ecrit(c.id, r.de, r.t, d, null, { fichiers: r.fichiers }, parent && s.dansFil ? parent : null); }, t); t += d + 500; }
  }
  const cible = () => { const g = S.neuf; return S.convs.find(c => (g.length === 1 ? c.type === 'direct' : c.type === 'groupe') && c.gens.length === g.length && g.every(i => c.gens.includes(i))) || nouvelleConv(`c-${g.join('-')}`, g.length === 1 ? 'direct' : 'groupe', '', [...g]); };
  // Appelé par la zone de saisie
  function envoyer(cle, b) {
    if (cle.startsWith('edit:')) { const { x } = trouver(cle.slice(5)); if (x) { if (x.t !== b.t || x.h !== b.h) x.modifie = true; Object.assign(x, { t: b.t, h: b.h, mentions: b.mentions, importance: b.importance }); } composeur.fermer(cle); peindre('fixe'); return true; }
    let c = b.conv, parent = null;
    if (cle === 'neuf') { if (!S.neuf.length) { info('Ajoutez au moins une personne dans le champ À.'); return false; } c = cible(); if (!S.convs.includes(c)) S.convs.push(c); }
    if (cle.startsWith('rep:')) parent = cle.slice(4);
    if (D() && !D().fini && D().conv === c.id && D().mode === 'chat') { info('Ici, choisissez une des réponses proposées au-dessus.'); return false; }
    const x = message('MO', b.t, heure(), { id: nouveau(), h: b.h, mentions: b.mentions, importance: b.importance, fichiers: b.fichiers, cite: b.cite, objet: b.objet, vu: false });
    (parent ? trouver(parent).x.fil : c.messages).push(x); c.ordre = ++numero; delete c.trait; c.nonlu = 0;
    if (parent) composeur.fermer(cle); if (cle === c.id && c.type === 'canal') composeur.reduire(cle);
    if (cle === 'neuf') { S.neuf = []; ouvrir(c.id); }
    reagir(c, x, parent); peindre('bas'); return true;
  }
  function bulle(html, ms = 3200, id) { const b = document.createElement('div'); b.className = id ? 'notif' : 'info'; b.innerHTML = html; if (id) { b.dataset.a = 'notif'; b.dataset.c = id; } const B = $('.bulles'); [...B.children].slice(0, -1).forEach(x => x.remove()); B.append(b); plus(() => b.remove(), ms); }
  const info = t => bulle(txt(t));
  const mur = S.gens;
  const composeur = composeurs(app, { gens: mur, av, nomDe, vueCite, vueFichier, txt, envoyer, change: () => change(), conv: () => conv(S.reunion?.phase === 'dedans' ? S.reunion.conv : S.conv), statutDe: c => c?.type === 'direct' && S.gens[c.gens[0]]?.statut });
  const reu = vueReunion({ app, S, mettre, txt, av, nomDe, court, plus, peindre, info, vueMessages: c => vueMessages(c), conv, heure, composeur, vueSugg, D, ouvrirFiche: () => { modale = { type: 'fiche' }; }, nouvelleConv: c => { if (!conv(c.id)) S.convs.push(c); }, lue, dire, taire });

  app._pied = () => S.reunion?.phase === 'dedans' ? '' : S.vue === 'neuf' ? 'neuf' : S.vue === 'chat' && S.onglet === 'conv' ? S.conv : '';
  app._peindre = () => peindre('fixe');

  // ----- Recherche -----
  function chercher() {
    const R = $('.res'), q = sansAccent(cherche); if (!q) { R.hidden = true; return; }
    const p = Object.keys(S.gens).filter(i => i !== 'MO' && sansAccent(S.gens[i].nom).includes(q)), M = S.convs.flatMap(c => tous(c).filter(x => !x.supprime && sansAccent(plat(x) + ' ' + (x.objet || '')).includes(q)).map(x => ({ c, x }))).reverse().slice(0, 5), F = S.fichiers.filter(f => sansAccent(f.n).includes(q));
    R.hidden = false;
    R.innerHTML = `${p.length ? `<h4>Personnes</h4>${p.map(i => `<button data-a="rpers" data-qui="${i}">${av(i, 28)}<span>${txt(nomDe(i))}<small>${txt(S.gens[i].role)}</small></span></button>`).join('')}` : ''}${M.length ? `<h4>Messages</h4>${M.map(({ c, x }) => `<button data-a="rmsg" data-id="${x.id}">${av(x.de, 28)}<span>${txt(plat(x)).slice(0, 110)}<small>${txt(nomDe(x.de))}, ${c.type === 'canal' ? `${c.equipe} > ${txt(nomConv(c))}` : c.type === 'groupe' ? txt(nomConv(c)) : 'conversation'}, ${x.jour === 'Aujourd’hui' ? x.q : x.jour}</small></span></button>`).join('')}` : ''}${F.length ? `<h4>Fichiers</h4>${F.map(f => `<button data-a="apercu" data-n="${brut(f.n)}">${ico(I.fichier, 22)}<span>${brut(f.n)}<small>${txt(f.par)}</small></span></button>`).join('')}` : ''}${p.length + M.length + F.length ? '' : '<p class="rien">Aucun résultat. Essayez un seul mot : un nom ou un numéro.</p>'}`;
  }
  const finRecherche = () => { cherche = ''; $('.rech input').value = ''; $('.res').hidden = true; };

  // ----- Actions -----
  const direct = i => { let c = S.convs.find(x => x.type === 'direct' && x.gens[0] === i); if (!c) S.convs.push(c = nouvelleConv('c-' + i, 'direct', '', [i])); return c; };
  const A = {
    rien: () => { menu = null; info('Non disponible dans la simulation.'); peindre(); },
    vue: b => { S.vue = b.dataset.k; if (S.vue === 'chat') return ouvrir(S.conv); peindre(); },
    ouvrir: b => ouvrir(b.dataset.conv), notif: b => { b.remove(); if (S.reunion) return info('Vous retrouverez ce message après la réunion.'); ouvrir(b.dataset.c); },
    filtre: b => { S.filtre = S.filtre === b.dataset.k ? '' : b.dataset.k; peindre(); }, loupe: () => $('.rech input').focus(),
    onglet: b => { S.onglet = b.dataset.k; peindre('bas'); },
    neuf: () => { S.vue = 'neuf'; S.neuf = []; composeur.ouvrir('neuf', {}); menu = null; peindre(); $('[data-champ=dest]').focus(); menuDest(); },
    dest: b => { S.neuf.push(b.dataset.qui); menu = null; peindre('bas'); composeur.focus('neuf'); }, sansdest: b => { S.neuf = S.neuf.filter(i => i !== b.dataset.qui); peindre(); $('[data-champ=dest]').focus(); },
    menu: (b, ev) => {
      const type = b.dataset.m; if (menu?.type === type && !['statut', 'msgstatut', 'joindre', 'remise'].includes(type) && menu.b === b) { menu = null; return peindre(); }
      const dansMenu = b.closest('.menu'); menu = { ...(dansMenu ? menu : {}), type, b, r: dansMenu ? menu.r : b.getBoundingClientRect(), droite: dansMenu ? menu.droite : b.matches('.ic,.moi,.outils button,.cp button') && !b.closest('.liste') };
      if (!dansMenu) Object.assign(menu, { conv: b.closest('[data-conv]')?.dataset.conv || S.conv, id: b.closest('.msg')?.dataset.id, cle: b.closest('.cp')?.dataset.cle, evt: b.closest('[data-evt]')?.dataset.evt });
      if (type === 'evt' && ev) { menu.r = { left: ev.clientX, right: ev.clientX, top: ev.clientY, bottom: ev.clientY }; }
      peindre(); $('.menu textarea')?.focus();
    },
    reagir: (b) => { const { x } = trouver(b.closest('.msg').dataset.id); bascule(x, b.dataset.e); },
    emoji: b => { const e = b.dataset.e, M = menu; menu = null; if (M.cle) { peindre(); return composeur.inserer(M.cle, e); } if (M.reunion) { reu.reaction(e); return peindre(); } bascule(trouver(M.id).x, e); },
    citer: b => { const id = idMsg(b), { c, parent } = trouver(id); menu = null; if (c.type === 'canal') return A.repondre(null, parent?.id || id); peindre(); composeur.citer(c.id, id); },
    modifier: b => { const id = idMsg(b), { c, x } = trouver(id); menu = null; composeur.ouvrir('edit:' + id, { conv: c, edit: x }); peindre('fixe'); composeur.focus('edit:' + id); },
    supprimer: b => { trouver(idMsg(b)).x.supprime = true; menu = null; peindre('fixe'); }, retablir: b => { trouver(idMsg(b)).x.supprime = false; peindre('fixe'); },
    transferer: b => { modale = { type: 'transferer', id: idMsg(b) }; menu = null; peindre(); },
    vers: b => { const { x } = trouver(modale.id), c = conv(b.dataset.c); modale = null; c.messages.push(message('MO', plat(x), heure(), { id: nouveau(), fichiers: x.fichiers, transfere: true })); info('Message transféré.'); ouvrir(c.id); },
    lien: () => { menu = null; info('Lien copié.'); peindre(); },
    nonluici: b => { const { c, x } = trouver(idMsg(b)); c.nonlu = Math.max(1, c.messages.length - c.messages.indexOf(x)); menu = null; peindre('fixe'); },
    marquer: () => { const c = conv(menu.conv); if (c.nonlu) c.nonlu = 0; else c.nonlu = 1; menu = null; peindre(); }, favori: () => { const c = conv(menu.conv); c.favori = !c.favori; menu = null; peindre(); }, sourdine: () => { const c = conv(menu.conv); c.sourdine = !c.sourdine; menu = null; peindre(); }, masquer: () => { conv(menu.conv).masquee = true; menu = null; peindre(); }, toutlu: () => { S.convs.forEach(c => { c.nonlu = 0; }); menu = null; peindre(); },
    repondre: (b, id) => { if (typeof id !== 'string') id = b.closest('.post').dataset.post; composeur.ouvrir('rep:' + id, { conv: conv(), rep: true }); peindre('fixe'); composeur.focus('rep:' + id); $(`[data-hote="rep:${id}"]`)?.scrollIntoView({ block: 'nearest' }); },
    nuage: b => { modale = { type: 'cloud', cle: menu.cle, local: !!b.dataset.local }; menu = null; peindre(); },
    joindre: () => { const v = $('.cloud input:checked')?.value; if (!v) return info('Sélectionnez d’abord un fichier.'); const k = modale.cle; modale = null; composeur.joindre(k, v); peindre(); composeur.focus(k); },
    remise: b => { const k = menu.cle; menu = null; composeur.priorite(k, b.dataset.k); peindre(); composeur.focus(k); },
    apercu: (b, ev) => { if (ev?.target.closest('[data-a=retirer]')) return; modale = { type: 'apercu', n: b.dataset.n }; finRecherche(); peindre(); },
    voile: (b, ev) => { if (ev.target === b) { modale = null; peindre(); } }, fermer: () => { modale = null; peindre(); },
    aller: b => aller(b.dataset.id), rmsg: b => { const id = b.dataset.id; finRecherche(); aller(id); }, rpers: b => { finRecherche(); ouvrir(direct(b.dataset.qui).id); },
    statut: b => { S.moi.p = b.dataset.k; menu = { ...menu, type: 'profil' }; peindre(); }, effstatut: () => { Object.assign(S.moi, { message: '', affiche: false }); peindre(); },
    choisir: b => choisir(+b.dataset.n), suite: suiteDialogue, fiche: verifierFiche, reecouter: b => reu.redire(!!b.dataset.lent),
    rejoindre: b => { const id = b.closest('[data-evt]')?.dataset.evt || menu?.evt; menu = null; const e = S.agenda.find(x => x.id === id); reu.avant(e); peindre(); },
    convevt: () => { const e = S.agenda.find(x => x.id === menu.evt); if (!conv(e.conv)) S.convs.push(nouvelleConv(e.conv, 'groupe', e.titre, e.avec)); ouvrir(e.conv); },
    appel: b => { const c = b.dataset.qui ? direct(b.dataset.qui) : conv(); reu.appel(c, !!b.dataset.video); peindre(); }
  };
  const idMsg = b => b.closest('.msg')?.dataset.id || menu?.id;
  const bascule = (x, e) => { const r = x.reac.find(y => y.e === e); if (!r) x.reac.push({ e, qui: ['MO'] }); else if (r.qui.includes('MO')) r.qui = r.qui.filter(q => q !== 'MO'); else r.qui.push('MO'); x.reac = x.reac.filter(y => y.qui.length); peindre('fixe'); };
  const menuDest = () => { const i = $('[data-champ=dest]'); menu = { type: 'dest', r: i.getBoundingClientRect() }; mettre(z('couche'), vueCouche()); placerMenu(); };

  app.addEventListener('click', ev => {
    if (composeur.clic(ev)) return;
    const b = ev.target.closest('[data-a]'), dansMenu = ev.target.closest('.menu');
    if (!ev.target.closest('.rech')) $('.res').hidden = true;
    if (b && A[b.dataset.a]) { if (menu && !dansMenu && b.dataset.a !== 'menu') { menu = null; mettre(z('couche'), vueCouche()); } if (reu.action(b.dataset.a, b)) return; return A[b.dataset.a](b, ev); }
    if (b && reu.action(b.dataset.a, b)) return;
    if (menu && !dansMenu && !ev.target.matches('[data-champ=dest]')) { menu = null; peindre('fixe'); }
  });
  app.addEventListener('contextmenu', ev => {
    const l = ev.target.closest('.lig[data-conv]'), g = ev.target.closest('.msg[data-id]'); if (!l && !g) return; ev.preventDefault();
    menu = { type: l ? 'conv' : 'message', conv: l?.dataset.conv, id: g?.dataset.id, r: { left: ev.clientX, right: ev.clientX, top: ev.clientY, bottom: ev.clientY } }; peindre('fixe');
  });
  // La barre d'actions suit la souris (une classe, pour que la démonstration puisse aussi la montrer)
  let souris = '';
  const bouge = ev => { if (ev.isTrusted) souris = `${ev.clientX},${ev.clientY}`; };
  addEventListener('mousemove', bouge, true);
  const survol = ev => { if (ev.type === 'mouseover' && ev.isTrusted && souris === `${ev.clientX},${ev.clientY}`) return; // l'écran a changé sous une souris immobile
    const g = ev.target.closest?.('.msg'); if (!g && ev.type === 'mouseover' && ev.target.closest?.('.menu')) return; app.querySelectorAll('.msg.sur').forEach(x => x !== g && x.classList.remove('sur')); g?.classList.add('sur'); };
  app.addEventListener('mouseover', survol); app.addEventListener('focusin', survol);
  app.addEventListener('input', ev => {
    const t = ev.target; if (t.matches('.rech input')) { cherche = t.value; chercher(); }
    if (t.dataset.champ === 'dest') menuDest();
    if (t.dataset.champ === 'notes') { S.notes = t.value; change(); }
  });
  app.addEventListener('submit', ev => { ev.preventDefault(); if (ev.target.matches('.fst')) { const v = $('[data-champ=msgst]').value.trim(); Object.assign(S.moi, { message: v, affiche: !!v && $('[data-champ=affst]').checked, duree: $('[data-champ=durst]').value }); menu = { ...menu, type: 'profil' }; peindre(); } });
  app.addEventListener('keydown', ev => {
    const t = ev.target, c = ev.ctrlKey || ev.metaKey;
    if (composeur.touche(ev)) return;
    if (c && ev.key.toLowerCase() === 'e') { ev.preventDefault(); $('.rech input').focus(); }
    else if (c && ev.shiftKey && S.reunion?.phase === 'dedans' && { m: 'micro', k: 'main', o: 'camera' }[ev.key.toLowerCase()]) { ev.preventDefault(); reu.action({ m: 'micro', k: 'main', o: 'camera' }[ev.key.toLowerCase()]); }
    else if (ev.key === 'Enter' && t.matches('.rech input')) $('.res button')?.click();
    else if (ev.key === 'Enter' && t.dataset.champ === 'dest') { ev.preventDefault(); $('.m-dest button')?.click(); }
    else if (ev.key === 'Backspace' && t.dataset.champ === 'dest' && !t.value && S.neuf.length) { S.neuf.pop(); peindre(); $('[data-champ=dest]').focus(); }
    else if (ev.key === 'Enter' && t.matches('[role=button]')) t.click();
    else if (ev.key === 'Enter' && t.matches('.fiche input')) verifierFiche();
    else if (ev.key === 'Escape') { if (menu) menu = null; else if (modale && modale.type !== 'fiche') modale = null; else if (cherche) finRecherche(); else reu.action('panneau', { dataset: { k: '' } }); peindre('fixe'); }
  });
  const horloge = setInterval(() => reu.temps(), 1000);

  if (S.vue === 'chat') { const c = conv(); composeur.ouvrir(c.id, { conv: c, canal: c.type === 'canal' }); }
  if (S.vue === 'neuf') S.neuf ||= [];
  peindre('bas');
  for (const e of S.evenements || []) plus(() => ecrit(e.conv, e.de, e.t, e.duree ?? 1200), e.apres);
  if (S.dialogue?.mode === 'chat' && S.dialogue.tours[0].dit) { const x = conv(S.dialogue.conv).messages.at(-1); plus(() => conv(S.dialogue.conv).nonlu && bulle(`${av(S.dialogue.de, 40)}<span><b>${txt(nomDe(S.dialogue.de))}</b><em>${txt(plat(x)).slice(0, 90)}</em></span>`, 6000, S.dialogue.conv), 400); }
  return { etat: () => S, detruire() { vivant = false; removeEventListener('mousemove', bouge, true); clearInterval(horloge); minuteurs.forEach(clearTimeout); taire(); } };
}

export default { id: 'teams', nom: 'Messagerie d’équipe', donnees: depart, monter, tutoriels, missions };

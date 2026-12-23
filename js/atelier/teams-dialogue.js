// Transforme une étape « appel » du parcours (chat ou réunion) en mission jouée dans Teams
import { melanger } from '../outils.js';
import { gens, m, conv, FENETRES, FICHIERS } from './teams-donnees.js';

const ordre = n => melanger([...Array(n).keys()]);
const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'];

export function depuisDialogue(e) {
  const reunion = !!e.reunion, [nom, role = ''] = e.qui.split(',').map(s => s.trim()), G = gens(), prenom = nom.split(' ')[0];
  let de = Object.keys(G).find(i => i !== 'MO' && G[i].nom.split(' ')[0] === prenom);
  if (!de && !reunion) { de = 'XX'; G.XX = { nom, role: role.replace(/^./, c => c.toUpperCase()), p: 'disponible', c: '#986f0b', externe: true }; }
  if (reunion) de = Object.keys(G).find(i => i !== 'MO' && e.tours.some(t => t.dit.startsWith(`C’est ${G[i].nom.split(' ')[0]}.`))) || 'CM';
  else G[de].p = 'disponible';
  const lieu = `${e.titre} ${e.intro || ''}`, h = lieu.match(/(\d{1,2}) h(?: (\d\d))?/), H = h ? +h[1] : 10, M = h ? +(h[2] || 0) : 5, heure = `${String(H).padStart(2, '0')}:${String(M).padStart(2, '0')}`, avant = `${String(H - 1).padStart(2, '0')}:42`;
  const date = lieu.match(/(lundi|mardi|mercredi|jeudi|vendredi) (\d{1,2}) (\p{L}+)/iu), auj = date ? JOURS.indexOf(date[1].toLowerCase()) : 1, base = date ? +date[2] - auj : 2;
  const presents = reunion ? Object.keys(G).filter(i => e.qui.includes(G[i].nom.split(' ')[0]) || e.tours.some(t => t.dit.includes(`C’est ${G[i].nom.split(' ')[0]}.`))) : [de];
  const id = { CM: 'claire', KH: 'karim', IR: 'ines', PW: 'paul' }[de] || 'contact', cid = reunion ? 'reunion' : id, commence = !reunion && !!e.tours[0].dit;

  const donnees = () => {
    const premier = m(de, e.tours[0].dit, heure), g = structuredClone(G);
    const autres = [['claire', 'CM', 'Merci, bien reçu.'], ['karim', 'KH', 'OK, à demain.'], ['ines', 'IR', 'C’est noté, merci.'], ['paul', 'PW', 'Merci. Bonne journée.']].filter(([c]) => reunion || c !== id).map(([c, i, t], k) => conv(c, 'direct', '', [i], [m(i, t, k < 2 ? avant : '16:20', { jour: k < 2 ? 'Aujourd’hui' : 'Hier' })], k ? {} : { favori: true }));
    return {
      jour: '', semaine: [0, 1, 2, 3, 4].map(k => String(base + k)), mois: date ? date[3].replace(/^./, c => c.toUpperCase()) : 'Cette semaine', auj, heure, vue: reunion ? 'calendrier' : 'chat', conv: 'general', onglet: 'conv', filtre: '', gens: g,
      moi: { p: 'disponible', message: '', affiche: false, duree: '' }, scripts: [], fichiers: FICHIERS(), fenetres: FENETRES(), reunion: null, finies: [], notes: '',
      convs: [reunion ? conv(cid, 'groupe', e.titre.replace(/^Réunion : /, '').replace(/^./, c => c.toUpperCase()), presents) : conv(cid, 'direct', '', [de], commence ? [premier] : [], { nonlu: commence ? 1 : 0, ordre: 1 }), ...autres,
        conv('general', 'canal', 'Général', ['CM', 'KH', 'IR', 'PW'], [m('CM', 'Bonjour à tous. Les congés se demandent un mois à l’avance, par e-mail.', '14:20', { jour: 'Hier', objet: 'Congés' })], { equipe: 'Brumelle' }), conv('livraisons', 'canal', 'Commandes et livraisons', ['CM', 'KH', 'IR', 'PW'], [m('IR', 'Le planning des départs est dans l’onglet Fichiers.', '09:10', { jour: 'Hier', objet: 'Planning' })], { equipe: 'Brumelle' })],
      agenda: reunion ? [{ id: 'reunion', titre: e.titre.replace(/^Réunion : /, '').replace(/^./, c => c.toUpperCase()), j: auj, de: H + (M >= 30 ? 0.5 : 0), a: H + 1, avec: presents, conv: cid, micro: false }] : [],
      dialogue: { conv: cid, mode: reunion ? 'reunion' : 'chat', de, nom, tours: e.tours.map(t => ({ ...t, ordre: ordre(t.o.length) })), k: 0, phase: 'choix', premier: 0, faux: [], avis: '', fil: [], fini: false, fiche: e.fiche?.map(c => c.o ? { ...c, ordre: ordre(c.o.length) } : c) || null, rendu: false, ton: e.ton || 1, debit: e.debit || 0.92, travail: e.travail || '', titreTravail: e.nom || '' }
    };
  };

  const qui = prenom, ou = `[data-conv="${cid}"]`, tours = e.tours.flatMap(() => [['clic', '.sugg [data-n="0"]'], ['clic', '.sugg [data-a=suite]']]);
  const fiche = e.fiche ? [...e.fiche.map((c, i) => c.o ? ['choisir', `.fiche [data-f="${i}"]`, c.o[0]] : ['taper', `.fiche [data-f="${i}"]`, c.n !== undefined ? String(c.n).replace('.', ',') : c.r[0]]), ['clic', '.fiche [data-a=fiche]']] : [];
  const oFiche = e.fiche ? [{ t: 'Remplir le compte rendu de mémoire ou avec vos notes', aide: reunion ? 'Pendant la réunion, prenez des notes avec le bouton Notes. La fiche s’ouvre quand vous quittez.' : 'Prenez vos notes dans l’onglet Notes de la conversation. La fiche s’ouvre à la fin.', verif: S => S.dialogue.rendu }] : [];
  const intro = e.intro ? e.intro + ' ' : '';
  if (reunion) return {
    consigne: `${intro}Rejoignez la réunion depuis le calendrier. Écoutez, répondez à voix haute, puis choisissez ce que vous dites.`, donnees,
    objectifs: [{ t: 'Rejoindre la réunion', aide: 'Dans le calendrier, cliquez sur Rejoindre, puis sur Rejoindre maintenant.', verif: S => S.reunion?.phase === 'dedans' || S.dialogue.fini },
      { t: 'Participer jusqu’à la fin', aide: 'Activez votre micro pour parler. Vous avez manqué une phrase ? Réécouter, ou Autres puis Sous-titres.', verif: S => S.dialogue.fini },
      { t: 'Quitter la réunion', aide: 'Le bouton rouge, en haut à droite.', verif: S => S.dialogue.fini && !S.reunion && S.finies.length > 0 }, ...oFiche],
    bravo: 'Vous avez suivi une réunion et pris la parole au bon moment. Avant de quitter une vraie réunion, vérifiez de la même façon qui fait quoi, et pour quand.',
    joue: [['clic', '.evt [data-a=rejoindre]'], ['clic', '[data-a=entrer]'], ['clic', '.rbarre [data-a=micro]'], ...tours, ['clic', '.rbarre [data-a=quitter]'], ...fiche]
  };
  return {
    consigne: `${intro}${commence ? `${qui} vous écrit dans Teams.` : `Écrivez à ${qui} dans Teams.`} Ouvrez la conversation et choisissez vos réponses.`, donnees,
    objectifs: [{ t: `Ouvrir la conversation avec ${qui}`, aide: 'Dans la colonne de gauche, sous Conversations.', verif: S => S.conv === cid || S.dialogue.fini }, { t: 'Mener la conversation jusqu’au bout', aide: 'Les réponses suggérées sont juste au-dessus de la zone de saisie. Imaginez la réaction de l’autre avant de choisir.', verif: S => S.dialogue.fini }, ...oFiche],
    bravo: `La conversation avec ${qui} est terminée. Relisez vos messages dans le fil : ce sont des formules à réutiliser au bureau.`,
    joue: [['clic', ou], ...tours, ...fiche]
  };
}

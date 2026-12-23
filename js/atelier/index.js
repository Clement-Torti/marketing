// Section « Outils » : le catalogue, le choix d'un tutoriel et le lancement. Chaque logiciel se charge à la demande.
import { S, garder, jour, enLettres } from '../store.js';
import { $, $$, esc, norm } from '../outils.js';
import { lancer } from './guide.js';

export const CATALOGUE = [
  { id: 'excel', nom: 'Excel', editeur: 'Microsoft', c: '#107c41', l: 'X', quoi: 'Le tableur de toutes les entreprises : calculer, trier, filtrer, résumer.' },
  { id: 'outlook', nom: 'Outlook', editeur: 'Microsoft', c: '#0f6cbd', l: 'O', quoi: 'Les e-mails et l’agenda : répondre, classer, joindre, planifier.' },
  { id: 'teams', nom: 'Teams', editeur: 'Microsoft', c: '#5b5fc7', l: 'T', quoi: 'Le chat et les réunions de l’équipe.' },
  { id: 'sap', nom: 'SAP', editeur: 'SAP', c: '#0a6ed1', l: 'S', quoi: 'L’ERP le plus demandé dans les offres ADV à Strasbourg : devis, commandes, livraisons, factures.' },
  { id: 'hubspot', nom: 'HubSpot', editeur: 'HubSpot', c: '#ff5c35', l: 'H', quoi: 'Le CRM : fiches clients, transactions, listes et suivi.' },
  { id: 'brevo', nom: 'Brevo', editeur: 'Brevo', c: '#0b996e', l: 'B', quoi: 'Les campagnes e-mail et les scénarios automatiques.' },
  { id: 'trello', nom: 'Trello', editeur: 'Atlassian', c: '#0c66e4', l: 'T', quoi: 'Le tableau de tâches partagé : qui fait quoi, et pour quand.' },
  { id: 'powerbi', nom: 'Power BI', editeur: 'Microsoft', c: '#8a6a00', l: 'P', quoi: 'Les tableaux de bord : suivre quelques indicateurs et les explorer.' },
  { id: 'googleads', nom: 'Google Ads', editeur: 'Google', c: '#1a73e8', l: 'A', quoi: 'La publicité dans les résultats de recherche : mots-clés, annonces, budget.' },
  { id: 'meta', nom: 'Meta Ads', editeur: 'Meta', c: '#0064d1', l: 'M', quoi: 'La publicité sur Instagram et Facebook : objectif, audience, budget, image.' },
  { id: 'analytics', nom: 'Google Analytics', editeur: 'Google', c: '#b85c00', l: 'A', quoi: 'La mesure d’audience : d’où viennent les visiteurs, et ce qu’ils font.' }
];
const charger = async id => (await import(`./${id}.js`)).default;
const icone = o => `<span class="at-ico" style="--ic:${o.c}" aria-hidden="true">${o.l}</span>`;

export async function pageOutils(page, id, tid, nettoyer) {
  const o = CATALOGUE.find(x => x.id === id);
  if (!o) {
    page.innerHTML = `<h1 tabindex="-1">Les outils du bureau</h1><p class="chapo">Entraînez-vous sur les logiciels que vous retrouverez en entreprise. Choisissez un tutoriel guidé, ou explorez librement : rien ne peut casser.</p>
      <ul class="at-liste">${CATALOGUE.filter(x => !x.cache).map(x => `<li><a href="#/outils/${x.id}">${icone(x)}<b>${x.nom}</b><span>${esc(x.quoi)}</span></a></li>`).join('')}</ul>
      <p class="petit">Ces simulations servent à apprendre. Elles reprennent la disposition et les gestes des logiciels, sans aucun lien avec leurs éditeurs. Les marques citées appartiennent à leurs propriétaires. L’original peut différer un peu selon la version.</p>`;
    return;
  }
  page.innerHTML = '<p>Ouverture du logiciel…</p>';
  const ici = page.firstChild, outil = await charger(id);
  if (!ici.isConnected) return;
  const tuto = outil.tutoriels.find(t => t.id === tid);
  if (tuto || tid === 'libre') {
    document.body.classList.add('large');
    page.innerHTML = '<h1 tabindex="-1" class="at-titre"></h1><div class="at-hote"></div>';
    $('h1', page).textContent = tuto ? `${o.nom} : ${tuto.titre}` : `${o.nom}, exploration libre`;
    const a = await lancer($('.at-hote', page), outil, { tuto, quitter: () => { location.hash = `#/outils/${id}`; }, fini: ({ defi }) => { const v = S.outils[tid] || {}; S.outils[tid] = { vu: jour(), seule: defi ? jour() : v.seule || '' }; garder(); } });
    nettoyer(() => { a.detruire(); document.body.classList.remove('large'); });
    return;
  }
  page.innerHTML = `<p class="petit"><a href="#/outils">Tous les outils</a></p><div class="at-entete">${icone(o)}<div><h1 tabindex="-1">${o.nom}</h1><p>${esc(o.quoi)}</p></div><a class="btn clair" href="#/outils/${id}/libre">Explorer librement</a></div>
    <h2>Tutoriels pas à pas</h2><ol class="at-tutos">${outil.tutoriels.map(t => { const v = S.outils[t.id]; return `<li><a href="#/outils/${id}/${t.id}"><b>${esc(t.titre)}</b><span>${esc(t.but)}</span><small>${t.minutes} min${v ? `. ${v.seule ? `Réussi sans aide, ${esc(enLettres(v.seule))}` : 'Suivi, à refaire sans aide'}` : ''}</small></a></li>`; }).join('')}</ol>`;
}

// Étape de séance { type:'outil', outil, tuto|mission }, ou exercice existant avec « outil » : il s'ouvre alors dans le logiciel
export async function etapeOutil(el, e, ctx) {
  const o = CATALOGUE.find(x => x.id === e.outil), outil = await charger(e.outil);
  if (!el.isConnected) return;
  const tuto = e.tuto && outil.tutoriels.find(t => t.id === e.tuto);
  let mission = null;
  if (!tuto) {
    if (e.type === 'segment') mission = e.outil === 'excel' ? filtreExcel(e, outil) : (await import('./hubspot-missions.js')).depuisSegment(e);
    else if (e.type === 'appel') mission = (await import('./teams-dialogue.js')).depuisDialogue(e);
    else mission = outil.missions?.[e.mission || e.id];
  }
  if (!tuto && !mission) throw Error(`Rien à ouvrir dans ${e.outil} pour ${e.id}`);
  if (!el.isConnected) return;
  const z = document.createElement('div'); z.className = 'at-hote'; z.but = tuto || mission; el.append(z);
  ctx.attendre(`Terminez ${tuto ? 'le tutoriel' : 'la mission'} dans ${o.nom} pour continuer.`);
  const a = await lancer(z, outil, { tuto, mission, fini: ({ defi }) => {
    if (tuto) { S.outils[e.tuto] = { vu: jour(), seule: defi ? jour() : S.outils[e.tuto]?.seule || '' }; garder(); }
    else if (e.travail) texteDe(a.instance.etat(), e).then(t => ranger(e, ctx, t));
    ctx.ok();
  } });
  if (!z.isConnected) return a.detruire();
  ctx.nettoyer(a.detruire);
}
// Le texte produit dans le logiciel rejoint le portfolio et peut être corrigé par la tutrice
async function texteDe(etat, e) {
  if (e.type === 'appel') {
    const d = etat.dialogue, notes = d.vals && e.fiche ? e.fiche.map((c, i) => `${c.l} : ${d.vals[i]}`).join('\n') + '\n\n' : '';
    return notes + d.fil.join('\n');
  }
  const m = etat.messages.filter(x => x.dossier === 'envoyes').sort((x, y) => String(y.date).localeCompare(String(x.date)))[0];
  return m ? `Objet : ${m.objet}\n\n${(await import('./outlook-donnees.js')).texte(m).replace(/\n{3,}/g, '\n\n')}` : '';
}
function ranger(e, ctx, t) { if (t) { S.travaux[e.travail] = { nom: e.nom, module: ctx.module.id, v1: t, v2: t, date: jour() }; garder(); } }

// Exercice de tri de clients : les mêmes données dans Excel, avec les filtres automatiques
function filtreExcel(e, outil) {
  const num = v => parseFloat(String(v).replace(',', '.')), pareil = (a, b) => norm(a) === norm(b);
  const bonnes = e.lignes.map((l, i) => e.solution.every(f => ({ '=': pareil(l[f.c], f.v), '!=': !pareil(l[f.c], f.v), '>=': num(l[f.c]) >= num(f.v), '<=': num(l[f.c]) <= num(f.v) }[f.op])) ? e.lignes[i][0] : null).filter(Boolean);
  const vues = S => { const F = S.feuilles[0], l = []; if (F.filtre) for (let r = F.filtre.r1 + 1; r <= F.filtre.r2; r++) if (!F.filtrees.includes(r)) l.push(String(F.cellules[`A${r}`]?.v)); return l; };
  const OPS = { '>=': 'Supérieur ou', '<=': 'Inférieur ou' };
  return {
    consigne: `${e.consigne} **Objectif.** ${e.objectif}`,
    donnees: () => outil.depuisTable(e.colonnes.map(c => c.n), e.lignes, 'Liste.xlsx'),
    objectifs: [
      { t: 'Les filtres sont activés', aide: 'Cliquez dans le tableau, puis onglet Données, bouton Filtrer.', verif: S => !!S.feuilles[0].filtre },
      { t: 'Aucune ligne en trop à l’écran', aide: 'Relisez l’objectif, critère par critère. Chaque filtre s’ajoute aux autres.', verif: S => { const v = vues(S); return v.length > 0 && v.every(x => bonnes.includes(x)); } },
      { t: 'Aucune ligne oubliée', aide: 'Un filtre est trop strict. « Supérieur ou égal à » garde la valeur elle-même, « Supérieur à » l’exclut.', verif: S => { const v = vues(S); return !!S.feuilles[0].filtre && Object.keys(S.feuilles[0].filtre.crit).length > 0 && bonnes.every(x => v.includes(x)); } }],
    bravo: e.e,
    joue: [['clic', '[data-c=A2]'], ['clic', '[data-onglet-ruban=donnees]'], ['clic', '[data-a=filtrer]'], ...e.solution.flatMap(f => OPS[f.op]
      ? [['clic', `[data-fil="${f.c + 1}"]`], ['clic', '.filtrep [data-sub]'], ['clic', `.menu [data-a=fperso]:has-text("${OPS[f.op]}")`], ['taper', '.dlg [name=v1]', String(f.v)], ['clic', ".dlg footer .def"]]
      : [['clic', `[data-fil="${f.c + 1}"]`], ['clic', '.filtrep [data-fp=tout]'], ['clic', `.filtrep [data-val="${f.v}"]`], ['clic', '.filtrep [data-fp=ok]']])]
  };
}

// Tableau d'un exercice de calcul, ouvert dans Excel : elle y travaille, puis reporte ses résultats dessous
export async function excelLibre(el, e, ctx) {
  const outil = await charger('excel');
  if (!el.isConnected) return;
  const a = await lancer(el, outil, { donnees: outil.depuisTable(e.colonnes, e.lignes, e.fichier) });
  if (!el.isConnected) return a.detruire();
  ctx.nettoyer(a.detruire);
}

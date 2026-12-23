// Tutoriel et mission de la mesure d'audience
import { TEST } from './analytics-donnees.js';

const P = (S, du, au) => S.periode.du === du && S.periode.au === au, essai = S => P(S, TEST.du, TEST.au), tri = (S, pg, k) => S.tri[pg]?.k === k && S.tri[pg].sens < 0, trace = (S, pg, ...n) => { const l = S.traces[pg] || []; return l.length === n.length && n.every(x => l.includes(x)); };
const PUB = ['Recherche sponsorisée', 'Réseaux sociaux payants'], RECETTE = '/recettes/infusion-glacee';
const aller = (pli, v) => [['clic', `[data-a=pli][data-v=${pli}]`], ['clic', `.second [data-a=page][data-v=${v}]`]], coche = n => ['clic', `[data-coche="${n}"]`], TRACER = ['clic', '[data-a=tracer]'];
const envers = pg => ({ si: S => S.tri[pg]?.sens > 0, dit: 'La flèche monte : le plus petit est en haut. Cliquez encore une fois sur l’en-tête.' });

export const tutoriels = [{
  id: 'analytics-lire', titre: 'D’où viennent les visiteurs ?', minutes: 10,
  but: 'Choisir une période, la comparer, trier un rapport et trouver le canal qui amène des achats.',
  fin: 'Vous savez choisir une période, comparer, trier et tracer une ligne. Sur un autre site, les noms des pages changent, pas la méthode.',
  etapes: [
    { lire: true, cible: '.mets', place: 'bas', texte: 'Voici le site de Brumelle ces 28 derniers jours. Un **événement clé** est une action importante pour l’entreprise : ici, un achat. L’outil ne compte que les personnes qui ont **accepté les cookies**.' },
    { cible: '.rail [data-a=rapports]', place: 'droite', texte: 'Claire a une question : la publicité a-t-elle amené des clientes ? L’accueil ne suffit pas. Ouvrez **Rapports**.', astuce: 'La deuxième icône, tout à gauche.', verif: S => !!S.vue.nav || S.vue.page !== 'accueil', joue: [['clic', '.rail [data-a=rapports]']] },
    { cible: '.second [data-v=Acquisition]', place: 'droite', texte: '« Acquisition » veut dire : par où les gens arrivent. Dépliez **Acquisition**, puis ouvrez **Acquisition de trafic**.', astuce: '« Acquisition d’utilisateurs » ne regarde que la toute première visite de chacun. Nous voulons toutes les visites.', verif: S => S.vue.page === 'trafic', erreurs: [{ si: S => S.vue.page === 'pages', dit: 'Ce rapport montre les pages lues. Pour savoir d’où viennent les gens, dépliez **Acquisition**.' }], joue: aller('Acquisition', 'trafic') },
    { lire: true, cible: '.tableau', place: 'haut', texte: 'Chaque ligne est un **canal**. Une **session** est une visite. « Recherche naturelle » : un résultat gratuit de Google. « Recherche sponsorisée » : nos annonces. « Accès direct » : une adresse tapée ou enregistrée.' },
    { cible: '.date', place: 'gauche', texte: 'Le test a duré du 11 au 24 mai, mais l’écran montre 28 jours. Cliquez sur la **période**, en haut à droite.', astuce: 'C’est le premier réflexe dans tout outil de mesure : quelle période est affichée ?', verif: (S, a) => !!a.querySelector('.dates') || essai(S), joue: [['clic', '.date']] },
    { cible: '.dates', place: 'gauche', texte: 'Dans le calendrier, cliquez sur le **11 mai**, puis sur le **24 mai**. Validez avec **Appliquer**.', astuce: 'Le premier clic donne le début, le second la fin. Les deux champs de date marchent aussi.', verif: essai, erreurs: [{ si: (S, a) => !a.querySelector('.dates') && !essai(S), dit: 'Ce n’est pas la période du test. Rouvrez la période et choisissez du 11 au 24 mai.' }], joue: [['clic', '[data-j="2027-05-11"]'], ['clic', '[data-j="2027-05-24"]'], ['clic', '.dates .fort']] },
    { cible: '.date', place: 'gauche', texte: 'Un chiffre seul ne dit rien. Rouvrez la période, activez **Comparer**, gardez **Période précédente**, puis **Appliquer**.', astuce: 'L’interrupteur est en bas de la fenêtre. L’outil prend les 14 jours d’avant : deux durées égales, donc comparables.', verif: S => essai(S) && S.compare === 'precedente', joue: [['clic', '.date'], ['clic', '.inter'], ['clic', '.dates .fort']] },
    { cible: '[data-k=cles]', place: 'gauche', texte: 'Une visite n’est pas un achat. Cliquez sur **Événements clés** pour mettre en haut le canal qui apporte le plus d’achats.', astuce: 'Au premier clic, le plus grand nombre passe en haut.', verif: S => tri(S, 'trafic', 'cles'), erreurs: [envers('trafic')], joue: [['clic', '[data-k=cles]']] },
    { cible: '.tbarre', place: 'haut', texte: 'Comparons nos deux publicités. Dans le tableau, cochez **Recherche sponsorisée** et **Réseaux sociaux payants**, puis cliquez sur **Tracer les lignes**.', astuce: '« Sponsorisée » et « payants » : ce sont les deux canaux où chaque clic a coûté de l’argent.', verif: S => trace(S, 'trafic', ...PUB), erreurs: [{ si: S => S.traces.trafic?.length && !trace(S, 'trafic', ...PUB), dit: 'Le graphique ne montre pas les deux canaux payants, et eux seuls. Corrigez les cases, puis tracez de nouveau.' }], joue: [coche(PUB[0]), coche(PUB[1]), TRACER] },
    { lire: true, cible: '.g2', place: 'bas', texte: 'Presque autant de sessions : 296 et 287. Mais le tableau montre **13 achats contre 3**. L’un touche des personnes qui cherchent, l’autre des personnes qui passent. Ces nombres sont petits : une tendance, pas une preuve.' },
    { cible: '.second [data-v=Engagement]', place: 'droite', texte: 'Et une fois sur le site ? Dépliez **Engagement**, puis ouvrez **Pages et écrans**.', astuce: 'La période choisie reste la même d’un rapport à l’autre.', verif: S => S.vue.page === 'pages', joue: aller('Engagement', 'pages') },
    { cible: '[data-k=duree]', place: 'gauche', texte: 'Les pages sont classées par **Vues**. Cliquez sur **Durée d’engagement moyenne** : quelle page lit-on vraiment ?', astuce: 'Une page très vue peut être quittée aussitôt. La durée compte le temps où la page est au premier plan.', verif: S => tri(S, 'pages', 'duree'), erreurs: [envers('pages')], joue: [['clic', '[data-k=duree]']] }
  ],
  defi: {
    consigne: 'Claire : « Et avant le test ? Regarde **tout le mois d’avril**, comparé à la période précédente. Quel canal amène **le plus d’achats** ? Affiche-le seul sur le graphique. Fais pareil avec la page **la plus vue**. »',
    objectifs: [
      { t: 'Période : du 1er au 30 avril', aide: 'Un raccourci existe dans la liste, à gauche du calendrier.', verif: S => P(S, '2027-04-01', '2027-04-30') },
      { t: 'La comparaison avec la période précédente est active', aide: 'Interrupteur Comparer, en bas de la fenêtre des dates.', verif: S => S.compare === 'precedente' },
      { t: 'Le graphique montre seulement le canal qui apporte le plus d’achats', aide: 'Triez par Événements clés, cochez la première ligne, puis tracez.', verif: S => trace(S, 'trafic', 'Recherche naturelle') },
      { t: 'Dans Pages et écrans, seule la page la plus vue est tracée', aide: 'Le rapport est classé par vues à l’ouverture.', verif: S => trace(S, 'pages', '/') }],
    bravo: 'En avril, la recherche naturelle arrive en tête : 37 achats, contre 28 pour l’e-mail. Mais l’e-mail le fait avec trois fois moins de visites. Le plus gros canal n’est pas toujours le plus efficace.',
    joue: [['clic', '.rail [data-a=rapports]'], ...aller('Acquisition', 'trafic'), ['clic', '.date'], ['clic', '[data-a=preset]:has-text("Mois dernier")'], ['clic', '.inter'], ['clic', '.dates .fort'], ['clic', '[data-k=cles]'], coche('Recherche naturelle'), TRACER, ...aller('Engagement', 'pages'), coche('/'), TRACER]
  }
}];

export const missions = {
  'analytics-bilan': {
    consigne: 'Préparez l’écran que vous montrerez à Claire, à partir de son message. Notez les chiffres au passage : vous en aurez besoin juste après.',
    objectifs: [
      { t: 'Les deux semaines du test, comparées aux deux semaines d’avant', aide: 'Le test : du 11 au 24 mai. Choisissez les dates, puis activez Comparer.', verif: S => essai(S) && S.compare === 'precedente' },
      { t: 'Canaux classés par taux d’événements clés, du meilleur au moins bon', aide: 'Acquisition de trafic. Le taux, pas le nombre : c’est une autre colonne.', verif: S => tri(S, 'trafic', 'tcles') },
      { t: 'Sur le graphique : les deux canaux qui transforment le mieux les visites en achats', aide: 'Ce sont les deux premiers du classement. Cochez-les, puis tracez.', verif: S => trace(S, 'trafic', 'E-mail', 'Recherche sponsorisée') },
      { t: 'Pages : la page lue le plus longtemps est tracée, seule', aide: 'Engagement, Pages et écrans. Triez par durée, pas par vues.', verif: S => trace(S, 'pages', RECETTE) }],
    bravo: 'E-mail : 19 achats pour 318 sessions, soit 5,97 %. Recherche sponsorisée : 13 pour 296, soit 4,39 %. La recette est lue 1 min 36 s, deux fois plus longtemps que la page produit : un lien visible vers la verveine-menthe y a toute sa place.',
    joue: [['clic', '.rail [data-a=rapports]'], ...aller('Acquisition', 'trafic'), ['clic', '.date'], ['clic', '[data-j="2027-05-11"]'], ['clic', '[data-j="2027-05-24"]'], ['clic', '.inter'], ['clic', '.dates .fort'], ['clic', '[data-k=tcles]'], coche('E-mail'), coche('Recherche sponsorisée'), TRACER, ...aller('Engagement', 'pages'), ['clic', '[data-k=duree]'], coche(RECETTE), TRACER]
  }
};

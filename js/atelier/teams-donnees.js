// Données de Teams : l'équipe, les conversations de départ, les icônes
export const I = {
  cloche: ['M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15z', 'M10 21h4'], bulle: 'M12 4a8 8 0 1 1-3.800 15L4 20l1.100-4A8 8 0 0 1 12 4z', agenda: ['M5 5h14v15H5z', 'M5 9.500h14M9 3v3M15 3v3'], tel: 'M7 3.500l2.700 1 .9 4L8.500 10.300a11 11 0 0 0 5.200 5.200l1.800-2.100 4 .9 1 2.700-1.500 3C11 20.500 3.500 13 4 5z', nuage: 'M7 18a4 4 0 0 1-.3-8 5.500 5.500 0 0 1 10.500 1.200A3.500 3.500 0 0 1 17 18z', points: [5, 12, 19].map(x => `M${x - .6} 12a.6.6 0 1 0 1.200 0a.6.6 0 1 0-1.200 0`).join(''), plusapp: ['M4 4h6.500v6.500H4zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z', 'M17 4v6M14 7h6'],
  loupe: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14', 'M20 20l-4-4'], avant: 'M14.500 6l-6 6 6 6', apres: 'M9.500 6l6 6-6 6', bas: 'M6 9.500l6 6 6-6', neuf: ['M12 5H5v14h14v-7', 'M10 14l.5-3L18 3.500l2.500 2.500L13 13.500z'], filtre: 'M4 7h16M7 12h10M10 17h4', croix: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', coche: 'M5 12.500l4.500 4.500L19 7.500',
  cam: ['M3 7h12v10H3z', 'M15 11l6-3.500v9L15 13'], camoff: ['M3 7h12v10H3z', 'M15 11l6-3.500v9L15 13', 'M3 3l18 18'], mic: ['M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z', 'M6 11a6 6 0 0 0 12 0M12 17v4'], micoff: ['M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z', 'M6 11a6 6 0 0 0 12 0M12 17v4', 'M4 4l16 16'], partage: ['M3 5h18v13H3z', 'M12 15V8.500M9 11l3-3 3 3'], stop: ['M3 5h18v13H3z', 'M9.500 9l5 5M14.500 9l-5 5'], main: 'M8 12V6a1.300 1.300 0 0 1 2.600 0v4-6a1.300 1.300 0 0 1 2.600 0v6-5a1.300 1.300 0 0 1 2.600 0v6-2.500a1.300 1.300 0 0 1 2.600 0V14c0 4-2.500 7-6 7-3 0-4.300-1.500-5.700-4L4.500 13.500c.7-1.200 2-1 2.700-.2z', sourire: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18', 'M8.500 14.500a4 4 0 0 0 7 0M9 9.500h.01M15 9.500h.01'], gens: ['M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7', 'M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1', 'M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500a5 5 0 0 1 3 4.500v1'], vue: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z', notes: ['M5 4h14v16H5z', 'M8.500 9h7M8.500 12.500h7M8.500 16h4'], racc: 'M12 7c-3.800 0-7 1.200-9 3.500l1.500 3 4-1.500v-2.200a13 13 0 0 1 7 0V12l4 1.500 1.500-3C19 8.200 15.800 7 12 7z',
  format: ['M4 18l5-12 3.500 8.500M5.800 14h6', 'M13 19l.5-2.500 5.500-5.500 2 2-5.500 5.500z'], envoi: 'M4 4l17 8-17 8 2.500-8zM6.500 12H14', fichier: ['M6 3h8l4 4v14H6z', 'M14 3v4h4'], trombone: 'M20 11l-8 8a5 5 0 0 1-7-7l8.500-8.500a3.300 3.300 0 0 1 4.700 4.700L10 16.500a1.600 1.600 0 0 1-2.300-2.300L15 7', priorite: ['M12 4v10', 'M12 19h.01'], citer: 'M10 7L5 12l5 5M5 12h9a5 5 0 0 1 5 5v1', crayon: ['M4 20l1-4L16 5l3 3L8 19z', 'M14 7l3 3'], poubelle: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', transf: 'M14 7l5 5-5 5M19 12h-9a5 5 0 0 0-5 5v1', lien: ['M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1', 'M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1'], epingle: ['M9 4h6l-1 6 3 3H7l3-3z', 'M12 13v7'], oeil: ['M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6z', 'M12 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5'], envoye: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18', 'M8 12.500l2.700 2.700L16 9.500'], sourdine: ['M6 16v-5a6 6 0 0 1 9-5M18 11v5l1.500 2h-11', 'M4 4l16 16'], cc: ['M3 6h18v12H3z', 'M11 10.500a2 2 0 1 0 0 3M17 10.500a2 2 0 1 0 0 3'], raccroche: 'M12 9c-3.800 0-7 1.200-9 3.500l1.500 3 4-1.500v-2.200a13 13 0 0 1 7 0V14l4 1.500 1.500-3C19 10.200 15.800 9 12 9z', son: ['M4 10v4h4l5 4V6L8 10z', 'M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11'], reglages: ['M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6', 'M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M18.400 5.600l-2.200 2.200M7.800 16.200l-2.200 2.200'], ecran: ['M3 5h18v11H3z', 'M8 20h8M12 16v4'], ecrire: 'M4 6h16M4 12h10M4 18h7', carte: ['M3 6h18v12H3z', 'M7 15h4M15 10h3M15 14h3', 'M9 11.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3']
};

export const PRESENCES = { disponible: 'Disponible', occupe: 'Occupé', nepas: 'Ne pas déranger', bientot: 'De retour bientôt', absent: 'Apparaître absent', horsligne: 'Apparaître hors ligne', reunion: 'En réunion' };
export const PRESENCE_AUTRES = { ...PRESENCES, absent: 'Absent', horsligne: 'Hors ligne' };

export const gens = () => ({
  CM: { nom: 'Claire Muller', role: 'Responsable commerciale et marketing', p: 'disponible', c: '#8e562e', ton: 1.05 },
  KH: { nom: 'Karim Haddad', role: 'Commercial France et Espagne', p: 'occupe', c: '#0e700e', ton: 0.85 },
  IR: { nom: 'Inès Roth', role: 'Logistique', p: 'disponible', c: '#b10e6b', ton: 1.15 },
  PW: { nom: 'Paul Weiss', role: 'Comptable', p: 'absent', c: '#0f548c', ton: 0.8 },
  SL: { nom: 'Sofia Lang', role: 'Graphiste indépendante', p: 'disponible', c: '#7160e8', ton: 1.1, externe: true },
  MO: { nom: 'Moi', role: 'Assistante commerciale', p: 'disponible', c: '#5b5fc7' }
});
let suite = 0;
export const m = (de, t, q = '08:30', plus = {}) => ({ id: 'm' + (++suite), de, t, q, jour: 'Aujourd’hui', reac: [], fil: [], ...plus });
export const conv = (id, type, nom, qui, messages = [], plus = {}) => ({ id, type, nom, gens: qui, messages, nonlu: 0, ...plus });

export const FICHIERS = () => [
  { n: 'Devis-depliants.pdf', q: 'lundi', par: 'Moi', vue: [['200 dépliants, papier recyclé', '96,00 €'], ['Livraison à Strasbourg', '12,00 €'], ['Délai', '6 jours ouvrés']] },
  { n: 'Livraisons-fevrier.xlsx', q: 'il y a 2 heures', par: 'Inès Roth', vue: [['CMD-1187', 'Bio Neudorf', 'jeudi 4'], ['CMD-1190', 'Hôtel du Parc', 'mardi 2'], ['CMD-1192', 'Hôtel Les Tilleuls', 'jeudi 4']] },
  { n: 'Plan-du-stand.pdf', q: 'hier', par: 'Karim Haddad', vue: [['Surface', '9 m²'], ['Comptoir', 'à gauche de l’entrée'], ['Prises électriques', '2']] },
  { n: 'Notes-personnelles.docx', q: 'la semaine dernière', par: 'Moi', vue: [['Congés à demander', 'avril']] }
];
export const FENETRES = () => [
  { id: 'excel', nom: 'Livraisons-fevrier.xlsx - Excel', app: 'Excel', c: '#107c41', lignes: [['Commande', 'Client', 'Boîtes', 'Départ'], ['CMD-1187', 'Bio Neudorf', '50', 'jeudi 4'], ['CMD-1190', 'Hôtel du Parc', '60', 'mardi 2'], ['CMD-1192', 'Hôtel Les Tilleuls', '40', 'jeudi 4'], ['CMD-1195', 'Épicerie Lutz', '24', 'vendredi 5']] },
  { id: 'outlook', nom: 'Boîte de réception - Outlook', app: 'Outlook', c: '#0f6cbd', lignes: [['De', 'Objet'], ['Paul Weiss', 'Votre bulletin de paie de janvier'], ['Cabinet médical', 'Rappel de votre rendez-vous'], ['Mme Lutz', 'Question sur ma livraison']] }
];

// Mardi 2 février, 9 h 12 : une matinée ordinaire
export function depart() {
  return {
    jour: 'mardi 2 février', semaine: ['1', '2', '3', '4', '5'], mois: 'Février 2027', auj: 1, heure: '09:12', vue: 'chat', conv: 'general', onglet: 'conv', filtre: '', gens: gens(),
    moi: { p: 'disponible', message: '', affiche: false, duree: '' }, scripts: [], fichiers: FICHIERS(), fenetres: FENETRES(), reunion: null, finies: [], notes: '',
    convs: [
      conv('claire', 'direct', '', ['CM'], [m('CM', 'Pense à relire le devis avant de l’envoyer.', '17:20', { jour: 'Hier' }), m('MO', 'C’est fait. Il part demain matin.', '17:31', { jour: 'Hier', vu: true, reac: [{ e: '👍', qui: ['CM'] }] }), m('CM', 'Bonjour ! Est-ce que la commande de l’Hôtel du Parc est partie ?', '09:08')], { nonlu: 1, favori: true }),
      conv('salon', 'groupe', 'Salon de Colmar', ['CM', 'KH', 'IR'], [m('KH', 'J’ai le plan du stand.', '16:02', { jour: 'Hier', fichiers: ['Plan-du-stand.pdf'] }), m('CM', 'Parfait, merci Karim.', '16:10', { jour: 'Hier' }), m('CM', 'Réunion sur le salon mercredi à 14 h, en ligne. Venez avec vos chiffres.', '08:41'), m('KH', 'Il nous reste combien de dépliants ?', '08:47'), m('IR', 'Et les cartons, je les prépare pour quand ?', '08:52')], { favori: true }),
      conv('karim', 'direct', '', ['KH'], [m('KH', 'Bio Neudorf a confirmé : 50 boîtes de verveine-menthe, commande CMD-1187.', '18:04', { jour: 'Hier' }), m('MO', 'Merci, je m’en occupe demain matin.', '18:09', { jour: 'Hier', vu: true })]),
      conv('ines', 'direct', '', ['IR'], [m('IR', 'Salut ! Il me faut la référence de la commande Bio Neudorf. Tu l’as ?', '09:05')], { nonlu: 1 }),
      conv('moi', 'soi', 'Moi (vous)', ['MO'], [m('MO', 'Horaires de l’entrepôt : 8 h à 16 h 30.', '10:15', { jour: 'Lundi 25 janvier' })]),
      conv('general', 'canal', 'Général', ['CM', 'KH', 'IR', 'PW'], [m('CM', 'L’imprimante du premier étage remarche. Merci à Inès !', '14:20', { jour: 'Hier', objet: 'Imprimante réparée', reac: [{ e: '❤️', qui: ['KH', 'PW'] }] }), m('PW', 'Merci de déposer vos notes de frais de janvier avant vendredi midi.', '08:15', { objet: 'Notes de frais' })], { equipe: 'Brumelle' }),
      conv('livraisons', 'canal', 'Commandes et livraisons', ['CM', 'KH', 'IR', 'PW'], [m('IR', 'Le dépôt de Strasbourg est fermé jeudi matin. Les départs se feront à partir de 14 h.', '16:45', { jour: 'Hier', objet: 'Horaires de jeudi', fil: [m('KH', 'Noté, merci.', '16:58', { jour: 'Hier' })] }), m('IR', 'Hôtel Les Tilleuls, CMD-1192 : le chauffeur demande où se garer et jusqu’à quelle heure on peut livrer. Quelqu’un le sait ?', '08:55', { objet: 'Accès aux Tilleuls' })], { equipe: 'Brumelle' }),
      conv('espagne', 'canal', 'Espagne', ['CM', 'KH'], [m('KH', 'Casa Verde reçoit ses 60 boîtes la semaine prochaine.', '11:30', { jour: 'Hier', objet: 'Casa Verde' })], { equipe: 'Commercial' })
    ],
    agenda: [
      { id: 'point', titre: 'Point livraisons', j: 1, de: 9, a: 9.500, avec: ['CM', 'IR'], conv: 'r-point' },
      { id: 'salon', titre: 'Salon de Colmar', j: 2, de: 14, a: 15, avec: ['CM', 'KH', 'IR'], conv: 'salon' },
      { id: 'dej', titre: 'Déjeuner avec Paul', j: 3, de: 12, a: 13, avec: ['PW'], lieu: 'Restaurant de la gare' },
      { id: 'hebdo', titre: 'Réunion d’équipe', j: 4, de: 10, a: 11, avec: ['CM', 'KH', 'IR', 'PW'], conv: 'r-hebdo' }]
  };
}

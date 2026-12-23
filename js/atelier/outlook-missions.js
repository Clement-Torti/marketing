// Outlook simulé : exercices autonomes à placer dans les séances du parcours
import { depart, texte, duree, jourDe, C, CLIENTS, EQUIPE, FICHIERS, AGENDAS } from './outlook-donnees.js';
import { msg, envois, envoiA, dit, pjDe, tousLibres, SIG, J } from './outlook-tutoriels.js';

const M = '.menu ', R = '.ruban ';
const mail = (id, de, objet, date, corps, plus = {}) => ({ id, de, objet, date, corps, ...plus });
const fichier = (n, texte, ko = 78, q = '2026-12-09') => ({ n, ou: 'Documents', ko, q, texte });
const rep = (id, bouton = 'repondre') => [['clic', `.msg[data-id=${id}]`], ['clic', `.carte footer [data-a=${bouton}]`]];
const avecCopie = q => [['clic', '[data-a=voircc]'], ...J.dest('cc', q)];
const ech = (S, id) => { const m = msg(S, id); return m?.ind && !m.ind.fait ? m.ind.ech : ''; };
const suiviOuRdv = (S, a, b) => S.messages.some(m => m.ind?.ech >= a && m.ind.ech <= b) || S.taches.some(t => t.ech >= a && t.ech <= b) || S.evenements.some(e => e.fait && jourDe(e.d) >= a && jourDe(e.d) <= b);

export const missions = {
  // ----- Module 1, séance 14 : une matinée complète -----
  'm1-outlook-tri': {
    consigne: 'Jeudi 10 décembre, 9 h. Vous êtes seule jusqu’à 11 h. Parcourez **toute** la boîte, puis agissez : débloquez tout de suite la personne qui ne peut pas avancer sans vous, marquez ce qui doit être fait **ce matin** et ce qui peut attendre **lundi**, supprimez le reste.',
    donnees: () => ({
      maintenant: '2026-12-10T09:00', signatures: SIG, contacts: [...EQUIPE, ...CLIENTS.map(c => c.a === C.lucia ? { ...c, t: '06 39 98 52 18' } : c)],
      messages: [
        mail('pub', 'promo@stylos-et-cie.exemple', 'DERNIER JOUR ! Stylos à -30 %', '2026-12-10T08:58', 'URGENT ! Plus que quelques heures pour profiter de -30 % sur tous nos stylos !', { imp: 'haute' }),
        mail('vidal', C.vidal, 'Devis ?', '2026-12-10T08:51', 'Bonjour,\n\nJ’attends toujours le nouveau devis promis pour ce matin.\n\nM. Vidal'),
        mail('ines', C.ines, 'Casa Verde', '2026-12-10T08:47', 'Bonjour,\n\nLe camion pour l’Espagne part à 9 h 30. Il manque le numéro de téléphone de Lucia, chez Casa Verde, sur le document. Tu l’as ?\n\nInès'),
        mail('claire', C.claire, 'Réclamations de décembre', '2026-12-10T08:30', 'Bonjour,\n\nPour lundi, peux-tu me préparer la liste des réclamations de décembre ?\n\nMerci,\nClaire'),
        mail('bio', C.bio, 'Une boîte manquante', '2026-12-10T08:12', 'Bonjour,\n\nIl manque une boîte dans la livraison d’hier. Ce n’est pas urgent, mais dites-moi.\n\nNadia Adam'),
        mail('karim', C.karim, 'Belle journée hier', '2026-12-09T18:40', 'Trois nouveaux clients à Mulhouse ! Je te raconte vendredi.\n\nKarim', { lu: true })]
    }),
    objectifs: [
      { t: 'La personne bloquée a l’information avant 9 h 30', aide: 'Qui attend un renseignement pour qu’un camion parte ? Le numéro se trouve dans Contacts.', verif: S => !!envoiA(S, C.ines, m => texte(m).replace(/\D/g, '').includes('0639985218')) },
      { t: 'Le devis de M. Vidal et la question de Bio Neudorf sont marqués pour aujourd’hui', aide: 'Bouton Indicateur, puis Aujourd’hui.', verif: S => ['vidal', 'bio'].every(i => ech(S, i) === '2026-12-10' || envois(S).some(m => m.orig === i)) },
      { t: 'La demande de Claire est marquée pour lundi', aide: 'Lundi, c’est « La semaine prochaine ».', verif: S => ech(S, 'claire') === '2026-12-14' || suiviOuRdv(S, '2026-12-11', '2026-12-14') },
      { t: 'La publicité est supprimée, et rien d’autre', aide: 'Le point d’exclamation rouge est mis par l’expéditeur. Il ne prouve rien.', verif: S => (!msg(S, 'pub') || msg(S, 'pub').dossier === 'supprimes') && ['vidal', 'ines', 'claire', 'bio', 'karim'].every(i => msg(S, i) && msg(S, i).dossier !== 'supprimes') }],
    bravo: 'Inès avait la phrase la plus calme et le problème le plus urgent : son camion partait à 9 h 30. Le vendeur criait, mais l’urgence était la sienne. Le reste a une date : vous n’avez plus à y penser.',
    joue: [['clic', '.rail [data-v=contacts]'], ['clic', '.msg:has-text("Lucia")'], ['clic', '.rail [data-v=courrier]'], ...rep('ines'), ...J.corps('Voici le numéro de Lucia : 06 39 98 52 18. Bon départ !'), ...J.envoyer, ...J.suivi('vidal', 'Aujourd'), ...J.suivi('bio', 'Aujourd'), ...J.suivi('claire', 'La semaine prochaine'), ['clic', '.msg[data-id=pub]'], ['clic', R + '[data-a=suppr]']]
  },
  'm1-outlook-vidal': {
    consigne: '9 h 40. Envoyez à **M. Vidal** la nouvelle proposition, avec le bon devis en pièce jointe. Vous avez noté le message de Karim : **40 boîtes** de tisane des Vosges à **4,50 € HT**, livraison offerte **s’il commande avant le 15**. Karim veut une copie.',
    donnees: () => ({
      maintenant: '2026-12-10T09:40', signatures: SIG,
      fichiers: [fichier('DEV-198 Hôtel Les Tilleuls.pdf', 'Devis DEV-198 (ancienne version)\nClient : Hôtel Les Tilleuls\n80 Tisane des Vosges à 4,50 € HT\nTotal HT : 360,00 €', 76, '2026-12-02'), fichier('DEV-205 Hôtel Les Tilleuls.pdf', 'Devis DEV-205\nClient : Hôtel Les Tilleuls\n40 Tisane des Vosges à 4,50 € HT\nTotal HT : 180,00 €', 75, '2026-12-10'), fichier('DEV-203 Épicerie Lutz.pdf', 'Devis DEV-203\nClient : Épicerie Lutz\n40 Verveine-menthe à 4,00 € HT\nTotal HT : 160,00 €', 74)],
      messages: [
        mail('vidal', C.vidal, 'Devis ?', '2026-12-10T08:51', 'Bonjour,\n\nJ’attends toujours le nouveau devis promis pour ce matin. Je rappelle que je ne veux plus que 40 boîtes.\n\nM. Vidal'),
        mail('v0', C.moi, 'Votre devis DEV-198', '2026-12-02T10:10', 'Bonjour Monsieur Vidal,\n\nVoici notre devis pour 80 boîtes.\n\nCordialement,', { a: [C.vidal], dossier: 'envoyes', lu: true, pj: [{ n: 'DEV-198 Hôtel Les Tilleuls.pdf', ko: 76, texte: 'Devis DEV-198\n80 Tisane des Vosges\nTotal HT : 360,00 €' }] })]
    }),
    objectifs: [
      { t: 'M. Vidal a reçu une réponse, avec Karim en copie', aide: 'Partez de son message.', verif: S => !!envoiA(S, C.vidal, m => m.cc.includes(C.karim)) },
      { t: 'L’objet dit de quoi il s’agit', aide: '« RE: Devis ? » ne suffit pas : ajoutez la quantité, le total ou le numéro.', verif: S => !!envoiA(S, C.vidal, m => /40|180|205|proposition/i.test(m.objet)) },
      { t: 'Seul le devis de 40 boîtes est joint', aide: 'Ouvrez l’aperçu avant d’envoyer : trois devis se ressemblent.', verif: S => !!envoiA(S, C.vidal, m => m.pj.length === 1 && pjDe(m, 'DEV-205')) },
      { t: 'Le texte donne la quantité, le total HT et la condition de livraison', aide: '40 × 4,50 €. Et la date limite de Karim.', verif: S => !!envoiA(S, C.vidal, m => dit(m, /\b40\b/) && dit(m, /180/) && dit(m, /\b15\b/) && dit(m, /livraison/)) }],
    bravo: 'M. Vidal peut décider sans ouvrir le fichier : quantité, total, condition. L’ancien devis de 80 boîtes l’aurait mis en colère.',
    joue: [...rep('vidal'), ['taper', '[data-f=objet]', 'RE: Devis : 40 boîtes, 180 € HT'], ...avecCopie('karim'), ...J.corps('Bonjour Monsieur Vidal, voici notre proposition : 40 boîtes à 4,50 € HT, soit 180 € HT. La livraison est offerte si vous commandez avant le 15.'), ...J.joindre('DEV-205'), ...J.envoyer]
  },
  // ----- Module 2, séance 6 : la semaine qui déborde -----
  'm2-outlook-reunion': {
    consigne: 'Lundi 8 février. Claire : « Trouve-nous **45 minutes** cette semaine pour préparer le salon, **avant vendredi midi**. Il me faut **Karim et Inès**. Karim sera sur la route, donc **en Teams**. **Paul**, seulement s’il peut. Et dis-nous de quoi on va parler ! » Votre semaine est déjà pleine : ne la cassez pas.',
    donnees: () => ({
      maintenant: '2027-02-08T09:05', signatures: SIG, agendas: AGENDAS(),
      messages: [mail('dem', C.claire, 'Réunion salon : tu nous trouves un moment ?', '2027-02-08T08:58', 'Bonjour,\n\nTrouve-nous 45 minutes cette semaine pour préparer le salon de Colmar, avant vendredi midi. Il me faut Karim et Inès. Karim sera sur la route, donc en Teams. Paul, seulement s’il peut.\n\nEt dis-nous de quoi on va parler : le stand, les échantillons, les invitations.\n\nMerci,\nClaire'), ...depart().messages.filter(m => ['karim1', 'salon0'].includes(m.id))],
      evenements: [
        ['Texte de l’invitation', '08T10:00', '08T12:00'], ['Papiers CMD-1104 à contrôler', '08T14:00', '08T15:30'], ['Point mensuel : préparation', '09T09:00', '09T10:00'], ['Fichier des adresses', '09T13:30', '09T15:30'], ['Relancer trois devis', '09T10:30', '09T11:30'], ['Point mensuel avec Claire', '10T09:00', '10T10:00'], ['Tableau des ventes pour Paul', '10T13:30', '10T17:00'], ['Fin du tableau des ventes', '11T09:00', '11T12:00'], ['Mise en page de l’invitation', '11T15:30', '11T17:30']].map(([titre, d, f]) => ({ titre, d: '2027-02-' + d, f: '2027-02-' + f }))
    }),
    objectifs: [
      { t: 'Claire, Karim et Inès sont invités comme participants obligatoires', aide: 'Champ « Invitez des participants ». Attention aux deux Claire.', verif: S => S.evenements.some(e => e.fait && [C.claire, C.karim, C.ines].every(a => e.req.includes(a)) && ![...e.req, ...e.opt].some(a => a.includes('transrhin'))) },
      { t: 'Paul est invité comme participant facultatif', aide: 'Le lien Facultatif, à droite du champ des participants.', verif: S => S.evenements.some(e => e.fait && e.opt.includes(C.paul)) },
      { t: 'Vous et les trois obligatoires êtes libres, avant vendredi midi', aide: 'Assistant Planification. Regardez aussi votre propre ligne. Il reste très peu de possibilités.', verif: S => S.evenements.some(e => e.fait && e.req.length >= 3 && e.d >= '2027-02-08T09' && e.f <= '2027-02-12T12:00' && e.d.slice(11) >= '08:00' && e.f.slice(11) <= '18:00' && tousLibres(S, e)) },
      { t: 'La réunion dure 45 minutes, en Teams', aide: 'Changez l’heure de fin et vérifiez le bouton Réunion Teams.', verif: S => S.evenements.some(e => e.fait && e.req.length >= 3 && duree(e.d, e.f) === 45 && e.teams) },
      { t: 'Le titre est clair et la description annonce les sujets', aide: 'Un ordre du jour court : le stand, les échantillons, les invitations.', verif: S => S.evenements.some(e => e.fait && e.req.length >= 3 && /salon|colmar/i.test(e.titre) && /stand|[ée]chantillon|invitation/i.test(e.corps)) }],
    bravo: 'Paul était facultatif : son agenda ne devait pas vous bloquer. Et avec trois sujets écrits, chacun arrive préparé.',
    joue: [['clic', '.rail [data-v=calendrier]'], ['clic', '.nouv'], ['taper', '[data-f=etitre]', 'Préparer le salon de Colmar'], ...J.dest('req', 'claire mu'), ...J.dest('req', 'karim'), ...J.dest('req', 'ines'), ['clic', '[data-a=efacul]'], ...J.dest('opt', 'paul'), ['taper', '[data-f=ecorps]', 'Ordre du jour : stand, échantillons, invitations.'], ['clic', '[data-a=eonglet][data-v=assist]'], ['remplir', '[data-f=edj]', '2027-02-11'], ['clic', '[data-cr="14:00"]'], ['choisir', '[data-f=efh]', '14:45'], ['clic', '.ruban2 .envoyer']]
  },
  // ----- Module 3, séance 9 : la facture que personne ne paie -----
  'm3-outlook-relance': {
    consigne: 'Jeudi 11 février. Vous venez de raccrocher avec **Mme Roussel**. Envoyez-lui la trace écrite promise : la facture avec sa référence **HP 88**, et la date du virement qu’elle a donnée, **mardi 16 février**. **Paul** veut une copie. Puis prévoyez un contrôle pour **mercredi 17** : si vous ne l’écrivez pas, personne n’y pensera.',
    donnees: () => ({
      maintenant: '2027-02-11T10:20', signatures: SIG,
      fichiers: [fichier('FA-2026-298 Hôtel du Parc.pdf', 'Facture FA-2026-298\nClient : Hôtel du Parc\nTotal TTC : 274,30 €\nÉchéance : 5 janvier 2027\n(sans référence client)', 98, '2026-12-06'), fichier('FA-2026-298 Hôtel du Parc réf HP 88.pdf', 'Facture FA-2026-298\nClient : Hôtel du Parc\nVotre référence : HP 88\nTotal TTC : 274,30 €\nÉchéance : 5 janvier 2027', 98, '2027-02-11'), fichier('FA-2027-019 Hôtel du Parc.pdf', 'Facture FA-2027-019\nClient : Hôtel du Parc\nTotal TTC : 94,95 €\nÉchéance : 20 février 2027', 95, '2027-01-21')],
      messages: [
        mail('paul', C.paul, 'Hôtel du Parc : facture 298', '2027-02-11T08:45', 'Bonjour,\n\nLa facture FA-2026-298 (274,30 € TTC, échue le 5 janvier) n’est toujours pas réglée. Merci de la relancer et de me mettre en copie. Je veux une date écrite.\n\nPaul Weiss', { lu: true }),
        mail('rel1', C.moi, 'Rappel : facture FA-2026-298', '2027-01-25T10:05', 'Bonjour,\n\nSauf erreur de notre part, la facture FA-2026-298 reste impayée.\n\nCordialement,', { a: [C.roussel], dossier: 'envoyes', lu: true }),
        mail('klein', C.klein, 'Nouvelle commande', '2027-02-10T15:30', 'Bonjour,\n\nJe passerai une commande la semaine prochaine.\n\nB. Klein', { lu: true })],
      evenements: [{ titre: 'Fin du tableau des ventes', d: '2027-02-11T14:00', f: '2027-02-11T16:00' }]
    }),
    objectifs: [
      { t: 'Le message part à la comptable, avec Paul en copie', aide: 'Celle qui paie, pas le directeur.', verif: S => !!envoiA(S, C.roussel, m => m.cc.includes(C.paul) && !m.a.includes(C.klein)) },
      { t: 'L’objet contient le numéro de la facture', aide: 'Elle doit pouvoir le retrouver le 16 février.', verif: S => !!envoiA(S, C.roussel, m => /298/.test(m.objet)) },
      { t: 'La bonne version de la facture est jointe', aide: 'Laquelle porte la référence qui manquait ?', verif: S => !!envoiA(S, C.roussel, m => m.pj.length === 1 && /298.*HP 88/.test(m.pj[0].n)) },
      { t: 'Le texte rappelle le montant, la référence et la date de paiement', aide: '274,30 € TTC, HP 88, mardi 16 février.', verif: S => !!envoiA(S, C.roussel, m => dit(m, /274[,.]30/) && dit(m, /hp ?88/) && dit(m, /16 fevrier|mardi 16|16\/02/)) },
      { t: 'Un contrôle est prévu le mercredi 17 février', aide: 'Un événement dans le calendrier, ou une tâche avec cette date.', verif: S => suiviOuRdv(S, '2027-02-17', '2027-02-17') }],
    bravo: 'Une date promise, écrite, avec le comptable en copie : si le virement n’arrive pas, vous avez une preuve. Et le 17, votre agenda vous le rappellera.',
    joue: [['clic', '.nouv'], ...J.dest('a', 'rou'), ...avecCopie('paul'), ['taper', '[data-f=objet]', 'Facture FA-2026-298 : virement prévu le 16 février'], ...J.corps('Bonjour Madame Roussel, suite à notre échange, vous trouverez ci-joint la facture, d’un montant de 274,30 € TTC, avec votre référence HP 88. Vous m’avez indiqué un virement le mardi 16 février.'), ...J.joindre('réf HP 88'), ...J.envoyer, ['clic', '.rail [data-v=calendrier]'], ['clic', '.nouv'], ['taper', '[data-f=etitre]', 'Vérifier le virement de l’Hôtel du Parc'], ['remplir', '[data-f=edj]', '2027-02-17'], ['clic', '.ruban2 .envoyer']]
  },
  // ----- Module 5, séance 3 : tout tombe en même temps -----
  'm5-outlook-crise': {
    consigne: 'Mercredi 21 avril, 11 h 05. Votre plan pour les 114 boîtes de Nuit calme est prêt : **Té y Más 60** (départ 16 h), **Les Tilleuls 24** et **Maison Garance 30** pour vendredi. Prévenez **Inès** et **M. Vidal**, donnez une date aux messages qui peuvent attendre, et préparez l’alerte à **Claire** : elle rallume son téléphone à **11 h 30**, votre message doit arriver **juste avant**, pas en pleine conférence.',
    donnees: () => ({
      maintenant: '2027-04-21T11:05', signatures: SIG, contacts: [...EQUIPE, ...CLIENTS, { n: 'Maison Garance', a: 'boutique@maison-garance.exemple', p: 'Boutique', s: 'Maison Garance' }],
      messages: [
        mail('vidal', C.vidal, 'Photos des cartons écrasés', '2027-04-21T09:48', 'Voici les photos et le bon signé, comme demandé : 24 boîtes écrasées. J’attends votre confirmation avant 14 h.\n\nM. Vidal', { imp: 'haute', pj: [{ n: 'Cartons écrasés.jpg', ko: 1420 }, { n: 'BL signé CMD-1423.pdf', ko: 210, texte: 'Bon de livraison CMD-1423\n50 Nuit calme\nRéserve : deux cartons écrasés' }] }),
        mail('ines', C.ines, 'Ta liste, avant 14 h', '2027-04-21T09:02', 'Il reste 114 boîtes de Nuit calme. Le camion pour l’Espagne part à 16 h. Il me faut ta liste avant 14 h : qui on sert, qui on décale.\n\nInès'),
        mail('garance', 'boutique@maison-garance.exemple', 'Livraison de vendredi', '2027-04-21T10:52', 'Bonjour,\n\nD’accord pour 30 boîtes vendredi et 10 le 29, avec la remise de 5 % dont nous avons parlé si votre responsable la confirme.\n\nMaison Garance', { lu: true }),
        mail('paul', C.paul, 'Note de frais du 7 avril', '2027-04-21T08:55', 'Bonjour,\n\nIl manque une pièce à votre note de frais du 7 avril.\n\nPaul Weiss'),
        mail('etu', 'lea.simon@universite.exemple', 'Entretien sur votre métier', '2027-04-21T08:40', 'Bonjour,\n\nJe suis étudiante et je prépare un dossier sur les métiers du commerce. Auriez-vous vingt minutes à m’accorder ?\n\nLéa Simon'),
        mail('fil', 'bonjour@aufilduthe.exemple', 'Nouveau catalogue', '2027-04-21T08:22', 'Bonjour,\n\nPouvez-vous nous envoyer votre nouveau catalogue ?\n\nAu Fil du Thé')]
    }),
    objectifs: [
      { t: 'M. Vidal sait ce qu’il recevra, et quand', aide: '24 boîtes, vendredi. Sans accuser le transporteur.', verif: S => !!envoiA(S, C.vidal, m => dit(m, /\b24\b|vingt-quatre/) && dit(m, /vendredi|\b23\b/)) },
      { t: 'Inès a la liste complète, avec les quantités', aide: 'Trois clients, trois quantités.', verif: S => !!envoiA(S, C.ines, m => [/\b60\b/, /\b24\b/, /\b30\b/].every(r => dit(m, r))) },
      { t: 'Paul, l’étudiante et Au Fil du Thé ont une échéance demain ou plus tard', aide: 'Personne n’est bloqué. Bouton Indicateur.', verif: S => ['paul', 'etu', 'fil'].every(i => ech(S, i) > '2027-04-21') },
      { t: 'L’alerte à Claire partira entre 11 h 15 et 11 h 30', aide: 'Planifier l’envoi, Heure personnalisée.', verif: S => S.messages.some(m => m.prevu >= '2027-04-21T11:15' && m.prevu <= '2027-04-21T11:30' && m.a.includes(C.claire)) },
      { t: 'Elle annonce le problème dans l’objet et demande une seule décision, avec une heure', aide: 'La remise de 5 % pour Maison Garance, soit 10,40 €. Réponse nécessaire avant 14 h.', verif: S => S.messages.some(m => m.prevu && m.a.includes(C.claire) && /nuit calme|stock|palette/i.test(m.objet) && dit(m, /5 ?%|10[,.]40/) && dit(m, /14 ?h/)) }],
    bravo: 'Les messages faciles étaient tentants, mais personne ne les attendait. Claire apprend le problème par vous, avec un plan et une seule question.',
    joue: [...rep('vidal'), ...J.corps('Bonjour Monsieur Vidal, merci pour les photos. Vos 24 boîtes seront livrées vendredi.'), ...J.envoyer, ...rep('ines'), ...J.corps('Voici la liste : Té y Más 60, Les Tilleuls 24, Maison Garance 30. Les autres attendent le 28.'), ...J.envoyer, ...J.suivi('paul', 'Demain'), ...J.suivi('etu', 'Demain'), ...J.suivi('fil', 'La semaine prochaine'), ['clic', '.nouv'], ...J.dest('a', 'claire mu'), ['taper', '[data-f=objet]', 'Nuit calme : stock réduit, ton accord avant 14 h'], ...J.corps('Claire, 96 boîtes perdues, il en reste 114. Le plan est prêt. J’ai besoin de ton accord avant 14 h : 5 % à Maison Garance, soit 10,40 €.'), ['clic', '.compo .fl'], ['clic', M + '[data-a=planifier]'], ['clic', '.plan .opt:has-text("personnalisée")'], ['remplir', '[data-f=pland]', '2027-04-21'], ['choisir', '[data-f=planh]', '11:15'], ['clic', '.plan .fort']]
  },
  // ----- Module 5, séance 5 : après l'appel de la recruteuse -----
  'm5-outlook-entretien': {
    consigne: 'Vendredi 30 avril, dans **votre boîte personnelle**. Mme Lambert confirme votre entretien par e-mail. Notez-le dans votre calendrier avec tout ce qu’il faut le jour J, mettez un rappel **au moins un jour avant**, puis répondez pour confirmer, avec votre CV à jour.',
    donnees: () => ({
      maintenant: '2027-04-30T10:30', moi: { n: 'Moi', a: 'mon.adresse@courriel.exemple' }, contacts: [{ n: 'Anne Lambert', a: 'a.lambert@recrutement.exemple', p: 'Chargée de recrutement', s: 'Cabinet Lambert' }],
      signatures: { liste: [{ nom: 'Personnelle', texte: 'Votre prénom et nom\n06 39 98 10 24' }], nouveau: 'Personnelle', reponse: 'Personnelle' },
      fichiers: [fichier('CV décembre 2026.pdf', 'CV, version de décembre 2026\n(avant la formation)', 120, '2026-12-14'), fichier('CV avril 2027.pdf', 'CV, version d’avril 2027\nCommandes, relances, Excel, Outlook, espagnol', 124, '2027-04-28'), fichier('Quittance de loyer avril.pdf', 'Quittance de loyer', 60, '2027-04-05')],
      messages: [
        mail('rdv', 'a.lambert@recrutement.exemple', 'Votre entretien du 13 mai', '2027-04-30T10:12', 'Bonjour,\n\nSuite à notre échange téléphonique, je vous confirme votre entretien pour le poste d’assistante ADV bilingue :\n\nJeudi 13 mai à 9 h 45, durée prévue : une heure\n14, rue de la Gare, à Sélestat\nVous serez reçue par M. Weber, responsable des ventes.\n\nUn petit test sur Excel est prévu. Merci de me confirmer votre présence et de me renvoyer votre CV à jour.\n\nCordialement,\nAnne Lambert', { a: ['mon.adresse@courriel.exemple'] }),
        mail('gym', 'accueil@club-sport.exemple', 'Votre cours de jeudi', '2027-04-29T18:00', 'Rendez-vous jeudi à 18 h 30.', { a: ['mon.adresse@courriel.exemple'], lu: true })],
      evenements: [{ titre: 'Sport', d: '2027-05-13T18:30', f: '2027-05-13T19:30' }]
    }),
    objectifs: [
      { t: 'L’entretien est dans le calendrier, au bon jour et à la bonne heure', aide: 'Jeudi 13 mai, 9 h 45, une heure.', verif: S => S.evenements.some(e => e.fait && e.d === '2027-05-13T09:45' && duree(e.d, e.f) >= 60 && e.titre.trim()) },
      { t: 'L’événement contient l’adresse et le nom de la personne', aide: 'Le lieu dans « Lieu », M. Weber dans le titre ou la description.', verif: S => S.evenements.some(e => e.fait && /s[ée]lestat|rue de la gare/i.test(e.lieu) && /weber/i.test(e.titre + ' ' + e.corps)) },
      { t: 'Un rappel arrive au moins un jour avant', aide: 'La cloche, dans la fenêtre complète de l’événement (Autres options).', verif: S => S.evenements.some(e => e.fait && e.d.startsWith('2027-05-13') && e.rappel >= 1440) },
      { t: 'Mme Lambert a votre confirmation, avec la date et l’heure', aide: 'Répétez le rendez-vous : cela prouve que vous avez bien lu.', verif: S => !!envoiA(S, 'a.lambert@recrutement.exemple', m => dit(m, /13 mai|jeudi 13/) && dit(m, /9 ?h ?45|9:45/)) },
      { t: 'Le CV à jour est joint, et lui seul', aide: 'Regardez la date des fichiers.', verif: S => !!envoiA(S, 'a.lambert@recrutement.exemple', m => m.pj.length === 1 && pjDe(m, 'CV avril 2027')) }],
    bravo: 'Vous avez confirmé, joint le bon CV et tout noté pour le jour J. Pensez à regarder le trajet la veille et à arriver dix minutes avant.',
    joue: [...rep('rdv'), ...J.corps('Bonjour Madame, je vous confirme ma présence le jeudi 13 mai à 9 h 45, avec M. Weber. Vous trouverez ci-joint mon CV à jour.'), ...J.joindre('CV avril'), ...J.envoyer, ['clic', '.rail [data-v=calendrier]'], ['clic', '.nouv'], ['taper', '[data-f=etitre]', 'Entretien ADV avec M. Weber'], ['remplir', '[data-f=edj]', '2027-05-13'], ['choisir', '[data-f=edh]', '09:45'], ['choisir', '[data-f=efh]', '10:45'], ['taper', '[data-f=elieu]', '14, rue de la Gare, Sélestat'], ['choisir', '[data-f=erappel]', '1440'], ['clic', '.ruban2 .envoyer']]
  }
};

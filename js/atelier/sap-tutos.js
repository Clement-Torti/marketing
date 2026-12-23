// SAP : jeux de données, tutoriels et missions
import { donnees, calcul } from './sap-donnees.js';

export const depart = () => donnees({ jour: '2027-02-03', vue: { page: 'flp' }, accords: [{ client: '1004', taux: 5 }], fichiers: ['BL-1201 signé.pdf'], docs: [...vente1201(), { cat: 'offre', n: 20000299, client: '1004', cree: '2027-02-01', validite: '2027-02-28', postes: [{ art: 'VER-MEN', q: 100, remise: 5 }] }, { cat: 'commande', n: 1203, client: '1002', refClient: 'HP-76', cree: '2027-02-02', souhait: '2027-02-11', postes: [{ art: 'NUI-CAL', q: 30, ech: [{ depart: '2027-02-09', liv: '2027-02-11', q: 30 }] }] }], suites: { offre: 301 } });
const vente1201 = () => [
  { cat: 'commande', n: 1201, client: '1001', refClient: 'EL-041', cree: '2027-01-27', souhait: '2027-02-01', postes: [{ art: 'TIS-VOS', q: 40 }, { art: 'NUI-CAL', q: 20 }] },
  { cat: 'livraison', n: 80001201, cmd: '1201', client: '1001', date: '2027-01-28', sm: true, smDate: '2027-01-28', postes: [{ art: 'TIS-VOS', q: 40 }, { art: 'NUI-CAL', q: 20 }] },
  { cat: 'facture', n: 90270036, ref: '80001201', client: '1001', refClient: 'EL-041', date: '2027-01-28', postes: [{ art: 'TIS-VOS', q: 40 }, { art: 'NUI-CAL', q: 20 }] }];
// Une vente complète : commande, livraison sortie, facture
const vente = (n, cl, ref, date, postes, fac, plus = {}) => [{ cat: 'commande', n, client: cl, refClient: ref, cree: date, souhait: date, postes, ...plus }, { cat: 'livraison', n: 80000000 + n, cmd: String(n), client: cl, livre: plus.livre, date, sm: true, smDate: date, postes: postes.map(({ art, q }) => ({ art, q })) }, ...(fac ? [{ cat: 'facture', n: fac, ref: String(80000000 + n), client: cl, refClient: ref, date, port: 0, postes, ...plus }] : [])];

// ----- Raccourcis -----
const f = x => `[data-f="${x}"]`, C = f('cmd'), E = ['touche', 'Enter'], T = (x, v) => ['taper', f(x), v], tc = c => [['taper', C, c], E];
// La cible comprend le libellé, pour que la bulle ne le cache pas
const champ = x => a => { const i = a.querySelector(f(x)); return i?.closest('.lig') || i?.closest('td') || i; };
const ong = v => `.ongl [data-v="${v}"]`, CTRL = ['touche', 'Control+s'];
const v = S => S.vue, trouve = (S, cat, test = () => true) => S.docs.filter(d => d.cat === cat && test(d)).at(-1), K = (S, d) => d ? calcul(S, d) : {};
const nouv = (S, cat, n) => S.docs.find(d => d.cat === cat && d.n === String(n));
const ligne = (d, art) => d?.postes.find(p => p.art === art), pres = (a, b) => Math.abs(a - b) < 0.005, qte = p => p ? p.q * (p.u === 'CAR' ? 10 : 1) : 0;
const dit = (d, ...mots) => mots.every(m => m.test(d?.note || ''));
const err = { si: S => v(S).msg?.[0] === 'E', dit: 'SAP affiche une erreur en bas de l’écran. Lisez-la : elle dit presque toujours quel champ corriger.' };
const sansN = { si: S => /Saisissez \/n/.test(v(S).msg?.[1] || ''), dit: 'Vous êtes déjà dans une transaction. Ajoutez `/n` devant le code pour en changer.' };
const aller = (code, texte, astuce, page) => ({ cible: '.zone', texte, astuce, verif: S => v(S).tc === code.replace('/n', '') && (!page || v(S).page === page), erreurs: [sansN], joue: tc(code) });
const sauver = (cat, n, texte, suite = {}) => ({ cible: '.pied .fort', place: 'haut', texte, astuce: 'Le bouton **Sauvegarder** est en bas à droite. Le message vert du bas donne le numéro du document.', verif: S => nouv(S, cat, n), joue: [CTRL], ...suite });

export const tutoriels = [{
  id: 'sap-reperes', titre: 'Prendre ses repères dans SAP', minutes: 7, but: 'Ouvrir une transaction par le menu ou par son code, lire une commande et revenir en arrière.',
  donnees: () => donnees({ jour: '2027-02-03', vue: { page: 'flp' }, favoris: ['VA01', 'MMBE'], docs: vente1201() }),
  etapes: [
    { lire: true, cible: '.flp', place: 'bas', texte: 'Voici la **page d’accueil** de SAP. Chaque tuile ouvre un travail précis. Le petit code dessous, comme VA01, est le **code de transaction** : vos collègues parleront par codes.' },
    { cible: '[data-v=easy]', texte: 'Ouvrez **SAP Easy Access**, le menu complet, celui que l’on voit dans la plupart des entreprises.', astuce: 'C’est la première tuile, en haut.', verif: S => v(S).page === 'easy', joue: [['clic', '[data-v=easy]']] },
    { lire: true, cible: '.easy .arbre', place: 'droite', texte: 'En haut, vos **Favoris**. Dessous, le **Menu SAP**, rangé par service. Le vôtre s’appelle **Administration des ventes (ADV)**.' },
    { cible: '[data-noeud=cde]', place: 'droite', texte: 'Ouvrez le dossier **Commande client** : cliquez sur la petite flèche à gauche.', astuce: 'Un double-clic sur le nom du dossier marche aussi.', verif: S => v(S).ouverts.includes('cde'), joue: [['clic', '[data-noeud=cde] .car']] },
    { cible: '[data-tc=VA03]', place: 'droite', texte: '**VA01** crée, **VA02** modifie, **VA03** affiche. Pour regarder sans risque, on choisit toujours 03. **Double-cliquez** sur **VA03**.', astuce: 'Les terminaisons 01, 02, 03 veulent dire la même chose pour les offres, les livraisons et les factures.', verif: S => v(S).tc === 'VA03', joue: [['double', '[data-tc=VA03]']] },
    { cible: champ('i.doc'), texte: 'Mme Lutz parle de sa commande 1201. Tapez `1201`, puis la touche `Entrée`. Dans SAP, Entrée veut dire « contrôle et continue ».', astuce: 'Le bouton **Suite**, en haut, fait la même chose que la touche Entrée.', verif: S => v(S).page === 'synth' && v(S).d?.n === '1201', erreurs: [err], joue: [T('i.doc', '1201'), E] },
    { lire: true, cible: '.tete', texte: 'L’**en-tête** vaut pour toute la commande : qui achète (**donneur d’ordre**), où l’on livre (**réceptionnaire**), le numéro du client et la **valeur nette**, toujours hors taxes.' },
    { cible: '.tete [data-a=entete]', place: 'gauche', texte: 'Où est le montant TTC ? Dans les détails. Cliquez sur la **loupe** à droite de l’en-tête.', astuce: 'La loupe veut dire « afficher les détails », partout dans SAP.', verif: S => v(S).page === 'entete', joue: [['clic', '.tete [data-a=entete]']] },
    { cible: ong('conditions'), texte: 'Ouvrez l’onglet **Conditions** : prix, remise, port, TVA. Le TTC est sur la dernière ligne.', astuce: 'Le quatrième onglet.', verif: S => v(S).onglet === 'conditions', joue: [['clic', ong('conditions')]] },
    { cible: '.coque [data-a=retour]', place: 'bas', texte: 'Revenez à la synthèse avec la touche `F3`, ou avec la flèche en haut à gauche.', astuce: 'F3 recule d’un écran. F12 annule. Rien n’est perdu : si une saisie n’est pas sauvegardée, SAP pose la question.', verif: S => v(S).page !== 'entete', joue: [['touche', 'F3']] },
    { cible: '.zone', texte: 'On vous demande un stock. Passez directement à une autre transaction : tapez `/nMMBE` dans la **zone de commande**, puis `Entrée`.', astuce: '`/n` veut dire « ferme cette transaction et ouvre la suivante ».', verif: S => v(S).tc === 'MMBE', erreurs: [sansN], joue: tc('/nMMBE') },
    { cible: '.zone', texte: 'Pour revenir au menu, tapez seulement `/n`, puis `Entrée`.', astuce: 'Le bouton **Terminer**, à droite, ramène aussi au menu.', verif: S => v(S).page === 'easy', joue: tc('/n') }
  ],
  defi: {
    consigne: 'Paul, le comptable, vous écrit : « Affiche-moi la facture **90270036** et laisse-la à l’écran, j’arrive. Et mets **VF03** dans tes favoris, tu en auras besoin tous les jours. »',
    objectifs: [
      { t: 'VF03 est dans vos favoris', aide: 'Dans le menu SAP, ouvrez Facturation, puis Facture. Cliquez une fois sur VF03, puis sur Ajouter aux favoris.', verif: S => S.favoris.includes('VF03') },
      { t: 'La facture 90270036 est affichée', aide: 'VF03 affiche un document de facturation.', verif: S => v(S).page === 'fact' && v(S).d?.n === '90270036' }],
    bravo: 'Vous savez entrer, chercher, reculer et changer de transaction. Retenez la logique : 01 crée, 02 modifie, 03 affiche, et `/n` devant le code pour changer.',
    joue: [['clic', '[data-v=easy]'], ['clic', '[data-noeud=fac] .car'], ['clic', '[data-noeud=fdo] .car'], ['clic', '[data-tc=VF03]'], ['clic', '[data-a=favoris]'], ...tc('VF03'), T('i.num', '90270036'), E]
  }
}, {
  id: 'sap-client-stock', titre: 'Chercher un client et un stock', minutes: 7, but: 'Trouver une adresse de livraison, puis savoir combien de boîtes on peut vraiment promettre.',
  donnees: () => donnees({ jour: '2027-02-03', articles: [{ id: 'TIS-VOS', libre: 140, engages: [{ date: '2027-02-04', q: 95, t: 'Commandes clients, Espagne' }], receptions: [{ date: '2027-02-05', q: 200 }] }, { id: 'VER-MEN', libre: 180, engages: [{ date: '2027-02-09', q: 130, t: 'Commandes clients' }] }] }),
  etapes: [
    aller('BP', 'Karim est sur la route : « Le dépôt de Bio Neudorf, c’est où ? » Tapez `BP` dans la zone de commande, puis `Entrée`. BP veut dire « business partner », le partenaire.', 'Dans les entreprises qui ont un SAP plus ancien, la même fiche s’ouvre avec XD03.'),
    { cible: champ('i.nom'), place: 'droite', texte: 'Cherchez par nom : tapez `neudorf`, puis `Entrée`.', astuce: 'Un morceau du nom suffit. Les majuscules et les accents ne comptent pas ici.', verif: S => v(S).res?.includes('1003'), joue: [T('i.nom', 'neudorf'), E] },
    { cible: 'aside tbody tr', place: 'droite', texte: 'Cliquez sur **Bio Neudorf** dans la liste.', astuce: 'Notez son numéro, 1003 : c’est lui que l’on saisit dans une commande.', verif: S => v(S).i.fiche === '1003', joue: [['clic', 'aside tbody tr:has-text("Bio Neudorf")']] },
    { cible: ong('partenaires'), texte: 'L’adresse principale est à Strasbourg, mais ce n’est pas le dépôt. Ouvrez **Rôles partenaires**.', astuce: 'Un même client a plusieurs rôles : il commande, reçoit la marchandise, reçoit la facture, paie.', verif: S => v(S).onglet === 'partenaires', joue: [['clic', ong('partenaires')]] },
    { lire: true, cible: '.fiche .tab', texte: 'Deux lignes **Réceptionnaire** : le siège, 1003, et le dépôt d’Illkirch, **1013**. Vous avez la réponse pour Karim, et vous savez pourquoi il faut toujours vérifier cette ligne.' },
    aller('/nMMBE', 'Deuxième question : « Il reste combien de tisanes des Vosges ? » Ouvrez la synthèse des stocks : `/nMMBE`.', 'N’oubliez pas `/n` : vous êtes encore dans la fiche client.'),
    { cible: '.ch', place: 'droite', texte: 'Vous ne connaissez pas le code de l’article. Cliquez dans le champ **Article** et appuyez sur `F4`, ou sur la petite liste à droite du champ.', astuce: 'F4 est la touche la plus utile de SAP : elle propose les valeurs possibles, presque partout.', verif: S => v(S).pop?.t === 'f4' || v(S).i.art === 'TIS-VOS', joue: [['clic', f('i.art')], ['touche', 'F4']] },
    { cible: '.pop tbody', place: 'droite', texte: '**Double-cliquez** sur la tisane des Vosges : SAP remplit le champ pour vous.', verif: S => v(S).i.art === 'TIS-VOS' && !v(S).pop, astuce: 'Vous pouvez aussi taper « tisane » dans la recherche, puis Entrée.', joue: [['double', '.pop tr:has-text("Vosges")']] },
    { cible: '.barre [data-a=executer]', texte: 'Lancez la recherche avec `F8` ou le bouton **Exécuter**.', astuce: 'Pour les listes et les rapports, c’est F8. Entrée contrôle seulement la saisie.', verif: S => v(S).page === 'stockres', joue: [['touche', 'F8']] },
    { lire: true, cible: '.corps .tab', texte: '**140** boîtes en **utilisation libre** : c’est le stock physique. Mais **95** sont promises à d’autres commandes. Répondre « 140 » à Karim serait une erreur.' },
    { ...aller('/nCO09', 'Pour voir ce qui reste à vendre, et à partir de quand, ouvrez la synthèse de disponibilité `/nCO09`, puis lancez avec `F8`.', 'SAP a gardé l’article en mémoire : il suffit d’exécuter.', 'dispores'), joue: [...tc('/nCO09'), ['touche', 'F8']] },
    { lire: true, cible: '.corps .tab', texte: 'La dernière colonne donne la quantité **cumulée** : 45 boîtes demain, 245 après la production de vendredi. La réponse juste : « 45 tout de suite, 200 de plus à partir du 5. »' }
  ],
  defi: {
    consigne: 'Claire vous écrit : « M. Klein, de l’**Hôtel du Parc**, me demande 100 boîtes de **verveine-menthe**. Ouvre sa fiche pour vérifier son délai de paiement, puis laisse-moi la **disponibilité** de l’article à l’écran. »',
    objectifs: [
      { t: 'La fiche de l’Hôtel du Parc a été ouverte', aide: 'Transaction BP, recherche par nom.', verif: S => S.mem.client === '1002' },
      { t: 'La synthèse de disponibilité de la verveine-menthe est à l’écran', aide: 'Transaction CO09, et F4 pour trouver le code de l’article.', verif: S => v(S).page === 'dispores' && v(S).i.art === 'VER-MEN' }],
    bravo: 'Réponse à Claire : paiement à 30 jours, et 50 boîtes disponibles seulement, car 130 des 180 sont déjà promises. Il en manque 50 : mieux vaut le savoir avant le devis.',
    joue: [...tc('BP'), T('i.nom', 'parc'), E, ['clic', 'aside tbody tr'], ['clic', ong('commerciales')], ...tc('/nCO09'), T('i.art', 'VER-MEN'), ['touche', 'F8']]
  }
}, {
  id: 'sap-devis', titre: 'Créer un devis', minutes: 9, but: 'Créer une offre avec une remise accordée, contrôler le TTC et voir le devis que le client recevra.',
  donnees: () => donnees({ jour: '2027-02-02', suites: { offre: 302 }, accords: [{ client: '1004', taux: 5 }] }),
  etapes: [
    aller('VA21', 'M. Vidal veut 100 boîtes de verveine-menthe. Claire accorde 5 %. Dans SAP, un devis s’appelle une **offre**. Tapez `VA21`, puis `Entrée`.', 'VA21 crée une offre, VA22 la modifie, VA23 l’affiche.'),
    { cible: champ('i.type'), place: 'droite', texte: 'Le type de document dit à SAP quelles règles appliquer. Tapez `OF`, pour offre, puis `Entrée`. Le reste est déjà rempli pour Brumelle.', astuce: 'Les types peuvent changer d’une entreprise à l’autre. F4 vous les montre.', verif: S => v(S).page === 'synth', erreurs: [err], joue: [T('i.type', 'of'), E] },
    { cible: '.tete .f4', place: 'droite', texte: 'Quel est le numéro de l’hôtel Les Tilleuls ? Dans **Donneur d’ordre**, ouvrez l’aide avec `F4`.', astuce: 'Le petit bouton à droite du champ fait la même chose.', verif: S => v(S).pop?.t === 'f4' || v(S).d?.client === '1004', joue: [['clic', f('client')], ['touche', 'F4']] },
    { cible: '.pop .tab', place: 'droite', texte: '**Double-cliquez** sur l’hôtel Les Tilleuls, à Colmar.', astuce: 'Tapez « colmar » dans la recherche pour réduire la liste.', verif: S => v(S).d?.client === '1004', erreurs: [{ si: S => v(S).d?.client && v(S).d.client !== '1004', dit: 'Ce n’est pas le bon client. Remplacez le numéro par `1004`, puis `Entrée`.' }], joue: [['double', '.pop tr:has-text("Tilleuls")']] },
    { lire: true, cible: '.tete', texte: 'SAP a lu la fiche client : adresse, conditions de paiement, lieu de livraison. C’est pour cela qu’on ne crée jamais un client en double.' },
    { cible: champ('validite'), place: 'gauche', texte: 'Une offre doit avoir une fin. Dans **Fin de validité**, tapez `28.02.2027`, puis `Entrée`.', astuce: 'L’étoile rouge indique un champ obligatoire. `28022027` marche aussi.', verif: S => v(S).d?.validite === '2027-02-28', erreurs: [err], joue: [T('validite', '28.02.2027'), E] },
    { cible: '.postes table', place: 'haut', texte: 'Sur la première ligne, saisissez l’article `VER-MEN` et la quantité `100`, puis `Entrée`. Chaque ligne s’appelle un **poste**.', astuce: 'Passez d’un champ à l’autre avec la touche Tabulation.', verif: S => ligne(v(S).d, 'VER-MEN')?.q === 100, erreurs: [err, { si: S => v(S).d?.postes[0] && v(S).d.postes[0].art !== 'VER-MEN', dit: 'L’article ne correspond pas à la demande. Le bon code est `VER-MEN`.' }], joue: [T('p.0.art', 'VER-MEN'), T('p.0.q', '100'), E] },
    { cible: '.tete [data-a=entete]', place: 'gauche', texte: 'Le prix de 4,00 € vient du tarif, vous ne l’avez pas tapé. Il manque la remise. Ouvrez les détails de l’en-tête avec la **loupe**.', astuce: 'La loupe de l’en-tête est tout à droite, à la hauteur de la valeur nette.', verif: S => v(S).page === 'entete', joue: [['clic', '.tete [data-a=entete]']] },
    { cible: ong('conditions'), texte: 'Ouvrez l’onglet **Conditions**.', astuce: 'Chaque ligne de prix s’appelle une condition.', verif: S => v(S).onglet === 'conditions', joue: [['clic', ong('conditions')]] },
    { cible: '.neuve', place: 'bas', texte: 'Sur la ligne vide, tapez le type `K007` (remise client) et le montant `5`, puis `Entrée`.', astuce: 'K007 est un pourcentage. On ne calcule pas les 20 € soi-même.', verif: S => ligne(v(S).d, 'VER-MEN')?.remise === 5, erreurs: [err, { si: S => ligne(v(S).d, 'VER-MEN')?.remise && ligne(v(S).d, 'VER-MEN').remise !== 5, dit: 'Claire a accordé 5 %, pas plus. Corrigez le montant sur la ligne K007.' }], joue: [T('c.nType', 'K007'), T('c.montant', '5'), E] },
    { lire: true, cible: '.cond', place: 'droite', texte: 'Lisez de haut en bas : brut 400 €, remise 20 €, port 0 € car il y a plus de 50 boîtes, net **380 €**, TVA **20,90 €**, TTC **400,90 €**. Faites toujours ce contrôle avant de sauvegarder.' },
    sauver('offre', 20000302, 'Sauvegardez avec `Ctrl+S`. SAP donne alors le numéro de l’offre, en bas de l’écran.'),
    { cible: '.barre', texte: 'Voyons ce que le client recevra. Ouvrez `/nVA23`, `Entrée` pour afficher l’offre, puis cliquez sur **Aperçu**.', astuce: 'VA23 propose déjà le numéro de votre dernière offre.', verif: S => v(S).pop?.t === 'apercu', erreurs: [sansN], joue: [...tc('/nVA23'), E, ['clic', '[data-a=imprimer]']] }
  ],
  defi: {
    consigne: 'Karim vous écrit : « Devis pour **l’Hôtel du Parc** : 30 boîtes de **Nuit calme**, valable jusqu’au **28 février**. Mets-leur 5 % aussi, Claire sera d’accord. » Vous n’avez rien reçu de Claire pour ce client.',
    donnees: () => donnees({ jour: '2027-02-02', suites: { offre: 303 }, accords: [{ client: '1004', taux: 5 }] }),
    objectifs: [
      { t: 'Une offre pour l’Hôtel du Parc, 30 boîtes de Nuit calme', aide: 'VA21, type OF, puis F4 pour trouver le client et l’article.', verif: S => qte(ligne(trouve(S, 'offre', d => d.client === '1002'), 'NUI-CAL')) === 30 },
      { t: 'Elle est valable jusqu’au 28 février 2027', aide: 'Fin de validité, à droite de l’en-tête.', verif: S => trouve(S, 'offre', d => d.client === '1002')?.validite === '2027-02-28' },
      { t: 'Le montant correspond à ce qui a vraiment été accordé', aide: 'Une remise passe toujours par Claire. Pour le port, regardez les conditions de l’en-tête.', verif: S => { const d = trouve(S, 'offre', x => x.client === '1002'); return d && pres(K(S, d).ttc, 177.24); } }],
    bravo: 'Le devis est à 177,24 € TTC : 156 € de produits, 12 € de port, 9,24 € de TVA. Avec les 5 % de Karim, SAP aurait bloqué le document. Il reste à demander à Claire, puis à modifier l’offre avec VA22 si elle accepte.',
    joue: [...tc('VA21'), T('i.type', 'OF'), E, T('client', '1002'), E, T('validite', '28.02.2027'), T('p.0.art', 'NUI-CAL'), T('p.0.q', '30'), E, CTRL]
  }
}, {
  id: 'sap-commande', titre: 'Transformer un devis en commande', minutes: 8, but: 'Créer la commande à partir de l’offre, comparer avec le bon de commande et lire la date confirmée.',
  donnees: () => donnees({ jour: '2027-02-02', suites: { commande: 1205 }, accords: [{ client: '1004', taux: 5 }], docs: [{ cat: 'offre', n: 20000302, client: '1004', cree: '2027-02-02', validite: '2027-02-28', postes: [{ art: 'VER-MEN', q: 100, remise: 5 }] }] }),
  etapes: [
    aller('VA01', 'M. Vidal accepte le devis. Son bon de commande porte le numéro **T-118**, il veut être livré le 11 février. Ouvrez `VA01`.', 'VA01 crée une commande client.'),
    { cible: champ('i.type'), place: 'droite', texte: 'Tapez le type `CDCL`, la commande client standard. **N’appuyez pas encore sur Entrée.**', astuce: 'En anglais, ce type s’appelle « OR ». Vous le verrez dans des entreprises internationales.', verif: S => /^cdcl$/i.test(v(S).raw['i.type'] ?? v(S).i.type), joue: [T('i.type', 'CDCL')] },
    { cible: '[data-a=reference]', texte: 'On ne ressaisit pas un devis accepté : on le copie. Cliquez sur **Créer avec référence**.', astuce: 'Copier évite les erreurs de saisie, et relie les deux documents pour toujours.', verif: S => v(S).pop?.t === 'ref' || v(S).d?.ref, erreurs: [{ si: S => v(S).page === 'synth' && !v(S).d?.ref, dit: 'La commande est vide : vous avez validé sans référence. Revenez avec `F3`, répondez **Non**, tapez `CDCL`, puis **Créer avec référence**.' }], joue: [['clic', '[data-a=reference]']] },
    { cible: '.pop .page', place: 'bas', texte: 'Tapez le numéro de l’offre, `20000302`, puis cliquez sur **Copier**.', astuce: 'F4 affiche la liste des offres, si vous ne connaissez pas le numéro.', verif: S => v(S).d?.ref === '20000302', erreurs: [err], joue: [T('x.n', '20000302'), ['clic', '[data-a=copier]']] },
    { cible: champ('refClient'), texte: 'Client, article, prix et remise sont copiés. Il manque ce que le devis ne pouvait pas savoir. Tapez `T-118` dans **Réf. client**, puis `Entrée`.', astuce: 'Le comptable de l’hôtel cherchera ce numéro sur la facture. Sans lui, elle attend.', verif: S => v(S).d?.refClient === 'T-118', joue: [T('refClient', 'T-118'), E] },
    { cible: champ('souhait'), place: 'droite', texte: 'Dans **Date livr.souhaitée**, tapez `11.02.2027`, puis `Entrée`. SAP vérifie tout de suite le stock et le transport.', astuce: 'La date souhaitée est la demande du client, pas encore votre promesse.', verif: S => v(S).d?.souhait === '2027-02-11' && v(S).d.postes[0].ech, erreurs: [err], joue: [T('souhait', '11.02.2027'), E] },
    { cible: '[data-a=echeances]', texte: 'Le carré vert dit que c’est possible. Pour voir le détail, cliquez sur le petit calendrier, **Échéances du poste**.', astuce: 'Il est dans la barre au-dessus des postes.', verif: S => v(S).onglet === 'echeances', joue: [['clic', '.outils [data-a=echeances]']] },
    { lire: true, cible: '.corps .page .tab', texte: 'Le camion part le **9**, le client est livré le **11**. Dans la confirmation, écrivez seulement la date de livraison : la date de départ crée des malentendus.' },
    { cible: '.coque [data-a=retour]', place: 'bas', texte: 'Revenez à la synthèse avec `F3` et comparez avec le bon de commande : 100 boîtes, 5 %, **380 € HT**.', astuce: 'La valeur nette est en haut à droite.', verif: S => v(S).page === 'synth', joue: [['touche', 'F3']] },
    sauver('commande', 1205, 'Tout correspond. Sauvegardez avec `Ctrl+S`.'),
    { cible: '.barre', texte: 'Vérifions le lien entre les documents. Ouvrez `/nVA03`, `Entrée`, puis **Afficher flux doc.**', astuce: 'VA03 propose déjà la commande 1205.', verif: S => v(S).page === 'flux', erreurs: [sansN], joue: [...tc('/nVA03'), E, ['clic', '.barre [data-a=flux]']] },
    { lire: true, cible: '.flux', texte: 'L’offre est **terminée**, la commande est **ouverte**. Plus tard, la livraison et la facture s’ajouteront ici. Quand un client conteste, on commence par cet écran.' }
  ],
  defi: {
    consigne: 'M. Klein, Hôtel du Parc, répond au devis **20000303** : « C’est d’accord, mais mettez **50 boîtes** au lieu de 30. Livraison le **9 février** si possible, et **en une seule fois**. Notre bon de commande : **HP-77**. »',
    donnees: () => donnees({ jour: '2027-02-02', suites: { commande: 1206 }, docs: [{ cat: 'offre', n: 20000303, client: '1002', cree: '2027-02-02', validite: '2027-02-28', postes: [{ art: 'NUI-CAL', q: 30 }] }], articles: [{ id: 'NUI-CAL', libre: 90, engages: [{ date: '2027-02-04', q: 80, t: 'Commandes clients' }], receptions: [{ date: '2027-02-08', q: 200 }] }] }),
    objectifs: [
      { t: 'Une commande créée à partir de l’offre 20000303', aide: 'VA01, type CDCL, Créer avec référence.', verif: S => trouve(S, 'commande')?.ref === '20000303' },
      { t: '50 boîtes, et la référence HP-77', aide: 'La quantité se corrige directement dans la ligne.', verif: S => { const d = trouve(S, 'commande'); return qte(ligne(d, 'NUI-CAL')) === 50 && /hp.?77/i.test(d.refClient); } },
      { t: 'Une seule livraison, à la date que Brumelle peut tenir', aide: 'Quand le stock manque, SAP propose trois solutions. Relisez la demande de M. Klein.', verif: S => { const e = ligne(trouve(S, 'commande'), 'NUI-CAL')?.ech; return e?.length === 1 && e[0].q === 50 && e[0].liv === '2027-02-11'; } }],
    bravo: '10 boîtes disponibles le 9, 50 le 11 : vous avez choisi la livraison complète. Avec 50 boîtes, le port a disparu, et la commande est à 260 € HT. Il faut maintenant écrire à M. Klein que ce sera le 11, pas le 9.',
    joue: [...tc('VA01'), T('i.type', 'CDCL'), ['clic', '[data-a=reference]'], T('x.n', '20000303'), ['clic', '[data-a=copier]'], T('refClient', 'HP-77'), T('p.0.q', '50'), T('souhait', '09.02.2027'), E, ['clic', '[data-a=dispo][data-v=complet]'], CTRL]
  }
}, {
  id: 'sap-livraison', titre: 'Livrer et sortir la marchandise', minutes: 7, but: 'Créer la livraison, saisir ce qui a été préparé et enregistrer le départ du camion.',
  donnees: () => donnees({ jour: '2027-02-09', docs: [{ cat: 'commande', n: 1205, client: '1004', refClient: 'T-118', cree: '2027-02-02', souhait: '2027-02-11', postes: [{ art: 'VER-MEN', q: 100, remise: 5, ech: [{ depart: '2027-02-09', liv: '2027-02-11', q: 100 }] }] }], accords: [{ client: '1004', taux: 5 }] }),
  etapes: [
    aller('VL01N', 'Mardi 9 février. Inès prépare le camion de Colmar. Créez la livraison : tapez `VL01N`, puis `Entrée`.', 'VL pour livraison, 01 pour créer. Le N fait partie du code.'),
    { cible: champ('i.cmd'), place: 'droite', texte: 'La **date de sélection** est celle d’aujourd’hui : SAP prend tout ce qui doit partir jusque-là. Tapez la commande `1205`, puis `Entrée`.', astuce: 'Si SAP répond « Aucune échéance à livrer », la commande part plus tard que la date de sélection.', verif: S => v(S).page === 'liv', erreurs: [err], joue: [T('i.cmd', '1205'), E] },
    { lire: true, cible: '.corps .page .tab', texte: 'Les 100 boîtes viennent de la commande. Pas de prix ici : le bon de livraison parle de quantités, pas d’argent.' },
    { cible: ong('prelev'), texte: 'Il faut dire ce que l’entrepôt a vraiment pris sur l’étagère. Ouvrez l’onglet **Prélèvement**.', astuce: 'Prélever, « picking » en anglais, c’est aller chercher les cartons.', verif: S => v(S).onglet === 'prelev', joue: [['clic', ong('prelev')]] },
    { cible: champ('p.0.preleve'), place: 'gauche', texte: 'Inès a compté : tout y est. Tapez `100` dans **Qté prélevée**, puis `Entrée`.', astuce: 'La quantité prélevée doit être égale à la quantité livrée. Sinon, SAP refuse la sortie.', verif: S => v(S).d?.postes[0].preleve === 100, erreurs: [err], joue: [T('p.0.preleve', '100'), E] },
    { cible: '[data-a=sm]', texte: 'Le camion part. Cliquez sur **Enreg. sortie march.** : le stock baisse, et la facture devient possible.', astuce: 'C’est le bouton avec le camion, en haut.', verif: S => nouv(S, 'livraison', 80001205)?.sm, erreurs: [err], joue: [['clic', '[data-a=sm]']] },
    { lire: true, cible: '.etat', place: 'haut', texte: 'SAP confirme avec deux numéros : la **livraison 80001205** et le **document article**, qui prouve le mouvement de stock. Chez Brumelle, la livraison de la commande 1205 finit toujours par 1205.' },
    { ...aller('/nMMBE', 'Contrôlez l’effet sur le stock : `/nMMBE`, article `VER-MEN`, puis `F8`.', 'Il y avait 260 boîtes ce matin.', 'stockres'), joue: [...tc('/nMMBE'), T('i.art', 'VER-MEN'), ['touche', 'F8']] },
    { lire: true, cible: '.corps .tab', texte: '**160** boîtes en utilisation libre : les 100 boîtes de Colmar ont quitté l’entrepôt dans SAP comme dans la réalité.' }
  ],
  defi: {
    consigne: 'Inès vous écrit : « Fais partir la commande **1206** de Bio Neudorf. Attention, j’ai trouvé 2 boîtes écrasées : je n’en mets que **58** dans le camion, au lieu de 60. »',
    donnees: () => donnees({ jour: '2027-02-09', docs: [{ cat: 'commande', n: 1206, client: '1003', livre: '1013', refClient: '27-018', cree: '2027-02-03', souhait: '2027-02-09', postes: [{ art: 'TIS-VOS', q: 60, remise: 10, ech: [{ depart: '2027-02-09', liv: '2027-02-11', q: 60 }] }] }], accords: [{ client: '1003', taux: 10 }] }),
    objectifs: [
      { t: 'La livraison de la commande 1206 existe', aide: 'VL01N, avec le numéro de la commande.', verif: S => trouve(S, 'livraison')?.cmd === '1206' },
      { t: 'Elle indique la quantité vraiment chargée', aide: 'Corrigez d’abord la quantité livrée dans la synthèse des postes, puis la quantité prélevée.', verif: S => trouve(S, 'livraison')?.postes[0].q === 58 },
      { t: 'La sortie de marchandises est enregistrée', aide: 'Les deux quantités doivent être égales.', verif: S => trouve(S, 'livraison')?.sm }],
    bravo: 'La livraison porte 58 boîtes : la facture suivra ce chiffre toute seule, et vous éviterez un avoir. Il reste à prévenir Mme Adam avant qu’elle ne compte les cartons.',
    joue: [...tc('VL01N'), T('i.cmd', '1206'), E, T('p.0.q', '58'), E, ['clic', ong('prelev')], T('p.0.preleve', '58'), E, ['clic', '[data-a=sm]']]
  }
}, {
  id: 'sap-facture', titre: 'Facturer et suivre les documents', minutes: 7, but: 'Créer la facture d’une livraison, la relire et retrouver toute l’histoire d’une vente.',
  donnees: () => donnees({ jour: '2027-02-04', suites: { facture: 90270039 }, docs: vente(1202, '1005', 'C-552', '2027-02-02', [{ art: 'TIS-VOS', q: 70, remise: 10 }], 0, { livre: '1015' }), accords: [{ client: '1005', taux: 10 }] }),
  etapes: [
    aller('VF01', 'Le Comptoir d’Obernai a reçu ses 70 boîtes, le bon de livraison est signé. On peut facturer. Ouvrez `VF01`.', 'VF pour facturation, 01 pour créer.'),
    { cible: champ('i.doc'), place: 'droite', texte: 'On facture **ce qui a été livré**. Tapez donc le numéro de la livraison, `80001202`, puis `Entrée`.', astuce: 'Avec le numéro de la commande, SAP refuse. Le bouton **Journal** explique alors pourquoi.', verif: S => v(S).page === 'fact', erreurs: [{ si: S => /journal/i.test(v(S).msg?.[1] || ''), dit: 'SAP ne peut pas facturer ce document. Cliquez sur **Journal** pour lire la raison, fermez, puis tapez `80001202`.' }], joue: [T('i.doc', '80001202'), E] },
    { lire: true, cible: '.tete', texte: 'Contrôlez avant de sauvegarder : 70 × 4,50 = 315 €, moins 10 % = **283,50 € HT**. TVA à 5,5 % : **15,59 €**. TTC : **299,09 €**. Une facture sauvegardée ne se corrige plus.' },
    sauver('facture', 90270039, 'Les montants sont justes. Sauvegardez avec `Ctrl+S`.'),
    { cible: '.barre', texte: 'Affichez la facture : `/nVF03`, puis `Entrée`.', astuce: 'SAP propose déjà son numéro.', verif: S => v(S).tc === 'VF03' && v(S).page === 'fact', erreurs: [sansN], joue: [...tc('/nVF03'), E] },
    { cible: '[data-a=imprimer]', texte: 'Cliquez sur **Aperçu** pour voir le document du client.', astuce: 'L’icône d’imprimante, en haut.', verif: S => v(S).pop?.t === 'apercu', joue: [['clic', '[data-a=imprimer]']] },
    { lire: true, cible: '.papier', texte: 'Vérifiez l’essentiel : l’adresse de facturation, la référence du client, le taux de TVA et l’échéance du 6 mars, trente jours après la facture.' },
    { cible: '.pop footer .fort', place: 'haut', texte: 'Fermez l’aperçu.', astuce: 'La touche Échap ferme aussi la fenêtre.', verif: S => !v(S).pop, joue: [['clic', '.pop footer .fort']] },
    { cible: '.barre [data-a=flux]', texte: 'Ouvrez maintenant **Afficher flux doc.**, le flux de documents.', astuce: 'Il existe dans presque toutes les transactions de vente.', verif: S => v(S).page === 'flux', joue: [['clic', '.barre [data-a=flux]']] },
    { lire: true, cible: '.flux', texte: 'Toute l’histoire tient sur un écran : commande, livraison, sortie de marchandises, facture, pièce comptable. Un double-clic ouvre le document choisi.' }
  ],
  defi: {
    consigne: 'Paul vous écrit : « Il me faut deux factures avant midi : les livraisons **80001203** et **80001207**. » Inès ajoute : « La 80001207 est partie ce matin, **complète**. Je crois que j’ai oublié quelque chose dans SAP. »',
    donnees: () => donnees({ jour: '2027-02-04', suites: { facture: 90270040 }, docs: [...vente(1203, '1004', 'T-121', '2027-02-02', [{ art: 'VER-MEN', q: 50 }]), { cat: 'commande', n: 1207, client: '1001', refClient: 'EL-044', cree: '2027-02-02', souhait: '2027-02-08', postes: [{ art: 'TIS-VOS', q: 20, ech: [{ depart: '2027-02-04', liv: '2027-02-08', q: 20 }] }] }, { cat: 'livraison', n: 80001207, cmd: '1207', client: '1001', date: '2027-02-04', postes: [{ art: 'TIS-VOS', q: 20 }] }] }),
    objectifs: [
      { t: 'La livraison 80001203 est facturée', aide: 'VF01, avec le numéro de la livraison.', verif: S => trouve(S, 'facture', d => d.ref === '80001203') },
      { t: 'La sortie de marchandises de 80001207 est enregistrée', aide: 'Le journal de VF01 donne la raison du refus. VL02N modifie une livraison.', verif: S => nouv(S, 'livraison', 80001207)?.sm },
      { t: 'La livraison 80001207 est facturée', aide: 'Une fois la marchandise sortie, recommencez dans VF01.', verif: S => trouve(S, 'facture', d => d.ref === '80001207') }],
    bravo: 'Factures de 211,00 € et 107,61 € TTC. Vous avez lu le journal au lieu de forcer, trouvé l’étape manquante, puis facturé : pas de sortie de marchandises, pas de facture.',
    joue: [...tc('VF01'), T('i.doc', '80001203'), E, CTRL, T('i.doc', '80001207'), E, ['clic', '[data-a=journal]'], ['clic', '.pop footer .fort'], ...tc('/nVL02N'), T('i.doc', '80001207'), E, ['clic', '[data-a=prelever]'], ['clic', '[data-a=sm]'], ...tc('/nVF01'), T('i.doc', '80001207'), E, CTRL]
  }
}, {
  id: 'sap-avoir', titre: 'Corriger une facture par un avoir', minutes: 9, but: 'Créer une demande d’avoir à partir de la facture, la justifier, la faire débloquer et émettre l’avoir.',
  donnees: () => donnees({ jour: '2027-02-05', suites: { demande: 5, avoir: 91270005 }, fichiers: ['BL-1199 signé, 3 manquantes.pdf', 'Devis accepté.pdf'], docs: vente(1199, '1004', 'T-115', '2027-02-02', [{ art: 'NUI-CAL', q: 40 }], 90270035, { port: 12 }) }),
  etapes: [
    aller('VA01', 'L’hôtel Les Tilleuls a reçu 37 boîtes au lieu de 40. La facture **90270035** est déjà partie : on ne la modifie pas, on fait un **avoir**. Ouvrez `VA01`.', 'L’avoir commence par une demande, créée comme une commande.'),
    { cible: champ('i.type'), place: 'droite', texte: 'Tapez le type `CR`, **Demande d’avoir**, puis cliquez sur **Créer avec référence**.', astuce: 'Le code change selon les entreprises. F4 vous donne la liste.', verif: S => v(S).pop?.t === 'ref' || v(S).d?.ref, erreurs: [err], joue: [T('i.type', 'CR'), ['clic', '[data-a=reference]']] },
    { cible: '.pop .page', place: 'bas', texte: 'L’onglet **Facture** est ouvert. Tapez `90270035`, puis cliquez sur **Sélection postes** : on ne rembourse pas tout.', astuce: '**Copier** reprendrait les 40 boîtes. Sélection postes permet de choisir la quantité.', verif: S => v(S).page === 'selref' || v(S).d?.ref, erreurs: [err], joue: [T('x.n', '90270035'), ['clic', '[data-a=selpostes]']] },
    { cible: '.corps .tab', texte: 'Remplacez 40 par `3`, le nombre de boîtes manquantes, puis cliquez sur **Copier**.', astuce: 'Le bouton Copier est dans la barre du haut.', verif: S => v(S).d?.postes?.[0]?.q === 3, erreurs: [err, { si: S => v(S).page === 'synth' && v(S).d?.postes[0]?.q !== 3, dit: 'La quantité n’est pas la bonne. Corrigez-la dans la ligne du poste : `3`, puis `Entrée`.' }], joue: [T('r.0.q', '3'), ['clic', '[data-a=copiersel]']] },
    { cible: champ('motif'), place: 'droite', texte: 'Pourquoi cet avoir ? Dans **Motif de commande**, tapez `103`, écart de quantité, puis `Entrée`.', astuce: 'Ces motifs servent aux statistiques : ils montrent d’où viennent les erreurs.', verif: S => v(S).d?.motif === '103', erreurs: [err], joue: [T('motif', '103'), E] },
    { cible: '.tete [data-a=entete]', place: 'gauche', texte: 'La valeur nette est de 27,60 €. Or 3 × 5,20 = 15,60 €. D’où viennent les 12 € ? Ouvrez l’en-tête, puis l’onglet **Conditions**.', astuce: 'Loupe à droite, puis Conditions.', verif: S => v(S).page === 'entete' && v(S).onglet === 'conditions', joue: [['clic', '.tete [data-a=entete]'], ['clic', ong('conditions')]] },
    { cible: '[data-cond=HD00]', place: 'bas', texte: 'SAP a copié le **fret** de la facture. Le camion est bien venu : le port reste dû. Remplacez 12 par `0`, puis `Entrée`.', astuce: 'Le montant se corrige directement sur la ligne HD00.', verif: S => v(S).d?.port === 0, erreurs: [err], joue: [T('c.port', '0'), E] },
    { cible: '.barre [data-a=gos]', texte: 'Joignez la preuve. Cliquez sur **Services pour objet**, puis sur **Créer pièce jointe** en face du bon de livraison signé.', astuce: 'La remarque signée par le chauffeur et le client vaut preuve. Un devis ne prouve rien ici.', verif: S => v(S).d?.pj.some(x => /BL/.test(x)), erreurs: [{ si: S => v(S).d?.pj.some(x => /Devis/.test(x)), dit: 'Le devis ne prouve pas que des boîtes manquent. Joignez aussi le bon de livraison signé.' }], joue: [['clic', '.barre [data-a=gos]'], ['clic', '.pj:has-text("BL-1199") button']] },
    sauver('demande', 60000005, 'Fermez la fenêtre, puis sauvegardez la demande avec `Ctrl+S`.', { cible: '.pop footer, .pied .fort', joue: [['clic', '.pop footer .fort'], CTRL] }),
    { cible: '.corps', texte: 'Une demande d’avoir est toujours créée avec un **blocage facture**. Paul vous écrit : « Vu, d’accord. » Ouvrez `/nVA02`, puis `Entrée`.', astuce: 'VA02 modifie. Le numéro de la demande est peut-être déjà proposé ; sinon, tapez `60000005`.', verif: S => v(S).tc === 'VA02' && v(S).d?.n === '60000005', erreurs: [sansN, err], joue: [...tc('/nVA02'), T('i.doc', '60000005'), E] },
    { cible: ong('ventes'), texte: 'Onglet **Ventes** : effacez le code `08` dans **Blocage facture**, puis sauvegardez.', astuce: 'Cliquez dans le champ, effacez avec Suppr, puis Ctrl+S.', verif: S => nouv(S, 'demande', 60000005)?.blocFact === '', joue: [['clic', ong('ventes')], T('blocFact', ' '), CTRL] },
    { cible: '.zone', texte: 'Dernière étape : `/nVF01`, document `60000005`, `Entrée`, contrôlez, puis `Ctrl+S`.', astuce: 'Une facture et un avoir se créent dans la même transaction. SAP choisit le type G2, avoir.', verif: S => nouv(S, 'avoir', 91270005), erreurs: [sansN, err], joue: [...tc('/nVF01'), T('i.doc', '60000005'), E, CTRL] }
  ],
  defi: {
    consigne: 'Mme Lutz : « Sur ma facture **90270037**, **8 boîtes de verveine-menthe** sont arrivées mouillées. Le chauffeur l’a écrit sur le bon. Je voudrais un avoir. » Paul est d’accord pour lever le blocage dès que la preuve est jointe.',
    donnees: () => donnees({ jour: '2027-02-05', suites: { demande: 6, avoir: 91270006 }, fichiers: ['BL-1198 signé, 8 mouillées.pdf', 'E-mail de Mme Lutz.msg'], docs: vente(1198, '1001', 'EL-040', '2027-02-02', [{ art: 'VER-MEN', q: 40 }], 90270037, { port: 12 }) }),
    objectifs: [
      { t: 'Une demande d’avoir sur la facture 90270037, avec le bon motif', aide: 'VA01, type CR, avec référence. Le motif : la marchandise a été abîmée en route.', verif: S => { const d = trouve(S, 'demande'); return d?.ref === '90270037' && d.motif === '102'; } },
      { t: 'La preuve est jointe', aide: 'Services pour objet. Quel document est signé des deux côtés ?', verif: S => trouve(S, 'demande')?.pj.some(x => /BL/.test(x)) },
      { t: 'L’avoir est émis, au montant juste', aide: 'Le port reste dû. Retirez le blocage 08 dans VA02, puis VF01.', verif: S => pres(K(S, trouve(S, 'avoir')).ttc, 33.76) }],
    bravo: 'Avoir de 33,76 € TTC : 8 × 4,00 = 32 €, plus 1,76 € de TVA. Le port n’est pas remboursé, puisque la livraison a eu lieu. Mme Lutz déduira ce montant de son paiement.',
    joue: [...tc('VA01'), T('i.type', 'CR'), ['clic', '[data-a=reference]'], T('x.n', '90270037'), ['clic', '[data-a=selpostes]'], T('r.0.q', '8'), ['clic', '[data-a=copiersel]'], T('motif', '102'), E, ['clic', '.tete [data-a=entete]'], ['clic', ong('conditions')], T('c.port', '0'), E, ['clic', '.barre [data-a=gos]'], ['clic', '.pj:has-text("BL-1198") button'], ['clic', '.pop footer .fort'], CTRL, ...tc('/nVA02'), T('i.doc', '60000006'), E, ['clic', ong('ventes')], T('blocFact', ' '), CTRL, ...tc('/nVF01'), T('i.doc', '60000006'), E, CTRL]
  }
}, {
  id: 'sap-encours', titre: 'Suivre les commandes et les impayés', minutes: 7, but: 'Lire le compte d’un client, protéger une facture contestée d’une relance, puis lister les commandes en cours.',
  donnees: () => encours(),
  etapes: [
    aller('FBL5N', 'Paul prépare les relances du 11 février. Ouvrez les comptes clients : `FBL5N`.', 'FB pour la comptabilité, L pour liste, 5N pour les clients.'),
    { cible: '.barre [data-a=executer]', texte: 'Laissez **Compte client** vide pour voir tous les clients et gardez **Postes non soldés** : ce qui n’est pas encore payé. Lancez avec `F8`.', astuce: 'Un poste soldé est payé. Un poste non soldé est encore ouvert.', verif: S => v(S).page === 'comptesliste', joue: [['touche', 'F8']] },
    { lire: true, cible: '.corps .tab', texte: 'Un tableau par client. Rond **rouge** : la date est passée. Triangle **jaune** : pas encore échu. **DR** est une facture, **DZ** un paiement reçu. Lisez toujours le **solde** de Mme Lutz : 47,70 €, pas 147,70 €.' },
    { cible: 'tr[data-choix="90270012"]', place: 'haut', texte: 'L’hôtel Les Tilleuls conteste 10 boîtes sur la facture 90270012. Il ne faut pas le relancer. **Double-cliquez** sur cette ligne.', astuce: 'Le numéro souligné ouvre aussi la pièce.', verif: S => v(S).page === 'comptedet' && v(S).kcompte.n === '90270012', erreurs: [{ si: S => v(S).page === 'comptedet' && v(S).kcompte.n !== '90270012', dit: 'Ce n’est pas la facture contestée. Revenez avec `F3` et cherchez le client 1004.' }], joue: [['double', 'tr[data-choix="90270012"]']] },
    { cible: champ('k.relance'), place: 'gauche', texte: 'Dans **Blocage relance**, tapez `A`, litige en cours. Dans **Texte**, écrivez pourquoi : `Conteste 10 boîtes manquantes`. Puis `Ctrl+S`.', astuce: 'Un blocage sans texte oblige Paul à vous appeler.', verif: S => { const d = nouv(S, 'facture', 90270012); return d.relance === 'A' && d.texte.length > 7; }, erreurs: [err, { si: S => nouv(S, 'facture', 90270012).relance && nouv(S, 'facture', 90270012).texte.length <= 7, dit: 'Il manque l’explication dans le champ **Texte**.' }], joue: [T('k.relance', 'A'), T('k.texte', 'Conteste 10 boîtes manquantes'), CTRL] },
    { lire: true, cible: '.etat', place: 'haut', texte: 'C’est enregistré. La facture reste due et visible, mais aucune lettre de relance ne partira. On règle d’abord le litige.' },
    aller('/nVA05', 'Claire demande où en sont les commandes. Ouvrez la liste : `/nVA05`.', 'VA05 liste les commandes, VA25 liste les offres.'),
    { cible: '.barre [data-a=executer]', texte: 'Gardez **Commandes non soldées** et lancez avec `F8`.', astuce: 'Non soldée veut dire ici : pas encore livrée.', verif: S => v(S).page === 'listeres', joue: [['touche', 'F8']] },
    { cible: '[data-a=tri][data-v=liv]', texte: 'Classez par urgence : cliquez sur le titre de colonne **Date livr.**', astuce: 'Un deuxième clic inverse l’ordre.', verif: S => v(S).tri?.[0] === 'liv', joue: [['clic', '[data-a=tri][data-v=liv]']] },
    { lire: true, cible: '.corps .tab', texte: 'La plus urgente est en haut, le total en bas. Un double-clic ouvre la commande. Vous avez votre réponse pour Claire en moins d’une minute.' }
  ],
  defi: {
    consigne: 'Paul vous écrit : « Andrés, de **Té y Más**, vient d’appeler : il paiera la facture **90270024** le **15 février**. Note-le, je ne veux pas le relancer d’ici là. Ensuite, laisse-moi à l’écran la liste des commandes en cours de **Bio Neudorf** seulement. »',
    objectifs: [
      { t: 'La facture 90270024 ne sera pas relancée, avec la bonne raison', aide: 'F4 dans Blocage relance montre les codes possibles.', verif: S => nouv(S, 'facture', 90270024).relance === 'B' },
      { t: 'La date promise est notée', aide: 'Le champ Texte de la pièce.', verif: S => /15/.test(nouv(S, 'facture', 90270024).texte) },
      { t: 'La liste des commandes de Bio Neudorf est affichée', aide: 'VA05, avec un donneur d’ordre.', verif: S => v(S).page === 'listeres' && v(S).tc === 'VA05' && v(S).i.client === '1003' }],
    bravo: 'Paul voit la promesse sans vous appeler, et vous savez filtrer une liste. Le 15 au soir, vérifiez dans FBL5N que le paiement est arrivé : une promesse n’est pas un paiement.',
    joue: [...tc('FBL5N'), T('i.client', '2002'), ['touche', 'F8'], ['double', 'tr[data-choix="90270024"]'], T('k.relance', 'B'), T('k.texte', 'Paiement promis le 15/02/2027'), CTRL, ...tc('/nVA05'), T('i.client', '1003'), ['touche', 'F8']]
  }
}];

// Factures ouvertes au 11 février : les mêmes que dans la séance m3s9
function encours() {
  const fa = (n, cl, date, echeance, montant) => ({ cat: 'facture', n, client: cl, date, echeance, montant });
  const cde = (n, cl, ref, art, q, dep, liv) => ({ cat: 'commande', n, client: cl, refClient: ref, cree: '2027-02-08', souhait: liv, postes: [{ art, q, ech: [{ depart: dep, liv, q }] }] });
  return donnees({
    jour: '2027-02-11', docs: [fa(90260298, '1002', '2026-12-06', '2027-01-05', 274.3), fa(90260311, '1001', '2026-12-21', '2027-01-20', 147.7), fa(90270012, '1004', '2027-01-03', '2027-02-02', 379.8), fa(90270024, '2002', '2027-01-09', '2027-02-08', 416), fa(90270019, '1002', '2027-01-21', '2027-02-20', 94.95), fa(90270031, '1003', '2027-01-29', '2027-02-28', 189.9),
      cde(1208, '1003', '27-021', 'NUI-CAL', 50, '2027-02-16', '2027-02-18'), cde(1209, '1004', 'T-124', 'TIS-VOS', 60, '2027-02-18', '2027-02-22'), cde(1210, '1001', 'EL-047', 'VER-MEN', 25, '2027-02-11', '2027-02-15'), cde(1211, '1003', '27-022', 'TIS-VOS', 30, '2027-02-23', '2027-02-25')],
    paiements: [{ n: '14000086', client: '1001', date: '2027-01-21', montant: 100, ref: '90260311', texte: 'Paiement partiel, FA 311' }]
  });
}

// ----- Missions : elles remplacent les écrans « ERP » des modules 3 et 5 -----
const devis310 = { cat: 'offre', n: 20000310, client: '2002', livre: '2012', cree: '2027-02-16', souhait: '2027-03-10', validite: '2027-02-28', postes: [{ art: 'NUI-CAL', q: 200, remise: 8 }, { art: 'VER-MEN', q: 100, remise: 8 }] };
const VIDE = [];
export const missions = {
  m3s1e: {
    consigne: 'Créez dans SAP le devis de Mme Lutz, valable jusqu’au **28 février 2027**. DEV-301 portera ici le numéro **20000301**. Avant de sauvegarder, calculez vous-même le total TTC et comparez avec l’onglet Conditions.',
    donnees: () => donnees({ jour: '2027-02-01', suites: { offre: 301 } }),
    objectifs: [
      { t: 'L’offre est créée sur la fiche client existante de l’épicerie', aide: 'VA21, type OF. Cherchez avec F4 : deux clients s’appellent Lutz.', verif: S => trouve(S, 'offre')?.client === '1001' },
      { t: 'Les deux produits et les quantités sont justes', aide: 'Une ligne par produit : TIS-VOS et NUI-CAL.', verif: S => { const d = trouve(S, 'offre'); return d?.postes.length === 2 && qte(ligne(d, 'TIS-VOS')) === 40 && qte(ligne(d, 'NUI-CAL')) === 20; } },
      { t: 'Elle sera envoyée à la personne qui valide', aide: 'En-tête (loupe), onglet Partenaires, ligne Interlocuteur. F4 donne les adresses.', verif: S => trouve(S, 'offre')?.contact === 'compta@epicerie-lutz.exemple' },
      { t: 'Validité au 28 février, et total sans remise ni port ajouté', aide: 'Le seuil de 50 boîtes concerne la commande entière.', verif: S => { const d = trouve(S, 'offre'); return d?.validite === '2027-02-28' && pres(K(S, d).ttc, 299.62); } }],
    bravo: '180 € de tisane et 104 € de Nuit calme, soit 284 € HT. Port offert : le seuil de 50 boîtes concerne la commande entière. TVA 15,62 €, total **299,62 € TTC**. Et le devis part chez le mari de Mme Lutz, qui valide : envoyé à la mauvaise personne, il attendrait une semaine.',
    joue: [...tc('VA21'), T('i.type', 'OF'), E, T('client', '1001'), E, T('validite', '28.02.2027'), T('p.0.art', 'TIS-VOS'), T('p.0.q', '40'), T('p.1.art', 'NUI-CAL'), T('p.1.q', '20'), E, ['clic', '.tete [data-a=entete]'], ['clic', ong('partenaires')], T('contact', 'compta@epicerie-lutz.exemple'), E, CTRL]
  },
  m3s3e: {
    consigne: 'Créez la commande de Bio Neudorf à partir du devis DEV-304, qui porte dans SAP le numéro **20000304**. Contrôlez les adresses et choisissez la livraison que Brumelle peut tenir. Le client veut tout recevoir **en une fois**.',
    donnees: () => donnees({ jour: '2027-02-03', suites: { commande: 1204 }, accords: [{ client: '1003', taux: 10 }], docs: [{ cat: 'offre', n: 20000304, client: '1003', cree: '2027-02-02', validite: '2027-02-28', postes: [{ art: 'TIS-VOS', q: 60, remise: 10 }] }], articles: [{ id: 'TIS-VOS', libre: 140, engages: [{ date: '2027-02-04', q: 95, t: 'Commandes clients, Espagne' }], receptions: [{ date: '2027-02-05', q: 200 }] }] }),
    objectifs: [
      { t: 'La commande vient du devis et porte la référence du client', aide: 'VA01, type CDCL, Créer avec référence. Le numéro du client est sur son bon de commande.', verif: S => { const d = trouve(S, 'commande'); return d?.ref === '20000304' && /27.?018/.test(d.refClient); } },
      { t: '60 boîtes, pour 243,00 € HT', aide: 'Le prix net de 4,05 € est le prix du tarif moins 10 %.', verif: S => { const d = trouve(S, 'commande'); return qte(ligne(d, 'TIS-VOS')) === 60 && pres(K(S, d).ht, 243); } },
      { t: 'Le camion ira à la bonne adresse', aide: 'Le réceptionnaire peut être différent du donneur d’ordre. F4 dans ce champ.', verif: S => trouve(S, 'commande')?.livre === '1013' },
      { t: 'Une seule livraison confirmée, à la date donnée par Inès', aide: 'Saisissez la date souhaitée par le client, puis choisissez la bonne solution.', verif: S => { const d = trouve(S, 'commande'), e = ligne(d, 'TIS-VOS')?.ech; return d?.souhait === '2027-02-09' && e?.length === 1 && e[0].q === 60 && e[0].liv === '2027-02-11'; } }],
    bravo: 'Prix net de 4,05 €, total de 243 € HT, comme sur le devis. On livre au dépôt d’**Illkirch**, la facture va à **Strasbourg**. Le 9 est la date souhaitée, et le jour du départ : le client recevra ses cartons le **jeudi 11**. C’est cette date qu’il faut confirmer. Sans la référence 27-018, sa facture attendrait.',
    joue: [...tc('VA01'), T('i.type', 'CDCL'), ['clic', '[data-a=reference]'], T('x.n', '20000304'), ['clic', '[data-a=copier]'], T('livre', '1013'), T('refClient', '27-018'), T('souhait', '09.02.2027'), E, ['clic', '[data-a=dispo][data-v=complet]'], CTRL]
  },
  m3s4d: {
    consigne: 'Vérifiez la réclamation, puis créez l’avoir. FA-2027-038 porte dans SAP le numéro **90270038**. Paul accepte de lever le blocage dès que la bonne preuve est jointe à la demande. Attention à ce qui doit être remboursé, et à ce qui ne doit pas l’être.',
    donnees: () => donnees({ jour: '2027-02-04', suites: { demande: 6, avoir: 91270006 }, fichiers: ['E-mail de M. Klein.msg', 'BL-1200 signé.pdf', 'Devis accepté.pdf'], docs: vente(1200, '1002', 'HP-75', '2027-02-02', [{ art: 'NUI-CAL', q: 40 }], 90270038, { port: 12 }) }),
    objectifs: [
      { t: 'La demande d’avoir renvoie à la facture d’origine, avec le bon motif', aide: 'VA01, type CR, avec référence à la facture. Il manque des boîtes : quel motif ?', verif: S => { const d = trouve(S, 'demande'); return d?.ref === '90270038' && d.motif === '103'; } },
      { t: 'La preuve jointe est celle que les deux parties ont signée', aide: 'L’e-mail seul n’est qu’une affirmation.', verif: S => trouve(S, 'demande')?.pj.some(x => /BL/.test(x)) },
      { t: 'L’avoir est émis : 2 boîtes, et rien d’autre', aide: 'Regardez le fret dans les conditions de l’en-tête. Puis VA02 pour le blocage, et VF01.', verif: S => { const d = trouve(S, 'avoir'); return d && pres(K(S, d).ht, 10.4) && pres(K(S, d).ttc, 10.97); } }],
    bravo: 'M. Klein a raison pour les 2 boîtes : 2 × 5,20 = **10,40 € HT**, 0,57 € de TVA, soit **10,97 € TTC**. Le port reste dû, car la livraison a bien eu lieu. Il doit maintenant **221,13 €** (232,10 − 10,97) : c’est ce chiffre qu’il attend de vous. FBL5N le montre dans le solde de son compte.',
    joue: [...tc('VA01'), T('i.type', 'CR'), ['clic', '[data-a=reference]'], T('x.n', '90270038'), ['clic', '[data-a=selpostes]'], T('r.0.q', '2'), ['clic', '[data-a=copiersel]'], T('motif', '103'), E, ['clic', '.tete [data-a=entete]'], ['clic', ong('conditions')], T('c.port', '0'), E, ['clic', '.barre [data-a=gos]'], ['clic', '.pj:has-text("BL-1200") button'], ['clic', '.pop footer .fort'], CTRL, ...tc('/nVA02'), T('i.doc', '60000006'), E, ['clic', ong('ventes')], T('blocFact', ' '), CTRL, ...tc('/nVF01'), T('i.doc', '60000006'), E, CTRL]
  },
  m3s12d: {
    consigne: 'Créez l’offre d’Andrés. DEV-310 portera dans SAP le numéro **20000310**, valable jusqu’au **28 février 2027**. Claire a accordé **8 %**, transport compris. Attention aux unités.',
    donnees: () => donnees({ jour: '2027-02-16', suites: { offre: 310 }, accords: [{ client: '2002', taux: 8 }], clients: [{ id: '2002', vies: { ok: true, date: '2027-02-16' } }] }),
    objectifs: [
      { t: '200 boîtes de Nuit calme et 100 de verveine-menthe', aide: '« Diez estuches por caja » : une caja est un carton. SAP accepte l’unité CAR, ou convertissez en boîtes.', verif: S => { const d = trouve(S, 'offre', x => x.client === '2002'); return qte(ligne(d, 'NUI-CAL')) === 200 && qte(ligne(d, 'VER-MEN')) === 100; } },
      { t: 'La marchandise ira à l’entrepôt', aide: 'Relisez l’adresse dans le message d’Andrés. SAP demande le réceptionnaire quand un client en a plusieurs.', verif: S => trouve(S, 'offre', x => x.client === '2002')?.livre === '2012' },
      { t: 'Livraison le mercredi 10 mars, offre valable jusqu’au 28 février', aide: 'Deux dates différentes : la livraison souhaitée et la fin de validité.', verif: S => { const d = trouve(S, 'offre', x => x.client === '2002'); return d?.souhait === '2027-03-10' && d.validite === '2027-02-28'; } },
      { t: 'Le total HT est juste, remise déduite', aide: 'Condition K007 dans l’en-tête.', verif: S => pres(K(S, trouve(S, 'offre', x => x.client === '2002')).ht, 1324.8) }],
    bravo: '1 040 € + 400 € = 1 440 €, moins 8 % (115,20 €) : **1 324,80 € HT**, transport compris. Avec 20 au lieu de 200, le devis serait dix fois trop bas. Une offre ne réserve pas de stock : Inès réservera à la signature, et c’est un argument à donner à Andrés pour signer vite.',
    joue: [...tc('VA21'), T('i.type', 'OF'), E, T('client', '2002'), E, ['double', '.pop tr:has-text("Paterna")'], T('validite', '28.02.2027'), T('souhait', '10.03.2027'), T('p.0.art', 'NUI-CAL'), T('p.0.q', '20'), T('p.0.u', 'CAR'), T('p.1.art', 'VER-MEN'), T('p.1.q', '100'), E, ['clic', '.tete [data-a=entete]'], ['clic', ong('conditions')], T('c.nType', 'K007'), T('c.montant', '8'), E, CTRL]
  },
  m3s13b: {
    consigne: 'Contrôlez les deux dossiers avant la facturation : l’offre **20000310** de Té y Más, et la commande **1212** de Herboristería Sol, saisie hier sans TVA. Joignez la preuve VIES au dossier qui est en règle. Mettez l’autre à l’abri d’une facture fausse, sans l’annuler.',
    donnees: () => donnees({ jour: '2027-02-17', accords: [{ client: '2002', taux: 8 }], fichiers: ['VIES Té y Más, 17-02-2027, valide.pdf', 'VIES Herboristería Sol, 17-02-2027, non valide.pdf', 'Devis signé.pdf'], docs: [devis310, { cat: 'commande', n: 1212, client: '2003', refClient: 'E-mail du 15/02', cree: '2027-02-16', souhait: '2027-02-25', taxe: '0', postes: [{ art: 'VER-MEN', q: 60, ech: [{ depart: '2027-02-18', liv: '2027-02-25', q: 60 }] }] }] }),
    objectifs: [
      { t: 'Té y Más : toujours sans TVA, avec la preuve de la vérification', aide: 'Ouvrez l’offre dans VA22, puis Services pour objet.', verif: S => { const d = nouv(S, 'offre', 20000310); return d.taxe === '0' && d.pj.some(x => /VIES T/.test(x)); } },
      { t: 'Herboristería Sol : la TVA française est appliquée tant que le numéro n’est pas valide', aide: 'VA02, en-tête, onglet Facture : la classification fiscale. F4 montre les deux possibilités.', verif: S => pres(K(S, nouv(S, 'commande', 1212)).ttc, 253.2) },
      { t: 'Herboristería Sol : la commande est gardée, mais ne peut pas être facturée', aide: 'Même onglet : le blocage facture.', verif: S => { const d = nouv(S, 'commande', 1212); return !!d.blocFact && !d.postes.some(p => p.refus); } }],
    bravo: 'Té y Más : professionnel, numéro valide, marchandise livrée en Espagne, donc 0 € de TVA. Après la livraison, on gardera aussi le document de transport et le bon signé : ils prouvent que la marchandise a quitté la France. Séville : 60 × 4,00 = 240 € HT, soit **253,20 €** si le numéro reste invalide. On demande d’abord à Carmen de le vérifier : elle n’a rien fait d’illégal.',
    joue: [...tc('VA22'), T('i.doc', '20000310'), E, ['clic', '.barre [data-a=gos]'], ['clic', '.pj:has-text("VIES Té") button'], ['clic', '.pop footer .fort'], CTRL, ...tc('/nVA02'), T('i.doc', '1212'), E, ['clic', '.tete [data-a=entete]'], ['clic', ong('facture')], T('taxe', '1'), T('blocFact', '01'), E, CTRL]
  },
  m3s14b: {
    consigne: 'Comparez les deux documents, ligne par ligne. Puis créez la commande à partir de l’offre **20000310**, **aux conditions de notre devis**, et mettez-la en attente. Notez les deux écarts et la date limite pour vos collègues dans la **note interne**.',
    donnees: () => donnees({ jour: '2027-02-18', suites: { commande: 1215 }, accords: [{ client: '2002', taux: 8 }], docs: [devis310], fichiers: ['Pedido 2027-064.pdf'] }),
    objectifs: [
      { t: 'La commande vient de l’offre et porte le numéro du pedido', aide: 'VA01, avec référence. Le numéro est sur le bon de commande d’Andrés.', verif: S => { const d = trouve(S, 'commande'); return d?.ref === '20000310' && /064/.test(d.refClient); } },
      { t: 'Remise et délai de paiement sont ceux de notre devis', aide: '8 % et 30 jours. La copie les a repris : ne les changez pas.', verif: S => { const d = trouve(S, 'commande'); return d && pres(K(S, d).ht, 1324.8) && d.paiement === 'Z030'; } },
      { t: 'Rien ne peut partir avant la réponse d’Andrés', aide: 'Onglet Ventes : le blocage livraison.', verif: S => !!trouve(S, 'commande')?.blocLiv },
      { t: 'La note cite les deux écarts et la date limite', aide: 'En-tête, onglet Textes. Écrivez les chiffres du client : sa remise, son délai. Et jusqu’à quand notre offre est valable.', verif: S => dit(trouve(S, 'commande'), /10\s*%/, /60\s*(j|d)/i, /\b28\b/) }],
    bravo: 'Deux écarts : **10 % au lieu de 8 %**, soit 28,80 € de différence (1 324,80 − 1 296,00), et **60 jours au lieu de 30**. Les quantités, elles, sont identiques : 20 cajas font 200 estuches. La commande attend, vous écrivez à Andrés, et il a jusqu’au **28 février** pour accepter notre offre. Validée trop vite, l’erreur se découvrirait sur la facture.',
    joue: [...tc('VA01'), T('i.type', 'CDCL'), ['clic', '[data-a=reference]'], T('x.n', '20000310'), ['clic', '[data-a=copier]'], T('refClient', '2027-064'), E, ['clic', ong('ventes')], T('blocLiv', '01'), E, ['clic', '.tete [data-a=entete]'], ['clic', ong('textes')], ['taper', f('note'), 'Écarts : remise 10 % au lieu de 8 %, paiement 60 jours au lieu de 30. Réponse attendue avant le 28/02.'], CTRL]
  },
  m3s15c: {
    consigne: 'Créez l’avoir d’Andrés. FA-2027-058 porte dans SAP le numéro **90270058**. Paul lèvera le blocage dès que la photo est jointe : vous pourrez alors le retirer. Pensez à ce qu’Andrés a vraiment payé pour chaque boîte.',
    donnees: () => donnees({ jour: '2027-03-10', suites: { demande: 11, avoir: 91270011 }, fichiers: ['Photo d’Andrés, carton abîmé.jpg', 'Albarán signé.pdf'], docs: vente(1215, '2002', '2027-064', '2027-03-04', devis310.postes, 90270058, { livre: '2012' }) }),
    objectifs: [
      { t: 'La demande porte sur la bonne facture, avec le bon motif et la photo', aide: 'Un carton a été cogné en route. Les fichiers sont dans Services pour objet.', verif: S => { const d = trouve(S, 'demande'); return d?.ref === '90270058' && d.motif === '102' && d.pj.some(x => /Photo/.test(x)); } },
      { t: 'Seulement 4 boîtes de Nuit calme', aide: 'Avec Sélection postes, décochez ce qui ne doit pas être remboursé.', verif: S => { const d = trouve(S, 'demande'); return d?.postes.length === 1 && qte(ligne(d, 'NUI-CAL')) === 4; } },
      { t: 'L’avoir est émis au prix payé, sans TVA', aide: 'La remise d’origine est reprise de la facture : ne l’enlevez pas.', verif: S => { const d = trouve(S, 'avoir'); return d && pres(K(S, d).ttc, 19.14) && K(S, d).tva === 0; } }],
    bravo: '« Con un abono me vale » : un avoir lui suffit. 4 × 5,20 = 20,80 €, moins 8 %, soit **19,14 €** : on rend ce qu’il a payé, pas le prix du tarif. Pas de TVA sur la facture, donc pas de TVA sur l’avoir. Il doit maintenant **1 305,66 €**. Transmettez la photo à **Inès dès aujourd’hui** : en DAP, le risque est pour nous, et le délai de protestation auprès du transporteur est de trois jours.',
    joue: [...tc('VA01'), T('i.type', 'CR'), ['clic', '[data-a=reference]'], T('x.n', '90270058'), ['clic', '[data-a=selpostes]'], T('r.0.q', '4'), ['clic', f('r.1.ok')], ['clic', '[data-a=copiersel]'], T('motif', '102'), E, ['clic', '.barre [data-a=gos]'], ['clic', '.pj:has-text("Photo") button'], ['clic', '.pop footer .fort'], CTRL, ...tc('/nVA02'), T('i.doc', '60000011'), E, ['clic', ong('ventes')], T('blocFact', ' '), CTRL, ...tc('/nVF01'), T('i.doc', '60000011'), E, CTRL]
  },
  m5s1e: {
    consigne: 'Saisissez la commande de Mme Adam dans SAP, sans la laisser partir. Elle portera le numéro **1405**. La quantité n’est pas sûre : choisissez une solution qui empêche toute livraison, et expliquez le problème dans la **note interne**.',
    donnees: () => donnees({ jour: '2027-04-05', suites: { commande: 1405 }, articles: [{ id: 'TIS-VOS', libre: 290, engages: VIDE }], clients: [{ id: '1003', livrer: [{ id: '1003', nom: 'Bio Neudorf, siège', rue: '3 place du Marché', cp: '67100', ville: 'Strasbourg' }, { id: '1013', nom: 'Bio Neudorf, dépôt', rue: '14 rue des Tonneliers', cp: '67400', ville: 'Illkirch' }, { id: '1023', nom: 'Bio Neudorf, boutique', rue: '12 rue des Tilleuls', cp: '67000', ville: 'Strasbourg' }] }] }),
    objectifs: [
      { t: 'La commande porte le bon client, sa référence et la bonne adresse', aide: 'La société, pas la personne. La référence est sur le bon de commande.', verif: S => { const d = trouve(S, 'commande'); return d?.client === '1003' && d.livre === '1023' && /0417/.test(d.refClient); } },
      { t: 'Tisane des Vosges au tarif actuel, livraison souhaitée le jeudi 8 avril', aide: 'Le prix vient du tarif : ne cherchez pas à obtenir 4,30 €.', verif: S => { const d = trouve(S, 'commande'), l = ligne(d, 'TIS-VOS'); return l?.prix === 4.5 && !l.remise && d.souhait === '2027-04-08'; } },
      { t: 'Elle ne peut pas partir', aide: 'Un blocage livraison, ou une commande laissée incomplète, sans quantité.', verif: S => { const d = trouve(S, 'commande'); return !!d && (!!d.blocLiv || !!d.incomplet); } },
      { t: 'La note cite les deux quantités possibles', aide: 'En-tête, onglet Textes. Comparez l’e-mail et le bon de commande.', verif: S => dit(trouve(S, 'commande'), /\b36\b/, /\b63\b/) }],
    bravo: '36 ou 63 : deux chiffres inversés, et aucun document n’est sûr. Un appel de trente secondes évite un retour. La réponse change aussi le port : 12 € pour 36 boîtes, offert pour 63. Le prix de 4,30 € est sans doute celui de l’an dernier : le tarif est de **4,50 €**, et il faut le dire à Mme Adam. C’est bien la consigne de Claire : saisir sans valider.',
    joue: [...tc('VA01'), T('i.type', 'CDCL'), E, T('client', '1003'), E, ['double', '.pop tr:has-text("Tilleuls")'], T('refClient', 'BN-0417'), T('souhait', '08.04.2027'), T('p.0.art', 'TIS-VOS'), T('p.0.q', '36'), E, ['clic', ong('ventes')], T('blocLiv', '01'), E, ['clic', '.tete [data-a=entete]'], ['clic', ong('textes')], ['taper', f('note'), '36 dans l’e-mail, 63 sur le bon BN-0417 : à confirmer avec Mme Adam.'], CTRL]
  },
  m5s2e: {
    consigne: 'Saisissez la commande de Carmen. Elle portera le numéro **1429**. Elle n’a pas donné de numéro : écrivez `Pedido para abril` dans la référence client. Demandez une livraison **la veille de sa promotion** et lisez ce que SAP confirme.',
    donnees: () => donnees({ jour: '2027-04-13', suites: { commande: 1429 }, clients: [{ id: '2003', tva: 'ESB00009012', vies: { ok: true, date: '2027-04-12' } }], articles: [{ id: 'VER-MEN', libre: 260, controle: 0, engages: [{ date: '2027-04-15', q: 249, t: 'Commandes clients de la semaine' }], receptions: [{ date: '2027-04-19', q: 300 }] }, { id: 'TIS-VOS', libre: 290, engages: [{ date: '2027-04-15', q: 256, t: 'Commandes clients de la semaine' }] }] }),
    objectifs: [
      { t: '40 boîtes de verveine-menthe et 20 de tisane des Vosges', aide: '« De 20 bolsitas » : ce sont des boîtes, pas des cartons.', verif: S => { const d = trouve(S, 'commande', x => x.client === '2003'); return qte(ligne(d, 'VER-MEN')) === 40 && qte(ligne(d, 'TIS-VOS')) === 20; } },
      { t: 'Livraison confirmée le mardi 27 avril, en une fois', aide: 'Elle doit avoir ses boîtes avant le 28. Le détail est dans les échéances du poste.', verif: S => { const d = trouve(S, 'commande', x => x.client === '2003'); return d?.postes.every(p => p.ech?.length === 1 && p.ech[0].depart === '2027-04-22' && p.ech[0].liv === '2027-04-27'); } },
      { t: 'Total de 250,00 € HT, sans remise non accordée', aide: 'Karim « a commenté » les 5 %. Ce n’est pas l’accord de Claire.', verif: S => pres(K(S, trouve(S, 'commande', x => x.client === '2003')).ht, 250) },
      { t: 'La note signale la demande de remise à transmettre à Claire', aide: 'En-tête, onglet Textes : le pourcentage demandé, et qui décide.', verif: S => dit(trouve(S, 'commande', x => x.client === '2003'), /5\s*%/, /claire|muller/i) }],
    bravo: 'Jeudi 15, il manquait 29 boîtes de verveine-menthe. La production du 19 permet un départ le **jeudi 22** et une livraison le **mardi 27**, la veille de la promotion. C’est juste, donc dites-le à Carmen. Total : 160 + 90 = **250 € HT**, port offert pour 60 boîtes. « Ya me lo comentó Karim » n’est pas un accord : vous transmettez la demande à Claire.',
    joue: [...tc('VA01'), T('i.type', 'CDCL'), E, T('client', '2003'), T('refClient', 'Pedido para abril'), T('souhait', '27.04.2027'), T('p.0.art', 'VER-MEN'), T('p.0.q', '40'), T('p.1.art', 'TIS-VOS'), T('p.1.q', '20'), E, ['clic', '.tete [data-a=entete]'], ['clic', ong('textes')], ['taper', f('note'), 'Carmen demande 5 % : accord à demander à Claire.'], CTRL]
  }
};


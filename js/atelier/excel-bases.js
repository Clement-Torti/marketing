// Tutoriels d'Excel, première partie : les bases (modules 0 à 3). Une seule idée nouvelle par tutoriel.
import { valeur, deAdr } from './excel-moteur.js';
import { depuisTable, etendue } from './excel-classeur.js';
import { MARS } from './excel-donnees.js';
import { T, v, fm, pres, sel, active, enCours, zone, plage, c, R, ouvert, dlg, OK, sf, via, ligne, euro, pour100, estDate } from './excel-aides.js';

const F0 = S => S.feuilles[0], gras = (S, cols) => cols.split('').every(x => F0(S).cellules[x + 1]?.g);

// ----- Premiers gestes -----
export const decouvrir = {
  id: 'excel-decouvrir', titre: 'Se repérer et écrire dans une feuille', minutes: 7, but: 'Lire une adresse, écrire, corriger, annuler, supprimer une ligne.',
  donnees: () => T('Commande;Client;Produit;Quantité;Prix HT (€)', ['CMD-1051;Bio Neudorf;Tisane des Vosges;24;4,50', 'CMD-1052;Épicerie Lutz;Nuit calme;240;5,20', 'CMD-1053;Herboristería Sol;Verveine-menthe;100;4,00', 'CMD-1054;Hôtel du Parc;Nuit calme;20;5,20', 'CMD-1055;;;;'], 'commandes.xlsx', { largeurs: { B: 140, C: 130, D: 70 } }),
  etapes: [
    { lire: true, cible: 'thead', texte: 'Une feuille est une grille. Les **colonnes** ont des lettres, les **lignes** ont des numéros. Chaque case s’appelle une **cellule**. On lui donne une adresse : la première est A1.' },
    { cible: c('D3'), texte: 'Pourquoi des adresses ? Pour que tout le monde parle de la même case. Cliquez sur **D3**, la quantité de l’Épicerie Lutz.', astuce: 'Colonne D, ligne 3 : le nombre 240. Un seul clic suffit.', verif: S => active(S, 'D3'), joue: [['clic', c('D3')]] },
    { lire: true, cible: '.nb', texte: 'La **Zone Nom** confirme l’adresse : D3. À droite, la longue **barre de formule** montre ce que la cellule contient vraiment.' },
    { cible: c('D3'), texte: 'L’épicerie a commandé 24 boîtes, pas 240. La cellule est choisie : tapez `24`, puis `Entrée`. L’ancien contenu est remplacé.', astuce: 'Pas besoin d’effacer d’abord. Si vous avez cliqué ailleurs, revenez sur D3.', verif: S => v(S, 'D3') === 24, erreurs: [{ si: S => typeof v(S, 'D3') === 'string', dit: 'Écrivez seulement le nombre, sans mot : `24`.' }, { si: S => ![240, 24].includes(v(S, 'D3')), dit: 'La cellule D3 doit contenir `24`. Cliquez dessus et recommencez.' }], joue: [['clic', c('D3')], ['texte', '24'], ['touche', 'Enter']] },
    { cible: c('B6'), texte: 'La dernière commande est incomplète. En **B6**, tapez `Casa Verde`, puis appuyez sur `Tabulation` : on passe à la cellule de droite.', astuce: 'La touche Tabulation est à gauche du A, avec deux flèches.', verif: S => /casa verde/i.test(v(S, 'B6') || '') && !S.saisie, joue: [['clic', c('B6')], ['texte', 'Casa Verde'], ['touche', 'Tab']] },
    { cible: c('C6'), texte: 'Continuez sans la souris : `Nuit calme`, `Tabulation`, `60`, `Tabulation`, `5,2`, `Entrée`.', astuce: 'La virgule sépare les décimales. Avec un point, Excel ne reconnaît pas un nombre.', verif: S => /nuit calme/i.test(v(S, 'C6') || '') && v(S, 'D6') === 60 && pres(v(S, 'E6'), 5.2), erreurs: [{ si: S => typeof v(S, 'E6') === 'string' || typeof v(S, 'D6') === 'string', dit: 'Un nombre s’écrit sans mot ni point : `60` et `5,2`.' }], joue: [['clic', c('C6')], ['texte', 'Nuit calme'], ['touche', 'Tab'], ['texte', '60'], ['touche', 'Tab'], ['texte', '5,2'], ['touche', 'Enter']] },
    { lire: true, cible: c('D6'), texte: 'Un bon contrôle : un **texte** se place à gauche, un **nombre** à droite. Si votre nombre reste à gauche, Excel l’a pris pour du texte et ne pourra pas le calculer.' },
    { cible: c('B4'), texte: 'On se trompe tous. Faites-le exprès : cliquez sur **B4**, puis sur la touche `Suppr`. Le nom disparaît.', astuce: 'Suppr efface le contenu, pas la ligne.', verif: S => v(S, 'B4') === null, joue: [['clic', c('B4')], ['touche', 'Delete']] },
    { cible: '[data-a=annuler]', texte: 'Cliquez sur **Annuler**, ou tapez `Ctrl+Z`. Le nom revient. Presque tout s’annule : vous pouvez essayer sans crainte.', astuce: 'La flèche bleue, tout à gauche de l’onglet Accueil.', verif: S => /sol/i.test(v(S, 'B4') || ''), joue: [['clic', '[data-a=annuler]']] },
    { cible: 'th[data-lig="5"]', texte: 'L’Hôtel du Parc annule sa commande. Il faut enlever toute la ligne : clic **droit** sur le numéro **5**, puis **Supprimer**.', astuce: 'Cliquez sur le numéro, tout à gauche, pas sur une cellule.', verif: S => !ligne(S, 'A', /1054/) && v(S, 'A5') === 'CMD-1055', erreurs: [{ si: S => ligne(S, 'A', /1055/) && !ligne(S, 'A', /1053/), dit: 'Ce n’est pas la bonne ligne. Annulez avec `Ctrl+Z`, puis visez le numéro 5.' }], joue: [['droit', 'th[data-lig="5"]'], ['clic', '.menu [data-a=supLig]']] }
  ],
  defi: {
    consigne: 'Inès vous écrit : « Pour la CMD-1057, c’est **36 boîtes**, pas 63. La **CMD-1058** est annulée, enlève la ligne. Et ajoute en bas la **CMD-1059** : Té y Más, Verveine-menthe, 80 boîtes à 4,00 €. »',
    donnees: () => T('Commande;Client;Produit;Quantité;Prix HT (€)', ['CMD-1056;Épicerie Lutz;Tisane des Vosges;40;4,50', 'CMD-1057;Hôtel du Parc;Nuit calme;63;5,20', 'CMD-1058;Bio Neudorf;Verveine-menthe;30;4,00'], 'commandes-ines.xlsx', { largeurs: { B: 130, C: 130, D: 70 } }),
    objectifs: [
      { t: 'La quantité de CMD-1057 est corrigée', aide: 'Cliquez sur la cellule et tapez le bon nombre.', verif: S => v(S, 'D' + (ligne(S, 'A', /1057/) || 99)) === 36 },
      { t: 'La ligne CMD-1058 a disparu, sans laisser de vide', aide: 'Clic droit sur le numéro de la ligne, puis Supprimer. Si vous avez seulement effacé le contenu, écrivez la nouvelle commande à cette place.', verif: S => !ligne(S, 'A', /1058/) && v(S, 'A4') !== null },
      { t: 'CMD-1059 est ajoutée, une information par cellule', aide: 'Utilisez Tabulation pour avancer d’une cellule.', verif: S => { const r = ligne(S, 'A', /1059/); return r > 0 && /t[ée] y m[áa]s/i.test(v(S, 'B' + r) || '') && /verveine/i.test(v(S, 'C' + r) || ''); } },
      { t: 'Sa quantité et son prix sont de vrais nombres', aide: '80 dans une cellule, 4 dans la suivante, sans le mot « boîtes ».', verif: S => { const r = ligne(S, 'A', /1059/) || 99; return v(S, 'D' + r) === 80 && v(S, 'E' + r) === 4; } }],
    bravo: 'Une information par cellule, un nombre sans unité, aucune ligne vide au milieu : c’est ce qui permettra de calculer ensuite.',
    joue: [['clic', c('D3')], ['texte', '36'], ['touche', 'Enter'], ['droit', 'th[data-lig="4"]'], ['clic', '.menu [data-a=supLig]'], ['clic', c('A4')], ['texte', 'CMD-1059'], ['touche', 'Tab'], ['texte', 'Té y Más'], ['touche', 'Tab'], ['texte', 'Verveine-menthe'], ['touche', 'Tab'], ['texte', '80'], ['touche', 'Tab'], ['texte', '4'], ['touche', 'Enter']]
  }
};

// ----- Première formule -----
export const formule = {
  id: 'excel-formule', titre: 'Écrire et recopier une formule', minutes: 7, but: 'Faire calculer Excel à partir des cellules, puis recopier le calcul vers le bas.',
  donnees: () => T('Commande;Client;Produit;Quantité;Prix HT (€);Montant (€)', ['CMD-1041;Épicerie Lutz;Tisane des Vosges;40;4,50;', 'CMD-1042;Casa Verde;Verveine-menthe;60;4,00;', 'CMD-1043;Hôtel du Parc;Nuit calme;25;5,20;', 'CMD-1044;Té y Más;Tisane des Vosges;80;4,50;', 'CMD-1045;Bio Neudorf;Verveine-menthe;30;4,00;', 'CMD-1046;Casa Verde;Nuit calme;50;5,20;'], 'montants.xlsx', { largeurs: { E: 92 } }),
  etapes: [
    { lire: true, cible: c('F1'), texte: 'Il manque les montants. Avec une calculatrice, il faudrait six calculs, et les refaire à chaque changement. Avec une **formule**, Excel les refait tout seul.' },
    { cible: c('F2'), texte: 'Cliquez sur **F2** et tapez le signe `=`. Il dit à Excel : « Attention, ce qui suit est un calcul. »', astuce: 'Sans le signe =, Excel affiche ce que vous écrivez au lieu de calculer.', verif: S => enCours(S).startsWith('=') && S.saisie.r === 2 && S.saisie.c === 6, joue: [['clic', c('F2')], ['texte', '=']] },
    { cible: c('D2'), texte: 'Ne tapez pas 40 : **cliquez sur D2**, la quantité. Excel écrit l’adresse à votre place, en couleur.', astuce: 'Avec l’adresse, le montant suivra si la quantité change.', verif: S => /^=D2/.test(enCours(S)) || /D2/.test(fm(S, 'F2')), joue: [['clic', c('D2')]] },
    { cible: '.edc', texte: 'Tapez `*` pour multiplier, puis cliquez sur **E2**, le prix.', astuce: 'L’étoile est sur le pavé numérique, ou près de la touche Entrée. Le « x » ne multiplie pas.', verif: S => /^=(D2\*E2|E2\*D2)/.test(enCours(S)) || /D2\*E2|E2\*D2/.test(fm(S, 'F2')), joue: [['texte', '*'], ['clic', c('E2')]] },
    { cible: '.edc', texte: 'Validez avec `Entrée`. Le résultat apparaît : 180,00.', astuce: 'Pour finir une formule, toujours Entrée. Un clic ailleurs ajouterait une adresse.', verif: S => pres(v(S, 'F2'), 180) && fm(S, 'F2'), erreurs: [{ si: S => v(S, 'F2') !== null && !S.saisie && !pres(v(S, 'F2'), 180), dit: 'Le résultat attendu est 180. Cliquez sur F2 et écrivez : `=D2*E2`.' }], joue: [['touche', 'Enter']] },
    { cible: c('F2'), texte: 'Le même calcul doit se faire sur chaque ligne. Cliquez sur **F2** : un petit carré vert apparaît en bas à droite. C’est la **poignée de recopie**.', verif: S => active(S, 'F2') && !S.saisie, astuce: 'Après Entrée, Excel est descendu en F3. Revenez en F2.', joue: [['clic', c('F2')]] },
    { cible: '.poignee', texte: 'Prenez la poignée et **faites-la glisser jusqu’à F7**. Relâchez.', astuce: 'La souris devient une petite croix fine sur le carré. Un double-clic sur la poignée fait la même chose.', verif: S => [3, 4, 5, 6, 7].every(r => fm(S, 'F' + r) && pres(v(S, 'F' + r), v(S, 'D' + r) * v(S, 'E' + r))), joue: [['etendre', '.poignee', c('F7')]] },
    { cible: c('F5'), texte: 'Cliquez sur **F5** et lisez la barre de formule. Excel a adapté les adresses : la ligne 5 calcule avec D5 et E5.', verif: S => active(S, 'F5'), astuce: 'Quand on descend d’une ligne, les adresses descendent aussi.', joue: [['clic', c('F5')]] },
    { cible: c('D4'), texte: 'Voici l’intérêt : l’Hôtel du Parc veut 30 boîtes. Remplacez **D4** par `30` et regardez F4.', astuce: 'Tapez 30, puis Entrée. Ne touchez pas à la formule.', verif: S => v(S, 'D4') === 30 && pres(v(S, 'F4'), 156), joue: [['clic', c('D4')], ['texte', '30'], ['touche', 'Enter']] }
  ],
  defi: {
    consigne: 'Inès : « Voici le stock de ce matin. Il me faut les **boîtes restantes** en colonne D (stock moins réservé), puis la **valeur** de ce reste en colonne F (reste fois prix). Avec des formules, le stock change tous les jours ! »',
    donnees: () => T('Produit;Stock;Réservé;Reste;Prix HT (€);Valeur (€)', ['Tisane des Vosges;290;256;;4,50;', 'Verveine-menthe;260;249;;4,00;', 'Nuit calme;230;180;;5,20;', 'Coffret découverte;45;12;;14,00;'], 'stock.xlsx', { largeurs: { A: 150, E: 92, F: 86 } }),
    objectifs: [
      { t: 'Le reste de la première ligne est une formule', aide: 'Le signe = d’abord, puis B2 moins C2.', verif: S => v(S, 'D2') === 34 && fm(S, 'D2') },
      { t: 'Le reste est calculé sur les quatre lignes', aide: 'Tirez la poignée de recopie jusqu’à D5.', verif: S => [34, 11, 50, 33].every((n, i) => v(S, 'D' + (i + 2)) === n && fm(S, 'D' + (i + 2))) },
      { t: 'La valeur est calculée sur les quatre lignes', aide: 'La cellule du reste multipliée par la cellule du prix.', verif: S => [153, 44, 260, 462].every((n, i) => pres(v(S, 'F' + (i + 2)), n) && fm(S, 'F' + (i + 2))) }],
    bravo: 'Deux formules écrites, huit calculs obtenus. Si Inès change un stock, tout se met à jour. Les quatre signes à connaître : + − * /.',
    joue: [['clic', c('D2')], ['texte', '=B2-C2'], ['touche', 'Enter'], ['clic', c('D2')], ['etendre', '.poignee', c('D5')], ['clic', c('F2')], ['texte', '=D2*E2'], ['touche', 'Enter'], ['clic', c('F2')], ['etendre', '.poignee', c('F5')]]
  }
};

// ----- SOMME et ses voisines -----
const ventes = () => { const D = T('Commande;Client;Quantité;Montant (€)', ['CMD-1041;Épicerie Lutz;40;180,00', 'CMD-1042;Casa Verde;60;240,00', 'CMD-1043;Hôtel du Parc;30;156,00', 'CMD-1044;Té y Más;80;360,00', 'CMD-1045;Bio Neudorf;30;120,00', 'CMD-1046;Casa Verde;50;260,00'], 'semaine.xlsx', { largeurs: { A: 120, D: 92 } }, { A9: { v: 'Total', g: true }, A10: { v: 'Moyenne', g: true }, A11: { v: 'Plus grosse commande', g: true } }); D.feuilles[0].largeurs.A = 160; return D; };
export const somme = {
  id: 'excel-somme', titre: 'Additionner avec SOMME', minutes: 7, but: 'Obtenir un total, une moyenne et un maximum, et contrôler la plage.', donnees: ventes,
  etapes: [
    { lire: true, cible: c('D2'), texte: 'Pour le total, on pourrait écrire D2+D3+D4… Avec 300 lignes, c’est impossible. Une **fonction** fait le travail : elle porte un nom, et on lui donne une **plage** de cellules.' },
    { cible: c('D9'), texte: 'Cliquez sur **D9**, sur la ligne du total.', verif: S => active(S, 'D9') || fm(S, 'D9'), astuce: 'Colonne D, ligne 9.', joue: [['clic', c('D9')]] },
    { cible: '[data-a=somme]', texte: 'Cliquez sur **Somme automatique** (Σ), dans l’onglet Accueil. Excel devine et entoure une plage.', astuce: 'Le symbole Σ est à droite du ruban.', verif: S => /^=SOMME\(D/.test(enCours(S)) || /SOMME\(D/.test(fm(S, 'D9')), joue: [['clic', '[data-a=somme]']] },
    { cible: c('D2'), texte: 'Vérifiez toujours cette plage. Choisissez vous-même les montants : glissez de **D2** à **D7**.', astuce: 'D2:D7 se lit « de D2 à D7 ».', verif: S => /^=SOMME\(D2:D7/.test(enCours(S)) || /SOMME\(D2:D7\)/.test(fm(S, 'D9')), joue: [['etendre', c('D2'), c('D7')]] },
    { cible: c('D9'), texte: 'Validez avec `Entrée`. Total : 1 316 €.', astuce: 'Excel ferme la parenthèse pour vous.', verif: S => pres(v(S, 'D9'), 1316) && fm(S, 'D9'), joue: [['touche', 'Enter']] },
    { cible: c('D10'), texte: 'Quel est le montant moyen d’une commande ? En **D10**, tapez `=MOYENNE(`. Une bulle rappelle ce qu’Excel attend.', astuce: 'Dès « =MOY », une liste apparaît. Tabulation complète le nom.', verif: S => /^=MOYENNE\(/.test(enCours(S)) || /MOYENNE/.test(fm(S, 'D10')), joue: [['clic', c('D10')], ['texte', '=MOYENNE(']] },
    { cible: c('D2'), texte: 'Glissez encore de **D2** à **D7**, puis `Entrée`. Attention à ne pas prendre le total : il fausserait la moyenne.', astuce: 'La plage doit être D2:D7.', verif: S => pres(v(S, 'D10'), 1316 / 6), erreurs: [{ si: S => fm(S, 'D10') && !pres(v(S, 'D10'), 1316 / 6), dit: 'La plage n’est pas la bonne. Recommencez avec `=MOYENNE(D2:D7)`.' }], joue: [['etendre', c('D2'), c('D7')], ['touche', 'Enter']] },
    { cible: c('D11'), texte: 'Même modèle, autre nom : **MAX** donne la plus grande valeur. En **D11**, tapez `=MAX(D2:D7)` et `Entrée`.', astuce: 'MIN existe aussi, pour la plus petite. On peut taper en minuscules.', verif: S => v(S, 'D11') === 360 && fm(S, 'D11'), joue: [['clic', c('D11')], ['texte', '=MAX(D2:D7)'], ['touche', 'Enter']] },
    { cible: c('C2'), texte: 'Et sans rien écrire ? Choisissez les quantités de **C2** à **C7**, puis regardez en bas de la fenêtre.', verif: S => zone(S, 2, 3, 7, 3), astuce: 'Glissez de C2 à C7.', joue: [['etendre', c('C2'), c('C7')]] },
    { lire: true, cible: '.etat', place: 'haut', texte: 'La **barre d’état** donne la moyenne, le nombre de cellules et la somme : 290 boîtes. C’est parfait pour répondre au téléphone ou vérifier une formule.' }
  ],
  defi: {
    consigne: 'Claire : « Il me faut le **temps passé** cette semaine : le total par jour dans la colonne E, le **total de la semaine** en E7 et la **moyenne par jour** en E8. »',
    donnees: () => T('Jour;Commandes (h);Clients (h);Administratif (h);Total (h)', ['Lundi;3;2,5;1;', 'Mardi;2;3;1,5;', 'Mercredi;4;1;2;', 'Jeudi;2,5;2;2,5;', 'Vendredi;3;1,5;1,5;'], 'temps.xlsx', { largeurs: { A: 130 } }, { A7: { v: 'Semaine', g: true }, A8: { v: 'Moyenne par jour', g: true } }),
    objectifs: [
      { t: 'Le total de chaque jour, calculé par une formule', aide: 'Écrivez la première, sur la plage B2:D2, puis recopiez.', verif: S => [6.5, 6.5, 7, 7, 6].every((n, i) => pres(v(S, 'E' + (i + 2)), n) && fm(S, 'E' + (i + 2))) },
      { t: 'Le total de la semaine en E7', aide: 'Somme automatique. Vérifiez la plage : E2 à E6.', verif: S => pres(v(S, 'E7'), 33) && fm(S, 'E7') },
      { t: 'La moyenne par jour en E8', aide: 'La fonction MOYENNE, sans prendre le total de la semaine.', verif: S => pres(v(S, 'E8'), 6.6) && fm(S, 'E8') }],
    bravo: 'Trois formules écrites, sept calculs obtenus. Le geste qui compte : regarder la plage avant de valider.',
    joue: [['clic', c('E2')], ['texte', '=SOMME(B2:D2)'], ['touche', 'Enter'], ['clic', c('E2')], ['etendre', '.poignee', c('E6')], ['clic', c('E7')], ['texte', '=SOMME(E2:E6)'], ['touche', 'Enter'], ['texte', '=MOYENNE(E2:E6)'], ['touche', 'Enter']]
  }
};

// ----- Présenter -----
const nu = (l, f, largeurs) => { const D = T('Commande;Client;Date;Quantité;Montant', l, f, { brut: true, nom: 'Feuil1', largeurs }); l.forEach((x, i) => { D.feuilles[0].cellules['E' + (i + 2)] = { t: x.split(';')[4] }; }); return D; };
export const presenter = {
  id: 'excel-presenter', titre: 'Présenter un tableau propre', minutes: 7, but: 'Largeurs, titres, format en euros, titres figés, nom de la feuille.',
  donnees: () => nu(['CMD-1061;Épicerie Lutz;04/01/2027;40;180', 'CMD-1062;Herboristería Sol;04/01/2027;100;400', 'CMD-1063;Hôtel du Parc;05/01/2027;24;124,8', 'CMD-1064;Té y Más;06/01/2027;80;360', 'CMD-1065;Hôtel Les Tilleuls;07/01/2027;50;260', 'CMD-1066;Bio Neudorf;08/01/2027;36;187,2'], 'pour-claire.xlsx', { A: 80, B: 74, C: 40, D: 70, E: 74 }),
  etapes: [
    { lire: true, cible: 'tbody', texte: 'Ces chiffres sont justes, mais Claire ne peut pas les transmettre : noms coupés, titres invisibles, aucune unité. Une bonne présentation ne décore pas, elle évite les questions.' },
    { cible: 'th[data-col=B]', texte: 'Posez la souris sur le trait entre les lettres **B** et **C**, puis **double-cliquez**. La colonne prend la largeur du nom le plus long.', astuce: 'Vous pouvez aussi faire glisser ce trait vers la droite.', verif: S => (F0(S).largeurs.B ?? 64) >= 105, joue: [['double', 'th[data-col=B] .rc']] },
    { cible: 'th[data-col=C]', texte: 'En **C**, les `####` ne sont pas une erreur : la date est là, mais la colonne est trop étroite. Double-cliquez sur le trait entre **C** et **D**.', astuce: 'Le même geste que pour la colonne B.', verif: S => (F0(S).largeurs.C ?? 64) >= 68, joue: [['double', 'th[data-col=C] .rc']] },
    { cible: c('A1'), texte: 'Faisons ressortir les titres. Cliquez sur **A1** et glissez jusqu’à **E1**.', astuce: 'Autre méthode : cliquez sur A1, puis sur E1 en gardant la touche Maj.', verif: S => zone(S, 1, 1, 1, 5) || F0(S).cellules.E1.g, joue: [['etendre', c('A1'), c('E1')]] },
    { cible: '[data-a=style][data-v=g]', texte: 'Cliquez sur **G** : les titres passent en gras.', astuce: 'Raccourci : Ctrl+G.', verif: S => gras(S, 'ABCDE'), joue: [['etendre', c('A1'), c('E1')], ['clic', '[data-a=style][data-v=g]']] },
    { cible: '[data-a=fond]', texte: 'Ajoutez un fond clair : cliquez sur le **pot de peinture** (couleur de remplissage) et choisissez une couleur douce. Une seule suffit.', astuce: 'Les titres A1 à E1 doivent être choisis.', verif: S => 'ABCDE'.split('').every(x => F0(S).cellules[x + 1]?.fond), joue: [['etendre', c('A1'), c('E1')], ['clic', '[data-a=fond]'], ['clic', '.pal [data-a=fond]:nth-child(12)']] },
    { cible: c('E2'), texte: '180 quoi ? Des boîtes, des euros ? Choisissez les montants, de **E2** à **E7**.', verif: S => zone(S, 2, 5, 7, 5) || euro(S, 'E7'), astuce: 'Cliquez sur E2 et glissez vers le bas.', joue: [['etendre', c('E2'), c('E7')]] },
    { cible: '.fmt', texte: 'Ouvrez la liste **Standard** et choisissez **Monétaire**. Le € et les deux décimales s’affichent, la valeur ne change pas.', astuce: 'La liste est au milieu de l’onglet Accueil, au-dessus du mot « Nombre ». Ne tapez jamais € vous-même après un nombre.', verif: S => [2, 3, 4, 5, 6, 7].every(r => euro(S, 'E' + r)), joue: [['etendre', c('E2'), c('E7')], ['clic', '.fmt'], ['clic', '.menu [data-v=euro]']] },
    { cible: via('affichage', '[data-a=figer]'), texte: 'Sur une longue liste, les titres disparaissent quand on descend. Onglet **Affichage**, **Figer les volets**, puis **Figer la ligne supérieure**.', astuce: 'Le bouton ouvre une petite liste de trois choix.', verif: S => F0(S).fige[0] === 1, joue: [['clic', R('affichage')], ['clic', '[data-a=figer]'], ['clic', '.menu [data-v=l]']] },
    { cible: '[data-onglet="0"]', place: 'haut', texte: 'Un fichier peut contenir plusieurs feuilles. « Feuil1 » ne dit rien : **double-cliquez** dessus, tapez `Janvier`, puis `Entrée`.', astuce: 'L’onglet de la feuille est en bas à gauche.', verif: S => /janvier/i.test(F0(S).nom), joue: [['double', '[data-onglet="0"]'], ['taper', '[data-champ=nomfeuille]', 'Janvier'], ['touche', 'Enter']] }
  ],
  defi: {
    consigne: 'Claire : « J’envoie ce tableau à la direction dans dix minutes. Rends-le **présentable** : tout doit se lire, les titres doivent se voir, les montants être en **euros**, et la feuille s’appeler **Espagne**. Fige aussi les titres. »',
    donnees: () => nu(['CMD-1068;Casa Verde;11/01/2027;75;300', 'CMD-1070;Herboristería Sol;12/01/2027;72;324', 'CMD-1073;Té y Más;14/01/2027;90;360', 'CMD-1075;El Rincón del Té;18/01/2027;64;288', 'CMD-1079;Casa Verde;21/01/2027;45;234'], 'espagne.xlsx', { A: 80, B: 60, C: 36, D: 70, E: 74 }),
    objectifs: [
      { t: 'Aucun nom coupé, aucun ####', aide: 'Double-clic sur le trait à droite de la lettre de colonne.', verif: S => (F0(S).largeurs.B ?? 64) >= 105 && (F0(S).largeurs.C ?? 64) >= 68 },
      { t: 'Les titres sont en gras et restent visibles quand on descend', aide: 'Bouton G, puis onglet Affichage, Figer les volets.', verif: S => gras(S, 'ABCDE') && F0(S).fige[0] === 1 },
      { t: 'Les montants sont en euros', aide: 'Choisissez E2 à E6, puis Monétaire dans la liste des formats.', verif: S => [2, 3, 4, 5, 6].every(r => euro(S, 'E' + r)) },
      { t: 'La feuille s’appelle Espagne', aide: 'Double-clic sur l’onglet de la feuille, en bas.', verif: S => /^\s*espagne\s*$/i.test(F0(S).nom) }],
    bravo: 'Deux minutes de travail, et personne ne demandera « ce sont des euros ? ». Avant d’envoyer, demandez-vous toujours ce que l’autre personne ne pourra pas lire.',
    joue: [['double', 'th[data-col=B] .rc'], ['double', 'th[data-col=C] .rc'], ['etendre', c('A1'), c('E1')], ['clic', '[data-a=style][data-v=g]'], ['etendre', c('E2'), c('E6')], ['clic', '.fmt'], ['clic', '.menu [data-v=euro]'], ['clic', R('affichage')], ['clic', '[data-a=figer]'], ['clic', '.menu [data-v=l]'], ['double', '[data-onglet="0"]'], ['taper', '[data-champ=nomfeuille]', 'Espagne'], ['touche', 'Enter']]
  }
};

// ----- Trier, puis filtrer : les ventes de janvier -----
const janvier = () => { const l = MARS[1].map(x => { const j = +x[4].slice(0, 2) + 3; return ['CMD-' + (1060 + +x[0].slice(-2)), ...x.slice(1, 4), `${String(j).padStart(2, '0')}/01/2027`, ...x.slice(5), '']; }), D = depuisTable([...MARS[0], 'Montant HT (€)'], l, 'ventes-janvier.xlsx'), F = D.feuilles[0]; for (let r = 2; r <= l.length + 1; r++) F.cellules['H' + r] = { f: `=F${r}*G${r}`, n: 'nb', d: 2 }; F.fige = [1, 0]; return D; };
const visibles = S => { const f = F0(S), [n] = etendue(f); return Array.from({ length: n - 1 }, (_, i) => i + 2).filter(r => !f.filtrees.includes(r)); }, crit = S => Object.keys(F0(S).filtre?.crit || {});
const range = (l, k = 1) => l.every((x, i) => !i || k * l[i - 1] <= k * x), entieres = S => [2, 9, 17, 32].every(r => { const x = MARS[1].find(y => 'CMD-' + (1060 + +y[0].slice(-2)) === v(S, 'A' + r) && y[3] === v(S, 'D' + r)); return x && x[1] === v(S, 'B' + r) && +x[5] === v(S, 'F' + r); });
export const trier = {
  id: 'excel-trier', titre: 'Trier une liste', minutes: 6, but: 'Mettre les lignes dans l’ordre utile, sans mélanger les données.', donnees: janvier,
  etapes: [
    { lire: true, cible: c('H1'), texte: 'Les ventes de janvier : 31 lignes. Claire demande : « Quelles sont les plus grosses ? » Chercher à l’œil est long et risqué. **Trier** met les lignes dans l’ordre de votre question.' },
    { cible: c('H2'), texte: 'Cliquez sur **une seule cellule** de la colonne Montant, par exemple H2. Elle dit à Excel : « Trie selon cette colonne. »', astuce: 'Ne choisissez pas toute la colonne : Excel pourrait la trier seule et mélanger les clients.', verif: S => sel(S).c === 8 && sel(S).r === sel(S).r0 && sel(S).r <= 32, joue: [['clic', c('H2')]] },
    { cible: R('donnees'), texte: 'Ouvrez l’onglet **Données**.', verif: (S, a) => ouvert(a, 'donnees'), astuce: 'Entre Formules et Révision.', joue: [['clic', R('donnees')]] },
    { cible: via('donnees', '[data-a=triza]'), texte: 'Cliquez sur **Z→A** : du plus grand au plus petit. Chaque ligne se déplace en entier.', astuce: 'Deux petits boutons, l’un au-dessus de l’autre. Celui du bas trie en ordre décroissant.', verif: S => range(plage(S, 'H', 2, 32), -1), erreurs: [{ si: S => v(S, 'H2') < 80, dit: 'C’est l’ordre croissant. Cliquez sur l’autre bouton, juste en dessous.' }], joue: [['clic', '[data-a=triza]']] },
    { lire: true, cible: 'tbody tr:nth-child(2)', texte: 'La réponse est en haut : Herboristería Sol, 400 €. Trier sert aussi de **contrôle** : une valeur absurde, comme 52 € la boîte, monte tout de suite en première ligne.' },
    { cible: c('B2'), texte: 'Karim prépare ses visites. Il veut la liste **par client**. Cliquez sur une cellule de la colonne Client, puis sur **A→Z**.', astuce: 'D’abord B2, puis le bouton du haut.', verif: S => { const l = plage(S, 'B', 2, 32); return l.every((x, i) => !i || l[i - 1].localeCompare(x, 'fr') <= 0); }, joue: [['clic', c('B2')], ['clic', '[data-a=triaz]']] },
    { cible: '[data-a=tri]', texte: 'Pour chaque client, il veut aussi les commandes par **date**. Il faut deux niveaux : cliquez sur le grand bouton **Trier**.', astuce: 'À droite des deux petits boutons.', verif: (S, a) => dlg(a, 'Tri'), joue: [['clic', '[data-a=tri]']] },
    { cible: '.dlg .cd', place: 'droite', texte: 'Trier par **Client**. Cliquez sur **Ajouter un niveau**, puis choisissez **Date** à la deuxième ligne, et **OK**.', astuce: 'La première ligne décide ; la deuxième départage les lignes du même client.', verif: (S, a) => { const n = plage(S, 'B', 2, 32), d = plage(S, 'E', 2, 32); return !dlg(a, 'Tri') && n.every((x, i) => !i || n[i - 1].localeCompare(x, 'fr') < 0 || (n[i - 1] === x && d[i - 1] <= d[i])) && F0(S).sel.r0 > 2; }, joue: [['choisir', '.dlg [name=c0]', '2'], ['clic', '.dlg [data-d=aj]'], ['choisir', '.dlg [name=c1]', '5'], ['clic', OK]] }
  ],
  defi: {
    consigne: 'Inès : « Pour préparer les cartons, classe les lignes **par produit**, et pour chaque produit **la plus grande quantité en premier**. »', donnees: janvier,
    objectifs: [
      { t: 'Les produits sont regroupés, de A à Z', aide: 'Le grand bouton Trier : premier niveau, Produit.', verif: S => { const l = plage(S, 'D', 2, 32); return l.every((x, i) => !i || l[i - 1].localeCompare(x, 'fr') <= 0); } },
      { t: 'Pour chaque produit, les quantités descendent', aide: 'Deuxième niveau : Quantité, du plus grand au plus petit.', verif: S => { const p = plage(S, 'D', 2, 32), q = plage(S, 'F', 2, 32); return p.every((x, i) => !i || p[i - 1] !== x || q[i - 1] >= q[i]); } },
      { t: 'Les lignes sont restées entières', aide: 'Si les clients ont changé de commande, annulez avec Ctrl+Z et triez depuis une seule cellule.', verif: (S) => entieres(S) && ligne(S, 'D', /nuit/i) === 2 }],
    bravo: 'Deux niveaux de tri, et Inès avance dans l’entrepôt sans revenir en arrière. L’ordre d’un tableau dépend de la personne qui va le lire.',
    joue: [['clic', c('D2')], ['clic', R('donnees')], ['clic', '[data-a=tri]'], ['choisir', '.dlg [name=c0]', '4'], ['clic', '.dlg [data-d=aj]'], ['choisir', '.dlg [name=c1]', '6'], ['choisir', '.dlg [name=s1]', '-1'], ['clic', OK]]
  }
};
export const filtrer = {
  id: 'excel-trier-filtrer', titre: 'Filtrer une longue liste', minutes: 7, but: 'N’afficher que les lignes utiles, avec une ou deux conditions, sans rien effacer.', donnees: janvier,
  etapes: [
    { lire: true, cible: c('C1'), texte: 'Claire ne veut voir que l’Espagne. Supprimer les lignes françaises serait dangereux : on en aura besoin plus tard. **Filtrer** les cache, sans rien effacer.' },
    { cible: via('donnees', '[data-a=filtrer]'), texte: 'Cliquez dans le tableau, puis, dans l’onglet **Données**, sur **Filtrer**. Une flèche apparaît à côté de chaque titre.', astuce: 'L’entonnoir. Raccourci : Ctrl+Maj+L.', verif: S => F0(S).filtre, joue: [['clic', c('A2')], ['clic', R('donnees')], ['clic', '[data-a=filtrer]']] },
    { cible: '[data-fil="3"]', texte: 'Ouvrez la flèche de la colonne **Pays**.', verif: (S, a) => a.querySelector('.filtrep') || crit(S).includes('3'), astuce: 'C’est la colonne C.', joue: [['clic', '[data-fil="3"]']] },
    { cible: '.filtrep .bas', place: 'droite', texte: 'Décochez **France**, gardez **Espagne**, puis cliquez sur **OK**.', astuce: 'Avec une longue liste, décochez d’abord « Sélectionner tout ».', verif: S => crit(S).includes('3') && visibles(S).every(r => v(S, 'C' + r) === 'Espagne'), erreurs: [{ si: S => crit(S).includes('3') && visibles(S).every(r => v(S, 'C' + r) === 'France'), dit: 'Vous avez gardé la France. Rouvrez la flèche et inversez les coches.' }], joue: [['clic', '.filtrep [data-val=France]'], ['clic', '.filtrep [data-fp=ok]']] },
    { lire: true, cible: '.etat', place: 'haut', texte: 'En bas : 15 lignes trouvées sur 31. À gauche, les numéros bleus sautent : les autres lignes sont **masquées**, pas supprimées.' },
    { cible: '[data-fil="6"]', texte: 'Deuxième condition : 50 boîtes ou plus. Ouvrez la flèche de **Quantité**, puis **Filtres numériques**, **Supérieur ou égal à**.', astuce: 'Attention : « Supérieur à 50 » exclut les commandes de 50 boîtes.', verif: (S, a) => dlg(a, 'Filtre automatique') || crit(S).includes('6'), joue: [['clic', '[data-fil="6"]'], ['clic', '.filtrep [data-sub]'], ['clic', '.menu [data-a=fperso]:has-text("Supérieur ou")']] },
    { cible: '.dlg .ligd', texte: 'Tapez `50` et cliquez sur **OK**. Les deux filtres s’ajoutent : Espagne **et** 50 boîtes ou plus.', astuce: 'Le premier choix doit être « est supérieur ou égal à ».', verif: S => crit(S).includes('6') && visibles(S).every(r => v(S, 'F' + r) >= 50) && visibles(S).some(r => v(S, 'F' + r) === 50), erreurs: [{ si: S => crit(S).includes('6') && !visibles(S).some(r => v(S, 'F' + r) === 50), dit: 'Les commandes de 50 boîtes ont disparu. Rouvrez le filtre et choisissez « est supérieur ou égal à ».' }], joue: [['taper', '.dlg [name=v1]', '50'], ['clic', OK]] },
    { cible: 'th[data-col=F]', texte: 'Combien de boîtes au total ? Cliquez sur la lettre **F** et lisez la somme, en bas. Elle ne compte que les lignes visibles.', astuce: 'Attention : la fonction SOMME, elle, compte aussi les lignes masquées.', verif: S => sel(S).c === 6 && Math.max(sel(S).r, sel(S).r0) > 30, joue: [['clic', 'th[data-col=F]']] },
    { cible: via('donnees', '[data-a=effiltre]'), texte: 'Cliquez sur **Effacer** pour revoir toutes les lignes. Faites-le toujours avant d’envoyer un fichier : un filtre oublié trompe votre collègue.', astuce: 'À droite du bouton Filtrer.', verif: S => F0(S).filtrees.length === 0, joue: [['clic', '[data-a=effiltre]']] }
  ],
  defi: {
    consigne: 'Karim, en voiture : « Je passe à l’**hôtel Les Tilleuls** et à l’**Hôtel du Parc**. Sors-moi **seulement leurs lignes**, la **plus récente en premier**. Et écris en **J1** combien de boîtes ils ont prises à eux deux. »', donnees: janvier,
    objectifs: [
      { t: 'Seuls ces deux clients sont affichés', aide: 'Filtre sur la colonne Client.', verif: S => { const l = visibles(S); return l.length === 8 && l.every(r => /tilleuls|parc/i.test(v(S, 'B' + r))); } },
      { t: 'La date la plus récente est en premier', aide: 'Flèche de la colonne Date, puis « Trier du plus récent au plus ancien ».', verif: S => { const l = visibles(S).map(r => v(S, 'E' + r)); return l.length > 1 && range(l, -1); } },
      { t: 'Le total de leurs boîtes est en J1', aide: 'Choisissez la colonne F et lisez la somme dans la barre d’état.', verif: S => v(S, 'J1') === 254 }],
    bravo: 'Huit lignes, 254 boîtes. Avec SOMME, vous auriez trouvé 1 462 : elle compte aussi les lignes masquées. Pour une formule qui suit le filtre, il existe `SOUS.TOTAL(9;F2:F32)`.',
    joue: [['clic', c('B2')], ['clic', R('donnees')], ['clic', '[data-a=filtrer]'], ['clic', '[data-fil="5"]'], ['clic', '.filtrep [data-a=triza]'], ['clic', '[data-fil="2"]'], ['clic', '.filtrep [data-fp=tout]'], ['clic', '.filtrep [data-val="Hôtel du Parc"]'], ['clic', '.filtrep [data-val="Hôtel Les Tilleuls"]'], ['clic', '.filtrep [data-fp=ok]'], ['clic', c('J1')], ['texte', '254'], ['touche', 'Enter']]
  }
};

// ----- Pourcentages : évolution et part -----
export const pourcents = {
  id: 'excel-pourcents', titre: 'Calculer une évolution et une part', minutes: 7, but: 'Écrire le bon calcul, avec des parenthèses, et l’afficher en pourcentage.',
  donnees: () => T('Client;An dernier (€);Cette année (€);Écart (€);Évolution', ['Épicerie Lutz;1180;1240;;', 'Hôtel du Parc;940;860;;', 'Casa Verde;1720;2690;;', 'Té y Más;1980;2410;;'], 'evolution.xlsx', { largeurs: { A: 170, D: 80 } }, { A6: { v: 'Total', g: true }, B6: { f: '=SOMME(B2:B5)', g: true }, C6: { f: '=SOMME(C2:C5)', g: true }, A8: { v: 'Part de Casa Verde' } }),
  etapes: [
    { lire: true, cible: c('E1'), texte: 'Une **évolution** compare deux périodes : l’écart, divisé par la valeur **de départ**. « + 60 € » ne dit pas si c’est beaucoup. « + 5 % », oui.' },
    { cible: c('D2'), texte: 'Commençons par l’écart. En **D2**, tapez `=C2-B2` et `Entrée` : cette année moins l’an dernier.', astuce: 'Dans l’autre sens, une hausse deviendrait négative.', verif: S => v(S, 'D2') === 60 && fm(S, 'D2'), erreurs: [{ si: S => v(S, 'D2') === -60, dit: 'Le sens est inversé : on part de la nouvelle valeur, `=C2-B2`.' }], joue: [['clic', c('D2')], ['texte', '=C2-B2'], ['touche', 'Enter']] },
    { cible: c('E2'), texte: 'On divise cet écart par le départ, l’an dernier. En **E2**, tapez `=D2/B2`, puis `Entrée`.', astuce: 'La barre / est sur le pavé numérique, ou avec Maj et : sur un clavier français.', verif: S => pres(v(S, 'E2'), 60 / 1180, 1e-6), erreurs: [{ si: S => pres(v(S, 'E2'), 60 / 1240, 1e-6), dit: 'Vous avez divisé par cette année. On divise par le départ : B2.' }], joue: [['clic', c('E2')], ['texte', '=D2/B2'], ['touche', 'Enter']] },
    { cible: '[data-a=format][data-v=pct0]', texte: '0,05… c’est 5 %. Cliquez sur **E2**, puis sur le bouton **%**. Excel multiplie par 100 à l’affichage : ne le faites pas vous-même.', astuce: 'Le bouton % est au milieu de l’onglet Accueil.', verif: S => pour100(S, 'E2'), erreurs: [{ si: S => v(S, 'E2') > 1, dit: 'Retirez le « × 100 » de votre formule : le format % s’en charge.' }], joue: [['clic', c('E2')], ['clic', '[data-a=format][data-v=pct0]']] },
    { cible: '[data-a=decimale]', texte: 'Pour distinguer 5,1 % de 5,4 %, ajoutez une décimale : bouton **,00** avec la flèche vers la gauche.', astuce: 'À droite du bouton 000. L’autre bouton enlève une décimale.', verif: S => (F0(S).cellules.E2.d ?? 0) >= 1, joue: [['clic', '[data-a=decimale]']] },
    { cible: c('D2'), texte: 'Recopiez les deux formules ensemble : choisissez **D2** et **E2**, puis tirez la poignée jusqu’à la ligne **6**.', astuce: 'La ligne 5 contient le dernier client, la ligne 6 le total.', verif: S => pres(v(S, 'E4'), 970 / 1720, 1e-6) && pres(v(S, 'E6'), 1380 / 5820, 1e-6) && pour100(S, 'E6'), joue: [['etendre', c('D2'), c('E2')], ['etendre', '.poignee', c('E6')]] },
    { lire: true, cible: c('E3'), texte: 'Hôtel du Parc : − 8,5 %. Le signe moins annonce une baisse, gardez-le. Et le total, + 23,7 %, se calcule sur les totaux : jamais avec la moyenne des quatre pourcentages.' },
    { cible: c('B8'), texte: 'Une **part**, c’est une partie divisée par le total. En **B8**, tapez `=C4/C6`, puis `Entrée` : les ventes de Casa Verde sur toutes les ventes.', astuce: 'La partie d’abord, le total ensuite.', verif: S => pres(v(S, 'B8'), 2690 / 7200, 1e-6), joue: [['clic', c('B8')], ['texte', '=C4/C6'], ['touche', 'Enter']] },
    { cible: '[data-a=format][data-v=pct0]', texte: 'Affichez **B8** en pourcentage. Casa Verde représente 37 % de nos ventes.', verif: S => pour100(S, 'B8'), astuce: 'Cliquez sur B8, puis sur %.', joue: [['clic', c('B8')], ['clic', '[data-a=format][data-v=pct0]']] }
  ],
  defi: {
    consigne: 'Claire : « Compare janvier à décembre pour les trois produits **et le total** : l’évolution en colonne D, en **pourcentage**. Et en **B7**, la **part** de Nuit calme dans les ventes de janvier. »',
    donnees: () => T('Produit;Décembre (€);Janvier (€);Évolution', ['Tisane des Vosges;1450;1378;', 'Verveine-menthe;980;1127;', 'Nuit calme;1600;1995;'], 'produits.xlsx', { largeurs: { A: 200 } }, { A5: { v: 'Total', g: true }, B5: { f: '=SOMME(B2:B4)', g: true }, C5: { f: '=SOMME(C2:C4)', g: true }, A7: { v: 'Part de Nuit calme en janvier' } }),
    objectifs: [
      { t: 'L’évolution de la Tisane des Vosges est juste', aide: 'En une seule formule, il faut des parenthèses autour de la soustraction : =(C2-B2)/B2.', verif: S => pres(v(S, 'D2'), -72 / 1450, 1e-6) && fm(S, 'D2') },
      { t: 'Les autres évolutions aussi, total compris', aide: 'Recopiez jusqu’à la ligne 5.', verif: S => [147 / 980, 395 / 1600, 470 / 4030].every((n, i) => pres(v(S, 'D' + (i + 3)), n, 1e-6)) },
      { t: 'La part de Nuit calme est en B7', aide: 'Nuit calme en janvier, divisée par le total de janvier.', verif: S => pres(v(S, 'B7'), 1995 / 4500, 1e-6) && fm(S, 'B7') },
      { t: 'Tout s’affiche en pourcentage', aide: 'Bouton % de l’onglet Accueil.', verif: S => ['D2', 'D3', 'D4', 'D5', 'B7'].every(a => pour100(S, a)) }],
    bravo: '=(C2-B2)/B2 : sans les parenthèses, Excel divise d’abord B2 par B2, et le résultat n’a plus aucun sens. La multiplication et la division passent toujours avant.',
    joue: [['clic', c('D2')], ['texte', '=(C2-B2)/B2'], ['touche', 'Enter'], ['clic', c('D2')], ['clic', '[data-a=format][data-v=pct0]'], ['etendre', '.poignee', c('D5')], ['clic', c('B7')], ['texte', '=C4/C5'], ['touche', 'Enter'], ['clic', c('B7')], ['clic', '[data-a=format][data-v=pct0]']]
  }
};

// ----- Remise, HT et TTC -----
export const remise = {
  id: 'excel-remise', titre: 'Remise, HT et TTC', minutes: 7, but: 'Enlever une remise, ajouter la TVA, retrouver un HT.',
  donnees: () => T('Client;Boîtes;Prix HT (€);Remise;Net HT (€);TVA (€);Total TTC (€)', ['Hôtel Les Tilleuls;100;4,00;5%;;;', 'Bio Neudorf;60;4,50;0%;;;', 'Casa Verde;80;5,20;10%;;;'], 'devis.xlsx', { largeurs: { A: 160, E: 84, F: 74, G: 98 } }, { A7: { v: 'Ticket TTC de Mme Lutz' }, A8: { v: 'Prix HT' }, B7: { v: 105.5, n: 'nb', d: 2 } }),
  etapes: [
    { lire: true, cible: c('D2'), texte: 'Remise de 5 % : le client ne paie plus que 95 %. En calcul, 100 % − 5 %, donc **1 − 5 %**. On multiplie le montant par ce reste, en une seule fois.' },
    { cible: c('E2'), texte: 'En **E2**, tapez `=B2*C2*(1-D2)`, puis `Entrée`. On lit : boîtes, fois prix, fois ce qui reste après la remise.', astuce: 'D2 contient 5 %, c’est-à-dire 0,05. Pour Excel, 1 et 100 %, c’est pareil.', verif: S => pres(v(S, 'E2'), 380) && fm(S, 'E2'), erreurs: [{ si: S => v(S, 'E2') === 400 || pres(v(S, 'E2'), 20), dit: 'Le net attendu est 380. Vérifiez les parenthèses : `(1-D2)`.' }, { si: S => pres(v(S, 'E2'), 399.95), dit: 'Sans parenthèses, Excel enlève 5 centimes au lieu de 5 %. Écrivez `(1-D2)`.' }], joue: [['clic', c('E2')], ['texte', '=B2*C2*(1-D2)'], ['touche', 'Enter']] },
    { cible: c('E2'), texte: 'Recopiez jusqu’à **E4** avec la poignée. Avec 0 % de remise, le calcul reste juste : fois 1.', astuce: 'Choisissez E2 et tirez le petit carré vert.', verif: S => pres(v(S, 'E3'), 270) && pres(v(S, 'E4'), 374.4) && fm(S, 'E4'), joue: [['clic', c('E2')], ['etendre', '.poignee', c('E4')]] },
    { cible: c('F2'), texte: 'La TVA des infusions est de 5,5 % du net HT. En **F2**, tapez `=E2*5,5%`, puis `Entrée`.', astuce: 'On peut écrire le signe % dans une formule. La TVA se calcule après la remise.', verif: S => pres(v(S, 'F2'), 20.9), erreurs: [{ si: S => pres(v(S, 'F2'), 22), dit: 'Vous avez calculé la TVA avant la remise. Partez de E2.' }], joue: [['clic', c('F2')], ['texte', '=E2*5,5%'], ['touche', 'Enter']] },
    { cible: c('G2'), texte: 'Le total à payer : net HT plus TVA. En **G2**, tapez `=E2+F2`, puis `Entrée`.', astuce: '400,90 €.', verif: S => pres(v(S, 'G2'), 400.9), joue: [['clic', c('G2')], ['texte', '=E2+F2'], ['touche', 'Enter']] },
    { cible: c('F2'), texte: 'Choisissez **F2** et **G2** ensemble, puis recopiez jusqu’à la ligne **4**.', astuce: 'Glissez de F2 à G2, puis tirez la poignée.', verif: S => pres(v(S, 'G3'), 284.85) && pres(v(S, 'G4'), 394.992) && fm(S, 'F4'), joue: [['etendre', c('F2'), c('G2')], ['etendre', '.poignee', c('G4')]] },
    { lire: true, cible: c('B7'), texte: 'L’inverse, maintenant. Mme Lutz a un ticket de 105,50 € **TTC** et demande le prix HT. Le TTC, c’est le HT multiplié par **1,055**. Pour revenir, on **divise**.' },
    { cible: c('B8'), texte: 'En **B8**, tapez `=B7/1,055`, puis `Entrée`.', astuce: 'Enlever 5,5 % donnerait 99,70 € : proche, mais faux.', verif: S => pres(v(S, 'B8'), 100) && fm(S, 'B8'), erreurs: [{ si: S => pres(v(S, 'B8'), 99.6975, .01), dit: 'Vous avez retiré 5,5 % du TTC. Ces 5,5 % ont été calculés sur le HT : il faut diviser par 1,055.' }], joue: [['clic', c('B8')], ['texte', '=B7/1,055'], ['touche', 'Enter']] }
  ],
  defi: {
    consigne: 'Karim : « Trois devis à finir ! En **F**, le **total HT** : le net après remise, **plus le port**. En **G**, le **TTC** (TVA 5,5 %). Attention, la remise ne s’applique pas au port. »',
    donnees: () => T('Client;Boîtes;Prix HT (€);Remise;Port HT (€);Total HT (€);Total TTC (€)', ['Hôtel du Parc;30;5,20;0%;12,00;;', 'La Hoja;40;4,50;5%;12,00;;', 'Té y Más;90;4,00;10%;0,00;;'], 'devis-karim.xlsx', { largeurs: { A: 120, E: 88, F: 92, G: 98 } }),
    objectifs: [
      { t: 'Le total HT de l’Hôtel du Parc est juste', aide: '30 boîtes à 5,20 €, sans remise, plus le port.', verif: S => pres(v(S, 'F2'), 168) && fm(S, 'F2') },
      { t: 'La remise est bien calculée, sans toucher au port', aide: 'Boîtes × prix × (1 − remise), puis + port, hors des parenthèses.', verif: S => pres(v(S, 'F3'), 183) && pres(v(S, 'F4'), 324) },
      { t: 'Les trois totaux TTC sont justes', aide: 'Le HT multiplié par 1,055, ou par (1+5,5%).', verif: S => [177.24, 193.065, 341.82].every((n, i) => pres(v(S, 'G' + (i + 2)), n) && fm(S, 'G' + (i + 2))) }],
    bravo: 'L’ordre de la vente et l’ordre de la formule sont les mêmes : brut, remise, port, TVA. En lisant la formule à voix haute, vous entendez tout de suite si une étape manque.',
    joue: [['clic', c('F2')], ['texte', '=B2*C2*(1-D2)+E2'], ['touche', 'Enter'], ['clic', c('G2')], ['texte', '=F2*(1+5,5%)'], ['touche', 'Enter'], ['etendre', c('F2'), c('G2')], ['etendre', '.poignee', c('G4')]]
  }
};

// ----- Dates et échéances -----
export const dates = {
  id: 'excel-dates', titre: 'Dates, échéances et retards', minutes: 7, but: 'Ajouter 30 jours, comparer à aujourd’hui, compter les jours de retard.',
  donnees: () => T('Facture;Client;Date de facture;Échéance;Jours de retard', ['FA-2026-298;Hôtel du Parc;06/12/2026;;', 'FA-2027-004;Bio Neudorf;18/12/2026;;', 'FA-2027-012;Hôtel Les Tilleuls;03/01/2027;;', 'FA-2027-019;Épicerie Lutz;21/01/2027;;', 'FA-2027-024;Casa Verde;29/01/2027;;'], 'echeances.xlsx', { aujourdhui: '2027-02-10', largeurs: { C: 112, D: 88, E: 108, F: 24, G: 140, H: 88 } }, { G1: { v: 'Aujourd’hui' }, G2: { v: '30 jours fin de mois' } }),
  etapes: [
    { lire: true, cible: c('C2'), texte: 'Une date a l’air d’un texte. Pour Excel, c’est un **nombre de jours**, affiché joliment. On peut donc ajouter des jours, ou calculer l’écart entre deux dates.' },
    { cible: c('D2'), texte: 'Nos clients paient à 30 jours. En **D2**, tapez `=C2+30`, puis `Entrée`. Excel connaît la longueur de chaque mois.', astuce: '6 décembre plus 30 jours : 5 janvier.', verif: S => v(S, 'D2') === 46392 && fm(S, 'D2'), joue: [['clic', c('D2')], ['texte', '=C2+30'], ['touche', 'Enter']] },
    { cible: c('D2'), texte: 'Recopiez jusqu’à **D6**.', astuce: 'La poignée, ou un double-clic dessus.', verif: S => fm(S, 'D6') && v(S, 'D6') === v(S, 'C6') + 30, joue: [['clic', c('D2')], ['etendre', '.poignee', c('D6')]] },
    { cible: c('H1'), texte: 'Quelles factures sont en retard ? Il faut la date du jour. En **H1**, tapez `=AUJOURDHUI()`, puis `Entrée`. Les parenthèses restent vides.', astuce: 'Un seul mot, sans apostrophe. Ici, nous sommes le 10 février 2027.', verif: S => v(S, 'H1') === 46428 && /AUJOURDHUI\(\)/.test(fm(S, 'H1')), joue: [['clic', c('H1')], ['texte', '=AUJOURDHUI()'], ['touche', 'Enter']] },
    { lire: true, cible: c('H1'), texte: 'Chaque matin, cette date change toute seule. C’est idéal pour un suivi. Dans un courrier que l’on garde, tapez plutôt la date : elle doit rester la même.' },
    { cible: c('E2'), texte: 'Le retard : aujourd’hui moins l’échéance. En **E2**, tapez `=AUJOURDHUI()-D2`, puis `Entrée`.', astuce: 'La date la plus récente d’abord. Résultat attendu : 36 jours.', verif: S => v(S, 'E2') === 36 && fm(S, 'E2'), erreurs: [{ si: S => v(S, 'E2') === -36, dit: 'Le sens est inversé : aujourd’hui d’abord, l’échéance ensuite.' }], joue: [['clic', c('E2')], ['texte', '=AUJOURDHUI()-D2'], ['touche', 'Enter']] },
    { cible: c('E2'), texte: 'Recopiez jusqu’à **E6**, puis regardez les signes.', astuce: 'Choisissez E2 et tirez la poignée.', verif: S => v(S, 'E6') === -18 && fm(S, 'E6'), joue: [['clic', c('E2')], ['etendre', '.poignee', c('E6')]] },
    { lire: true, cible: c('E6'), texte: '**Positif** : l’échéance est passée, le client est en retard. **Négatif** : − 18 veut dire qu’il lui reste 18 jours. On ne relance pas Casa Verde.' },
    { cible: c('H2'), texte: 'Certains clients paient « à 30 jours fin de mois ». En **H2**, tapez `=FIN.MOIS(C2+30;0)`, puis `Entrée`. Elle donne le dernier jour du mois.', astuce: '0 veut dire « le même mois ». Avec 1, ce serait la fin du mois suivant.', verif: S => v(S, 'H2') === 46418 && fm(S, 'H2'), joue: [['clic', c('H2')], ['texte', '=FIN.MOIS(C2+30;0)'], ['touche', 'Enter']] }
  ],
  defi: {
    consigne: 'Inès : « Le transport prend **3 jours** vers la France. Mets la **livraison prévue** en colonne D et, en colonne E, **combien de jours il reste** avant cette livraison. Puis classe : la livraison **la plus proche en premier**. »',
    donnees: () => T('Commande;Client;Départ;Livraison prévue;Jours restants', ['CMD-1201;Bio Neudorf;15/02/2027;;', 'CMD-1202;Hôtel du Parc;11/02/2027;;', 'CMD-1203;Épicerie Lutz;26/02/2027;;', 'CMD-1205;Hôtel Les Tilleuls;12/02/2027;;'], 'departs.xlsx', { aujourdhui: '2027-02-10', largeurs: { D: 118, E: 104 } }),
    objectifs: [
      { t: 'Les quatre livraisons sont calculées', aide: 'La date de départ plus 3, puis recopiez.', verif: S => [2, 3, 4, 5].every(r => fm(S, 'D' + r) && v(S, 'D' + r) === v(S, 'C' + r) + 3) },
      { t: 'Les jours restants aussi, avec la date du jour', aide: 'Cette fois, la livraison d’abord, aujourd’hui ensuite.', verif: S => [2, 3, 4, 5].every(r => /AUJOURDHUI/.test(fm(S, 'E' + r)) && v(S, 'E' + r) === v(S, 'D' + r) - 46428) },
      { t: 'La livraison la plus proche est en premier', aide: 'Cliquez sur une date de la colonne D, puis Données, A→Z.', verif: S => v(S, 'A2') === 'CMD-1202' && range(plage(S, 'C', 2, 5)) }],
    bravo: 'Le 28 février plus 1 jour donne le 1er mars, sans calendrier. Le sens de la soustraction dépend de la question : « combien de retard ? » ou « combien de temps reste-t-il ? ».',
    joue: [['clic', c('D2')], ['texte', '=C2+3'], ['touche', 'Enter'], ['clic', c('D2')], ['etendre', '.poignee', c('D5')], ['clic', c('E2')], ['texte', '=D2-AUJOURDHUI()'], ['touche', 'Enter'], ['clic', c('E2')], ['etendre', '.poignee', c('E5')], ['clic', c('D2')], ['clic', R('donnees')], ['clic', '[data-a=triaz]']]
  }
};

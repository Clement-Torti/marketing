// Tutoriels et missions d'Excel. Les tables viennent du module 4 ; chaque vérification porte sur le résultat, pas sur le chemin suivi.
import { valeur, Err } from './excel-moteur.js';
import { depuisTable, etendue } from './excel-classeur.js';
import { MARS, LIVRAISONS, BOUTIQUE, FACTURES } from './excel-donnees.js';
import { T, v, fm, pres, sel, active, enCours, zone, plage, c, R, ouvert, dlg, OK, sf, via, tcd, champs, vals, grandTotal, rouges, colorees, ligne } from './excel-aides.js';
import { decouvrir, formule, somme, presenter, trier, filtrer, pourcents, remise, dates } from './excel-bases.js';

// ----- 3. Références relatives et absolues -----
const t3 = {
  id: 'excel-dollar', titre: 'Bloquer une cellule avec le dollar', minutes: 7, but: 'Comprendre pourquoi une formule recopiée devient fausse, et la corriger avec F4.',
  donnees: () => T('Produit;Prix actuel (€);Nouveau prix (€);;Hausse', ['Tisane des Vosges;4,50;;;4%', 'Verveine-menthe;4,00;;;', 'Nuit calme;5,20;;;', 'Tisane des Vosges, vrac;7,60;;;', 'Verveine-menthe, vrac;6,80;;;', 'Nuit calme, vrac;8,90;;;'], 'nouveau-tarif.xlsx'),
  etapes: [
    { lire: true, cible: c('E2'), texte: 'Claire prépare une hausse de 4 %. Le taux est écrit **une seule fois**, dans une cellule à part. Si elle change d’avis, on corrigera un seul endroit.' },
    { cible: c('C2'), texte: 'En **C2**, tapez `=B2*(1+E2)` puis `Entrée`. On lit : le prix, multiplié par 100 % plus 4 %.', astuce: 'Les adresses peuvent se taper en minuscules. Vous pouvez aussi cliquer sur les cellules.', verif: S => pres(v(S, 'C2'), 4.68), erreurs: [{ si: S => v(S, 'C2') !== null && !pres(v(S, 'C2'), 4.68), dit: 'Le résultat attendu est 4,68. Vérifiez les parenthèses : `=B2*(1+E2)`.' }], joue: [['clic', c('C2')], ['texte', '=B2*(1+E2)'], ['touche', 'Enter']] },
    { cible: c('C2'), texte: 'Recopiez la formule jusqu’à **C7** avec la poignée.', astuce: 'Cliquez sur C2, puis tirez le petit carré vert.', verif: S => fm(S, 'C7'), joue: [['clic', c('C2')], ['etendre', '.poignee', c('C7')]] },
    { cible: c('C4'), texte: 'Regardez : dès la ligne 3, les prix n’ont pas augmenté ! Cliquez sur **C4** et lisez sa formule.', verif: S => active(S, 'C4'), astuce: 'Comparez avec la colonne B : 5,20 et 5,20.', joue: [['clic', c('C4')]] },
    { lire: true, cible: '.champ', texte: 'La formule regarde **E4**, une cellule vide. En descendant de deux lignes, Excel a aussi descendu l’adresse du taux. Pour le prix, c’est utile ; pour le taux, c’est faux.' },
    { cible: c('C2'), texte: 'Corrigeons la première formule. **Double-cliquez sur C2** pour la modifier.', astuce: 'La touche F2 fait la même chose.', verif: S => S.saisie?.r === 2 && S.saisie?.c === 3 || /\$E\$2/.test(fm(S, 'C2')), joue: [['double', c('C2')]] },
    { cible: '.edc', texte: 'Placez le curseur sur **E2** dans la formule, puis appuyez sur `F4`. Des dollars apparaissent : `$E$2`. L’adresse est bloquée.', astuce: 'Sur certains portables, il faut appuyer sur Fn et F4. Vous pouvez aussi taper les dollars.', verif: S => /\$E\$2/.test(enCours(S)) || /\$E\$2/.test(fm(S, 'C2')), erreurs: [{ si: S => /\$B/.test(enCours(S)), dit: 'C’est B2 qui a reçu un dollar. Appuyez encore sur `F4` pour l’enlever, puis placez le curseur sur E2.' }], joue: [['touche', 'ArrowLeft'], ['touche', 'F4']] },
    { cible: '.edc', texte: 'Validez avec `Entrée`.', astuce: 'Le résultat de C2 ne change pas : c’est normal, la différence se verra en dessous.', verif: S => /\$E\$2/.test(fm(S, 'C2')), joue: [['touche', 'Enter']] },
    { cible: c('C2'), texte: 'Recopiez de nouveau C2 jusqu’à **C7**. Cette fois, tous les prix augmentent.', astuce: 'La nouvelle recopie remplace les anciennes formules.', verif: S => [4.68, 4.16, 5.408, 7.904, 7.072, 9.256].every((n, i) => pres(v(S, 'C' + (i + 2)), n)), joue: [['clic', c('C2')], ['etendre', '.poignee', c('C7')]] },
    { cible: c('C4'), texte: 'Un client ne paie pas 5,408 €. Remplacez C2 par `=ARRONDI(B2*(1+$E$2);2)` : deux chiffres après la virgule.', astuce: 'Le point-virgule sépare le calcul et le nombre de décimales.', verif: S => /ARRONDI/.test(fm(S, 'C2')) && pres(v(S, 'C2'), 4.68), joue: [['clic', c('C2')], ['texte', '=ARRONDI(B2*(1+$E$2);2)'], ['touche', 'Enter']] },
    { cible: c('C2'), texte: 'Recopiez encore, mais plus vite : choisissez **C2** et **double-cliquez** sur la poignée.', astuce: 'Le double-clic recopie jusqu’à la fin du tableau voisin.', verif: S => pres(v(S, 'C4'), 5.41, .001) && pres(v(S, 'C7'), 9.26, .001), joue: [['clic', c('C2')], ['double', '.poignee']] },
    { cible: c('E2'), texte: 'Claire hésite : « Et avec 5 % ? » Changez **E2** en `5%` et regardez la colonne C.', astuce: 'Écrivez le signe % : sans lui, 5 peut vouloir dire 500 %.', verif: S => pres(v(S, 'E2'), .05, 1e-6) && pres(v(S, 'C4'), 5.46, .001), erreurs: [{ si: S => v(S, 'E2') >= 1, dit: 'E2 contient 500 %. Tapez `5%`.' }], joue: [['clic', c('E2')], ['texte', '5%'], ['touche', 'Enter']] }
  ],
  fin: 'Une seule cellule modifiée, six prix recalculés. Refaites-le sur un autre calcul très fréquent : la part de chaque client dans un total.',
  defi: {
    consigne: 'Claire : « Quelle **part du total** représente chaque client ? Mets la réponse en colonne C, en **pourcentage**, avec une seule formule recopiée. »',
    donnees: () => T('Client;Ventes HT (€);Part du total', ['Épicerie Lutz;1240;', 'Hôtel du Parc;860;', 'Bio Neudorf;1310;', 'Casa Verde;2690;', 'Té y Más;2410;', 'Herboristería Sol;2275;'], 'parts.xlsx', {}, { A8: { v: 'Total', g: true }, B8: { f: '=SOMME(B2:B7)', g: true } }),
    objectifs: [
      { t: 'La part de l’Épicerie Lutz est juste', aide: 'Le client divisé par le total.', verif: S => pres(v(S, 'C2'), 1240 / 10785, 1e-4) && fm(S, 'C2') },
      { t: 'La formule recopiée est juste partout', aide: 'Si vous voyez #DIV/0!, le total s’est décalé. Bloquez-le avec F4.', verif: S => [860, 1310, 2690, 2410, 2275].every((n, i) => pres(v(S, 'C' + (i + 3)), n / 10785, 1e-4)) },
      { t: 'Les parts s’affichent en pourcentage', aide: 'Bouton % de l’onglet Accueil.', verif: S => [2, 3, 4, 5, 6, 7].every(r => S.feuilles[0].cellules['C' + r]?.n === 'pct') }],
    bravo: 'La formule tient en une ligne : `=B2/$B$8`. Le client bouge, le total reste. Vous la réutiliserez dans presque tous vos tableaux.',
    joue: [['clic', c('C2')], ['texte', '=B2/$B$8'], ['touche', 'Enter'], ['clic', c('C2')], ['etendre', '.poignee', c('C7')], ['clic', '[data-a=format][data-v=pct0]']]
  }
};

// ----- 5. Nettoyer un export -----
const sale = 'CMD-1331;Épicerie Lutz;Tisane des Vosges;40;4,50|CMD-1332;Casa Verde;Verveine-menthe;60 boîtes;4,00|CMD-1333;Hôtel du Parc;Nuit calme;24;5,20|CMD-1334;Té y Más;Tisane des Vosges;80;4,50|CMD-1335;Bio Neudorf;Verveine-menthe;35 boîtes;4,00|CMD-1336;Casa Verde;Nuit calme;50;5,20|CMD-1332;Casa Verde;Verveine-menthe;60 boîtes;4,00|CMD-1337;Épicerie Lutz;Tisane des Vosges;30;4,50'.split('|');
const nets = (S, col, a = 2) => { const [n] = etendue(S.feuilles[0]); return plage(S, col, a, n).filter(x => x !== null); };
const t5 = {
  id: 'excel-nettoyer', titre: 'Remettre un export en ordre', minutes: 8, but: 'Séparer en colonnes, transformer du texte en nombres, enlever une ligne répétée.',
  donnees: () => T('Commande;Client;Produit;Quantité;Prix HT (€)', sale, 'export-avril.csv', { uneColonne: true }),
  etapes: [
    { cible: 'th[data-col=A]', texte: 'Voici un export, tel qu’il arrive souvent : tout est dans une colonne, avec des points-virgules. Cliquez sur la lettre **A** pour choisir la colonne.', astuce: 'Cliquez sur la lettre, pas sur la cellule A1.', verif: S => sel(S).r0 > 1e5 && sel(S).c === 1 || v(S, 'B1') !== null, joue: [['clic', 'th[data-col=A]']] },
    { cible: via('donnees', '[data-a=convertir]'), texte: 'Ouvrez l’onglet **Données**, puis cliquez sur **Convertir**.', astuce: 'Convertir est au milieu du ruban, dans « Outils de données ».', verif: (S, a) => dlg(a, 'Assistant Conversion') || v(S, 'B1') !== null, joue: [['clic', R('donnees')], ['clic', '[data-a=convertir]']] },
    { cible: '.dlg fieldset', texte: 'Vos données sont **délimitées** par un signe. Le choix est déjà bon : cliquez sur **Suivant**.', astuce: '« Largeur fixe » sert à de très vieux fichiers, alignés avec des espaces.', verif: (S, a) => dlg(a, 'Assistant Conversion - Étape 2') || v(S, 'B1') !== null, joue: [['clic', '.dlg [data-d=suiv]']] },
    { cible: '.seps', texte: 'Cochez **Point-virgule**. Dans l’aperçu, les colonnes se séparent.', astuce: 'Pas la virgule : elle couperait les prix en deux.', verif: (S, a) => a.querySelector('.dlg [data-sep=";"]')?.checked && !a.querySelector('.dlg [data-sep=","]')?.checked || v(S, 'B1') !== null, erreurs: [{ si: (S, a) => a.querySelector('.dlg [data-sep=","]')?.checked, dit: 'La virgule coupe 4,50 en 4 et 50. Décochez-la.' }], joue: [['cocher', '.dlg [data-sep=";"]']] },
    { cible: '.dlg footer', texte: 'L’aperçu est juste. Cliquez sur **Terminer**.', verif: S => v(S, 'B1') === 'Client' && v(S, 'E1') !== null, astuce: 'L’étape 3 sert surtout à choisir le format des dates.', joue: [['clic', '.dlg [data-d=fin]']] },
    { lire: true, cible: c('D3'), texte: 'Regardez la colonne D : deux quantités restent collées à gauche. « 60 boîtes » est du **texte** ; SOMME l’ignorerait sans vous prévenir.' },
    { cible: c('A1'), texte: 'La colonne A est encore choisie : Excel ne chercherait que dans cette colonne. Cliquez sur **une seule cellule**, par exemple A1.', astuce: 'Avec une seule cellule choisie, Excel cherche dans toute la feuille.', verif: S => sel(S).r === sel(S).r0 && sel(S).c === sel(S).c0, joue: [['clic', c('A1')]] },
    { cible: via('accueil', '[data-a=rechercher]'), texte: 'Supprimons le mot « boîtes » partout. Onglet **Accueil**, **Rechercher et sélectionner**, puis **Remplacer**.', astuce: 'Raccourci : Ctrl+H.', verif: (S, a) => dlg(a, 'Rechercher') && a.querySelector('.dlg [name=w]') || nets(S, 'D').every(x => typeof x === 'number'), joue: [['clic', R('accueil')], ['clic', '[data-a=rechercher]'], ['clic', '.menu [data-a=dlgremp]']] },
    { cible: '.dlg .cd', place: 'droite', texte: 'Rechercher : ` boîtes`, avec l’espace devant. Remplacer par : **rien**. Cliquez sur **Remplacer tout**.', astuce: 'Laissez vraiment la deuxième case vide.', verif: (S, a) => nets(S, 'D').every(x => typeof x === 'number'), erreurs: [{ si: S => nets(S, 'D').some(x => typeof x === 'string' && /^\d+ ?$/.test(x)), dit: 'Le nombre est encore du texte. Annulez avec `Ctrl+Z` et recherchez le mot avec l’espace qui le précède.' }], joue: [['taper', '.dlg [name=q]', ' boîtes'], ['clic', '.dlg [data-d=tous]'], ['clic', OK]] },
    { cible: via('donnees', '[data-a=doublons]'), texte: 'La commande CMD-1332 est là deux fois. Fermez les fenêtres ouvertes. Cliquez dans le tableau, puis **Données**, **Supprimer les doublons**.', astuce: 'Trois cellules et une croix rouge, à droite de Convertir.', verif: (S, a) => dlg(a, 'Supprimer les doublons') || nets(S, 'A').length === 7, joue: [['clic', c('A2')], ['clic', R('donnees')], ['clic', '[data-a=doublons]']] },
    { cible: '.dlg .choix', texte: 'Gardez **toutes** les colonnes cochées : une ligne n’est un doublon que si tout est identique. Cliquez sur **OK**, lisez le message d’Excel, puis fermez-le.', astuce: 'Avec la seule colonne Commande, on perdrait les commandes de deux produits.', verif: (S, a) => nets(S, 'A').length === 7 && !a.querySelector('.dlg'), joue: [['clic', OK], ['clic', OK]] }
  ],
  defi: {
    consigne: 'Claire : « Même travail sur ce fichier, s’il te plaît. Il me faut un tableau propre et le **total des boîtes en H1**. »',
    donnees: () => T('Commande;Client;Quantité;Prix HT (€)', ['CMD-1341;Bio Neudorf;45;4,50', 'CMD-1342;La Hoja;30 boîtes;4,00', 'CMD-1343;Casa Verde;60;5,20', 'CMD-1344;Épicerie Lutz;25 boîtes;4,50', 'CMD-1343;Casa Verde;60;5,20', 'CMD-1345;Té y Más;70;4,00', 'CMD-1346;Hôtel du Parc;20 boîtes;5,20'], 'export-mai.csv', { uneColonne: true }),
    objectifs: [
      { t: 'Une information par colonne', aide: 'Choisissez la colonne A, puis Données, Convertir.', verif: S => v(S, 'B1') === 'Client' && v(S, 'C1') === 'Quantité' && v(S, 'D2') !== null },
      { t: 'Toutes les quantités sont des nombres', aide: 'Accueil, Rechercher et sélectionner, Remplacer.', verif: S => { const l = nets(S, 'C'); return l.length > 5 && l.every(x => typeof x === 'number'); } },
      { t: 'La commande en double a disparu', aide: 'Données, Supprimer les doublons.', verif: S => { const l = nets(S, 'A'); return l.length === 6 && new Set(l).size === 6 && v(S, 'B2') !== null; } },
      { t: 'Le total des boîtes est en H1', aide: 'SOMME sur la colonne Quantité.', verif: S => v(S, 'H1') === 250 }],
    bravo: '250 boîtes. Dans le fichier d’origine, la somme aurait donné 235 : trois quantités oubliées et une commande comptée deux fois. Une erreur en cachait une autre.',
    joue: [['clic', 'th[data-col=A]'], ['clic', R('donnees')], ['clic', '[data-a=convertir]'], ['clic', '.dlg [data-d=suiv]'], ['cocher', '.dlg [data-sep=";"]'], ['clic', '.dlg [data-d=fin]'], ['clic', c('A2')], ['touche', 'Control+h'], ['taper', '.dlg [name=q]', ' boîtes'], ['clic', '.dlg [data-d=tous]'], ['clic', OK], ['clic', '[data-a=doublons]'], ['clic', OK], ['clic', OK], ['clic', c('H1')], ['texte', '=SOMME(C2:C7)'], ['touche', 'Enter']]
  }
};

// ----- Textes : nettoyer et assembler -----
const net = x => typeof x === 'string' && x === x.trim() && !/ {2}/.test(x);
const textes = {
  id: 'excel-textes', titre: 'Corriger et assembler des textes', minutes: 7, but: 'Enlever les espaces invisibles, corriger les majuscules, réunir deux cellules.',
  donnees: () => T('Prénom;Nom;Ville;Prénom propre;Nom propre;Contact', [' Lucia;FERRER;Barcelone;;;', 'Andrés ;ORTIZ;Valence;;;', 'Carmen;  ROMERO;Séville;;;', ' Sophie ;LUTZ;Strasbourg;;;', 'Marc;KLEIN ;Strasbourg;;;'], 'contacts.xlsx', { largeurs: { A: 76, B: 84, C: 84, D: 108, E: 96, F: 130 } }),
  etapes: [
    { lire: true, cible: c('A2'), texte: 'Un nom suivi d’un espace **invisible** semble correct. Mais pour Excel, « Casa Verde  » et « Casa Verde » sont deux clients : recherches et totaux seront faux. Quelques fonctions corrigent cela.' },
    { cible: c('D2'), texte: 'En **D2**, tapez `=SUPPRESPACE(A2)`, puis `Entrée`. Elle enlève les espaces au début, à la fin et en double.', astuce: 'Elle garde l’espace simple entre deux mots.', verif: S => v(S, 'D2') === 'Lucia' && fm(S, 'D2'), joue: [['clic', c('D2')], ['texte', '=SUPPRESPACE(A2)'], ['touche', 'Enter']] },
    { cible: c('E2'), texte: 'Le nom est en majuscules et peut aussi contenir des espaces. En **E2**, tapez `=NOMPROPRE(SUPPRESPACE(B2))`, puis `Entrée`.', astuce: 'Excel commence par la fonction intérieure : il enlève les espaces, puis met une majuscule au début.', verif: S => v(S, 'E2') === 'Ferrer' && /SUPPRESPACE/.test(fm(S, 'E2')), erreurs: [{ si: S => v(S, 'E2') === 'Ferrer' && !/SUPPRESPACE/.test(fm(S, 'E2')), dit: 'Ajoutez SUPPRESPACE : d’autres lignes ont des espaces.' }], joue: [['clic', c('E2')], ['texte', '=NOMPROPRE(SUPPRESPACE(B2))'], ['touche', 'Enter']] },
    { cible: c('F2'), texte: 'Assemblons les deux. En **F2**, tapez `=D2&" "&E2`, puis `Entrée`. Le signe **&** colle les textes ; `" "` ajoute l’espace entre eux.', astuce: 'La touche & est celle du 1, sans Maj, sur un clavier français.', verif: S => v(S, 'F2') === 'Lucia Ferrer' && fm(S, 'F2'), erreurs: [{ si: S => v(S, 'F2') === 'LuciaFerrer', dit: 'Il manque l’espace entre les deux : `&" "&`.' }], joue: [['clic', c('F2')], ['texte', '=D2&" "&E2'], ['touche', 'Enter']] },
    { cible: c('D2'), texte: 'Choisissez **D2 à F2**, puis tirez la poignée jusqu’à la ligne **6**. Les trois formules descendent ensemble.', astuce: 'Glissez de D2 à F2, relâchez, puis prenez le petit carré vert.', verif: S => v(S, 'F4') === 'Carmen Romero' && v(S, 'F6') === 'Marc Klein', joue: [['etendre', c('D2'), c('F2')], ['etendre', '.poignee', c('F6')]] },
    { lire: true, cible: c('F2'), texte: 'La colonne F dépend des autres : si vous supprimez A ou B, elle affichera une erreur. Avant d’envoyer la liste, il faut garder les **résultats**, sans les formules.' },
    { cible: c('F2'), texte: 'Choisissez **F2 à F6**, puis copiez avec `Ctrl+C`. Des pointillés entourent la plage.', astuce: 'Vous pouvez aussi cliquer sur le bouton Copier, à gauche de l’onglet Accueil.', verif: (S, a) => a.querySelector(c('F2') + '.c') && a.querySelector(c('F6') + '.c') || (v(S, 'F2') === 'Lucia Ferrer' && !fm(S, 'F2')), joue: [['etendre', c('F2'), c('F6')], ['touche', 'Control+c']] },
    { cible: c('F2'), texte: 'Sans rien choisir d’autre, clic **droit** sur **F2**, puis l’icône **Valeurs** (123) dans « Options de collage ».', astuce: 'On colle au même endroit : le résultat remplace la formule.', verif: S => ['F2', 'F4', 'F6'].every(a => !fm(S, a)) && v(S, 'F6') === 'Marc Klein', joue: [['droit', c('F2')], ['clic', '.collage [data-v=valeurs]']] },
    { cible: 'th[data-col=D]', texte: 'Les colonnes D et E ont fini leur travail. Clic **droit** sur la lettre **D**, puis **Supprimer**. La colonne Contact ne bouge plus.', astuce: 'Si une erreur apparaît, annulez avec Ctrl+Z : les valeurs n’ont pas été collées.', verif: S => !ligne(S, 'D', /propre/i) || v(S, 'D1') === 'Nom propre', joue: [['droit', 'th[data-col=D]'], ['clic', '.menu [data-a=supCol]']] }
  ],
  defi: {
    consigne: 'Claire : « Pour les étiquettes du salon, il me faut une colonne D avec l’enseigne et la ville, comme ceci : **Casa Verde (Barcelone)**. Pas d’espace en trop, et **sans formule** à la fin : je copie tout dans Word. »',
    donnees: () => T('Code;Enseigne;Ville;Étiquette', ['C-01; Casa Verde;Barcelone;', 'C-02;Té y Más ;Valence;', 'C-03;Herboristería  Sol;Séville;', 'C-04; La Hoja ;Madrid;'], 'etiquettes.xlsx', { largeurs: { B: 140, D: 210 } }),
    objectifs: [
      { t: 'La première étiquette est exactement « Casa Verde (Barcelone) »', aide: 'Assemblez avec & : l’enseigne nettoyée, " (", la ville, ")".', verif: S => v(S, 'D2') === 'Casa Verde (Barcelone)' },
      { t: 'Les quatre étiquettes sont propres', aide: 'SUPPRESPACE enlève aussi l’espace en double au milieu.', verif: S => ['Té y Más (Valence)', 'Herboristería Sol (Séville)', 'La Hoja (Madrid)'].every((x, i) => v(S, 'D' + (i + 3)) === x) && [2, 3, 4, 5].every(r => net(v(S, 'D' + r))) },
      { t: 'La colonne D contient des valeurs, plus de formules', aide: 'Copiez D2 à D5, puis clic droit et Valeurs.', verif: S => [2, 3, 4, 5].every(r => typeof v(S, 'D' + r) === 'string' && !fm(S, 'D' + r)) }],
    bravo: 'Nettoyer, assembler, coller les valeurs : ces trois gestes servent pour les étiquettes, les libellés de facture et les listes à importer.',
    joue: [['clic', c('D2')], ['texte', '=SUPPRESPACE(B2)&" ("&C2&")"'], ['touche', 'Enter'], ['clic', c('D2')], ['etendre', '.poignee', c('D5')], ['touche', 'Control+c'], ['droit', c('D2')], ['clic', '.collage [data-v=valeurs]']]
  }
};

// ----- 6. SI, NB.SI, SOMME.SI -----
const lot = LIVRAISONS[1].filter((_, i) => [0, 1, 5, 6, 9, 10, 13, 14, 16, 23, 26, 27].includes(i)), etiquettes = { L1: { v: 'Questions de Claire', g: true } };
const suivi = (rempli) => { const D = depuisTable([...LIVRAISONS[0], 'Port (€)', 'Statut'], lot.map(l => [...l, '', '']), 'suivi-livraisons.xlsx'), F = D.feuilles[0]; if (rempli) for (let r = 2; r <= 13; r++) { F.cellules['I' + r] = { f: `=SI(G${r}>=50;0;12)` }; F.cellules['J' + r] = { f: `=SI(F${r}="";"En attente";SI(F${r}>E${r};"En retard";"À l’heure"))` }; } if (rempli) Object.assign(F.cellules, etiquettes, { L2: { v: 'Commandes avec Rapidis' }, L3: { v: 'Commandes en retard' }, L4: { v: 'Montant en retard (€)' }, L5: { v: 'Commandes dès 50 boîtes' }, L6: { v: 'Retards chez Pyrénéa' } }); Object.assign(F.largeurs, { C: 62, D: 96, E: 82, F: 82, G: 58, H: 112, I: 66, J: 84, K: 18, L: 172, M: 78 }); return D; };
const statut = x => /retard/i.test(x) ? 'r' : /attente/i.test(x) ? 'a' : /heure/i.test(x) ? 'h' : '?', statuts = S => plage(S, 'J', 2, 13).map(x => statut(String(x))).join('');
const t6 = {
  id: 'excel-si', titre: 'Décider avec SI', minutes: 8, but: 'Faire écrire à Excel une réponse différente selon le cas.', donnees: () => suivi(false),
  etapes: [
    { lire: true, cible: c('G2'), texte: 'Règle de la maison : port offert dès 50 boîtes, 12 € sinon. **SI** applique une règle ligne par ligne : un test, le résultat si c’est vrai, le résultat si c’est faux.' },
    { cible: c('I2'), texte: 'En **I2**, tapez `=SI(`. La bulle montre les trois parties à remplir.', astuce: 'La partie en gras est celle que vous êtes en train d’écrire.', verif: S => /^=SI\($/.test(enCours(S)) || /^=SI\(G2/.test(fm(S, 'I2')), joue: [['clic', c('I2')], ['texte', '=SI(']] },
    { cible: c('G2'), texte: 'Cliquez sur **G2**, puis tapez la suite : `>=50;0;12)` et `Entrée`. On lit : « Si G2 vaut 50 ou plus, 0, sinon 12 ».', astuce: 'Le point-virgule sépare les parties. Avec > au lieu de >=, une commande de 50 boîtes paierait.', verif: S => v(S, 'I2') === 12 && fm(S, 'I2'), erreurs: [{ si: S => v(S, 'I2') === 0, dit: 'G2 vaut 40 : le port devrait être 12. Avez-vous inversé les deux résultats ?' }], joue: [['clic', c('G2')], ['texte', '>=50;0;12)'], ['touche', 'Enter']] },
    { cible: c('I2'), texte: 'Recopiez jusqu’à **I13** : choisissez I2 et double-cliquez sur la poignée. Vérifiez la ligne 8 : 50 boîtes, port 0.', verif: S => plage(S, 'I', 2, 13).every((x, i) => x === (v(S, 'G' + (i + 2)) >= 50 ? 0 : 12)), astuce: 'La poignée est le petit carré vert de la cellule.', joue: [['clic', c('I2')], ['double', '.poignee']] },
    { cible: c('F12'), lire: true, texte: 'Passons au statut. Deux commandes n’ont **pas de date de livraison** : elles ne sont ni en retard, ni à l’heure. Il faut donc trois réponses, et deux SI l’un dans l’autre.' },
    { cible: c('J2'), texte: 'En **J2** : `=SI(F2="";"En attente";SI(F2>E2;"En retard";"À l’heure"))`. Les guillemets vides veulent dire « cellule vide ».', astuce: 'Lisez à voix haute : si F2 est vide, En attente ; sinon, si F2 est après E2, En retard ; sinon, À l’heure.', verif: S => statut(String(v(S, 'J2'))) === 'h' && (fm(S, 'J2').match(/SI\(/g) || []).length >= 2, erreurs: [{ si: S => v(S, 'J2') instanceof Err, dit: 'Un texte sans guillemets donne `#NOM?`. Mettez "En retard" entre guillemets droits.' }, { si: S => fm(S, 'J2') && statut(String(v(S, 'J2'))) !== 'h', dit: 'La commande de la ligne 2 est arrivée le jour prévu : elle doit être à l’heure. Vérifiez le sens du signe >.' }], joue: [['clic', c('J2')], ['texte', '=SI(F2="";"En attente";SI(F2>E2;"En retard";"À l’heure"))'], ['touche', 'Enter']] },
    { cible: c('J2'), texte: 'Recopiez jusqu’à **J13**. Les deux dernières lignes doivent afficher « En attente ».', verif: S => statuts(S) === 'hhrhrrhrhraa', astuce: 'Choisissez J2 et double-cliquez sur la poignée.', joue: [['clic', c('J2')], ['double', '.poignee']] }
  ],
  defi: {
    consigne: 'Paul, comptable : « Colonne E, écris **Relancer** si la facture est « À payer » et si elle a **plus de 30 jours** de retard, **Attendre** si elle est « À payer » sans dépasser 30 jours, et **Rien** si elle est payée. »',
    donnees: () => T('Facture;Statut;Jours de retard;Montant (€);Action', ['FAC-2104;À payer;52;412,72;', 'FAC-2105;Payée;0;360,00;', 'FAC-2108;À payer;41;227,88;', 'FAC-2110;Payée;36;84,40;', 'FAC-2111;À payer;34;316,50;', 'FAC-2115;À payer;20;516,00;', 'FAC-2117;À payer;30;274,30;', 'FAC-2118;Payée;0;164,58;'], 'relances.xlsx', { largeurs: { E: 90 } }),
    objectifs: [
      { t: 'Les factures à relancer sont les bonnes', aide: 'Deux SI l’un dans l’autre. 30 jours pile n’est pas « plus de 30 ».', verif: S => plage(S, 'E', 2, 9).map(x => sf(x).startsWith('relancer') ? 1 : 0).join('') === '10101000' && fm(S, 'E2') },
      { t: 'Les autres lignes disent Attendre ou Rien', aide: 'Commencez par la facture payée : =SI(B2="Payée";"Rien";…', verif: S => plage(S, 'E', 2, 9).map(x => sf(x)[0]).join('') === 'rrrrraar' && plage(S, 'E', 2, 9).filter(x => sf(x) === 'rien').length === 3 }],
    bravo: 'Trois relances. La facture FAC-2110 a 36 jours, mais elle est payée : c’est pour cela que l’ordre des tests compte.',
    joue: [['clic', c('E2')], ['texte', '=SI(B2="Payée";"Rien";SI(C2>30;"Relancer";"Attendre"))'], ['touche', 'Enter'], ['clic', c('E2')], ['double', '.poignee']]
  }
};

// ----- Compter et additionner sous condition -----
const compter = {
  id: 'excel-compter', titre: 'Compter et additionner sous condition', minutes: 8, but: 'Répondre à « combien ? » et « pour quel montant ? » avec NB.SI et SOMME.SI.', donnees: () => suivi(true),
  etapes: [
    { lire: true, cible: c('L1'), texte: 'Claire pose toujours la même sorte de question : « Combien de… ? » On pourrait filtrer et lire en bas. Mais une **formule** reste dans la feuille et se met à jour avec les données.' },
    { cible: c('M2'), texte: '**NB.SI** compte les cellules qui remplissent une condition. En **M2**, tapez `=NB.SI(`. La bulle demande une plage, puis un critère.', astuce: 'NB.SI, avec un point : « nombre, si… ».', verif: S => /^=NB\.SI\(/.test(enCours(S)) || /NB\.SI/.test(fm(S, 'M2')), joue: [['clic', c('M2')], ['texte', '=NB.SI(']] },
    { cible: c('D2'), texte: 'Où chercher ? Glissez de **D2** à **D13**, les transporteurs. Quoi ? Tapez `;"Rapidis")`, puis `Entrée`.', astuce: 'Un texte est toujours entre guillemets droits.', verif: S => v(S, 'M2') === 3 && fm(S, 'M2'), erreurs: [{ si: S => v(S, 'M2') === 0, dit: 'Zéro ? Vérifiez l’orthographe de Rapidis et la colonne : D.' }], joue: [['etendre', c('D2'), c('D13')], ['texte', ';"Rapidis")'], ['touche', 'Enter']] },
    { cible: c('M3'), texte: 'Combien de retards ? En **M3**, tapez `=NB.SI(J2:J13;"En retard")`, puis `Entrée`. On compte dans la colonne que SI a remplie.', verif: S => v(S, 'M3') === 5 && fm(S, 'M3'), astuce: 'Le texte doit être exactement celui de la colonne Statut.', joue: [['clic', c('M3')], ['texte', '=NB.SI(J2:J13;"En retard")'], ['touche', 'Enter']] },
    { cible: c('M4'), texte: 'Pour quel montant ? **SOMME.SI** ne compte pas les lignes, elle additionne une autre colonne. En **M4** : `=SOMME.SI(J2:J13;"En retard";H2:H13)`.', astuce: 'Où chercher ; quoi ; ce qu’on additionne. Les deux plages ont la même hauteur.', verif: S => pres(v(S, 'M4'), 1460.8) && fm(S, 'M4'), joue: [['clic', c('M4')], ['texte', '=SOMME.SI(J2:J13;"En retard";H2:H13)'], ['touche', 'Enter']] },
    { cible: c('M5'), texte: 'Le critère peut être une comparaison. Combien de commandes de 50 boîtes ou plus ? En **M5** : `=NB.SI(G2:G13;">=50")`.', astuce: 'Le signe et le nombre sont ensemble, entre guillemets.', verif: S => fm(S, 'M5') && v(S, 'M5') === plage(S, 'G', 2, 13).filter(x => x >= 50).length, joue: [['clic', c('M5')], ['texte', '=NB.SI(G2:G13;">=50")'], ['touche', 'Enter']] },
    { cible: c('M6'), texte: 'Deux conditions à la fois : **NB.SI.ENS**. En **M6** : `=NB.SI.ENS(D2:D13;"Pyrénéa";J2:J13;"En retard")`.', astuce: 'Après chaque plage, son critère. Vous pouvez en ajouter autant que nécessaire.', verif: S => v(S, 'M6') === 3 && fm(S, 'M6'), joue: [['clic', c('M6')], ['texte', '=NB.SI.ENS(D2:D13;"Pyrénéa";J2:J13;"En retard")'], ['touche', 'Enter']] },
    { cible: c('F12'), texte: 'Casa Verde vient d’être livrée, avec quatre jours de retard. En **F12**, tapez `05/04/2027`, puis `Entrée`. Regardez la colonne M : tous les chiffres suivent.', astuce: 'La date prévue était le 1er avril. M3 passe de 5 à 6.', verif: S => v(S, 'M3') === 6, joue: [['clic', c('F12')], ['texte', '05/04/2027'], ['touche', 'Enter']] }
  ],
  defi: {
    consigne: 'Paul : « Ma réunion est dans un quart d’heure. En **H1**, le **nombre** de factures à relancer. En **H2**, leur **montant**. En **H3**, combien de factures **dépassent 300 €**, tous statuts confondus. Avec des formules : je mets la liste à jour tous les jours. »',
    donnees: () => T('Facture;Statut;Jours de retard;Montant (€);Action', ['FAC-2104;À payer;52;412,72;Relancer', 'FAC-2105;Payée;0;360,00;Rien', 'FAC-2108;À payer;41;227,88;Relancer', 'FAC-2110;Payée;36;84,40;Rien', 'FAC-2111;À payer;34;316,50;Relancer', 'FAC-2115;À payer;20;516,00;Attendre', 'FAC-2117;À payer;30;274,30;Attendre', 'FAC-2118;Payée;0;164,58;Rien'], 'relances.xlsx', { largeurs: { E: 90, G: 180 } }, { G1: 'Factures à relancer', G2: 'Montant à relancer (€)', G3: 'Factures de plus de 300 €' }),
    objectifs: [
      { t: 'H1 : le nombre de relances', aide: 'NB.SI sur la colonne Action.', verif: S => v(S, 'H1') === 3 && fm(S, 'H1') },
      { t: 'H2 : leur montant', aide: 'SOMME.SI : la colonne E, le mot, puis la colonne D.', verif: S => pres(v(S, 'H2'), 957.1) && fm(S, 'H2') },
      { t: 'H3 : le nombre de factures de plus de 300 €', aide: 'Le critère entier est entre guillemets : ">300".', verif: S => v(S, 'H3') === 4 && fm(S, 'H3') }],
    bravo: 'Trois relances pour 957,10 €, et quatre factures de plus de 300 €. NB.SI compte des lignes, SOMME.SI additionne : le premier mot de la question vous dit laquelle choisir.',
    joue: [['clic', c('H1')], ['texte', '=NB.SI(E2:E9;"Relancer")'], ['touche', 'Enter'], ['texte', '=SOMME.SI(E2:E9;"Relancer";D2:D9)'], ['touche', 'Enter'], ['texte', '=NB.SI(D2:D9;">300")'], ['touche', 'Enter']]
  }
};

// ----- 7. RECHERCHEV et RECHERCHEX -----
const TARIF = ['NC020;Nuit calme, boîte de 20;5,20', 'NC100;Nuit calme, vrac 100 g;8,90', 'TV020;Tisane des Vosges, boîte de 20;4,50', 'TV100;Tisane des Vosges, vrac 100 g;7,60', 'VM020;Verveine-menthe, boîte de 20;4,00', 'VM100;Verveine-menthe, vrac 100 g;6,80', 'VM500;Verveine-menthe, vrac 500 g;29,50'];
const avecTarif = (tete, l, milieu, f, plus) => T(`${tete};;Code tarif;Désignation;Prix HT (€)`, l.map((x, i) => `${x};${milieu};${TARIF[i] || ';;'}`), f, plus);
const t7 = {
  id: 'excel-recherche', titre: 'Aller chercher un prix avec RECHERCHEV', minutes: 9, but: 'Relier une liste de commandes à un tarif, et comprendre #N/A.',
  donnees: () => avecTarif('Commande;Client;Code;Quantité;Prix (€);Montant (€)', ['CMD-1361;Épicerie Lutz;TV020;40', 'CMD-1362;Casa Verde;VM020;72', 'CMD-1363;Hôtel du Parc;NC020;24', 'CMD-1364;Té y Más;TV100;30', 'CMD-1365;Herboristería Sol;VM500;6', 'CMD-1366;Bio Neudorf;NC100;18', 'CMD-1367;La Hoja;NC250;12', 'CMD-1368;Casa Verde;NC020;60'], ';;', 'commandes-codes.xlsx', { largeurs: { E: 78, F: 92, G: 24, I: 200 } }, Object.fromEntries([2, 3, 4, 5, 6, 7, 8, 9].map(r => ['F' + r, { f: `=D${r}*E${r}`, n: 'nb', d: 2 }]))),
  etapes: [
    { lire: true, cible: c('H1'), texte: 'À gauche, des commandes avec un code, sans prix : les montants restent à zéro. À droite, le tarif. **RECHERCHEV** lit le code, le trouve dans le tarif et rapporte le prix.' },
    { cible: c('E2'), texte: 'En **E2**, tapez `=RECHERCHEV(` puis cliquez sur **C2**, le code cherché.', astuce: 'Dès « =RECH », la liste propose la fonction. Tabulation la complète.', verif: S => /^=RECHERCHEV\(C2/.test(enCours(S)) || /RECHERCHEV\(C2/.test(fm(S, 'E2')), joue: [['clic', c('E2')], ['texte', '=RECHERCHEV('], ['clic', c('C2')]] },
    { cible: c('H2'), texte: 'Tapez `;` puis choisissez le tarif entier, de **H2** à **J8**. Le code doit être dans la première colonne de cette plage.', astuce: 'Glissez de H2 à J8, sans les titres.', verif: S => /\(C2;\$?H\$?2:\$?J\$?8/.test(enCours(S)) || /H\$?2:\$?J\$?8/.test(fm(S, 'E2')), joue: [['texte', ';'], ['etendre', c('H2'), c('J8')]] },
    { cible: '.edc', texte: 'Le tarif ne doit pas bouger quand on recopie : appuyez sur `F4`. Les dollars apparaissent.', astuce: 'Sans F4, tapez les dollars : $H$2:$J$8.', verif: S => /\$H\$2:\$J\$8/.test(enCours(S)) || /\$H\$2:\$J\$8/.test(fm(S, 'E2')), joue: [['touche', 'F4']] },
    { cible: '.edc', texte: 'Tapez `;3;`. Le prix est dans la **3e colonne** de la plage. Excel demande maintenant quel type de correspondance vous voulez.', astuce: 'On compte à partir de H : 1 le code, 2 le nom, 3 le prix.', verif: S => /;3;/.test(enCours(S)) || /;3;/.test(fm(S, 'E2')), joue: [['texte', ';3;']] },
    { cible: '.edc', texte: 'Tapez `FAUX)` et `Entrée`. FAUX veut dire : le code **exact**, ou rien.', astuce: 'Si vous l’oubliez, Excel accepte un code proche et peut donner un faux prix, sans rien signaler.', verif: S => pres(v(S, 'E2'), 4.5) && /(FAUX|;0)\)$/.test(fm(S, 'E2')), erreurs: [{ si: S => fm(S, 'E2') && !/(FAUX|;0?)\)$/.test(fm(S, 'E2')), dit: 'Il manque FAUX à la fin. Double-cliquez sur E2 et complétez.' }], joue: [['texte', 'FAUX)'], ['touche', 'Enter']] },
    { cible: c('E2'), texte: 'Recopiez jusqu’à **E9**. Pour ce geste, choisissez E2 et tirez la poignée.', verif: S => pres(v(S, 'E9'), 5.2) && pres(v(S, 'E6'), 29.5), astuce: 'Le tarif s’arrête en ligne 8, mais il y a huit commandes.', joue: [['clic', c('E2')], ['etendre', '.poignee', c('E9')]] },
    { cible: c('E8'), texte: 'Cliquez sur **E8**. `#N/A` veut dire « je n’ai pas trouvé ce code ». NC250 manque dans le tarif : c’est une information, pas une panne. Le montant, à côté, ne peut pas être calculé non plus.', verif: S => active(S, 'E8'), astuce: 'Ne remplacez jamais #N/A par 0 : la commande semblerait gratuite.', joue: [['clic', c('E8')]] },
    { cible: c('E2'), texte: 'Il existe plus simple dans les versions récentes. Remplacez E2 par `=RECHERCHEX(C2;$H$2:$H$8;$J$2:$J$8;"Code inconnu")`.', astuce: 'Ce que je cherche ; où ; ce que je rapporte ; quoi écrire si rien n’est trouvé. Pas de FAUX, pas de numéro de colonne.', verif: S => /RECHERCHEX/.test(fm(S, 'E2')) && pres(v(S, 'E2'), 4.5), joue: [['clic', c('E2')], ['texte', '=RECHERCHEX(C2;$H$2:$H$8;$J$2:$J$8;"Code inconnu")'], ['touche', 'Enter']] },
    { lire: true, cible: c('E2'), texte: 'Même prix. En entreprise, vous lirez surtout **RECHERCHEV**, car beaucoup de fichiers sont anciens et Excel 2019 ne connaît pas RECHERCHEX. Sachez reconnaître les deux.' }
  ],
  defi: {
    consigne: 'Inès : « Il me faut le **nom du produit** en colonne D et le **poids total** en colonne E. Le tableau des poids est à droite. Et dis-moi en **K1** quel code n’existe pas. »',
    donnees: () => T('Commande;Code;Quantité;Produit;Poids total (kg);;Code;Désignation;Poids (kg)', ['CMD-1371;NC020;50;;;;NC020;Nuit calme, boîte;0,06', 'CMD-1372;VM500;8;;;;TV020;Tisane des Vosges, boîte;0,07', 'CMD-1373;TV020;40;;;;TV100;Tisane des Vosges, vrac;0,12', 'CMD-1374;TV200;10;;;;VM020;Verveine-menthe, boîte;0,05', 'CMD-1375;VM020;100;;;;VM500;Verveine-menthe, vrac;0,55', 'CMD-1376;TV100;25;;;;;;'], 'poids.xlsx', { largeurs: { D: 170, F: 24, H: 170, I: 80 } }),
    objectifs: [
      { t: 'Le nom du produit est rapporté sur chaque ligne', aide: 'RECHERCHEV, colonne 2, avec FAUX et des dollars autour du tableau.', verif: S => [['D2', /nuit/i], ['D3', /verveine.*vrac/i], ['D4', /vosges, bo/i], ['D6', /verveine.*bo/i], ['D7', /vosges, vrac/i]].every(([a, x]) => x.test(String(v(S, a))) && fm(S, a)) },
      { t: 'Le poids total est juste', aide: 'La quantité multipliée par le poids rapporté du tableau.', verif: S => [['E2', 3], ['E3', 4.4], ['E4', 2.8], ['E6', 5], ['E7', 3]].every(([a, x]) => pres(v(S, a), x)) },
      { t: 'Le code inconnu ne reçoit pas un faux nom', aide: 'Une erreur #N/A ou un message, mais pas un produit.', verif: S => fm(S, 'D5') && !/nuit|vosges|verveine/i.test(String(v(S, 'D5'))) },
      { t: 'Le code qui n’existe pas est écrit en K1', aide: 'C’est la ligne qui affiche une erreur.', verif: S => /tv200/i.test(String(v(S, 'K1'))) }],
    bravo: 'Vous avez relié deux tableaux, et repéré le code TV200 avant l’expédition. Prévenez Karim : lui seul sait ce que le client voulait.',
    joue: [['clic', c('D2')], ['texte', '=RECHERCHEV(B2;$G$2:$I$6;2;FAUX)'], ['touche', 'Enter'], ['clic', c('D2')], ['double', '.poignee'], ['clic', c('E2')], ['texte', '=C2*RECHERCHEV(B2;$G$2:$I$6;3;FAUX)'], ['touche', 'Enter'], ['clic', c('E2')], ['double', '.poignee'], ['clic', c('K1')], ['texte', 'TV200'], ['touche', 'Enter']]
  }
};

// ----- Lire et réparer les erreurs -----
const err = (S, a, t) => v(S, a) instanceof Err && (!t || v(S, a).t === t);
const erreurs = {
  id: 'excel-erreurs', titre: 'Lire et réparer les erreurs', minutes: 8, but: 'Comprendre chaque message d’erreur, trouver la cause, et répondre proprement avec SIERREUR.',
  donnees: () => { const D = T('Client;An dernier (€);Cette année (€);Évolution;Boîtes;Prix HT (€);Montant (€)', ['Épicerie Lutz;1180,00;1240,00;;40;4,50;', 'Casa Verde;1720,00;2690,00;;60 boîtes;4,00;', 'Maison Garance;0,00;390,00;;25;5,20;', 'Hôtel du Parc;940,00;860,00;;24;5,20;'], 'fichier-casse.xlsx', { largeurs: { A: 120, B: 104, C: 34, D: 82, E: 76, F: 92, G: 96 } }), F = D.feuilles[0].cellules; for (let r = 2; r <= 5; r++) { F['D' + r] = { f: `=(C${r}-B${r})/B${r}`, n: 'pct', d: 1 }; F['G' + r] = { f: `=E${r}*F${r}`, n: 'nb', d: 2 }; } F.F7 = { v: 'Total HT', g: true }; F.G7 = { f: '=SOMM(G2:G5)', n: 'nb', d: 2 }; F.F8 = { v: 'Total TTC', g: true }; F.G8 = { f: '=#REF!*1,055', n: 'nb', d: 2 }; return D; },
  etapes: [
    { lire: true, cible: c('G7'), texte: 'Ce fichier semble cassé. En réalité, chaque message dit **quelle sorte** de problème chercher. On ne panique pas, on lit, et on corrige la cause, pas l’affichage.' },
    { cible: 'th[data-col=C]', texte: '`####` n’est pas une erreur : la colonne est trop étroite. Double-cliquez sur le trait entre **C** et **D**.', astuce: 'Le geste appris pour présenter un tableau.', verif: S => S.feuilles[0].largeurs.C >= 60, joue: [['double', 'th[data-col=C] .rc']] },
    { cible: c('E3'), texte: '`#VALEUR!` en G3 : Excel ne peut pas multiplier un **texte**. Cliquez sur **E3** et remplacez « 60 boîtes » par `60`.', astuce: 'La cause n’est pas dans la cellule qui affiche l’erreur, mais dans une cellule qu’elle utilise.', verif: S => v(S, 'E3') === 60 && pres(v(S, 'G3'), 240), joue: [['clic', c('E3')], ['texte', '60'], ['touche', 'Enter']] },
    { cible: c('G7'), texte: '`#NOM?` : Excel ne connaît pas ce mot. Cliquez sur **G7** et lisez : la fonction est mal écrite. Tapez `=SOMME(G2:G5)`, puis `Entrée`.', astuce: 'Autre cause fréquente de #NOM? : un texte sans guillemets.', verif: S => pres(v(S, 'G7'), 674.8) && fm(S, 'G7'), joue: [['clic', c('G7')], ['texte', '=SOMME(G2:G5)'], ['touche', 'Enter']] },
    { cible: c('G8'), texte: '`#REF!` : la formule utilisait une cellule qui a été **supprimée**. L’adresse est perdue, il faut la réécrire. En **G8**, tapez `=G7*1,055`, puis `Entrée`.', astuce: 'Si vous venez de supprimer une ligne ou une colonne, Ctrl+Z répare tout d’un coup.', verif: S => pres(v(S, 'G8'), 674.8 * 1.055) && fm(S, 'G8'), joue: [['clic', c('G8')], ['texte', '=G7*1,055'], ['touche', 'Enter']] },
    { lire: true, cible: c('D4'), texte: '`#DIV/0!` : une division par zéro. Maison Garance n’a rien acheté l’an dernier : c’est un nouveau client. Rien à corriger ici, le calcul n’existe pas. Il faut donc **prévoir** ce cas.' },
    { cible: c('D2'), texte: '**SIERREUR** dit : « Calcule ; si c’est impossible, écris ceci. » En **D2**, tapez `=SIERREUR((C2-B2)/B2;"nouveau")`, puis `Entrée`.', astuce: 'Attention aux parenthèses : une paire pour la soustraction, une paire pour SIERREUR.', verif: S => /SIERREUR/.test(fm(S, 'D2')) && pres(v(S, 'D2'), 60 / 1180, 1e-6), joue: [['clic', c('D2')], ['texte', '=SIERREUR((C2-B2)/B2;"nouveau")'], ['touche', 'Enter']] },
    { cible: c('D2'), texte: 'Recopiez jusqu’à **D5**. Seule la ligne 4 affiche « nouveau ».', astuce: 'Choisissez D2 et tirez la poignée.', verif: S => typeof v(S, 'D4') === 'string' && typeof v(S, 'D5') === 'number' && /SIERREUR/.test(fm(S, 'D5')), joue: [['clic', c('D2')], ['etendre', '.poignee', c('D5')]] },
    { lire: true, cible: c('D4'), texte: 'Utilisez SIERREUR quand vous **connaissez** la cause. Et n’écrivez jamais `0` à la place : un prix à zéro ou une évolution à 0 % serait un mensonge.' }
  ],
  defi: {
    consigne: 'Inès : « Mon tableau de commandes ne marche plus ! Répare-le : le **total en F8** doit s’afficher. Pour le code inconnu, écris **À vérifier** dans la colonne Prix, et surtout pas zéro. »',
    donnees: () => { const D = T('Commande;Code;Boîtes;Prix HT (€);;Montant (€);;Code tarif;Prix HT (€)', ['CMD-1381;TV020;40;;;;;NC020;5,20', 'CMD-1382;NC020;30 btes;;;;;TV020;4,50', 'CMD-1383;VM999;12;;;;;VM020;4,00', 'CMD-1384;VM020;50;;;;;;'], 'commandes-ines.xlsx', { largeurs: { D: 96, E: 20, F: 98, G: 20 } }), F = D.feuilles[0].cellules; for (let r = 2; r <= 5; r++) { F['D' + r] = { f: `=RECHERCHEV(B${r};$H$2:$I$4;2;FAUX)`, n: 'nb', d: 2 }; F['F' + r] = { f: `=SIERREUR(C${r}*D${r};"")`, n: 'nb', d: 2 }; } F.F3 = { f: '=C3*D3', n: 'nb', d: 2 }; F.D8 = { v: 'Total', g: true }; F.F8 = { f: '=SOM(F2:F5)', n: 'nb', d: 2 }; return D; },
    objectifs: [
      { t: 'La ligne CMD-1382 se calcule', aide: '#VALEUR! : cherchez un texte à la place d’un nombre.', verif: S => pres(v(S, 'F3'), 156) },
      { t: 'Le code inconnu affiche « À vérifier »', aide: 'Entourez la recherche avec SIERREUR, sans changer les autres prix.', verif: S => /v[ée]rifier/i.test(String(v(S, 'D4'))) && fm(S, 'D4') && pres(v(S, 'D2'), 4.5) && pres(v(S, 'D5'), 4) },
      { t: 'Le total en F8 est juste', aide: '#NOM? : lisez le nom de la fonction.', verif: S => pres(v(S, 'F8'), 536) && fm(S, 'F8') && !err(S, 'F8') }],
    bravo: 'Trois messages, trois causes différentes. Et la commande CMD-1383 n’est pas perdue : « À vérifier » dit à Inès qu’il manque une information.',
    joue: [['clic', c('C3')], ['texte', '30'], ['touche', 'Enter'], ['clic', c('D2')], ['texte', '=SIERREUR(RECHERCHEV(B2;$H$2:$I$4;2;FAUX);"À vérifier")'], ['touche', 'Enter'], ['clic', c('D2')], ['etendre', '.poignee', c('D5')], ['clic', c('F8')], ['texte', '=SOMME(F2:F5)'], ['touche', 'Enter']]
  }
};

// ----- 8. Tableau croisé dynamique -----
const boutique = () => depuisTable(...BOUTIQUE, 'boutique-en-ligne.xlsx');
const t8 = {
  id: 'excel-tcd', titre: 'Résumer avec un tableau croisé', minutes: 9, but: 'Répondre à « combien, par quoi ? » en quelques clics, sans formule.', donnees: boutique,
  etapes: [
    { cible: via('insertion', '[data-a=tcd]'), texte: 'Quarante commandes. « Combien rapporte chaque source ? » Sans formule : onglet **Insertion**, puis **Tableau croisé dynamique**, le premier bouton.', verif: (S, a) => dlg(a, 'Tableau croisé') || tcd(S), astuce: 'Tout à gauche du ruban Insertion.', joue: [['clic', R('insertion')], ['clic', '[data-a=tcd]']] },
    { cible: '.dlg .cd', place: 'droite', texte: 'Excel a trouvé la plage A1:F41 et propose une **nouvelle feuille**. Vos données d’origine ne seront pas touchées. Cliquez sur **OK**.', verif: S => tcd(S), astuce: 'Vérifiez toujours la dernière ligne : 41, soit 40 commandes et les titres.', joue: [['clic', OK]] },
    { lire: true, cible: '.volet', place: 'gauche', texte: 'À droite, la liste des **champs** : ce sont vos titres de colonnes. En dessous, quatre zones. Le tableau se construit en plaçant les champs dans les zones.' },
    { cible: '[data-champt="1"]', place: 'gauche', texte: 'Cochez **Source**. C’est du texte : Excel la place en **Lignes**.', verif: S => champs(S, 'lignes').includes('Source'), astuce: 'Une ligne par source apparaît à gauche.', joue: [['clic', '[data-ct="1"]']] },
    { cible: '.volet .lch', place: 'gauche', texte: 'Cochez **Montant TTC (€)**. C’est un nombre : Excel l’additionne dans **Valeurs**.', verif: S => vals(S).some(([n, f]) => /Montant/.test(n) && f === 'Somme'), erreurs: [{ si: S => vals(S).some(([n]) => /Boîtes/.test(n)), dit: 'Vous comptez des boîtes. Décochez **Boîtes** et cochez **Montant TTC (€)**.' }], astuce: 'Le dernier champ de la liste. Faites défiler si besoin.', joue: [['clic', '[data-ct="5"]']] },
    { cible: '[data-champt="2"]', place: 'gauche', texte: 'Séparons les nouveaux clients des anciens. **Faites glisser** le champ **Client** dans la zone **Colonnes**.', astuce: 'Prenez le nom du champ, pas la case. Trop difficile ? Cochez Client, puis cliquez sur sa pastille et choisissez « Étiquettes de colonnes ».', verif: S => champs(S, 'colonnes').includes('Client') && !champs(S, 'lignes').includes('Client'), erreurs: [{ si: S => champs(S, 'lignes').includes('Client'), dit: 'Client est en **Lignes**. Faites glisser sa pastille vers **Colonnes**.' }], joue: [['glisser', '[data-champt="2"]', '[data-zone=colonnes] div']] },
    { cible: c('D5'), texte: 'Le total, 1 017,60 €, est celui de la liste : rien ne manque. Classons les sources : clic **droit** dans la colonne **Total général**, **Trier**, **du plus grand au plus petit**.', astuce: 'Par exemple sur D5.', verif: S => { const t = tcd(S), i = S.feuilles.findIndex(f => f.tcd), l = plage(S, 'D', t.zone.r2 - 4, t.zone.r2 - 1, i); return t.zone.c2 === 4 && l.every((x, k) => typeof x === 'number' && (!k || l[k - 1] >= x)); }, joue: [['droit', c('D5')], ['clic', '.menu [data-sub]:has-text("Trier")'], ['clic', '.menu [data-a=triza]']] },
    { cible: '[data-puce="valeurs:0"]', place: 'gauche', texte: 'Autre question : combien de **commandes** ? Cliquez sur **Somme de Montant…** dans Valeurs, puis **Paramètres des champs de valeurs**.', verif: (S, a) => dlg(a, 'Paramètres') || vals(S).some(x => x[1] === 'Nombre'), astuce: 'La pastille en bas à droite ouvre un petit menu.', joue: [['clic', '[data-puce="valeurs:0"]'], ['clic', '.menu [data-a=champval]']] },
    { cible: '.dlg .choix', texte: 'Choisissez **Nombre**, puis **OK**. La même zone peut additionner, compter ou faire une moyenne : regardez toujours laquelle est active.', verif: S => vals(S).some(x => x[1] === 'Nombre'), astuce: 'Le total devient 40 : une ligne par commande.', joue: [['clic', '.dlg [data-d="fn:Nombre"]'], ['clic', OK]] },
    { cible: '[data-onglet="1"]', place: 'haut', texte: 'WEB-602 vient en réalité de la newsletter. Ouvrez la feuille **boutique-en-ligne**, remplacez **B3** par `Newsletter`, puis revenez à la feuille du tableau croisé.', verif: S => { const i = S.feuilles.findIndex(f => !f.tcd); return /newsletter/i.test(v(S, 'B3', i)) && S.feuilles[S.active].tcd; }, astuce: 'Les onglets des feuilles sont en bas de la fenêtre. Le tableau croisé est dans le premier.', joue: [['clic', '[data-onglet="1"]'], ['clic', c('B3')], ['texte', 'Newsletter'], ['touche', 'Enter'], ['clic', '[data-onglet="0"]']] },
    { cible: c('A5'), texte: 'Instagram compte encore 14 commandes : le tableau croisé garde les anciennes valeurs. Clic **droit** dans le tableau, puis **Actualiser**.', verif: S => { const t = tcd(S), i = S.feuilles.findIndex(f => f.tcd), n = etendue(S.feuilles[i])[0]; for (let r = 1; r <= n; r++) if (v(S, 'A' + r, i) === 'Instagram') return v(S, 'D' + r, i) === 13 && t; return false; }, astuce: 'Ou onglet Données, Actualiser tout.', joue: [['droit', c('A5')], ['clic', '.menu [data-a=actualiser]']] }
  ],
  defi: {
    consigne: 'Claire : « Pour les ventes de mars, je veux les **quantités par produit et par pays** : les produits en lignes, les pays en colonnes. Classe les produits du **plus vendu au moins vendu**. »',
    donnees: () => depuisTable(...MARS, 'ventes-mars.xlsx'),
    objectifs: [
      { t: 'Les produits sont en lignes, seuls', aide: 'Insertion, Tableau croisé dynamique, puis Produit.', verif: S => champs(S, 'lignes').join() === 'Produit' },
      { t: 'Les pays sont en colonnes', aide: 'Faites glisser Pays dans la zone Colonnes.', verif: S => champs(S, 'colonnes').join() === 'Pays' },
      { t: 'Les valeurs sont la somme des quantités', aide: 'Le total général doit être 1 462.', verif: S => vals(S).length === 1 && vals(S)[0].join() === 'Quantité,Somme' && grandTotal(S) === 1462 },
      { t: 'Le produit le plus vendu est en premier', aide: 'Clic droit sur un total, Trier, du plus grand au plus petit.', verif: S => { const t = tcd(S), i = S.feuilles.findIndex(f => f.tcd); if (!t?.zone) return false; const l = [3, 2, 1].map(k => valeur(S, i, t.zone.r2 - k, t.zone.c2)); return l.every((x, k) => typeof x === 'number' && (!k || l[k - 1] >= x)); } }],
    bravo: 'La question de Claire contenait déjà la réponse : « **quantités** par **produit** et par **pays** ». Ce qui suit « par » va en lignes ou en colonnes.',
    joue: [['clic', c('A2')], ['clic', R('insertion')], ['clic', '[data-a=tcd]'], ['clic', OK], ['glisser', '[data-champt="2"]', '[data-zone=colonnes] div'], ['clic', '[data-ct="3"]'], ['clic', '[data-ct="5"]'], ['droit', c('D6')], ['clic', '.menu [data-sub]:has-text("Trier")'], ['clic', '.menu [data-a=triza]']]
  }
};

// ----- 9. Mise en forme conditionnelle -----
const factures = () => { const D = depuisTable(...FACTURES, 'factures.xlsx', { aujourdhui: '2027-04-15', nom: 'Factures' }), F = D.feuilles[0]; F.cellules.H1 = { v: 'Nous sommes le' }; F.cellules.I1 = { t: '15/04/2027' }; F.largeurs.H = 110; F.largeurs.I = 84; return D; };
const t9 = {
  id: 'excel-couleurs', titre: 'Des couleurs qui changent toutes seules', minutes: 8, but: 'Faire ressortir les lignes urgentes avec une règle, pas avec un pinceau.', donnees: factures,
  etapes: [
    { lire: true, cible: c('D2'), texte: 'Vingt-quatre factures : où regarder ? On pourrait colorer à la main, mais une facture payée resterait rouge. Avec une **règle**, la couleur suit les données.' },
    { cible: '.nb', texte: 'Commençons simplement : repérer « À payer ». Choisissez les statuts sans la souris : dans la **Zone Nom**, tapez `D2:D25` et `Entrée`.', astuce: 'La Zone Nom est à gauche de la barre de formule. Vous pouvez aussi glisser de D2 à D25.', verif: S => zone(S, 2, 4, 25, 4) || S.feuilles[0].mfc.length, joue: [['taper', '.nb', 'D2:D25'], ['touche', 'Enter']] },
    { cible: '[data-a=mfc]', texte: '**Mise en forme conditionnelle**, puis **Règles de mise en surbrillance des cellules**, puis **Texte qui contient**.', astuce: 'Au milieu de l’onglet Accueil. Le deuxième menu s’ouvre à côté du premier.', verif: (S, a) => dlg(a, 'Texte') || S.feuilles[0].mfc.length, joue: [['clic', '[data-a=mfc]'], ['clic', '.menu [data-sub]:has-text("surbrillance")'], ['clic', '.menu [data-a=regle][data-v=cont]']] },
    { cible: '.dlg .cd', place: 'droite', texte: 'Tapez `À payer`, gardez le rouge clair, puis **OK**.', astuce: 'Majuscules ou minuscules, peu importe.', verif: S => colorees(S, 'D').split(',').length === 11, joue: [['taper', '.dlg [name=v]', 'À payer'], ['clic', OK]] },
    { lire: true, cible: c('D21'), texte: 'Onze cellules rouges : c’est trop. Certaines factures ne sont pas encore échues, il n’y a rien à faire. **Une couleur doit dire : « agis maintenant ».** Il faut une règle plus précise.' },
    { cible: '.nb', texte: 'Il faut colorer toute la ligne, mais seulement si la date est passée. Choisissez tout le tableau, sans les titres : dans la **Zone Nom**, tapez `A2:F25` et `Entrée`.', astuce: 'Toute la ligne, donc A à F, mais sans les titres. La Zone Nom est à gauche de la barre de formule.', verif: S => zone(S, 2, 1, 25, 6), joue: [['taper', '.nb', 'A2:F25'], ['touche', 'Enter']] },
    { cible: '[data-a=mfc]', texte: 'Cliquez sur **Mise en forme conditionnelle**, puis **Nouvelle règle**.', verif: (S, a) => dlg(a, 'Nouvelle règle') || S.feuilles[0].mfc.length > 1, astuce: 'Au milieu de l’onglet Accueil, groupe Styles.', joue: [['clic', '[data-a=mfc]'], ['clic', '.menu>ul>[data-a=nregle]']] },
    { cible: '.types', texte: 'Il y a deux conditions : il faut une formule. Choisissez la **dernière ligne** de la liste : **Utiliser une formule…**', verif: (S, a) => a.querySelector('.dlg [name=f]') || S.feuilles[0].mfc.length > 1, astuce: 'Les autres types ne regardent que la cellule elle-même, pas toute la ligne.', joue: [['clic', '.dlg [data-d=ty5]']] },
    { cible: '.dlg .desc', place: 'haut', texte: 'Tapez `=ET($D2="À payer";$E2<$I$1)`. Écrivez la formule pour la **ligne 2** ; Excel l’adapte aux autres.', astuce: '$D bloque la colonne : chaque cellule de la ligne regarde le statut. $I$1 bloque la date du jour.', verif: (S, a) => /^=ET\(\$D2="Àpayer";\$E2<\$I\$1\)$/i.test((a.querySelector('.dlg [name=f]')?.value || '').replace(/\s/g, '')) || S.feuilles[0].mfc.length > 1, erreurs: [{ si: (S, a) => /D2/.test(a.querySelector('.dlg [name=f]')?.value || '') && !/\$D/.test(a.querySelector('.dlg [name=f]').value) && a.querySelector('.dlg [name=f]').value.length > 24, dit: 'Il manque le dollar devant D : `$D2`. Sinon, seule une partie de la ligne sera colorée.' }], joue: [['taper', '.dlg [name=f]', '=ET($D2="À payer";$E2<$I$1)']] },
    { cible: '.dlg [data-d=fmt]', texte: 'Cliquez sur **Format**, choisissez le rouge clair, puis **OK**.', astuce: 'Le premier carré de la ligne Remplissage.', verif: S => { return colorees(S, 'A') === '5,9,12,16,18,20'; }, erreurs: [{ si: S => S.feuilles[0].mfc.length > 1 && colorees(S, 'A') !== '5,9,12,16,18,20', dit: 'La règle ne colore pas les bonnes lignes. Mise en forme conditionnelle, **Gérer les règles**, puis modifiez la formule ou la plage.' }], joue: [['clic', '.dlg [data-d=fmt]'], ['clic', '.dlg [data-d="f:#FFC7CE"]'], ['clic', OK]] },
    { cible: c('D5'), texte: 'Six factures ressortent. La couleur est vivante : FAC-2104 vient d’être réglée. En **D5**, tapez `Payée`.', astuce: 'Observez toute la ligne 5 après Entrée.', verif: S => sf(v(S, 'D5')) === 'payée' && !rouges(S)[5], joue: [['clic', c('D5')], ['texte', 'Payée'], ['touche', 'Enter']] }
  ],
  defi: {
    consigne: 'Claire : « Dans la colonne D, mets en rouge **tous les clients en baisse**. Et colore **la ligne entière** de ceux qui ont perdu **plus de 100 €** : ceux-là, on les appelle aujourd’hui. »',
    donnees: () => T('Client;Cette année (€);An dernier (€);Évolution (€)', ['Casa Verde;2690;1720;970', 'Té y Más;2410;1980;430', 'Herboristería Sol;2275;1540;735', 'Hôtel Les Tilleuls;1430;1620;-190', 'Hôtel de la Doller;1140;1900;-760', 'Hôtel du Parc;860;940;-80'], 'clients.xlsx'),
    objectifs: [
      { t: 'Les trois évolutions négatives sont colorées en colonne D', aide: 'Choisissez D2:D7, puis Surbrillance, Inférieur à, 0.', verif: S => colorees(S, 'D') === '5,6,7' },
      { t: 'Deux lignes sont colorées en entier, et seulement elles', aide: 'Choisissez A2:D7, Nouvelle règle, avec une formule. Bloquez la colonne : $D2.', verif: S => ['A', 'B', 'C'].every(x => colorees(S, x) === '5,6') }],
    bravo: 'Deux règles : une pour informer, une pour agir. `=$D2<-100` tient en quelques signes, et le dollar devant D fait toute la différence.',
    joue: [['etendre', c('D2'), c('D7')], ['clic', '[data-a=mfc]'], ['clic', '.menu [data-sub]:has-text("surbrillance")'], ['clic', '.menu [data-a=regle][data-v="<"]'], ['taper', '.dlg [name=v]', '0'], ['clic', OK], ['etendre', c('A2'), c('D7')], ['clic', '[data-a=mfc]'], ['clic', '.menu>ul>[data-a=nregle]'], ['clic', '.dlg [data-d=ty5]'], ['taper', '.dlg [name=f]', '=$D2<-100'], ['clic', '.dlg [data-d=fmt]'], ['clic', '.dlg [data-d="f:#FFC7CE"]'], ['clic', OK]]
  }
};

// ----- Graphiques -----
const graph = S => S.feuilles[0].graphiques[0], courbe = S => S.feuilles[1]?.graphiques.find(g => ['courbe', 'marques'].includes(g.type));
const graphique = {
  id: 'excel-graphique', titre: 'Un graphique qui dit quelque chose', minutes: 7, but: 'Choisir la bonne forme, lui donner un titre qui conclut.',
  donnees: () => { const D = depuisTable(['Produit', 'Février', 'Mars'], [['Nuit calme', '2014,80', '1283,40'], ['Tisane des Vosges', '1445,50', '1498,60'], ['Verveine-menthe', '1078,00', '1122,00']], 'ventes.xlsx', { nom: 'Produits' }); D.feuilles.push(depuisTable(['Semaine', 'Nuit calme (€)'], [['S5', '483,00'], ['S6', '510,60'], ['S7', '496,80'], ['S8', '524,40'], ['S9', '489,90'], ['S10', '193,20'], ['S11', '131,10'], ['S12', '469,20']], 'x', { nom: 'Semaines' }).feuilles[0]); return D; },
  etapes: [
    { lire: true, cible: c('B2'), texte: 'Six chiffres se lisent encore. Mais en réunion, personne n’a le temps de les comparer. Un graphique montre l’écart d’un coup, à condition de choisir la bonne forme.' },
    { cible: c('A1'), texte: 'Choisissez tout le tableau, titres compris : de **A1** à **C4**.', verif: S => zone(S, 1, 1, 4, 3) || graph(S), astuce: 'Avec les titres, Excel écrit lui-même la légende.', joue: [['etendre', c('A1'), c('C4')]] },
    { cible: via('insertion', '[data-a=graphcol]'), texte: 'Onglet **Insertion**, puis l’icône **histogramme**, et **Histogramme groupé**. On compare deux mois côte à côte.', verif: S => ['colonnes', 'barres'].includes(graph(S)?.type), astuce: 'La première petite icône à droite de « Graphiques recommandés ».', joue: [['clic', R('insertion')], ['clic', '[data-a=graphcol]'], ['clic', '.menu [data-v=colonnes]']] },
    { lire: true, cible: '.graph', texte: 'Pour **comparer** des produits, des colonnes ou des barres. Excel a écrit la légende et l’axe à partir de vos titres. Le graphique reste lié au tableau : si un chiffre change, il change aussi.' },
    { cible: '.gt', texte: 'Le titre doit donner le **message**. Cliquez dessus et tapez `Nuit calme chute en mars, les autres progressent`, puis `Entrée`.', astuce: '« Ventes par produit » décrit le graphique, mais ne dit pas quoi regarder.', verif: S => /nuit calme/i.test(graph(S)?.titre || ''), joue: [['taper', '.gt', 'Nuit calme chute en mars, les autres progressent'], ['touche', 'Enter']] },
    { cible: '[data-a=graphelem]', texte: 'Ajoutez les chiffres : **Ajouter un élément de graphique**, puis **Étiquettes de données**.', verif: S => graph(S)?.etiquettes, astuce: 'Dans l’onglet Création de graphique, visible quand le graphique est choisi.', joue: [['clic', '[data-a=graphelem]'], ['clic', '.menu [data-v=etiq]']] },
    { cible: '[data-onglet="1"]', place: 'haut', texte: 'Autre question : comment Nuit calme a-t-elle évolué, semaine après semaine ? Ouvrez la feuille **Semaines**.', verif: S => S.active === 1, astuce: 'En bas de la fenêtre.', joue: [['clic', '[data-onglet="1"]']] },
    { cible: c('A1'), texte: 'Choisissez le tableau, de **A1** à **B9**.', verif: S => zone(S, 1, 1, 9, 2) || courbe(S), astuce: 'Glissez de A1 à B9, avec les titres.', joue: [['etendre', c('A1'), c('B9')]] },
    { cible: via('insertion', '[data-a=graphcourbe]'), texte: 'Pour **suivre dans le temps**, une courbe. Onglet **Insertion**, l’icône **courbe**, puis **Courbe**.', verif: S => courbe(S), astuce: 'Juste à côté ou en dessous de l’icône histogramme.', joue: [['clic', R('insertion')], ['clic', '[data-a=graphcourbe]'], ['clic', '.menu [data-v=courbe]']] },
    { lire: true, cible: '.graph', texte: 'Le creux saute aux yeux : semaines 10 et 11. Le graphique montre **quand** ; il ne dit pas pourquoi. La cause, c’est à vous de la chercher.' }
  ],
  defi: {
    consigne: 'Claire : « Pour la réunion : un graphique en **barres** avec les ventes de **cette année** par client, et un **titre qui dit l’essentiel**. Affiche aussi les **valeurs** sur les barres. »',
    donnees: () => T('Client;Cette année (€);An dernier (€)', ['Casa Verde;2690;1720', 'Té y Más;2410;1980', 'Herboristería Sol;2275;1540', 'Hôtel Les Tilleuls;1430;1620', 'Hôtel de la Doller;1140;1900', 'Hôtel du Parc;860;940'], 'clients.xlsx'),
    objectifs: [
      { t: 'Un graphique en barres montre les ventes de cette année', aide: 'Choisissez A1:B7, puis Insertion, l’icône histogramme, Barres groupées.', verif: S => { const g = graph(S); return g?.type === 'barres' && g.z.c1 === 1 && (g.zs?.length ? g.zs.every(z => z.c1 === 2 && z.c2 === 2) : g.z.c2 === 2); } },
      { t: 'Son titre est une phrase, pas un simple nom', aide: 'Par exemple : ce que font les trois premiers clients.', verif: S => (graph(S)?.titre || '').trim().split(/\s+/).length >= 4 },
      { t: 'Les valeurs sont affichées', aide: 'Ajouter un élément de graphique, Étiquettes de données.', verif: S => graph(S)?.etiquettes }],
    bravo: 'Les noms longs se lisent mieux sur des barres horizontales, et le titre fait la moitié du travail : votre lectrice comprend en trois secondes.',
    joue: [['etendre', c('A1'), c('B7')], ['clic', R('insertion')], ['clic', '[data-a=graphcol]'], ['clic', '.menu [data-v=barres]'], ['taper', '.gt', 'Les trois clients espagnols sont en tête'], ['touche', 'Enter'], ['clic', '[data-a=graphelem]'], ['clic', '.menu [data-v=etiq]']]
  }
};

export const tutoriels = [decouvrir, formule, somme, presenter, trier, filtrer, pourcents, remise, dates, t5, textes, t3, t6, compter, t7, erreurs, t8, t9, graphique];

// ----- Missions : le travail réel à la place des écrans à remplir du module 4 -----

export const missions = {
  m4s3d: {
    consigne: 'Le suivi des livraisons est ouvert. Répondez aux trois questions de Claire en **L2, L3 et L4**, avec une **formule**, puis remplissez la colonne **I** (« Offert » ou « Payant »).',
    donnees: () => { const D = depuisTable([...LIVRAISONS[0], 'Port'], LIVRAISONS[1].map(l => [...l, '']), 'suivi-livraisons.xlsx'), F = D.feuilles[0]; Object.assign(F.cellules, { K1: { v: 'Questions de Claire', g: true }, K2: { v: 'Commandes confiées à Rapidis' }, K3: { v: 'Commandes de 50 boîtes ou plus' }, K4: { v: 'Montant HT de la France (€)' } }); Object.assign(F.largeurs, { C: 66, I: 76, J: 24, K: 206, L: 84 }); return D; },
    objectifs: [
      { t: 'L2 : le nombre de commandes confiées à Rapidis', aide: 'NB.SI : d’abord la plage des transporteurs, puis le nom entre guillemets.', verif: S => v(S, 'L2') === 4 && fm(S, 'L2') },
      { t: 'L3 : le nombre de commandes de 50 boîtes ou plus', aide: 'Le critère entier est entre guillemets : ">=50".', verif: S => v(S, 'L3') === 14 && fm(S, 'L3') },
      { t: 'L4 : le montant HT total de la France', aide: 'SOMME.SI : où chercher, quoi, puis ce qu’on additionne.', verif: S => pres(v(S, 'L4'), 2544.3) && fm(S, 'L4') },
      { t: 'Colonne I : « Offert » dès 50 boîtes, « Payant » sinon, sur les 28 lignes', aide: 'Écrivez SI en I2, puis double-cliquez sur la poignée.', verif: S => fm(S, 'I2') && plage(S, 'I', 2, 29).every((x, i) => sf(x).trim() === (v(S, 'G' + (i + 2)) >= 50 ? 'offert' : 'payant')) }],
    bravo: 'On compte des lignes avec NB.SI, on additionne avec SOMME.SI : on cherche dans C, on additionne H, et les deux plages ont la même hauteur. Le critère « >=50 » est entre guillemets, signe compris. 50 pile est offert : c’est la règle de la maison.',
    joue: [['clic', c('L2')], ['texte', '=NB.SI(D2:D29;"Rapidis")'], ['touche', 'Enter'], ['texte', '=NB.SI(G2:G29;">=50")'], ['touche', 'Enter'], ['texte', '=SOMME.SI(C2:C29;"France";H2:H29)'], ['touche', 'Enter'], ['clic', c('I2')], ['texte', '=SI(G2>=50;"Offert";"Payant")'], ['touche', 'Enter'], ['clic', c('I2')], ['double', '.poignee']]
  },
  m4s6d: {
    consigne: 'Voici la feuille de Karim, avec sa formule en colonne **E**. Cliquez sur les cellules pour comprendre, corrigez **E2**, recopiez jusqu’à **E13**, puis écrivez en **L2** le code qui n’existe pas dans le tarif.',
    donnees: () => { const l = ['CMD-1331;Épicerie Lutz;TV020;40', 'CMD-1332;Casa Verde;VM020;72', 'CMD-1333;Hôtel du Parc;NC020;24', 'CMD-1334;Té y Más;TV100;30', 'CMD-1335;Herboristería Sol;VM500;6', 'CMD-1340;Té y Más;TV250;12', 'CMD-1336;Bio Neudorf;NC100;18', 'CMD-1337;Hôtel Les Tilleuls;TV020;48', 'CMD-1338;Casa Verde;NC020;60', 'CMD-1339;Épicerie Lutz;VM100;25', 'CMD-1341;Herboristería Sol;VM020;90', 'CMD-1342;Hôtel du Parc;TV020;20'], D = T('Commande;Client;Code;Quantité;Prix (€);;Code;Désignation;Prix HT (€)', l.map((x, i) => `${x};;;${TARIF[i] || ';;'}`), 'feuille-karim.xlsx', { largeurs: { E: 78, F: 24, H: 200, J: 24, K: 150, L: 84 } }, { K2: 'Code absent du tarif' }), F = D.feuilles[0]; for (let r = 2; r <= 13; r++) F.cellules['E' + r] = { f: `=RECHERCHEV(C${r};G${r}:I${r + 6};3)`, n: 'nb', d: 2 }; return D; },
    objectifs: [
      { t: 'La formule de E2 ne se décale plus et cherche le code exact', aide: 'Des dollars autour de G2:I8, et FAUX à la fin.', verif: S => { const f = fm(S, 'E2'); return pres(v(S, 'E2'), 4.5) && (/RECHERCHEV\(\$?C\$?2;(\$?G\$2:\$?I\$8|\$?G:\$?I);3;(FAUX|0)\)/.test(f) || /RECHERCHEX\(\$?C\$?2;\$?G\$2:\$?G\$8;\$?I\$2:\$?I\$8/.test(f)); } },
      { t: 'Tous les prix sont justes jusqu’à la ligne 13', aide: 'Recopiez E2 vers le bas, puis comparez deux ou trois prix avec le tarif.', verif: S => [4.5, 4, 5.2, 7.6, 29.5, null, 8.9, 4.5, 5.2, 6.8, 4, 4.5].every((n, i) => n === null || pres(v(S, 'E' + (i + 2)), n)) },
      { t: 'La ligne sans prix le signale, au lieu d’afficher un faux prix', aide: '#N/A est une bonne réponse ici, un message aussi.', verif: S => fm(S, 'E7') && typeof v(S, 'E7') !== 'number' },
      { t: 'Le code absent du tarif est écrit en L2', aide: 'C’est le code de la ligne qui affiche #N/A après correction.', verif: S => /^\s*tv250\s*$/i.test(String(v(S, 'L2'))) }],
    bravo: 'Deux erreurs dans une formule. Sans dollars, le tarif se décalait à chaque ligne : en bas, presque tout était sorti de la plage, d’où les #N/A. Sans FAUX, la recherche acceptait un code voisin : TV250 recevait le prix de TV100, 7,60 €. La colonne 3, c’est le prix, car on compte à partir de G.',
    joue: [['clic', c('E2')], ['texte', '=RECHERCHEV(C2;$G$2:$I$8;3;FAUX)'], ['touche', 'Enter'], ['clic', c('E2')], ['etendre', '.poignee', c('E13')], ['clic', c('L2')], ['texte', 'TV250'], ['touche', 'Enter']]
  },
  m4s7c: {
    consigne: 'Construisez le tableau croisé que Claire demande, sur une nouvelle feuille : une ligne par source, les nouveaux clients et les clients connus côte à côte, tous les produits ensemble.',
    donnees: boutique,
    objectifs: [
      { t: 'Une ligne par source, et rien d’autre en lignes', aide: '« Chaque source » : c’est le champ à mettre en Lignes.', verif: S => champs(S, 'lignes').join() === 'Source' },
      { t: 'Nouveaux et connus dans deux colonnes', aide: 'Le champ Client, dans la zone Colonnes.', verif: S => champs(S, 'colonnes').join() === 'Client' },
      { t: 'Les valeurs répondent à « combien d’argent »', aide: 'Une somme de montants, pas un nombre de commandes.', verif: S => vals(S).length === 1 && /Montant/.test(vals(S)[0][0]) && vals(S)[0][1] === 'Somme' },
      { t: 'Aucune commande n’est exclue', aide: 'Le total général doit être le même que la somme de la colonne Montant : 1 017,60 €.', verif: S => pres(grandTotal(S), 1017.6) }],
    bravo: 'Source en lignes, Client en colonnes, somme des montants, aucun filtre. Avec « Nombre », vous auriez répondu à une autre question : combien de commandes. Gardez ce tableau en tête, il sert à l’étape suivante.',
    joue: [['clic', c('A2')], ['clic', R('insertion')], ['clic', '[data-a=tcd]'], ['clic', OK], ['glisser', '[data-champt="2"]', '[data-zone=colonnes] div'], ['clic', '[data-ct="1"]'], ['clic', '[data-ct="5"]']]
  },
  m4s8f: {
    consigne: 'Créez la règle de Paul sur les factures. Mettez d’abord la date du jour en **J1**, avec une fonction. À la fin, écrivez en **J2** le nombre de lignes rouges. Aujourd’hui, nous sommes le 15 avril 2027.',
    donnees: () => { const D = depuisTable(...FACTURES, 'factures-ouvertes.xlsx', { aujourdhui: '2027-04-15' }), F = D.feuilles[0]; Object.assign(F.cellules, { I1: { v: 'Date du jour' }, I2: { v: 'Lignes rouges' } }); Object.assign(F.largeurs, { G: 24, H: 24, I: 104, J: 90 }); return D; },
    objectifs: [
      { t: 'J1 donne la date du jour et changera toute seule', aide: 'La fonction AUJOURDHUI, avec des parenthèses vides.', verif: S => /AUJOURDHUI\(\)/.test(fm(S, 'J1')) && v(S, 'J1') === 46492 },
      { t: 'Les factures à payer, échues depuis plus de 30 jours, sont colorées, et elles seules', aide: 'Choisissez A2:F25, puis Nouvelle règle, Utiliser une formule. Deux conditions à la fois : ET.', verif: S => Object.keys(rouges(S)).join() === '5,9,12' },
      { t: 'Toute la ligne est colorée, de A à F', aide: 'Un dollar devant la lettre : $D2 et $E2. Vérifiez aussi la plage dans « Gérer les règles ».', verif: S => { const n = Object.values(rouges(S)); return n.length > 0 && n.every(x => [...x].sort().join('') === 'ABCDEF'); } },
      { t: 'La règle utilise la date du jour, pas une date écrite', aide: 'La formule doit regarder $J$1.', verif: S => S.feuilles[0].mfc.length > 0 && S.feuilles[0].mfc.every(x => x.type === 'formule' && /J\$?1\b|AUJOURDHUI/.test(x.f)) },
      { t: 'J2 : le nombre de lignes rouges', aide: 'Comptez-les, ou utilisez NB.SI.ENS.', verif: S => v(S, 'J2') === 3 }],
    bravo: 'Trois factures : FAC-2104 (52 jours), FAC-2108 (41 jours) et FAC-2111 (34 jours). ET exige les deux conditions à la fois ; $D et $E gardent chaque cellule de la ligne sur les bonnes colonnes. AUJOURDHUI() se met à jour à chaque ouverture : pour un document à archiver, écrivez plutôt une date fixe.',
    joue: [['clic', c('J1')], ['texte', '=AUJOURDHUI()'], ['touche', 'Enter'], ['taper', '.nb', 'A2:F25'], ['touche', 'Enter'], ['clic', '[data-a=mfc]'], ['clic', '.menu>ul>[data-a=nregle]'], ['clic', '.dlg [data-d=ty5]'], ['taper', '.dlg [name=f]', '=ET($D2="À payer";$J$1-$E2>30)'], ['clic', '.dlg [data-d=fmt]'], ['clic', '.dlg [data-d="f:#FFC7CE"]'], ['clic', OK], ['clic', c('J2')], ['texte', '3'], ['touche', 'Enter']]
  }
};

// Exploration libre : les ventes de mars et le tarif
export const depart = () => { const D = depuisTable(...MARS, 'Brumelle.xlsx', { nom: 'Ventes mars' }); D.feuilles.push(depuisTable(['Code', 'Désignation', 'Prix HT (€)'], TARIF.map(l => l.split(';')), 'x', { nom: 'Tarif' }).feuilles[0]); return D; };

# Guide d'écriture des modules

Un module = un fichier `data/mX.json`. Le moteur (js/) sait déjà tout afficher : **on n'écrit que du JSON**. Référence de forme et de ton : `data/m1.json`.

## Public et niveau
Une apprenante adulte hispanophone, avec des bases de marketing. **Bon B1 qui devient B2** au fil du parcours. Elle vise d'abord un poste d'assistante commerciale / ADV bilingue en France, puis le marketing CRM.
- Français naturel, adulte, professionnel. Jamais bébé, jamais scolaire, pas de félicitations creuses. On explique les implicites culturels et le jargon, pas les évidences.
- Modules 2-3 : B1+. Modules 4-6 : B1+/B2. Modules 7-9 : B2, avec un aperçu du vrai langage des équipes marketing.
- Tout est en français, titres et consignes compris. Exceptions : un document client en espagnol à traiter, et la production bilingue des modules 3, 7 et 9.
- Aucune donnée personnelle, aucun vrai nom d'entreprise comme cliente. Téléphones fictifs : 06 39 98 xx xx et 03 53 01 xx xx. Adresses e-mail en `.exemple`.

## Ce qui fait la qualité
1. **Situations crédibles** : un vrai problème de PME, des informations incomplètes, un collègue pressé, un arbitrage. Pas de « bonne réponse évidente ».
2. **Leçons courtes et denses** (120 à 280 mots) : une idée forte, une méthode, des formulations utilisables demain, un exemple avant/après. Pas de généralités.
3. **Mauvaises réponses plausibles** : des erreurs qu'un débutant ferait vraiment. La bonne réponse ne doit PAS être la plus longue ni la seule polie : moins de 35 % des QCM (le vérificateur le mesure). Équilibrer la longueur et la précision des options.
4. **Explications qui enseignent** : dire pourquoi, avec la règle ou la conséquence. Jamais « Bonne réponse ».
5. **Interactif** : chaque séance contient au moins deux activités où l'on fait (simulateur, tableur, rédaction, oral…). Varier d'un jour à l'autre ; ne pas répéter la même suite d'étapes deux jours de suite.
6. **Mémoire** : commencer par les cartes ; ajouter `libre` ou `melange` ; réutiliser dans les missions des notions des modules précédents ; le vendredi, pas de théorie lourde, on mélange. Les cartes demandent de produire, une seule idée chacune.
7. **Exactitude** : tout calcul est vérifié par un script ; toute règle française (TVA, contrat, RGPD, documents commerciaux, délais de paiement) est vérifiée sur le web avant d'être écrite, formulée prudemment, sans chiffre périssable inutile. TVA des infusions : 5,5 %. Pour un outil réel, ne décrire que des fonctions stables, jamais l'emplacement exact d'un bouton ni les limites d'un plan gratuit.
8. **Honnêteté** : ne jamais pousser à inventer une expérience. Les travaux portent sur une entreprise fictive.

## Univers (à respecter)
**Brumelle**, infusions alsaciennes, 25 salariés, près de Strasbourg. Vend aux particuliers en ligne et aux épiceries, hôtels, boutiques en France et en Espagne. L'apprenante est l'assistante commerciale (modules 0 à 5) puis rejoint le marketing (modules 6 à 9).
- **Claire Muller**, responsable commerciale et marketing : précise, chaleureuse, pressée, aime les chiffres. Elle tutoie l'apprenante.
- **Karim Haddad**, commercial France et Espagne : sur la route, messages très courts, promet parfois trop vite.
- **Inès Roth**, logistique : directe, veut référence, quantité, date.
- Possible à partir du module 2 : **Paul Weiss**, comptable, rigoureux et sec. À partir du module 6 : **Sofia Lang**, graphiste indépendante.
- Produits (prix HT la boîte) : Tisane des Vosges 4,50 €, Verveine-menthe 4,00 €, Nuit calme 5,20 €. Module 9 : lancement de « Soleil d'hiver » (agrumes, camomille), 5,60 €. Prix de revient, hors transport, usage interne : Vosges 2,70 €, Verveine-menthe 3,00 €, Nuit calme 3,25 €, Soleil d'hiver 2,60 €.
- Clients : Épicerie Lutz (Mme Lutz), Hôtel du Parc (M. Klein, pressé), Bio Neudorf, hôtel Les Tilleuls à Colmar (M. Vidal) ; en Espagne Casa Verde à Barcelone (Lucia), Té y Más à Valence (Andrés), Herboristería Sol à Séville (Carmen).
- Références : CMD-1041 à 1051 déjà prises en décembre (voir m0). Module 2 : CMD-11xx, module 3 : CMD-12xx, module 4 : CMD-13xx, module 5 : CMD-14xx. Devis : DEV-2xx, DEV-3xx… selon le module.
- Règles maison : livraison offerte dès 50 boîtes ; remise jamais accordée sans Claire.

## Structure
```json
{"id":"m2","seances":[…],"cartes":[…],"examen":[…]}
```
Séance : `id` (`m2s1`), `titre` (court, vivant), `couleur` (bleu, rose, rouge, jaune, vert, orange), `gommette` (tasse, theiere, oiseau, soleil, feuille, etoile, telephone, bulle, colis, barres, maison, cible, enveloppe, crayon, fleur, citron ; le dessin doit se détacher de la couleur ; pas deux jours de suite les mêmes), `resume` (une phrase), `etapes`.

7 à 9 étapes, environ 40 minutes : rappel 8, leçon 9, mission 14, tutrice 7, bilan 2. `phase` dans cet ordre : `rappel`, `lecon`, `mission`, `tutrice`, `bilan` (une mission peut suivre la tutrice). Première étape : `{"type":"cartes","phase":"rappel","titre":"Rappel du jour"}`. Dernière : `bilan`. Les `id` d'étape commencent par l'id de séance (`m2s1a`) ; `travail` par l'id du module (`m2-compte-rendu`).

## Types d'étapes (toutes ont id, phase, type, titre)
- `cartes` ; `melange` (`n` : 5 à 8, questions tirées automatiquement des anciennes séances).
- `libre` : `consigne`, `reponse` (rappel de mémoire).
- `info` : `texte` = liste de blocs. `"## Titre"`, `"- a\n- b"` (chaque ligne commence par `- `), `"> exemple"`, sinon paragraphe. `**gras**`, `==surligné==` (une ou deux fois), `[[mot rare|définition courte]]` (0 à 3 par leçon).
- `quiz` : `intro`?, `document`?, `q` : `{"q","o":["la bonne en premier","fausse","fausse"],"e"}` ou `{"q","r":["réponse","variante"],"e"}`. `"dit":"texte lu à voix haute"` pour une question orale. Les questions mélangées ensuite doivent se comprendre seules (sans le document) sauf si `document` est présent.
- `ecoute` : `consigne`, `de`, `texte` (lu), `q`. `dictee` : `consigne`, `phrases`.
- `tri` : `consigne`, `cats`, `items` `{"t","c":index,"e"}`. `ordre` : `consigne`, `items` dans le bon ordre, `e` (un seul ordre possible).
- `appel` : simulateur téléphonique. `qui`, `ton` (0.8 grave à 1.2 aigu), `debit`? (0.85 à 1.1), `sortant`?, `reunion`? (réunion en ligne), `tours` : `{"dit","o":[bonne, fausse, fausse],"e"}` (`dit` vide si elle parle en premier), `fiche`? (champs à remplir ensuite de mémoire/notes), `travail`+`nom`? pour le portfolio. Avec `"chat":true` : conversation écrite avec un collègue.
- `fiche` : écran de logiciel (ERP, CRM, éditeur). `consigne`, `document` ou `documents` (`{"de","objet","texte"}`, paragraphes séparés par une ligne vide), `ecran` (titre), `champs`, `bouton`?. Champ : `{"l","r":["accepté si contenu en mots entiers"]}`, `{"l","n":188,"tol":0.01,"u":"€"}` ou `{"l","o":[bonne, fausse, fausse]}`, plus `e`.
- `erreurs` : chasse aux erreurs. `consigne`, `document(s)`?, `texte` avec `{{faux|juste|explication}}` (3 à 7 ; pas de `|` ni d'accolades ailleurs).
- `planning` : `cases` `{"n","cap"}` (heures), `taches` `{"t","d":heures,"ok":[index permis],"e"}`.
- `segment` : filtrer une base clients. `colonnes` `{"n","num"?}`, `lignes` (textes ; nombres sans espace, point décimal), `objectif`, `solution` `[{"c":index,"op":"=|!=|>=|<=","v"}]`, `e`. 15 à 25 lignes, chaque filtre doit être utile.
- `budget` : `total`, `pas`, `leviers` `{"n","note","k"}` (résultat = k × √montant), `resultat` (nom au pluriel), `objectif`, `e`. Un seul levier ne doit pas suffire ; l'objectif doit être atteignable avec les pas.
- `tableur` : `consigne`, `fichier` (.csv), `colonnes`, `lignes` (textes, virgule décimale, sans « ; »), `champs` `{"l","r":nombre,"tol":nombre,"u"?,"prefixe"?,"pieges":[{"v","m"}],"e"}`. Les pièges correspondent à de vraies erreurs de calcul.
- `redaction` : `travail`, `nom`, `document`?, `consigne`, `aide`?, `amorces`? (3 ou 4), `min`, `max`, `verifs`, `depart` (chaîne, ex. `"Objet : \n\nBonjour,\n\n"`), `modele` (commence comme `depart` ; longueur hors `depart` entre min et max ; niveau exemplaire mais atteignable).
- `tutrice` : corrige un `travail` déjà écrit. `sujet` (inclure les données exactes à vérifier), `criteres` (3 ou 4, clés simples sans accent).
- `oral` : `consigne`, `modele`, `grille`, `langue`? (`"es"` : exemple lu en espagnol). `jeu` : dialogue dans l'IA, `situation` écrite pour l'IA (« Tu es… »).
- `candidature` : `consigne` (suivi des offres réelles).
- `bilan` : `points` (3).

`cartes` : les entrées du lexique, 2 à 5 par séance. ==Seules celles avec `"memo":true` deviennent des cartes à réviser== : ce qu'il faut vraiment savoir par cœur (formule, terme indispensable, délai légal). En moyenne une pour deux séances, jamais plus de deux ; beaucoup de séances n'en ont aucune. `{"id":"m2c01","s":"m2s1","t":"un terme","def","ex"}` ou `{"id","s","q","a"}`. `def` ne contient pas le terme.
Examen : 12 à 16 questions (format quiz) + `"c":"m2c01"`, la carte à revoir en cas d'erreur. Formuler autrement que dans la carte.

Typographie : apostrophe ’, guillemets « », espace avant : ; ? ! % €, pas de tiret long. Dans le JSON, échapper les guillemets droits.

## Vérifier
1. `node outils/verifier.mjs m2` : aucune erreur, traiter les avis.
2. Le parcours automatique dans un navigateur (commande donnée à l'auteur).
3. Relire tout le module comme une élève exigeante, puis comme une recruteuse française.

## Rythme libre

L'élève commence quand elle veut et peut sauter des jours : pas de champ `jour`, et jamais « demain » ou « la semaine dernière » à propos de ses séances. Écrire « à la prochaine séance ». Les dates de l'histoire de Brumelle restent permises.

## Logiciels simulés

- Étape `outil` : `{ "type": "outil", "outil": "sap", "tuto": "sap-devis", "consigne": "…" }`, ou `"mission": "…"` pour un TP en autonomie.
- Une étape ordinaire (`fiche`, `segment`, `appel`, `erreurs`, `redaction`, `tri`, `ordre`) avec `"outil"` s'ouvre dans le logiciel sur ordinateur et garde sa forme simple sous 1000 px. Mission : même identifiant que l'étape, ou champ `mission`. `contexte` s'affiche au-dessus.
- Les étapes `tableur` contiennent d'office une feuille Excel.
- Toujours présenter l'outil et la situation (`info`) avant la pratique. Un tutoriel par séance, deux s'ils sont courts. Contrat des outils : `guide-outils.md`.

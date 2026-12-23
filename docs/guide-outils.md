# Guide des logiciels simulés (section « Outils »)

But : quand elle ouvrira le vrai logiciel au bureau, l'élève doit le **reconnaître** et avoir déjà les gestes. On reproduit la disposition, les proportions, les couleurs, les libellés français exacts, les états (survol, sélection, focus), les menus, les raccourcis et le comportement de la version web ou bureau actuelle la plus courante en France.
- Une partie jamais utilisée dans un tutoriel est quand même visible à sa place. Un bouton visible fait quelque chose d'utile, ou affiche un court message dans l'interface (« Non disponible dans la simulation »). Jamais de clic sans effet.
- Icônes et sigles dessinés par nous (`ico`), pas de logo copié, pas d'image distante, aucune bibliothèque, aucun écran de connexion.
- Français professionnel, bon B1 qui va vers le B2. Univers, personnages et prix : `docs/guide-modules.md`.

## Fichiers
`js/atelier/<id>.js`, `css/atelier/<id>.css`, et si besoin `js/atelier/<id>-*.js` (moteur, données, tutoriels). Modèle complet à lire d'abord : `js/atelier/trello.js` + `css/atelier/trello.css`. Aides : `js/atelier/base.js` (`racine`, `esc`, `ico`, `glisser`, `euros`, `sansAccent`). Ne pas modifier `guide.js`, `demo.js`, `base.js`, `index.js` ni les fichiers des autres outils : signaler les manques.

L'outil vit dans un shadow DOM (`racine`) : CSS isolé, commencer par `:host{all:initial;display:block;height:100%}`. Il remplit une scène d'environ 1300 × 620 px et doit rester utilisable à 1100 px. Pas de `document.querySelector` dans l'outil : tout part de `app`.

```js
export default { id, nom, donnees, monter, tutoriels, missions }
donnees : état initial (objet clonable) ou fonction qui le renvoie
monter(el, etat, { change }) -> { etat(), detruire() }   // appeler change() après chaque modification
```
`etat()` renvoie un objet lisible par les vérifications : ce que l'élève a produit, et non l'historique de ses clics.

## Tutoriel
```js
{ id:'<outil>-…', titre, minutes, but, donnees?, etapes:[…], defi:{ consigne, donnees?, objectifs:[{t, verif, aide}], bravo, joue }, fin? }
```
Étape : `{ texte, cible, verif, astuce, erreurs, place, joue }` ou étape à lire `{ lire:true, texte, cible }`.
- `cible` : sélecteur ou `(app, etat) => élément`. C'est là que le curseur animé se pose et que le cadre s'affiche.
- `verif(etat, app)` : vrai quand le **résultat** est obtenu. Accepter tous les chemins valables (bouton, raccourci, menu). Fausse à l'arrivée sur l'étape.
- `erreurs:[{ si(etat, app), dit }]` : message précis pour les fausses manœuvres probables.
- `texte` : une seule action, 40 mots au plus, et pourquoi on la fait quand ce n'est pas évident. `**gras**` pour un libellé de l'écran, `` `code` `` pour ce qu'on tape. `astuce` : aide différente, pas une répétition.
- `joue` : le geste, utilisé par **« Montrez-moi »** (le curseur l'exécute devant l'élève) et par les tests : `['clic'|'double'|'droit'|'survoler'|'cocher', sel]`, `['taper', sel, texte]` (remplace), `['ajouter', sel, texte]`, `['texte', texte]` (tape là où est le focus), `['remplir'|'choisir', sel, valeur]`, `['touche', 'Enter'|'Control+c'|…]`, `['glisser'|'etendre', sel1, sel2]`, `['attendre', ms]`. Sélecteurs CSS, `:has-text("…")` permis. La démonstration envoie des événements **synthétiques** : ne pas exiger `isTrusted`, traiter `keydown` et `input`, et ne pas dépendre du navigateur pour déplacer le focus ou coller.
- Progression : tutoriel 1 = repérer et faire le geste de base ; ensuite un usage de travail réel par tutoriel, 6 à 14 étapes, 5 à 10 minutes. Le **défi** reprend les mêmes gestes sur un nouveau cas, avec une consigne formulée comme un vrai message de collègue et de 2 à 5 objectifs vérifiables. Il ne dit pas où cliquer.

## Mission
`missions: { 'm3s1d': { consigne, donnees?, objectifs:[{t, verif, aide}], bravo, joue } }` : l'exercice autonome placé dans une séance du parcours. La clé est l'id de l'étape remplacée. Garder les documents, chiffres et pièges pédagogiques de l'étape d'origine, qui reste affichée au-dessus (`document(s)`). `bravo` reprend l'essentiel des explications `e` de l'étape d'origine. Les réponses attendues sont celles de l'étape d'origine, tolérantes sur la forme.

## Vérifier
Depuis le dossier de tests donné : `node outil.js <id>` joue tout avec une vraie souris (ajouter l'id d'un tutoriel ou d'une mission pour n'en jouer qu'un), et `node outil.js <id> tous demo` fait jouer chaque étape par « Montrez-moi ». Les deux sans erreur. Captures dans `shots/` : les **regarder** et comparer honnêtement à l'original : proportions, densité, couleurs, libellés.

# Fiches récapitulatives

Une fiche résume un thème sur une page, comme les notes d'une étudiante soigneuse : très peu de mots, des formes, des couleurs. Chaque séance y ajoute **un seul bloc**. L'élève voit le bloc apparaître à la fin de la séance et relit la fiche au début de la suivante (10 secondes au moins).

**Si une séance change, son bloc doit être relu et adapté.** Le vérificateur le signale en comparant une empreinte de toute la séance (leçons, exercices, bilan, cartes). Après relecture : `node outils/verifier.mjs --fiches-relues m3s2`.

## Où
Clé `fiches` de `data/mX.json` :
```json
{ "id": "f3-devis", "titre": "Du devis à la commande", "couleur": "bleu", "dessin": "colis", "blocs": [ { "s": "m3s1", "t": "…", "k": "etapes", "items": ["…"], "n": "…", "d": "enveloppe" } ] }
```
- Une fiche = 3 à 6 blocs (7 au plus) d'un même thème. Les séances d'une fiche ne sont pas forcément voisines (Excel ou SAP reviennent), mais les blocs suivent l'ordre du module. **Chaque séance du module a exactement un bloc.**
- `titre` : 2 à 6 mots, concret. `couleur` : bleu, rose, rouge, jaune, vert, orange. `dessin` et `d` (facultatif, un bloc sur deux environ) : tasse, theiere, oiseau, soleil, feuille, etoile, telephone, bulle, colis, barres, maison, cible, enveloppe, crayon, fleur, citron.
- `s` séance, `t` titre du bloc (2 à 6 mots), `k` forme, `n` note rouge en marge (facultative) : le piège ou la règle à ne jamais oublier.

## Formes
| `k` | Champs | Pour |
|---|---|---|
| `points` | `items` : 2 à 4 | quelques règles sans ordre |
| `etapes` | `items` : 3 à 5, « Titre\|détail court » | une suite d'actions (flèches) |
| `versus` | `a` et `b` : `{t, items}` ; `neutre: true` pour comparer sans juger | à éviter / à faire |
| `formule` | `f` (texte ou liste), `ex` | un calcul, avec un exemple chiffré |
| `mots` | `items` : `[["mot","sens"]]` | 2 à 4 termes |
| `bulle` | `items` : 1 à 3 | des phrases à dire telles quelles |
| `arbre` | `centre`, `items` : « Titre\|détail » | une notion et ses branches |
| `entonnoir` | `items` : 3 à 5 | des étapes où l'on perd du monde |
| `tableau` | `tetes`, `lignes` (2 à 4 lignes, 2 ou 3 colonnes) | comparer |

Mise en valeur : `==jaune==` (à savoir absolument), `~~rose~~`, `^^bleu^^` (pour distinguer deux ou trois notions), `((entouré))` un seul mot ou nombre, `__souligné__`, `**gras**`. Ne collez pas `==` à un signe = de formule. Un à trois surlignages courts par bloc : l'élève peut les cacher pour se tester, donc on surligne **la réponse**, pas le titre.

## Style
- 15 à 40 mots par bloc, jamais plus de 55. Pas de phrases longues : on coupe tout ce que l'image dit déjà.
- Ce que l'élève doit retrouver **dans un mois**, pas le récit de la séance. Pour un logiciel : le chemin ou la touche, et le piège.
- Exactement les mêmes règles, chiffres et formules que la leçon. Rien de nouveau.
- Varier les formes dans une même fiche. Français correct, niveau B1-B2, ton adulte, apostrophes ’ et guillemets « ».

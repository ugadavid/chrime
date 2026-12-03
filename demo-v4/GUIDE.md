# Chrime 0.1.0-atelier.5 · Mon univers

Extraire tout le ZIP Windows x64 puis ouvrir **Chrime.Atelier.exe**. La bibliothèque normale commence vide dans `%LOCALAPPDATA%\Trucabule\Chrime-Atelier-004`. WebView2 Evergreen x64 est requis. .NET et SQLite sont embarqués.

Pour un essai neuf, dans le dossier extrait :

```powershell
$id = [guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
```

Conserver le GUID pour la relance. La base `bibliotheque.sqlite` et le dossier `WebView2` se trouvent ensemble dans `%TEMP%\Chrime-Atelier-004\<GUID>\`. Utiliser un autre GUID pour un autre essai.

1. Avec les valeurs de `fixtures/univers-gestes.json`, ouvrir **Créer → Dossier**, saisir Écriture, choisir une icône, une couleur, une date et valider. Créer Brouillons en choisissant Écriture comme parent. Sélectionner ce sous-dossier et utiliser **Modifier** dans sa fiche pour le renommer Textes en cours. Contrôler la date de création du dossier.
2. Depuis Mon univers à la racine, ouvrir **Créer → Lien**. Renseigner le titre, l’URL exacte, les tags et le commentaire. Une date d’ajout vide reste inconnue. Retrouver le lien dans **À classer**. Modifier son titre dans la fiche. Aucun profil d’ouverture n’est attribué.
3. Clic droit sur le lien → **Associer à un dossier**. Choisir Écriture. Reprendre la même fiche et l’associer à Textes en cours. Dans chacun des dossiers, la vue Tuiles permet de choisir cette ressource. En Arbre elle se retrouve dans les deux branches. En Liste, un même identifiant de ressource vise une seule fiche. À la racine, le Graphe présente un nœud de lien et deux arêtes vers les dossiers. Refaire l’association pour vérifier l’absence de doublon.
4. Fermer puis relancer avec le même GUID. Vérifier noms, dates, commentaire, tags et deux rattachements. Le menu Fichier permet toujours l’import HTML. Pour la régression, choisir `fixtures/atelier-003.html` (4 dossiers, 3 liens acceptés, 2 exclus), créer une source puis essayer `glossaire.html`, qui doit être refusé.
5. La fixture `univers-reference.json` décrit les mêmes deux dossiers et la même ressource pour les deux surfaces de comparaison. Le pilote crée les éléments dans la vraie fenêtre sur un GUID neuf et charge les mêmes données fictives dans la fenêtre de référence. Depuis la racine du dépôt, compiler la référence en Release puis lancer `node recette-v4/univers.mjs "C:\chemin\extrait\Chrime.Atelier.exe"`. Les PNG et mesures sont dans le dossier temporaire annoncé. Les deux fichiers JSON servent uniquement à la recette.

Le rangement par glisser-déposer, les opérations par lot, les favoris, la corbeille, annuler/rétablir, la sauvegarde/restauration métier et l’ouverture de Chrome sont réservés à d’autres jalons.

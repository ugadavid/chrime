# Chrime 0.1.0-atelier.4 · Import HTML réel dans la V4

Extraire tout le ZIP Windows x64 puis lancer **Chrime.Atelier.exe**. .NET est inclus. Microsoft Edge WebView2 Runtime Evergreen x64 doit être installé. L’import et la consultation de Sources Chrome utilisent SQLite. Mon univers, le classement, les favoris, la corbeille, les ouvertures et les sauvegardes JSON utilisent les exemples de démonstration.

Pour chaque recette indépendante, depuis le répertoire extrait ouvrir PowerShell :

```powershell
$id = [guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
```

Conserver cet identifiant pour rouvrir le même essai après fermeture complète. SQLite et le profil WebView2 se trouvent sous `%TEMP%\Chrime-Atelier-003\<id>\`. Un autre GUID crée un autre essai. Le lancement normal utilise `%LOCALAPPDATA%\Trucabule\Chrime-Atelier-003\`.

1. Fichier → Importer des favoris. Choisir `fixtures/atelier-003.html`. Attendre 4 dossiers, 3 occurrences acceptées et 2 exclusions. Annuler une fois puis recommencer, nommer la source **Atelier** et déclarer le profil fictif **Essai**. Les dossiers Atelier sont distincts. Le premier contient le dossier vide et Notes, le second le titre long. Les deux occurrences de la même URL gardent leurs titres. La fiche donne le texte intégral et le chemin.
2. Parcourir Tuiles, Arbre, Liste et Graphe dans Sources Chrome, puis Ranger pour le volet scindé. La lecture d’une occurrence reste indépendante du rangement de démonstration. Les sauvegardes de démo concernent le jeu fictif de Mon univers.
3. Refaire l’import sous **Témoin**, puis sélectionner explicitement **Atelier** avec le même fichier. Le message annonce un fichier identique. Avec `atelier-variante.html`, Atelier passe à 1 dossier et 2 liens. Témoin conserve 7 occurrences. Les ressources et les anciennes provenances utiles restent dans SQLite.
4. `glossaire.html` et `incomplet.html` doivent être refusés avant aperçu. Pour `vide.html` ou `exclus.html`, choisir Atelier et valider. La confirmation Windows nomme la source. Essayer Non, Échap et Annuler, puis Oui sur le vide. Seule la vue courante d’Atelier devient vide. Le même vide reste ensuite sans effet.
5. Fermer complètement et relancer avec le même identifiant pour retrouver les deux sources. Les scripts de recette dans `recette-v4` et le rapport CHR-003 détaillent la comparaison avec l’original. Les notices des composants redistribués sont dans `notices`.

Pour contrôler le placement, ouvrir le graphe à la racine de la source Atelier, puis importer graphe-dense.html sous un nouveau nom. Le graphe dense contient 14 dossiers, 16 liens et le centre. Tester les commandes de zoom et sélectionner les nœuds pour lire leurs fiches.

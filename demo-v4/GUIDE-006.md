# Chrime atelier.10 — Retrouver et récupérer

Extrayez le ZIP. Depuis le dossier extrait, lancez dans PowerShell :

```powershell
$id=[guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
```

SQLite et WebView2 sont isolés dans `%TEMP%\Chrime-Atelier-006\<GUID>`. Relancez avec le même GUID pour vérifier la persistance. Un lancement sans argument utilise le nouveau dossier `%LOCALAPPDATA%\Trucabule\Chrime-Atelier-006`.

1. Importez `fixtures/ranger.html` comme « Palette » avec un profil fictif. Créez deux dossiers puis associez Ambre aux deux. Cherchez « ambre ». Comparez les quatre vues, la fiche personnelle et son occurrence Palette. Dans Sources Chrome, vérifiez les occurrences seules. Essayez aussi une URL, un tag, un commentaire, un nom de dossier et le filtre de profil.
2. Cliquez sur l’étoile d’un dossier et d’une ressource. Retrouvez-les dans la barre des favoris après relance et cliquez sur la même étoile pour les retirer.
3. Utilisez Édition ou Ctrl+Z et Ctrl+Y après création, édition et classement en lot. Après une annulation, un nouveau geste personnel coupe le rétablissement. Les imports restent enregistrés. L’historique des gestes commence vide à chaque lancement.
4. Mettez un dossier en corbeille. La ressource partagée reste accessible depuis son autre dossier. Restaurez l’entrée. Mettez ensuite la ressource elle-même en corbeille puis réimportez fixtures/retrouver-variante.html sur Palette. L’occurrence reste consultable dans la source. La fiche personnelle reste en corbeille.
5. Fermez et relancez. Depuis Corbeille, restaurez la fiche. Un dossier dont le parent a disparu revient à la racine. Un lien dont aucun dossier actif ne subsiste revient dans À classer. Purger demande une seconde validation et coupe l’historique personnel de session. Les fichiers source et leurs occurrences demeurent disponibles.

Le tri d’ajout des fiches utilise la création personnelle. Le tri de modification utilise la dernière modification personnelle. Pour les occurrences, les deux tris utilisent les dates déclarées par l’export. Une date inconnue reste inconnue.

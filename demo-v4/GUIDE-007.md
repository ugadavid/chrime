# Chrime atelier.14 — candidat CHR-007

Extraire le ZIP et lancer depuis ce dossier :

```powershell
$id=[guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
```

SQLite et WebView2 utilisent %TEMP%\Chrime-Atelier-007\<GUID>. Conserver le GUID pour la relance.

1. Créer A, B puis un sous-dossier. Modifier le nom, la couleur, la date et choisir une icône dans la palette, en clair puis en sombre.
2. Dans chaque vue, sélectionner un dossier au centre, puis l’explorer par double-clic et par Entrée. Comparer chemin, titre et panneau gauche. En graphe le dossier courant occupe le centre.
3. Clic droit sur un dossier personnel ou sur le fond : Nouveau dossier et Nouveau lien utilisent le dossier visé.
4. Importer fixtures/atelier-003.html. Ouvrir Ranger. Sélectionner le profil puis la branche Atelier sans changer de vue. Les flèches replient les branches. Contrôler Ctrl/Maj et les deux états de Tout sélectionner.
5. Déposer la première branche Atelier sur A : attendre Atelier avec Notes, Dossier vide et deux associations. Annuler une fois, rétablir puis relancer avec le même GUID. Vérifier la source intacte et les mêmes fiches.
6. Déposer un dossier personnel au centre de B pour déplacer sa branche. Pour réordonner des frères, viser le trait en haut ou en bas en ordre manuel. Contrôler aussi les quatre commandes grisées de Ranger.

La qualification souris et clavier Windows est réservée à la recette indépendante.
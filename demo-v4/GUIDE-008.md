# Chrime atelier.15 — recette CHR-008

Extraire tous les fichiers du ZIP dans un dossier neuf. Lancer dans ce dossier :

```powershell
$id=[guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
```

La base et le profil WebView2 de cet essai se trouvent sous %TEMP%\Chrime-Atelier-008\<GUID>. Relancer avec le même identifiant pour retrouver la bibliothèque.

Créer SecondOne et FirstDossiers à la racine. Sous SecondOne, créer SousSecond et Archives. Sous FirstDossiers, créer Hors champ. Dans SousSecond, créer LienDeTest et Paramétrouilles. Associer Paramétrouilles à Archives et FirstDossiers. Ajouter dans Archives un lien à titre long.

Ouvrir SecondOne. L’Arbre replie chaque branche par son triangle. La Liste permet d’ouvrir les dossiers et affiche une seule ligne pour Paramétrouilles. Dans le Graphe, vérifier les deux associations de cette fiche et son indicateur extérieur. Cocher Afficher les associations extérieures. FirstDossiers apparaît une fois, relié à Paramétrouilles ; Hors champ reste hors du graphe. Cliquer la ressource puis le bouton du dossier extérieur dans la fiche. Vérifier en clair et en sombre le retour dans la branche, le zoom, le déplacement du fond et le recentrage.

Pour les gestes du jalon précédent, consulter GUIDE-007.md. Utiliser la commande de lancement et le dossier d’essai de ce guide CHR-008.
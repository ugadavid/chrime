# Chrime atelier.17 — arbre commun

Extraire tous les fichiers et lancer depuis le dossier extrait :

```powershell
$id=[guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
```

Cet essai crée sa base et son profil WebView2 sous %TEMP%\Chrime-Atelier-009\<GUID>. La fixture fixtures/arbre-dense.html contient Parent, 24 branches larges, deux niveaux supplémentaires et deux liens à chaque niveau. Dans Mon univers créer Destination, importer la fixture, puis copier Parent de la source vers Destination dans Ranger.

Comparer Parent dans les deux vues Arbre. Le chevron replie la branche. Un clic sélectionne, Entrée ou double-clic ouvre le dossier au centre. Haut et Bas suivent les lignes visibles, Maj étend la sélection, Ctrl+flèche déplace le focus. Les chevrons latéraux gardent le dossier courant. Dans Ranger les lignes se sélectionnent sur place. Déposer au milieu d’un dossier pour classer, au bord d’un frère personnel pour réordonner. Le titre complet est accessible au survol et dans la fiche.
Au premier affichage, seule la racine est ouverte. Dans Ranger, déplier le profil source pour atteindre Parent. Dans le centre, déplier seulement les branches à inspecter. En ouvrant un dossier depuis le centre, observer ses ancêtres dans le volet latéral.

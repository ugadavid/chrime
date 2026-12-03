# Chrime 0.1.0-atelier.8 — Ranger

Extrayez le ZIP Windows x64 dans un nouveau dossier. Depuis ce dossier, PowerShell ouvre une bibliothèque vide et son propre profil WebView2 avec

```powershell
$id = [guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
```

Répétez la dernière ligne avec le même identifiant pour retrouver le classement. Les deux stockages sont dans `%TEMP%\Chrime-Atelier-005\<GUID>`. Le lancement ordinaire utilise `%LOCALAPPDATA%\Trucabule\Chrime-Atelier-005`.

1. Créez trois dossiers personnels A, B et C. Importez fixtures/ranger.html comme « Palette » et atelier-003.html comme « Témoin ». Palette contient trois occurrences et trois URL fictives.
2. Dans Ranger, sélectionnez Ambre et Brume avec Ctrl, par case ou avec Maj depuis Ambre. Déposez la sélection à droite sur A, puis sur B. Répétez. Chaque dossier contient deux associations. Les occurrences restent à gauche.
3. Dans Mon univers, ouvrez A. Déplacez Ambre vers C. Son association à B reste en place. Ctrl-déposer ajoute une association. Dans B, « Retirer du dossier » retire uniquement l’association choisie. « Ajouter un tag » conserve les tags précédents.
4. En tri manuel, Alt-déposez un frère sur un autre de même type pour le placer avant lui. Le tri alphabétique change l’affichage. Revenez au tri manuel et relancez pour contrôler l’ordre enregistré. Déplacez un dossier sur un autre pour déplacer sa branche. Le dépôt sur un descendant doit être refusé.
5. Réimportez atelier-variante.html sous le nom Palette, puis vide.html. Confirmez explicitement le remplacement vide. Vérifiez les notes, tags, associations, titres personnels et la source Témoin. Le glossaire doit être refusé.

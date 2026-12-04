# Atelier.21 — Icônes de site hors ligne

Extraire tout le ZIP. Dans PowerShell, depuis le dossier extrait :

~~~powershell
$id = [guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
~~~

La base et WebView2 utilisent %TEMP%\Chrime-Atelier-012\<GUID>. Dans Fichier, importer fixtures\favicons\origine.html sous le nom A. Le lien « bleu » reçoit un carré bleu. Les cinq autres liens gardent leur pictogramme. Importer temoin.html comme source B : le même lien utilise la même fiche.

Dans Tous mes liens, sélectionner bleu puis Choisir une icône locale… dans sa fiche. Choisir rose.png. Vérifier la fiche et la liste, annuler par Ctrl+Z puis rétablir par Ctrl+Y. Retirer mon icône permet de retrouver celle de l’import. Réimporter variante.html sur A : une icône manuelle active reste prioritaire. Une sauvegarde suivie d’une restauration sur un nouveau GUID doit retrouver images et affectations.

Les attributs ICON de type data:image/png;base64 et les petits fichiers PNG locaux sont pris en charge (64 Kio et 128 × 128 pixels maximum). Les pixels sont ramenés dans une case de 24 × 24. Les références de sites, ICON_URI, SVG, données invalides et formats non pris en charge gardent le pictogramme de lien. Les dossiers gardent leurs propres icônes. Lorsque plusieurs sources fournissent une image pour la même fiche, la première source par identifiant qui en possède une fournit le repli. Le fichier .chrime utilise le format 2 ; les archives d’autres versions sont refusées avant remplacement.

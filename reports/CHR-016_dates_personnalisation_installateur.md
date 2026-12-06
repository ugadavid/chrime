# CHR-016 — Dates Chrome, personnalisation et illustrations du Setup

**Atelier.25 est prêt pour la recette sur Zenith Ice.** La mise à jour du véritable atelier.24 a retrouvé les dates et les personnalisations de la bibliothèque fictive sur CODEX_VM dès sa première ouverture. Aucun réimport ni changement de schéma.

## Dates des favoris

En .24, une date personnelle pouvait masquer un ajout Chrome connu. En .25, « Favori depuis le » affiche la plus ancienne date d’ajout encore conservée pour cette URL, toutes occurrences et provenances confondues. Le tri d’ajout utilise cette même valeur dans les deux sens et place les inconnues à la fin. Sources Chrome conserve l’ajout propre à chaque occurrence. La fiche présente séparément la date personnelle saisie et les dates de création et de modification de la fiche. Une date Chrome manquante reste indiquée comme inconnue. Les dossiers copiés gardent leurs propres dates personnelles.

| Exemple fictif préparé en .24 | Résultat en .25 |
|---|---|
| Même URL ajoutée en 2000, 2021 et 2025, date personnelle en 2026 | Favori depuis le 01/01/2000 |
| Favori de décembre 2025, date personnelle en 1995 | Favori depuis le 01/12/2025 |
| Favori du 04/12/2026, champ personnel vide | Date du favori visible, champ d’édition vide |
| Source sans date valide, date personnelle en 2024 | Date du favori inconnue |
| Fiche manuelle créée en .25, date personnelle du 03/02/2001 | Date du favori inconnue et date personnelle visible |

Les tris ancien et récent ont été vérifiés avec trois dates connues et deux inconnues. L’arbre compact présente les noms des éléments. Le détail reste accessible par sélection. [Capture des dates et provenances](CHR-016/dates.png)

## Dossiers et couleurs

L’arbre commun affichait un pictogramme de dossier constant. Il utilise désormais la valeur personnelle enregistrée et l’échappe pour l’affichage. Le graphe reprend aussi cette valeur dans le libellé du nœud. Un dossier portant déjà 🧶 en .24 a été retrouvé dans la navigation, l’arbre central, la liste, les tuiles, le graphe, Ranger côté personnel, la fiche et la barre des favoris. Les dossiers sources gardent leur représentation importée. [Arbre, fiche et favoris](CHR-016/arbre.png)

La création et la modification proposent le même sélecteur. Ses 96 icônes distinctes sont réparties en huit catégories de douze. La saisie libre reste disponible pour les anciennes valeurs et les choix personnels. Le sélecteur reprend le principe des catégories et des boutons nommés observé dans Textothèque. Les pictogrammes sont locaux. Les contrôles ont compté les 96 valeurs, activé Fusée avec Entrée et Atelier au pointeur, annulé une édition et retrouvé le choix enregistré au redémarrage. [Création en thème clair](CHR-016/palette-claire.png) · [Modification en thème sombre](CHR-016/palette-sombre.png)

Le bouton sous la couleur courante permet de l’ajouter ou de la retirer. Un clic sur une pastille réutilise la couleur. La palette s’enregistre immédiatement dans les préférences locales WebView2 de Chrime, y compris si l’on annule ensuite la modification du dossier. Les valeurs sont normalisées et dédoublonnées. La couleur arbitraire `#5974c1` a été ajoutée en modification, réutilisée en création puis enregistrée sur un dossier. Après redémarrage, la suppression de son favori a laissé intacte la couleur du dossier.

**Portée des sauvegardes.** Le fichier `.chrime` contient la bibliothèque SQLite, y compris les icônes et les couleurs attribuées aux dossiers. La liste des couleurs favorites appartient au profil local WebView2 et reste hors de ce fichier.

## Assistant d’installation

Les deux illustrations proviennent du SVG validé de Chrime. Le grand panneau de 656 × 1256 px et le cartouche de 256 × 256 px contiennent le même dessin mis à l’échelle proportionnellement. Inno les utilise pour l’accueil, la fin et l’en-tête des étapes intermédiaires. L’AppId demeure `Trucabule.Chrime`. Le parcours a été capturé dans l’assistant natif qui a réellement mis à jour la .24. Le contrôle visuel porte sur le DPI de CODEX_VM. [Accueil](CHR-016/setup-accueil.png) · [Installation en cours](CHR-016/setup-progression.png) · [Fin](CHR-016/setup-fin.png) · [Format du panneau Inno](https://jrsoftware.org/ishelp/topic_setup_wizardimagefile.htm)

## Préservation et contrôles

- Installation du Setup .24 de la livraison précédente, contrôlé par son SHA-256. Bibliothèque v7 isolée avec 350 liens, 350 dossiers, associations, profils et deux imports HTML fictifs supplémentaires. Mise à jour au même emplacement et réouverture du même essai. Thème sombre, taille 19 et vue Liste retrouvés.
- SHA-256 du fichier SQLite identique avant installation et après première ouverture et fermeture en .25, avant les actions d’écriture de recette : `fe0a3b8df6c6506e04b93dae6156b6540c15bf2789eb51d599607766b27380cf`. Les éditions et créations de test ont ensuite porté exclusivement sur des données fictives.
- Sur l’exécutable installé, les pilotes WebView2 ont exercé les deux thèmes, les profils par lot, l’annulation/rétablissement, la création et le dépôt dans Ranger, les défilements autonomes, l’arbre et les associations du graphe, le déplacement, le zoom et le recentrage. La recette de sauvegarde/restauration a vérifié les dialogues Windows, le refus de double instance, la copie de secours, le redémarrage et la récupération. Le rendu central avant/après restauration était identique. [Pilote CHR-016](../recette-v4/chr016.mjs)
- Les captures d’application proviennent de WebView2, les trois captures du Setup de sa fenêtre native. « Extraire tout » a été actionné dans l’Explorateur Windows. Les 20 chemins et les 20 empreintes de son extraction concordent avec le manifeste. La bibliothèque réelle et Zenith Ice n’ont pas été sollicités.
- La charge de test a été désinstallée, l’enregistrement préexistant rétabli et comparé à son export, les raccourcis préexistants remis en place. La fenêtre locale de livraison contient .23, .24 et .25. Seul l’ancien dossier de livraison .22 a été placé à la Corbeille.

## Livraison sur CODEX_VM

`C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.25-ZI\`

| Fichier | SHA-256 vérifié dans la livraison |
|---|---|
| Chrime-Setup.exe | `8de0e6b17285a2da1eacbc433b0fa524dfac39c7ad23b1e128213a6c06c0814e` |
| Chrime-0.1.0-atelier.25-win-x64.zip | `d6d26235ffa87bb1b7295e5f5c01398407707c8daf62130968082af17872c9dd` |

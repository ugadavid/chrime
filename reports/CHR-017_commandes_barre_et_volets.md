# CHR-017 — Commandes, barre d’état et redimensionnement des volets

**Atelier.26 est prête pour la recette consolidée CHR-016 et CHR-017 sur Zenith Ice.** Sur CODEX_VM, le véritable installateur .26 a mis à jour directement une installation .24 contenant une bibliothèque fictive. L’empreinte de la base est restée identique après installation et après le premier lancement. Le passage depuis .25 a fait l’objet d’un second essai indépendant.

## Sélection et commandes

À 1450 × 980, les captures montrent les mêmes trois liens sélectionnés dans le même dossier. En .26, sélectionner ou désélectionner conserve la coordonnée verticale du contenu. Le pied de fenêtre conserve les totaux de liens et dossiers et la mention « Bibliothèque locale ». Il affiche immédiatement « Aucun élément sélectionné », « 1 élément sélectionné » ou le nombre effectif, contrôlé jusqu’à 350. Le bouton de réinitialisation a été retiré de la bibliothèque d’usage. [Avant en .24](CHR-017/avant-24.png) · [Après la mise à jour directe](CHR-017/direct.png)

Les deux menus utilisent la même sélection et les mêmes opérations métier. Le menu Édition grise les commandes indisponibles. Le menu contextuel présente les commandes pertinentes. Le clic droit conserve le lot si l’objet en fait partie et cible l’objet seul dans le cas contraire. [Menu Édition](CHR-017/edition.png) · [Menu contextuel](CHR-017/contextuel.png)

| Ancienne barre | Accès en .26 | Portée contrôlée |
|---|---|---|
| Ouvrir | Édition et clic droit | Sélection courante, ouverture ciblée ou en lot selon les routes existantes |
| Associer | Édition et clic droit | Liens vers un dossier personnel |
| Déplacer | Édition et clic droit | Dossiers personnels ou liens dont l’association de départ est connue |
| Tag | Édition et clic droit | Liens sélectionnés |
| Corbeille | Édition et clic droit | Sélection personnelle, avec confirmation |
| Profil d’ouverture | Édition, clic droit et fiche | Ressources explicitement sélectionnées, dédoublonnées, sans inclure les descendants des dossiers |
| Croix | « Désélectionner » dans Édition et au clic droit | Efface la sélection et met le compteur à zéro |

Association, déplacement, tag et corbeille ont été exécutés puis annulés depuis chacun des menus. Le test a aussi refusé la confirmation de corbeille et vérifié la présence du lien. Trois profils de ressources ont été affectés ensemble par clic droit et leur affectation annulée. Le scénario CHR-014 a vérifié la fiche, Édition, un lot mixte de cinq liens et un dossier, Ctrl+Z/Ctrl+Y, les occurrences source et les associations. Une source n’offre ni déplacement ni mise à la corbeille. Les commandes de sélection sont inactives à l’arrivée dans la corbeille.

## Volets et vues

Chaque séparateur dispose d’une zone de saisie de 8 px et accepte aussi les flèches horizontales au clavier. Chrime mémorise les deux largeurs en pixels CSS dans les préférences locales. Un repli, une maximisation ou une contrainte temporaire de largeur conserve la préférence. Le centre réserve de la place selon la largeur de la fenêtre et la taille du texte. Lorsque la fenêtre est basse, la légende du graphe reste accessible par le défilement central. [Volets après réglage](CHR-017/volets-redimensionnes.png) · [Ranger](CHR-017/ranger.png)

| Contrôle | Résultat observé |
|---|---|
| Glisser Windows dans la fenêtre installée de 1246 × 803 | Bord gauche de x = 230 à 295, bord droit fixe à 1000. Puis bord droit de 1000 à 950, bord gauche fixe à 295. Maximisation Windows exercée. |
| Mesures WebView2 à 1450 × 980 | Largeurs gauche/droite de 261/276 à 335/276, puis 335/338 px. Positions de défilement centre/gauche conservées à 740/250 px. |
| Repli, réouverture et redémarrage | Repli de chaque côté sans déplacement de l’autre. Retour à 335/338 après réouverture et dans un nouveau processus. |
| Fenêtre de 860 × 720, texte à 21 px | Volets contraints à 210/210, sans débordement global dans Tuiles, Liste, Arbre et Graphe. Un glisser sur le volet gauche conserve le droit. Retour aux préférences en grand format. |
| Navigation | Arbre avec liens multiassociés, Ranger avec deux arbres et défilements autonomes, graphe avec zoom, déplacement et recentrage, contrôlés sur bibliothèque fictive. |

## Protection des données et régressions

Les deux parcours ont utilisé les Setups conservés des versions précédentes et des répertoires d’essai indépendants. Chaque prédécesseur a ouvert sa propre charge avant la mise à jour en place. L’AppId reste `Trucabule.Chrime`, le chemin programme par défaut reste celui de Chrime et le schéma SQLite reste en v7.

| Parcours | SHA-256 SQLite identique avant installation, après installation et après première ouverture en .26 | Témoins vérifiés |
|---|---|---|
| .24 → .26 directement | `cbab69154fb298197d0c1fdd64efb25d3e6dcebfeb88e6edb2a5b49dda605a3c` | 350 liens de classement, profils fictifs, imports de provenance, dossier 🧶 couleur #3d79a5, thème sombre, texte 19 px, vue Liste |
| .25 → .26 | `9af65d41322e8fcf5681966859e91e588f55fd469340faf82bc75325e4ad8cf6` | Couleur favorite locale #3868a1, thème sombre, texte 19 px, vue Liste. [Après mise à jour](CHR-017/depuis25.png) |

Sur la charge .26 issue de .24, un favori indique le 01/01/2000 et sa fiche conserve la date personnelle du 01/01/2026. Les deux sens de tri et le cas de date inconnue ont été vérifiés. L’icône du dossier est visible dans les quatre représentations, Ranger, la navigation, la fiche et les favoris. La palette compte 96 icônes distinctes. Ajout, rappel et retrait d’une couleur favorite, annulation d’édition et persistance après relance ont été exercés. [Dates](CHR-017/dates.png) · [Palette](CHR-017/palette.png)

L’ouverture a été vérifiée sur les routes fiche, lot, clic droit, double-clic, Entrée, recherche et favori, avec contrôle du message de lancement et de la sélection du profil fictif. Aucun navigateur personnel n’a été lancé. Le contrôle de sauvegarde a attendu la confirmation native de fin d’écriture avant de fermer l’application. Annulation de restauration, restauration effective, copie de secours, recherche, redémarrage et nouvel import ont abouti. La capture du contenu central avant sauvegarde et après restauration était identique.

Les pilotes qui utilisaient les anciens boutons ciblent désormais les menus. Le glisser Windows a été exercé par pilotage du pointeur natif, séparément des mesures injectées dans WebView2. Les essais ont couvert deux thèmes et plusieurs dimensions de fenêtre sur CODEX_VM. Le déplacement entre écrans physiques de DPI différents et l’appréciation du confort sur la bibliothèque réelle relèvent de la recette Zenith Ice.

## Livraison Windows

**Version 0.1.0-atelier.26, win-x64.** Dossier de transfert sur CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.26-ZI\`. Le dossier contient les deux fichiers ci-dessous, le manifeste des fichiers extraits et l’empreinte du ZIP. L’action « Extraire tout » de l’Explorateur Windows a produit 20 fichiers dont les chemins et empreintes correspondent au manifeste. Les copies finales ont été relues. La fenêtre de livraisons contient .24, .25 et .26.

| Fichier | SHA-256 |
|---|---|
| `Chrime-Setup.exe` | `fa5ab3ce7490cb0264f1de05107e0ac98c8c01c5e729bc74965a80cfaaa34cd9` |
| `Chrime-0.1.0-atelier.26-win-x64.zip` | `e4c9f79465b23ad6d20b951e1d813fed114c6584b9b41e515efa942b1eb81a6b` |

Le Setup livré a été ouvert et capturé pendant la mise à jour directe. Les illustrations et le logo sont ceux de CHR-016. [Accueil](CHR-017/setup-accueil.png) · [Progression](CHR-017/setup-progression.png) · [Fin](CHR-017/setup-fin.png)

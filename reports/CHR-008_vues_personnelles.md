# CHR-008 — Atelier.15

Brief publié avant développement au commit 9ec901a. Base atelier.14 et étude approuvée au commit 699a0ca. Maquette V4 vérifiée au blob 3126b205a6cd8d3d510b91a2b488b9b297cb95b1. Les vues lisent la projection personnelle existante. Le schéma SQLite et l’identité de l’exécutable restent ceux de l’atelier. Le dossier d’essai porte le nom Chrime-Atelier-008.

| Point | Vérification sur l’exécutable extrait |
|---|---|
| Arbre | SecondOne contient deux sous-dossiers. Paramétrouilles apparaît sous chacun. Le triangle de SousSecond réduit les deux occurrences visibles à une seule et le second clic rétablit les deux. |
| Liste | Deux dossiers ouvrables, une ligne pour la fiche partagée et une colonne de classement. Le double-clic sur SousSecond change le dossier courant. |
| Graphe de branche | Six nœuds : dossier courant, deux enfants, trois ressources. Deux arêtes de parenté et quatre associations de même style. Le titre complet est également disponible dans le titre SVG et dans la fiche. |
| Associations extérieures | La case ajoute FirstDossiers une seule fois et une cinquième association. Le nombre de parentés demeure deux. Son enfant Hors champ est absent. Décocher retire le contexte. Le bouton de la fiche ouvre FirstDossiers. |
| Gestes et thèmes | Sélection, ouverture, zoom, panoramique et recentrage rejoués par CDP. Les deux modes du graphe, l’Arbre et la Liste ont chacun une capture en clair et sombre. |
| Consolidation CHR-007 | Le pilote ranger.mjs --gestes a terminé sur un GUID neuf. Le lien initialement désélectionné a créé exactement l’association attendue en SQLite. La branche copiée, les provenances, l’annulation, le rétablissement, la relance, la navigation au clavier et par double-clic, le déplacement, le réordonnancement, les formulaires et les menus ont passé les assertions existantes. |

## Rejouer

Depuis le dépôt, passer le chemin de Chrime.Atelier.exe extrait à `node recette-v4/vues.mjs`. Le pilote construit une bibliothèque fictive au moyen des commandes de l’application. Les changements de vue utilisent le sélecteur via JavaScript. Les clics et le déplacement de la vue utilisent CDP sur la WebView du processus lancé. La deuxième exécution fixe la surface à 1500 × 1000 pixels CSS. Pour CHR-007, définir `$env:CHRIME_ATELIER_ESSAI='Chrime-Atelier-008'` puis lancer `node recette-v4/ranger.mjs <exe> --gestes`. Le dialogue d’import est adressé au PID du pilote. Ces parcours ne qualifient pas le pointeur Windows. [Guide de recette](../demo-v4/GUIDE-008.md)

## ZIP et contrôle indépendant

Dot a isolé le défaut d’atelier.14 avec « Extraire tout » sur CODEX_VM. Les deux ZIP témoins contenaient les mêmes 440 fichiers, écrits par le même outil sans entrée racine vide. Avec les noms préfixés par ./, Explorer a extrait zéro fichier. Avec les noms directs, les 440 fichiers ont été extraits et toutes leurs empreintes correspondaient. Ce résultat identifie le préfixe comme cause suffisante dans cet essai.

Atelier.15 a été produit avec zipfile de Python 3.13.17, compression Deflate méthode 8, ZIP64 désactivé. Le générateur vérifie toutes les entrées avant et après écriture, rejette les segments vides, . et .., les chemins absolus, les séparateurs inverses et les doublons insensibles à la casse. Il écrit seulement des fichiers. L’entrée de lancement est Chrime.Atelier.exe à la racine. Le contrôle a vérifié les CRC, extrait tous les fichiers avec zipfile dans un dossier neuf et comparé chacun à la publication par SHA-256. Résultat : **442 sur 442**. Les deux pilotes ont lancé cet exécutable extrait. Le verdict « Extraire tout » pour ce ZIP appartient à la recette indépendante de Dot.

Livraison sur CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.15-ZI\`. Le dossier contient le ZIP, SHA256.txt, l’inventaire complet ARBRE-SHA256.txt, le guide et les captures. Les captures à la taille de référence se trouvent dans captures/1500x1000. Le jeu de données et le parcours sont reproductibles dans le pilote vues.mjs.

**Chrime-0.1.0-atelier.15-win-x64.zip** — SHA-256 `59c4b254624210877d4d09bb82e15f0675c376f4f3c44f2d8c6dff437a3fbd84`.

## Recette indépendante Dot sur CODEX_VM

Le ZIP de livraison, sans réempaquetage, a été sélectionné dans l’Explorateur Windows puis entièrement extrait par « Extraire tout » dans un dossier neuf. Les 442 fichiers obtenus correspondent aux 442 entrées, sans fichier supplémentaire, absent ou modifié d’après la comparaison SHA-256 fichier par fichier. Le ZIP et le commit de livraison ont également été vérifiés.

Les trois parcours `vues.mjs`, `ranger.mjs --gestes` et `atelier.mjs --classement` ont été rejoués avec succès depuis l’exécutable issu de cette extraction, dans des bibliothèques fictives isolées. Les captures Arbre, Liste et Graphe ont été contrôlées dans le cadre visuel V4. Dans le Graphe, le passage du mode branche au mode étendu ajoute seulement le dossier externe associé, sans ses enfants ni nouvelle parenté. Les titres très longs peuvent être tronqués dans le cadre du graphe ; ils restent accessibles dans son titre SVG et dans la fiche. Le diagramme reste limité à la portée locale annoncée.

La fenêtre du même exécutable s’est ouverte lors d’un lancement indépendant. L’outil de contrôle a cependant refusé de se rattacher à cette fenêtre, qu’il attribue à tort à `ICLab.AtelierAnonymisation`, y compris après réénumération. L’Explorateur a pu être piloté normalement. Le glisser-déposer au pointeur Windows, le double-clic physique et les sélecteurs natifs ouverts ne sont donc pas qualifiés. Les résultats du tableau et de CHR-007 restent ceux des pilotes sur l’application, pas une recette manuelle complète. Aucun changement de configuration, d’architecture ou de données personnelles ; aucune intervention sur Zenith Ice.

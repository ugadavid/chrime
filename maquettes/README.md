# Maquettes

Prototypes HTML exploratoires de Chrime, avec données fictives uniquement. Conserver les versions pour comparer les choix ergonomiques. Ne pas les confondre avec des versions applicatives ni avec une décision de technologie.

## Chrime 02 — 3 décembre 2026

[chrime-v2.html](chrime-v2.html) — fichier autonome à télécharger et ouvrir localement dans Chrome. Aucune installation ni dépendance externe.

Essais : Mon univers / Sources Chrome / Ranger, quatre vues, recherche, tri, commentaires, dossiers imbriqués, sélection multiple, glisser-déposer, favoris, corbeille, annuler/rétablir, sauvegarde/restauration JSON et réglages visuels.

Limites : import et ouverture multiprofil simulés ; icônes de démonstration et non favicons réels ; graphe local plafonné ; ordre manuel intra-dossier et filtres temporels détaillés non implémentés. Les sources sont des occurrences fictives ; la suppression globale d'une ressource masque son occurrence tant qu'elle n'est pas restaurée. Persistance locale selon la politique du navigateur pour les fichiers locaux. Aucune donnée réelle ne doit être saisie dans cette maquette.

Contrôles effectués : relecture du fichier publié, longueur et syntaxe JavaScript. Recette interactive sur ZI non effectuée ; à réaliser par le propriétaire. Ce prototype ne décide pas du framework ou du stockage définitif.


## Chrime 03 — retours de recette ergonomique

[chrime-v3.html](chrime-v3.html) conserve la v2 et reprend ses fonctionnalités. Bandeau compact : menus Fichier/Édition/Créer/Aide, recherche réduite, accès Mon univers / Sources Chrome / Ranger sur la même ligne que les réglages, favoris épinglés directement sous cette ligne. Dates de création des dossiers affichées et éditables, dates initiales fictives. Maj+clic sélectionne une plage visible ; Ctrl+clic sélectionne individuellement. Glisser-déposer d'un élément sélectionné transporte la sélection entière, en préservant les autres associations et en refusant les cycles. Stockage de démonstration distinct de la v2. Les limites de la v2 concernant Chrome, le graphe et les tris restent applicables. Syntaxe JS contrôlée après publication ; recette interactive sur ZI non effectuée.


## Chrime 04 — logo et volets latéraux

[chrime-v4.html](chrime-v4.html) : logo vectoriel loupe crème, manche turquoise, étoile violette agrandie et décalée de 15 unités vers la droite, masquée par le verre. [SVG autonome](chrime-logo.svg). Volets gauche et droit indépendamment rétractables en bandeaux de 52 px, état mémorisé si le stockage local est disponible. À gauche, raccourcis des dossiers racines et accès rapides ; à droite, boutons ouvrant la fiche, le commentaire ou les informations de la sélection. V3 préservée, stockage de démonstration V4 distinct. Syntaxe JS et présence distante vérifiées ; recette graphique et interactive sur ZI à effectuer. Les limites précédentes restent applicables.

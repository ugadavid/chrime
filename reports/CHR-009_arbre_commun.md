# CHR-009 — Arbre commun, atelier.16

Brief publié au commit 77b45d3 avant développement, depuis la recette atelier.15 d0c80a2. La maquette canonique conserve son blob 3126b205a6cd8d3d510b91a2b488b9b297cb95b1.

## Référence Windows et rendu Chrime

Sur CODEX_VM, le retour au dossier fictif Enfant depuis Petit enfant dans le véritable Explorateur a montré deux lignes de détail, dossier et fichier alignés sur le même axe avec des icônes de type, une ligne sélectionnée teintée et un contour de focus. Dans la navigation, le chevron de Ce PC est distinct du libellé et les lecteurs sont en retrait. Dot a également observé le dépliage sans navigation, la sélection par Maj+Bas et l’ouverture par Entrée. La capture native a été observée dans le contrôle du bureau. Les captures livrées sur disque proviennent de Chrime.

Un même composant dessine les arbres du centre, des volets latéraux et des deux côtés de Ranger. Chaque ligne réserve une place au chevron puis à l’icône. Hauteur minimale 28 px CSS, retrait 16 px par niveau, icônes de dossier et de lien distinctes. Le libellé complet est disponible au survol. Les arbres latéraux montrent les dossiers. Les vues centrales de classement et Ranger incluent les ressources. Le tri manuel personnel et l’ordre original des occurrences peuvent différer après copie.

## Recette sur les fichiers extraits

Le pilote a créé une bibliothèque neuve avec trois dossiers de destination, puis importé un vrai export fictif Netscape et copié sa branche. **409 dossiers et 818 liens** sont présents dans chaque classement. La branche comporte quatre niveaux, jusqu’à 24 sous-dossiers directs et des liens à chaque niveau. L’inspection porte sur 1 226 descendants du dossier Parent. SQLite comptait 818 associations après copie.

| Contrôle | Mon univers | Sources Chrome |
|---|---:|---:|
| Axe gauche réel des icônes par niveau, px CSS | 273, 289, 305, 321 | 273, 289, 305, 321 |
| Ouverture de Parent, ms | 158 | 205 |
| Repli, dépliage, repli, dépliage, ms | 101, 148, 143, 101 | 144, 145, 57, 139 |

Mesures du dernier parcours depuis le ZIP, du début du geste CDP à la lecture du DOM résultant, sur CODEX_VM. Elles incluent le coût du pilote et ne constituent pas des percentiles de performance. Une précédente passe a mesuré 148 et 103 ms à l’ouverture. Dans les deux contextes, Maj+Bas après repli a sélectionné le frère visible suivant. Le premier clic a conservé l’ordonnée de la ligne pendant la fenêtre de double-clic.

| Parcours | Résultat |
|---|---|
| Ranger et édition CHR-007 | Sélection sur place, triangles, lien seul et branche entière, source intacte, undo/redo, relance, navigation double-clic/Entrée dans les quatre vues, menus, palette, dépôts personnels et ordre manuel réussis. |
| Classement par lot | Ctrl/Maj, dépôt répété, changement de thème, réordonnancement, associations, tags, réimport et relance réussis. Le pilote attend désormais la fin du positionnement du menu avant de choisir son action. |
| Vues CHR-008 | Liste, sélection, dossiers ouvrables, deux modes du graphe, pan, zoom, recentrage et parcours du dossier extérieur réussis dans les deux thèmes. |

Les essais ont lancé Chrime.Atelier.exe depuis l’extraction. Le pilote injecte les événements de pointeur et de clavier dans WebView2 par CDP. Le dialogue d’import est adressé au PID de cet essai. Les gestes sur la fenêtre Chrime ne constituent donc pas une recette au pointeur Windows. La vérification native décrite plus haut concerne uniquement l’Explorateur de référence.

## Reproduction et livraison

Voir [le guide](../demo-v4/GUIDE-009.md). Depuis le checkout, définir `$env:CHRIME_ATELIER_ESSAI='Chrime-Atelier-009'` et passer le chemin absolu de l’EXE extrait à `node recette-v4/ranger.mjs <exe> --arbre`, puis à la variante `--gestes` et au même pilote sans option. Le générateur [fixture_arbre.py](../recette-v4/fixture_arbre.py) reproduit l’export inclus.

Répertoire CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.16-ZI\`. Dans captures, arbre-personnel.png et arbre-source.png montrent le jeu dense ; ranger-clair.png et ranger-sombre.png montrent les deux panneaux. ARBRE-SHA256.txt contient l’inventaire.

ZIP Chrime-0.1.0-atelier.16-win-x64.zip, SHA-256 `0d542d8eeb75a308c463e9e4808a4cd4eac4c3d606616b14e050eba17e4c44ec`. Le générateur CHR-008 a vérifié le Deflate, les noms relatifs, les CRC et les empreintes des **443 fichiers extraits**. Le contrôle indépendant « Extraire tout » de cette archive revient à Dot.

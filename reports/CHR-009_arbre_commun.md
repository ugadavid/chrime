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

## Correctif atelier.17 — premier affichage et chemin courant

Dot a validé l’extraction Explorateur d’atelier.16 (443/443), puis refusé son ouverture intégrale des branches. Atelier.17 ouvre initialement la racine synthétique. Le premier affichage de Mon univers sur la bibliothèque dense contient quatre lignes latérales : la racine, A, B et C. La racine des sources montre le profil Palette replié. Ouvrir Parent depuis le centre par Entrée révèle son ancêtre dans le volet latéral. B et C restent visibles. Au centre, Parent affiche ses 24 sous-dossiers et deux liens directs, soit 26 lignes pour 1 226 descendants.

Chaque arbre conserve ses ouvertures explicites en mémoire pendant la session. Le chemin latéral se recalcule lors d’un changement de dossier. Un repli explicite reste effectif aux rendus suivants. Si le repli masque une occurrence sélectionnée qui n’est plus visible ailleurs dans cet arbre, sa sélection revient à la branche repliée. Le focus clavier revient sur cette ligne.

Depuis le ZIP extrait, le pilote dense a redémarré sur la bibliothèque déjà remplie de 409 dossiers et 818 ressources par contexte, puis capturé le premier écran avant tout clic. Il a ouvert trois niveaux au moyen de leurs chevrons, vérifié les axes d’icônes (273, 289, 305, 321 px), la plage Maj+Bas, la stabilité au clic et le repli sur un descendant sélectionné. Après repli, le dossier portait le focus et la seule sélection. Deux changements de thème ont conservé les 26 lignes. Les parcours --gestes, classement par lot et vues.mjs ont aussi réussi sur cette extraction. Les interactions sont des événements CDP sur le véritable exécutable.

Livraison sur CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.17-ZI\`. Le répertoire captures contient premier-lancement.png, racine-personnel.png, racine-source.png, niveau-courant-personnel.png, niveau-courant-source.png, arbre-personnel.png et arbre-source.png.

ZIP Chrime-0.1.0-atelier.17-win-x64.zip. SHA-256 `82d7b9dddab6e4a366514beb610a9da519ebb35ad5150659e3a8cf9113462c31`. Extraction logicielle et comparaison individuelle : 443 fichiers sur 443. Le contrôle « Extraire tout » de ce nouveau ZIP revient à Dot.

## Recette indépendante Dot — atelier.17

Sur CODEX_VM, le ZIP final a été extrait avec **Extraire tout** dans l’Explorateur Windows 11 ; les 443 fichiers correspondent à l’archive, chemins et SHA-256 individuels compris, sans fichier manquant ni supplémentaire. SHA-256 du ZIP : `82d7b9dddab6e4a366514beb610a9da519ebb35ad5150659e3a8cf9113462c31`.

L’exécutable de cette extraction a servi à la recette indépendante. Comparaison visuelle des captures de Chrime avec l’Explorateur réel : lignes compactes sans cartes ni guides verticaux, petits chevrons indépendants, icônes de type et retrait régulier. Sur 409 dossiers et 818 liens fictifs par contexte, les axes des icônes contrôlés sont 273, 289, 305 et 321 px CSS dans les deux arbres. Au lancement seule la racine est dépliée dans le volet latéral personnel ; entrer dans Parent révèle son chemin sans déplier ses branches voisines. Les captures montrent aussi le même rendu dans Mon univers et Sources Chrome malgré leurs ordres de données propres. Ont réussi depuis l’extraction Windows : `ranger.mjs --arbre`, `ranger.mjs --gestes` et `vues.mjs`.

Le contrôle natif a fonctionné sur l’Explorateur (chevron, sélection et navigation), mais refuse la fenêtre Chrime qu’il rattache à l’identité de Fuoricampo. Dans Chrime, le clavier et le pointeur ont donc été pilotés par WebView2/CDP ; pas de qualification au pointeur Windows natif. Aucun changement de configuration pour contourner cette limite, aucune intervention sur Zenith Ice.
Le pilote historique `atelier.mjs --classement` a été adapté pour déplier explicitement les ancêtres du « Dossier vide ». Relancé depuis la même extraction, il a validé le véritable dialogue Windows d’import, les rejets et annulations sans changement SQLite, le remplacement confirmé, le redémarrage et les contrôles de graphe existants. Cette adaptation ne modifie pas le binaire livré.

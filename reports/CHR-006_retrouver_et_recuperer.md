# CHR-006 — Retrouver et récupérer

**Atelier.10 prêt pour la recette indépendante de Dot.** Base de travail atelier.8 à `0cb4855e77f39d0ed2c0c651c7684b69e6c64711`. Le blob de la maquette V4 reste `3126b205a6cd8d3d510b91a2b488b9b297cb95b1`.

## Bilan du classement personnel

| Jalon | Livraison | Fonction exercée depuis le ZIP final |
|---|---|---|
| [CHR-004](CHR-004_mon_univers_socle.md) | atelier.5 | Dossiers, fiches, associations multiples, quatre vues d’une même ressource. |
| [CHR-005](CHR-005_rangement_et_gestes.md) | atelier.8 | Ranger, lots, sélection Ctrl/Maj, dépôt, ordre des frères, séparation source et classement. |
| CHR-006 | atelier.10 | Recherche, filtres, favoris, annuler/rétablir et corbeille persistante. |

Le ZIP final Windows x64 est `Chrime-0.1.0-atelier.10-win-x64.zip`. SHA-256 **`957C2808C1F405AEDF6574BAFED1097A0B06C6033E6E07A2D180066F3838E240`**. Sur CODEX_VM, le dossier `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.10-ZI\` contient l’archive, le guide, l’empreinte et les captures. L’empreinte d’atelier.8 a également été relue et concorde avec le rapport CHR-005.

## Règles et vérifications

- **Recherche.** Le pilote retrouve une fiche par son titre, son URL, son tag et son commentaire, et un dossier par son commentaire. Pour Ambre, classé dans deux dossiers, il contrôle dans chacune des quatre vues une seule projection personnelle et sélectionne l’occurrence distincte de Palette. La fiche de droite identifie la source et son profil déclaré. Le filtre de profil fonctionne aussi sans saisie. Le tri d’ajout et celui de modification donnent des ordres opposés pour les deux dates de la variante. L’arbre présente les ancêtres comme contexte. Le graphe marque les occurrences par un globe et liste les résultats au-delà de sa capacité de dessin.
- **Favoris.** Étoiles dossier et ressource, barre, persistance après relance et retrait par la même étoile. La mise en corbeille masque les favoris concernés. Une restauration les rend de nouveau visibles.
- **Historique.** Undo/redo au clavier sur création et lot, menu Édition sur édition. Un nouveau geste après annulation coupe le rétablissement. Le pilote importe une autre source après une association en lot, annule puis rétablit le lot et compare les occurrences SQLite. Un second essai importe l’URL exacte d’une fiche créée manuellement puis annule sa création. L’occurrence et l’identité de ressource survivent, et rétablir restitue la fiche personnelle.
- **Corbeille.** Le pilote met une ressource partagée en corbeille puis remplace Palette par un export modifié. Le titre d’occurrence est actualisé et la fiche reste masquée. Après fermeture complète, l’historique est vide et trois entrées de corbeille sont présentes. Le dossier restauré dont le parent est indisponible revient à la racine. La ressource retrouve son dossier actif. Après disparition de son dernier dossier, elle reste dans À classer. Une purge exige le dialogue et sa validation. L’annulation conserve l’entrée.
- **Stockage.** Corbeille, épingles, associations et métadonnées sont en SQLite dans une bibliothèque de schéma 4 créée à neuf. L’historique de session conserve en mémoire les états personnels avant/après chaque geste. Un rejeu se fait en transaction. Les tables de sources, occurrences et provenances restent hors de cet historique. La purge validée coupe les deux piles. Une fiche personnelle purgée conserve une marque de retrait pour que l’import seul ne la recrée pas.

## Régression et comparaison

Quatre pilotes ont exécuté le binaire extrait avec des GUID distincts. La recette CHR-003 couvre le vrai sélecteur, export nominal, glossaire, HTML tronqué, fichier identique, remplacement modifié, vide et tous exclus, refus et annulations dont Échap, confirmation et redémarrage. Les 8 et 31 cadres des deux graphes sont sélectionnables aux deux zooms, sans intersection. CHR-004 et CHR-005 couvrent à nouveau l’édition, le double classement, les déplacements, le refus de cycle, l’atomicité du lot incompatible et les réimports.

L’original et le paquet ont tourné simultanément à **1 244 × 771 px CSS**, DPR 1 et zoom 1. Pour la fixture personnelle équivalente, les écarts RGB sur le viewport entier sont **39 / 66 / 99 / 14** en tuiles, arbre, liste et graphe, et **0** en sombre avec volets repliés. Dans Ranger, le rectangle intérieur de comparaison conserve **14 pixels différents en clair et 0 en sombre**. Les captures montrent les mêmes cadres et placements. La fiche source et le statut réel restent visiblement distincts du texte de démonstration.

Les différences visibles propres au jalon sont les rubriques qui distinguent les résultats, le globe des occurrences dans le graphe, le tri de modification, les états des étoiles et des commandes d’historique, et le bouton de purge avec sa confirmation. Les planches `comparaison\retrouver.jpg` et `comparaison\ranger.jpg` accompagnent les PNG pleine taille dans les sous-dossiers retrouver, univers, ranger et import, dont les captures des dépôts clair/sombre et des modales.

## Rejouer sur CODEX_VM

Extraire intégralement dans un nouveau dossier. Depuis le checkout :

```powershell
$exe='C:\chemin\extrait\Chrime.Atelier.exe'
& $exe --essai ([guid]::NewGuid().ToString())
$env:CHRIME_ATELIER_ESSAI='Chrime-Atelier-006'
dotnet build recette-v4/reference/ReferenceV4.csproj -c Release
node recette-v4/retrouver.mjs $exe
node recette-v4/univers.mjs $exe
node recette-v4/ranger.mjs $exe
node recette-v4/atelier.mjs $exe --classement
```

Le GUID isole SQLite et WebView2 sous `%TEMP%\Chrime-Atelier-006\<GUID>\`. Chaque pilote annonce son dossier de captures. [Guide pratique](../demo-v4/GUIDE-006.md) · [Source initiale](../fixtures/ranger.html) · [Variante de réimport et dates](../fixtures/retrouver-variante.html)

La recette couvre le DPI de CODEX_VM, les données fictives fournies et les gestes d’entrée Chromium sur les fenêtres des pilotes. Les dialogues Windows sont ciblés par PID. La souris physique, d’autres DPI, les écritures multi-instances et la consommation mémoire de l’historique avec une très grande bibliothèque n’ont pas été évalués.


## Clôture · recette indépendante de Dot

**Verdict : atelier.10 prêt pour l’essai utilisateur.** ZIP et SHA de livraison vérifiés. Les trois jalons ont été contrôlés successivement depuis les ateliers.5, .8 et .10. Depuis une nouvelle extraction du ZIP final sur CODEX_VM, j’ai rejoué les quatre parcours avec quatre GUID neufs, ouverture des fenêtres livrées et lectures SQLite.

- **CHR-004 :** dossiers et fiches éditables, même ressource dans deux dossiers sans doublon, accès à la même fiche par les quatre vues, état retrouvé après relance.
- **CHR-005 :** cases et Ctrl/Maj, glisser-déposer depuis Ranger, déplacement et retrait ciblés, ordre manuel, refus de cycle et du lot incompatible. Un réimport ne remplace ni le classement personnel ni la source témoin.
- **CHR-006 :** recherche et filtres, séparation des occurrences source et de la fiche personnelle, favoris de dossier et de lien persistants, annulation et rétablissement au clavier et au menu. Annuler un geste n’efface pas l’import qui a suivi. Corbeille persistante, restauration de secours et confirmation de purge vérifiées.
- **CHR-003 :** import et protections rejoués, dont fichier identique, faux export ou export tronqué, vide, liens tous exclus, annulation et remplacement confirmé. Persistance après arrêt complet vérifiée.

Maquette et ZIP comparés à données égales sur deux fenêtres de 1 244 × 771 pixels. Le diff des quatre vues retrouve 39 / 66 / 99 / 14 pixels respectivement (essentiellement des contours) et zéro avec les deux volets repliés en sombre. Dans la zone centrale de Ranger : 14 pixels de bord en clair, zéro en sombre. J’ai également regardé les captures des résultats réels, du dépôt et des confirmations, plutôt que de me fier au seul diff. Le blob de la V4 originale est intact.

Lancement normal sur une bibliothèque neuve, sans migration ; les anciennes bibliothèques et livraisons ne sont pas modifiées. L’ouverture réelle dans Chrome, la sauvegarde/restauration de bibliothèque, l’installateur et les finitions de la barre de titre restent hors chantier. Un seul DPI de Windows a été testé, sur CODEX_VM avec des données fictives ; ni Zenith Ice ni une campagne multi-instance. Clôture à CHR-006.

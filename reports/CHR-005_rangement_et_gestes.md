# CHR-005 — Ranger et gestes de classement

Atelier Windows x64 **0.1.0-atelier.8**, préparé sur CODEX_VM depuis `b7bf40553021b7e27d7da38db6cd5fb612c9717b` pour la recette indépendante de Dot. Le blob de la V4 canonique reste `3126b205a6cd8d3d510b91a2b488b9b297cb95b1`.

## Classement

Une commande de classement utilise une transaction SQLite. Le dépôt depuis la source vérifie l’empreinte de la source et l’identité de chaque occurrence avant de créer les associations. Deux occurrences de la même URL ont une seule fiche. Le dépôt personnel déplace l’association du dossier courant. Ctrl-déposer ou « Associer » conserve les associations précédentes. Le retrait porte sur le couple dossier–ressource. Les tags sont additifs. Un lot incompatible est annulé en entier.

Déposer un dossier sur un autre déplace sa branche. Alt-déposer en tri manuel insère avant le frère ciblé, pour des dossiers ou des ressources du même parent. L’ordre des ressources appartient à chaque association. L’ordre des dossiers appartient à la fratrie. Les autres tris sont des projections. Le schéma personnel 3 utilise un nouveau répertoire de bibliothèque.

## Vérifications du paquet extrait

| Parcours | Résultat observé |
|---|---|
| Ranger | Cases, Ctrl et Maj, deux liens déposés dans A et B, répétition, quatre associations uniques. Le pilote envoie les événements de pointeur et de clavier au WebView du programme lancé. Le navigateur fournit les données du glisser. Les tables source, occurrence et provenance sont comparées avant et après dépôt. |
| Mon univers | Déplacement A → C, retrait dans B, ajout avec Ctrl, tags individuels et communs, refus atomique d’un lot mêlant dossier et ressource. Déplacement d’une branche, refus de cycle et ordre manuel des frères. Le tri alphabétique conserve les positions SQLite. Contrôle des associations après fermeture et relance. |
| Réimport | Réimport modifié, puis remplacement vide explicitement confirmé. Conservation des fiches personnelles, tags, associations et occurrences témoins. La recette d’import séparée vérifie aussi glossaire, HTML tronqué, identique, vide et tous exclus, refus, Échap, annulation et persistance. Les graphes de 8 et 31 cadres restent sélectionnables sans intersection à deux zooms. |
| CHR-004 | Création et édition, association multiple, quatre vues, profil d’ouverture vide et relance. Référence et programme extrait ont donné de nouveau 39 / 66 / 99 / 14 pixels RGB différents pour tuiles / arbre / liste / graphe et zéro pour les deux volets repliés en sombre. |

## Comparaison de Ranger

La référence ouvre la maquette du dépôt dans son propre processus. Le paquet reçoit trois dossiers par formulaires et trois ressources par import natif de **ranger.html**. La référence reçoit les mêmes données, sélection et focus. Les deux surfaces mesurent **1 244 × 771 px CSS**, DPR et zoom 1, texte 17 px. Les deux sections mesurent chacune 349 × 329,094 px aux mêmes positions. Chacune des trois lignes mesure 311 × 65,625 px aux mêmes coordonnées.

La planche juxtapose l’original à gauche et l’atelier à droite, en clair puis en sombre. Les cadres, libellés, contours sélectionnés et coches concordent. Sur la zone centrale intérieure comparée, rectangle (252,351) à (962,679) exclu, 14 pixels diffèrent en clair et zéro en sombre. La différence visible hors de cette zone concerne la fiche de droite qui présente l’occurrence et sa provenance réelle, ainsi que le statut de bibliothèque en pied de fenêtre. Les captures de dépôt montrent la cible pendant le geste. La comparaison a permis de corriger une case dont la coche disparaissait au rendu et une surbrillance de source résiduelle.

## Livraison et reproduction

Sur CODEX_VM, dossier `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.8-ZI\`. ZIP `Chrime-0.1.0-atelier.8-win-x64.zip`. SHA-256 `7642F1862E704F04F049491B2238D00A1F4F534D13F041035FF19F16C78D6246`. Le dossier comparaison contient inspection.jpg, ranger, univers et import. Les fichiers PNG et JSON de cette livraison contiennent uniquement les essais fictifs.

Depuis le checkout, après extraction intégrale du ZIP dans un nouveau dossier :

```powershell
$exe = 'C:\chemin\extrait\Chrime.Atelier.exe'
& $exe --essai ([guid]::NewGuid().ToString())
dotnet build recette-v4/reference/ReferenceV4.csproj -c Release
node recette-v4/ranger.mjs $exe
$env:CHRIME_ATELIER_ESSAI = 'Chrime-Atelier-005'
node recette-v4/univers.mjs $exe
node recette-v4/atelier.mjs $exe --classement
```

Chaque pilote lance ses propres processus et publie son chemin de captures. Le GUID isole SQLite et WebView2 sous `%TEMP%\Chrime-Atelier-005\`. Certaines listes déroulantes du pilote sont renseignées par leur événement de changement. Les gestes critiques du classement sont pilotés par le protocole d’entrée Chromium, les dialogues natifs par identifiant de processus. Vérifications limitées à la configuration DPI de CODEX_VM. Les gestes avec un périphérique physique et les écritures concurrentes entre deux instances restent à vérifier.

[Guide de recette](../demo-v4/GUIDE-005.md) · [Fixture de sélection et de dépôt](../fixtures/ranger.html) · [Pilote Ranger](../recette-v4/ranger.mjs)

# CHR-007 — Consolidation des gestes et candidat atelier.13

## Recette native préalable sur atelier.10

Le brief a été publié avant développement à bf06376b11a2676843cb49a775c4e967a3cadd17. Le checkout de départ correspond au rapport cbcb9b5, dont le seul changement depuis atelier.10 est documentaire.

Sur CODEX_VM, le ZIP atelier.10 a été extrait à neuf et lancé avec le GUID 7517324d-f779-4dab-8aaf-f36e82a7b922. Windows a annoncé le processus 2664. Le contrôle natif a trouvé la fenêtre Chrime 524766 puis a refusé deux fois de la rattacher après une nouvelle énumération. L’erreur était « window id 524766 no longer belongs to ICLab.AtelierAnonymisation; current owner is ICLab.AtelierAnonymisation ». Aucun clic, double-clic, glisser ni événement clavier n’a atteint Chrime par cet outil.

Les huit KO rapportés par David restent donc à reproduire sur le ZIP de référence avant développement. Les treize acquis et les trois contrôles ouverts restent à rejouer. Les résultats CDP antérieurs ne mesurent pas la navigation native, le déplacement du pointeur ni la découvrabilité des commandes. Aucun correctif produit ou nouveau ZIP n’a été réalisé à cette étape.

[Étude isolée Arbre, Liste et Graphe](../maquettes/propositions-CHR-008/lectures.html). Ouvrir le fichier HTML localement pour examiner les trois représentations du même jeu fictif. Le graphe propose une lecture gauche → droite, six nœuds distincts et six relations, dont deux associations à la fiche partagée. Le titre long est dessiné sur deux lignes. Le document reste hors du produit. L’inspection visuelle native de cette proposition reste à faire.


## Candidat du 4 décembre, après reprise du développement

**Atelier.13 livré pour qualification indépendante.** Les constats Windows ci-dessus concernent atelier.10. Sur atelier.13 les cinq parcours ci-dessous ont utilisé le programme extrait, les événements Chromium, les formulaires WebView2 et des lectures SQLite sur des GUID neufs. Certaines listes, couleurs et dates ont été renseignées par JavaScript. Les résultats automatiques ne constituent pas la recette ordinaire de David.

| KO utilisateur | Fait de source et correction | Observation du pilote sur atelier.13 |
|---|---|---|
| Modifier un dossier | Le formulaire proposait un champ libre pour l’icône. Palette de huit icônes nommées, champ conservé et contrôles de date adaptés au thème. | Menu Modifier, choix 🧰 et renommage. Nom, couleur et icône relus dans la même ligne SQLite. |
| Ranger depuis la source | Le bouton de dossier ouvrait Sources. Le nom sélectionne désormais dans Ranger et une flèche séparée replie. Le dépôt vérifie l’empreinte source et copie en transaction. | Profil sélectionné sans quitter Ranger, branche repliée puis dépliée. Copie du premier Atelier sous A avec Notes, Dossier vide et deux rattachements. Sources, occurrences, provenances et identités de ressources identiques avant/après. Une annulation retire toute la copie. Rétablissement et relance vérifiés. |
| Modifier l’ordre manuel | Le dépôt précédent exigeait Alt. Les bords supérieur et inférieur indiquent désormais avant et après par un trait. | Bord inférieur de C visé sans Alt depuis B. Ordre SQLite A, C, B. |
| Déplacer une branche | Le dépôt central personnel déplace le dossier avec ses descendants. Les noms à droite sélectionnent dans Ranger. | Dépôt central depuis le panneau personnel sur B. Le parent change et les deux sous-dossiers restent rattachés. Refus du cycle rejoué. |
| Naviguer en tuiles | La sélection reconstruit le DOM et l’apparition de la barre de lot peut déplacer la tuile entre deux clics. | Deux clics au même point puis, sur une visite distincte, sélection et Entrée ouvrent A. |
| Naviguer en arbre | L’ouverture au clavier utilise l’identité du dossier sélectionné. | Entrée et double-clic ouvrent A depuis son libellé central. |
| Naviguer en liste | Même règle de sélection et d’ouverture. | Les deux routes ouvrent A depuis la ligne centrale. |
| Naviguer en graphe | Le dossier courant occupe une seule fois le centre. Les associations au dossier courant aboutissent à ce nœud. | Double-clic et Entrée sur le cadre A. Un seul cadre porte ensuite son identité. Le placement radial est conservé. |

Sur le fond vide du dossier C, le pilote a ouvert Nouveau dossier dans les deux thèmes et vérifié le parent proposé. La date choisie a été relue en SQLite. Les captures sont dans le sous-dossier captures de la livraison.

Le pilote a également vérifié les quatre contrôles désactivés dans Ranger, la bascule Tout sélectionner / Tout désélectionner et le menu de création de lien sur un dossier. Les propositions CHR-008 restent à part. Le blob de la maquette canonique est 3126b205a6cd8d3d510b91a2b488b9b297cb95b1.

## Acquis et contrôles ouverts

Les pilotes univers, ranger, retrouver et atelier ont réussi sur le ZIP extrait. Ils couvrent création de dossier et sous-dossier, création et modification de fiche, commentaires et tags, associations multiples, import HTML, sélections Ctrl/Maj, glisser de plusieurs liens, recherche par titre/URL/tag, épingles, annulation, rétablissement, corbeille et restauration. Les trois vérifications ouvertes ont été rejouées sur données fictives : filtre par profil, persistance après fermeture complète, réimport modifié puis vide avec conservation du classement. Pour Ranger, les rectangles comparés en clair et sombre gardent les positions et dimensions de référence à 1 244 × 771 px CSS.

## Remise à Dot

Dossier sur CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.13-ZI\`. Archive `Chrime-0.1.0-atelier.13-win-x64.zip`. SHA-256 `9F90DFEED96E2BC33DF59018E079EE7E0A7382538D7BE4FBD51507F9CD5062A1`. L’empreinte de l’archive atelier.10 a été revérifiée. Les numéros 11 et 12 correspondent aux candidats de développement ayant permis de corriger le double-clic et le menu contextuel.

[Guide de recette](../demo-v4/GUIDE-007.md). Après extraction, lancer `.\Chrime.Atelier.exe --essai <GUID>`. Le GUID isole SQLite et WebView2 sous `%TEMP%\Chrime-Atelier-007`. Depuis le checkout, avec la variable CHRIME_ATELIER_ESSAI égale à Chrime-Atelier-007, le parcours spécifique est `node recette-v4/ranger.mjs <exécutable-extrait> --gestes`.

Dot doit encore qualifier au pointeur Windows les huit KO, la facilité de viser le repère de dépôt, le sélecteur natif de couleur et le calendrier déployé dans les deux thèmes. Aucun résultat natif sur le nouveau paquet n’est revendiqué.


## Complément de recette indépendante et candidat atelier.14

Dot a vérifié l’empreinte d’atelier.13 et rejoué ses cinq parcours. Sur sa propre extraction, le contrôle natif attribue également la fenêtre à ICLab.AtelierAnonymisation et refuse le rattachement. Le projet déclare Chrime.Atelier comme nom d’assembly, WinExe et UseWPF. Program.cs crée une Window WPF avec un titre Chrime et un contrôle WebView2. Le projet ne déclare aucun AppUserModelID explicite. La famille de fenêtres WPF/WebView2 est un indice générique qu’un outil pourrait mal interpréter. Les sources Chrime ne révèlent ni la règle de classement du service ni l’origine du libellé ICLab. Diagnostic limité à la lecture de ce projet.

Le premier clic sélectionne immédiatement le dossier. La reconstruction de la fiche et de la barre de sélection attend le délai de double-clic configuré sous Windows, lu par GetDoubleClickTime. Le second clic seul ne navigue pas. Le gestionnaire ouvre le dossier sur l’événement dblclick du même élément. Les commandes enchâssées sont exclues. Le pied de Ranger indique comment associer un lien et copier une branche.

Le pilote ranger.mjs --gestes comporte désormais un dépôt d’une seule occurrence initialement désélectionnée vers C, une assertion SQLite exigeant exactement le couple dossier 3 / ressource 1, une comparaison des données importées puis une annulation. Il vérifie aussi qu’un clic sur le thème après sélection laisse le dossier courant intact.

Construction Release win-x64 autonome réussie. Sur les fichiers extraits du ZIP final, Edge sans fenêtre, avec un profil neuf et un hôte de messages fictif, a exécuté les quatre vues. Pour chacune, la même cible DOM survit au premier clic, une commande de thème aux mêmes coordonnées laisse la racine active, deux événements click gardent la racine et dblclick ouvre le dossier. Le dépôt synthétique d’un lien seul émet une seule occurrence, la bonne destination et la commande copySource. Le pied de Ranger contient la mention de branche. Résultat CHRIME-OK. Cette vérification ne traverse pas SQLite. Le parcours complet depuis l’exécutable extrait, sa nouvelle assertion SQLite et les gestes Windows restent à rejouer par Dot, qui utilise le bureau interactif.

ZIP : Chrime-0.1.0-atelier.14-win-x64.zip. SHA-256 : 5C94EB96BFECDEC73D93F7D381B62A86DC18E74FD2F3727EA15FC4AAF2C99390. Candidat non qualifié. La procédure d’isolement du guide atelier.13 reste valable, en choisissant un nouveau GUID.

L’étude graphique distincte est disponible dans [le dossier des propositions](../maquettes/propositions-CHR-008/README-etude.md). Les six captures proviennent du rendu HTML de la V4 sur la même bibliothèque fictive.

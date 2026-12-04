# CHR-010 — Inventaire V1 avant branchement

Référence produit : atelier.17, f2d48e6dfe57918cdffc00fd46114be94b4dc4a2. Référence de recette indépendante : 83c1710a4b1feff7d5f57e8b2547b68659e630b5. David a validé 15 contrôles sur cette livraison. Cet inventaire confronte PERIMETRE_V1.md et DECISIONS_TECHNIQUES.md aux sources et aux rapports CHR-003 à CHR-009. Aucun geste de l’atelier.17 n’a été rejoué pour établir ce tableau.

| Exigence | État atelier.17 | Preuve et reste à faire |
|---|---|---|
| Windows x64, local, indépendant, sans extension | Opérationnel | demo-v4/Program.cs et Chrime.DemoV4.csproj, extraction Explorer en recette. Maintenir le fonctionnement hors ligne. |
| HTML Chrome, y compris onglets enregistrés en favoris, aperçu, source, structure, ordre et dates | Opérationnel | src/Import.cs, Library.cs, rapport CHR-003. Aucun accès aux onglets vivants. |
| Réimport sans doublonnage ni perte personnelle (complément 6) | Opérationnel | CHR-003 et CHR-005 : identique sans effet, fichier invalide refusé, remplacement vide confirmé, provenance conservée. À rejouer après branchement. |
| Dossiers imbriqués, fiches, édition, tags, commentaires, couleurs et icônes | Opérationnel | src/Personal.cs, formulaires de demo-v4/gestes.js, recette CHR-007. |
| Identité par URL exacte, associations multiples et provenance | Opérationnel | src/Library.cs et Personal.cs, CHR-003/004. La provenance survit à la disparition de l’occurrence. |
| Profil source déclaré, rattachement local et préférence d’ouverture indépendante | Partiel | Le libellé existe à l’import. univers.js indique que le profil d’ouverture est non branché. Inventaire local et identifiants stables à réaliser en CHR-010. |
| Recherche et filtres | Opérationnel | demo-v4/retrouver.js et rapport CHR-006. Les occurrences importées portent leur contexte propre. |
| Ouverture ciblée, choix en cas d’ambiguïté ou disparition | Absent | import.js présente une commande simulée. Aucun lancement qualifié depuis la fiche atelier.17. CHR-010. |
| Tuiles, Arbre, Liste, Graphe et mini-graphe sur identités partagées | Opérationnel | rapports CHR-004, 008 et 009, vues.js et arbre.js. Préserver sélection, navigation et associations extérieures. |
| Dates connues et inconnues, tri visuel distinct de l’ordre source ou manuel | Opérationnel | import.js, Arrange.cs et CHR-005/007. Le tri ne réécrit pas les frères. |
| Identité V4, clair/sombre, taille du texte | Opérationnel | maquettes/chrime-v4.html et comparaisons CHR-008/009. Conserver les contrôles de l’atelier.17. |
| 1. Sélection multiple, classement, déplacement et tags en lot | Opérationnel | src/Arrange.cs, CHR-005/007. Ctrl/Maj, dépôt et tri ont des effets distincts. |
| 2. Annuler et rétablir | Opérationnel | src/Recovery.cs, CHR-006/007. Historique personnel de session ; un import ultérieur est conservé. |
| 3. Corbeille, récupération et purge | Opérationnel | src/Recovery.cs et CHR-006. Purge confirmée, corbeille persistante. |
| 4. Menus contextuels adaptés | Opérationnel pour le classement | gestes.js, CHR-007. Espace vide personnel : création ; source : lecture seule. Ouverture à raccorder en CHR-010. |
| 5. Sauvegarder et restaurer la bibliothèque | Absent | univers.js intercepte backup, restore et restoreFile. Mission ultérieure à cadrer, y compris validation avant remplacement. |
| 7. Récents de Chrime | Absent | univers.js initialise recent vide. Persister uniquement les transmissions réussies en CHR-010. |
| 8. Ouverture de sélection et dossier, profils mixtes | Simulé | Commandes V4 sans lanceur réel. CHR-010 : résoudre avant départ, dédoublonner, confirmer les gros lots. |
| 9. Favicons | Absent pour les sites réels | Les pictogrammes des vues ne constituent pas un cache de sites. Politique réseau et cache à cadrer ultérieurement. |
| 10. Épingler dossiers et ressources | Opérationnel | retrouver.js et CHR-006. Les favoris sont indépendants des dossiers. |
| Déplacer une occurrence, associer, retirer une association, supprimer globalement | Opérationnel | Arrange.cs, Recovery.cs, CHR-005/006. Retirer dans un dossier préserve les autres associations ; la corbeille agit globalement. |
| Branche entière, cycles, ordre des frères | Opérationnel | CHR-007 et arbre.js. Ranger copie depuis la source et déplace dans le personnel ; le chevron replie, le clic sélectionne. Hors Ranger, double-clic ou Entrée explore un dossier. |
| Ranger, À classer et commentaires | Opérationnel dans le périmètre livré | CHR-004 à 007. Dans Ranger les commandes de consultation grisées restent visibles. |
| Installation, dépendances, désinstallation protectrice | Partiel | ZIP Windows testé sur VM avec WebView2 disponible. Setup Inno, gestion des prérequis et désinstallation à qualifier dans la mission de distribution. |
| Notices, aide Sources et licences hors ligne | Partiel | Notices du paquet atelier ; audit complet des composants et licence maison à finaliser avant distribution. |
| Bibliothèque hors ligne après installation | Partiel | Hôte et SQLite locaux ; installation finale hors du périmètre atelier. Chrome requis seulement pour ouvrir. |
| Liens morts, capture directe/extension, indexation des pages | Absents, reportés explicitement | Aucun chantier V1. |
| Chronologie, mémorisation exhaustive des espaces, cadence de distribution | Propositions | Aucune obligation de livraison. La persistance de certaines préférences ne valide pas la mémorisation exhaustive. |

Les commandes de démonstration de la maquette ne prouvent pas le comportement livré : univers.js intercepte notamment reset et les commandes de bibliothèque ; retrouver.js rebranche ensuite l’annulation et la récupération personnelles. Les trois finitions de barre de titre restent reportées. La restauration d’une entrée de corbeille est déjà réelle ; la restauration d’une bibliothèque entière reste à construire.

# CHR-014 — Profils par lot, création dans Ranger et défilement indépendant

**Terminé sur CODEX_VM le 6 décembre 2026. Version privée 0.1.0-atelier.23, Windows x64.** La mise à jour depuis la véritable charge atelier.22 conserve la base fictive octet pour octet et retrouve les réglages au lancement. Le schéma SQLite reste en version 7. Le Setup garde le même AppId, le même emplacement d’usage et les dépendances de .22. [Brief](../missions/CHR-014_profils_lot_ranger_defilement.md)

## Profil d’ouverture

La fiche utilisait uniquement l’identifiant du lien actif. Elle prend désormais les ressources de la sélection, comme la nouvelle commande de la barre groupée. Le dialogue indique le nombre de liens. Une sélection mixte exclut les dossiers et leurs descendants implicites. La validation contrôle le profil technique dans l’inventaire local, déduplique les identifiants et écrit le lot dans une transaction. L’historique de session conserve aussi les rattachements de profil et leur état de confirmation.

Sur cinq liens, dont un sans profil et un présent dans deux dossiers, le choix depuis la fiche a changé exactement les cinq valeurs attendues en SQLite. Ctrl+Z a rétabli chaque valeur antérieure, y compris l’absence de rattachement. Ctrl+Y a rejoué le lot. La barre groupée a été testée avec un dossier ajouté à la sélection. Le témoin, les associations et les occurrences sont restés identiques, et aucun récent n’a été créé. Annulation, profil absent, identifiant répété, lot contenant une ressource inexistante, sélection de dossiers seuls et persistance après relance contrôlés. [Capture du lot en bas de liste](CHR-014/profils-lot.png)

## Création dans Ranger

Le gestionnaire de création contextuelle était limité à Mon univers et la confirmation quittait systématiquement Ranger. Le panneau personnel réutilise maintenant le formulaire existant, propose la racine sur son fond et le dossier visé sur une ligne. La confirmation déplie les ancêtres dans les deux arbres personnels et montre le nouveau dossier.

Le scénario a créé une racine puis un enfant, contrôlé leurs parents en SQLite et retrouvé l’enfant après redémarrage. Annuler a laissé la base intacte. Le dépôt d’un lien importé dans l’enfant a créé une association personnelle et conservé toutes les occurrences source. Dans la fenêtre Windows, le clic droit sur « Dossier 024 » a affiché les commandes Chrime, dont « Nouveau dossier ». Le formulaire indiquait « Dossier 024 » comme parent. [Capture des arbres et de la fiche](CHR-014/ranger.png)

## Défilement

La grille grandissait avec son contenu et chaque rendu recréait les deux arbres de Ranger. La fenêtre réserve maintenant la hauteur des menus, de la recherche, des favoris et des commandes. L’arbre latéral, le contenu central et la fiche disposent de zones défilantes. Les deux arbres de Ranger ont chacun la leur. Le rendu reprend leurs positions dans le contexte courant.

Avec 350 dossiers et 350 liens, les positions mesurées avant et après l’affectation du profil étaient identiques : 350 px à gauche, 29 110 px au centre, 50 px dans la fiche. Deux changements successifs de profil individuel au bas de la liste ont aussi conservé sa position. Dans Ranger, les positions de 380 et 9 611 px ont survécu au rafraîchissement. La molette Windows sur l’arbre personnel a fait passer le haut de cet arbre du dossier 001 au dossier 017, avec le volet gauche et l’arbre source immobiles. Le zoom à la molette et le déplacement du fond du graphe à la souris ont été observés dans la fenêtre installée. Les volets ont été repliés puis rouverts. Les essais ont couvert thèmes clair et sombre, texte de 15 et 19 px et une surface WebView2 redimensionnée à 950 × 700.

## Mise à jour et régressions

- **Prédécesseur.** ZIP .22 et Setup vérifiés contre les empreintes publiées dans CHR-013, charge installée et lancée en .22 avec un GUID d’essai, thème sombre, texte de 19 px et vue Liste. La base initialisée par .22 a ensuite reçu les lignes synthétiques avant installation de .23.
- **Conservation.** Le Setup .23 extrait de l’archive a mis à jour le même répertoire programme isolé. SHA-256 de la base avant et après installation : `9af65d41322e8fcf5681966859e91e588f55fd469340faf82bc75325e4ad8cf6`. Le premier lancement .23 a retrouvé les 350 ressources et les réglages de .22. Les deux profils locaux de test portaient le même libellé et des identifiants techniques distincts.
- **Régressions.** Navigation, dépliage, sélection clavier et dépôt dans l’Arbre commun contrôlés sur 409 dossiers et 818 liens par contexte. Routage d’ouverture testé avec interception du lancement, y compris profils disparus ou ambigus. Sauvegarde, refus de double instance, annulation et confirmation de restauration, copie de secours, recherche, récupération et redémarrage vérifiés. La comparaison des captures centrales avant/après restauration attend la disparition de la notification transitoire et donne une image identique.
- **Portée.** Les mesures, profils par lot, création racine/enfant et dépôt ont été contrôlés par événements WebView2 sur le binaire installé. La sélection mixte du scénario a été construite dans le modèle de sélection. Les gestes Windows observés séparément couvrent le menu et son parent prérempli, la molette dans Ranger, le zoom et le panoramique du graphe, ainsi que l’extraction par l’Explorateur. Aucun test avec les données de David ou sur Zenith Ice. La réception dans Chrome et les configurations multi-écrans n’ont pas été rejouées.
- **Rangement.** Les deux livraisons Chrime locales .22 et .23 tiennent dans la fenêtre de trois versions. La charge de recette CHR-014 a été désinstallée et l’enregistrement de contre-recette préexistant rétabli, avec comparaison des exports de registre. Les répertoires de construction, d’extraction et les essais explicitement identifiés de la mission ont été nettoyés. [Pilote de recette](../recette-v4/chr014.mjs) · [Données synthétiques](../recette-v4/fixture_014.py)

## Livraison privée

Dossier CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.23-ZI\`. Le Setup est disponible directement dans ce dossier et dans le ZIP. L’Explorateur Windows a extrait les 20 fichiers par « Extraire tout ». Chaque chemin et chaque empreinte ont été comparés à l’inventaire. Les deux empreintes ci-dessous ont été vérifiées après copie.

| Fichier | SHA-256 |
|---|---|
| `Chrime-Setup.exe` | `67736278010329415f0a0107f251826b498e7a7686a267adc0050cf61962d63e` |
| `Chrime-0.1.0-atelier.23-win-x64.zip` | `845bb5bd7fd81ffe210b5a6bbd21336cafa87fac771c907f4921e0f9b5db11cb` |

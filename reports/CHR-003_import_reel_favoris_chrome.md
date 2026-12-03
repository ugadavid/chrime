# CHR-003 · Import HTML réel dans la V4

**Atelier Windows x64 0.1.0-atelier.3, pour recette indépendante de Dot.** La commande Fichier → Importer des favoris ouvre le sélecteur Windows. L’aperçu utilise la modale V4 pour les comptes, les exclusions, un échantillon hiérarchique des douze premières entrées, la source et le profil facultatif. Sources Chrome et le côté source de Ranger lisent les occurrences SQLite. Mon univers et ses opérations de démonstration gardent leur propre jeu de données. [Guide de lancement et fixtures attendues](../demo-v4/GUIDE.md)

## Réalisation et périmètre

L’hôte de la démo charge toujours le HTML canonique, blob `3126b205a6cd8d3d510b91a2b488b9b297cb95b1`. Le script de branchement local reprend les lignes, contrôles, modale, disposition et moteur de graphe V4. Les clés de la projection utilisent la source et l’identifiant d’occurrence. Les noms et les URL importés sont affichés comme données. Le profil déclaré appartient à la provenance. Dans les vues réelles, les commandes de démonstration signalent la lecture seule.

Le moteur de CHR-002 garde les URL exactes et les provenances. Le parseur vérifie en plus la fermeture des listes et des entrées avant d’accepter l’arbre réparé par le parseur HTML. La validation vérifie de nouveau le fichier choisi et la transaction contrôle l’empreinte de la source. Un remplacement sans lien importable exige une confirmation Windows séparée avec Annuler par défaut. Le profil WebView2 et SQLite de l’atelier ont un nouveau répertoire dédié. L’option `--essai <GUID>` isole les deux pour la recette.

## Observations depuis le ZIP extrait

La référence et le programme extrait ont tourné simultanément sur CODEX_VM dans deux processus distincts. La référence ouvre le HTML original sur disque. Chaque page mesurait **1 244 × 771 px CSS**, rapport de pixels 1, échelle visuelle 1. Les mesures de rectangles, couleurs et typographie concordent. Les six paires de PNG donnent **zéro pixel RGB différent** pour l’état initial, les deux rails repliés en thème sombre à 20 px, puis les vues Arbre, Liste, Tuiles et Graphe de Mon univers. Ces six comparaisons utilisent les mêmes données. L’aperçu et les cinq vues alimentées par SQLite ont aussi été capturés et examinés visuellement.

| Scénario réel | Résultat observé |
|---|---|
| Import initial puis seconde source | 4 dossiers, dont un vide, 3 occurrences de liens et 2 exclusions par source. Deux sources donnent 14 occurrences, 2 ressources et 4 couples de provenance. Annuler le premier aperçu garde la table source vide. |
| Navigation | Dossiers homonymes distincts, lien répété sous deux titres, caractères accentués et titre littéral ressemblant à une balise. Les 7 entrées figurent en liste. Le titre long est accessible dans la fiche et se répartit sur plusieurs lignes. Le dossier vide est navigable. |
| Réimport identique, ordinaire ou incomplet | Comparaison intégrale avant/après des tables source, occurrence, resource et provenance, y compris empreinte, date et profil. Le fichier identique conserve toutes les lignes. Le glossaire et la liste tronquée sont refusés avant aperçu et gardent l’état précédent. |
| Variante sur Atelier | 3 occurrences dans Atelier, les 7 lignes du témoin intactes, 3 ressources et 5 couples de provenance conservés. |
| Vide et liens tous exclus | Non et Échap sur le vide, Annuler sur les liens exclus. Les quatre tables restent identiques. Oui sur le vide retire les occurrences d’Atelier et préserve le témoin, les ressources et les provenances. Le réimport du même vide conserve toutes les lignes. |
| Fermeture et redémarrage | Fermeture de la fenêtre et attente de la fin du processus. Un nouveau processus retrouve les deux sources avec le même GUID et les mêmes quatre tables. |
| Séparation des données | Après import, la sauvegarde JSON de démonstration contient les liens fictifs et le contrôle recherche l’absence de l’URL témoin importée dans le JSON et dans localStorage. |

La suite historique du moteur est également passée en Release, y compris le rollback d’une erreur SQLite injectée et la protection de l’empreinte et du profil.

**Points visuels pour Dot.** La modale réelle est plus haute pour présenter l’extrait, la source et le profil. Le graphe de source montre les occurrences et leurs dossiers, avec les limites de 14 dossiers et 16 liens de la V4. Deux titres correspondant à une même URL gardent deux nœuds d’occurrence et une seule ressource SQLite. Sur cette fixture la disposition radiale rapproche les cadres « Dossier vide » et « Été » jusqu’au chevauchement partiel. La fiche permet de lire les titres. L’arbitrage graphique revient à Dot et David. Les captures des vrais résultats et de l’aperçu servent à ce contrôle, sans prétention d’identité pixel avec des contenus différents.

## Livraison et reproduction

Sur CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.3-ZI\Chrime-0.1.0-atelier.3-win-x64.zip`. SHA-256 `6C0D6680015D597D177F97EFB760CA77AD53AE959B4DE5C2C65AEF8223D53CA2`. Dans le même dossier, `comparaison\reference` et `comparaison\paquet` contiennent les PNG, notamment `apercu.png` et `import-{tiles,tree,list,graph,split}.png`. La planche `inspection.jpg`, les mesures de disposition et les états SQLite fictifs complètent les preuves.

Depuis la racine du checkout, compiler l’hôte de référence, puis viser expressément l’exécutable de l’archive extraite :

```powershell
dotnet build recette-v4/reference/ReferenceV4.csproj -c Release
node recette-v4/atelier.mjs "C:\chemin\extrait\Chrime.Atelier.exe"
python recette-v4/pixels.py "C:\chemin\de\comparaison-affiché-par-node"
```

Le pilote alloue un GUID neuf, pilote les dialogues natifs du seul processus testé et observe la base en lecture seule. Pour ouvrir l’original à la main, lancer `dotnet run --project recette-v4/reference/ReferenceV4.csproj -c Release`. Pour le ZIP utiliser les commandes d’isolation du guide. La recette porte sur le DPI de CODEX_VM et les fixtures fournies. Les exports personnels, les autres DPI, le multi-écrans, Zenith Ice, les changements concurrents multi-processus et les séquences exhaustives de rangement simulé restent hors vérification.

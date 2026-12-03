# V4 · Démo visuelle Windows 0.1.0-v4-demo.1

Livraison préparée sur CODEX_VM pour la recette indépendante de Dot. Le paquet ouvre directement la maquette autonome dans une fenêtre WPF contenant une WebView2. La surface est le fichier `maquettes/chrime-v4.html`, blob Git `3126b205a6cd8d3d510b91a2b488b9b297cb95b1`. Le projet de publication référence ce fichier directement. Le profil WebView2 de la démo est distinct des bibliothèques alpha et le projet dépend uniquement du SDK WebView2. Les gestes et les données de démonstration restent gérés par le JavaScript original. [Guide](../demo-v4/GUIDE.md)

## Comparaison du paquet extrait

Deux processus ouverts simultanément sur CODEX_VM, avec le même runtime WebView2 et deux profils temporaires vierges. ReferenceV4.exe ouvre le fichier original du checkout par son URL de fichier. Chrime.DemoV4.exe, lancé depuis l’extraction du ZIP livré, ouvre la copie empaquetée sur son origine locale. Le pilote commande chaque page, lit ses dimensions et ses styles calculés, puis capture le viewport entier. Aucune émulation des dimensions ni mise à l’échelle des images.

| État comparé | Résultat |
|---|---|
| Initial, Tuiles, thème clair, texte 17 px, volets ouverts | 0 pixel RGB différent |
| Deux rails repliés, thème sombre, texte 20 px | 0 pixel RGB différent |
| Arbre, Liste, Tuiles puis Graphe, thème sombre, texte 20 px, volets rouverts | 0 pixel RGB différent sur chacune des quatre paires |

Chaque contenu mesure **1 244 × 771 px CSS**, avec un rapport pixels physiques/CSS de 1 et une échelle visuelle de 1. Les captures mesurent 1 244 × 771 pixels. Au départ, les colonnes mesurent 230, 754 et 245 px CSS. Les rails repliés mesurent 52 px chacun. Le titre initial utilise Segoe UI, 26,35 px et une graisse de 700. Les rectangles, couleurs, familles, tailles, graisses et hauteurs de ligne mesurés correspondent pour les deux surfaces.

Les mêmes gestes ont été joués dans chaque processus : ouverture des quatre menus et de l’aide, quatre vues, deux volets, raccourcis des deux rails, thème, taille, filtre Travail, recherche SQLite, sélection et fiche. Sur le graphe : sélection d’un nœud, zoom par bouton et molette, panoramique au pointeur, recentrage et menu contextuel fermé par Échap. L’import fictif ajoute la référence de démonstration. Sauvegarder écrit le JSON, Annuler retire l’ajout, Restaurer ouvre le sélecteur et rétablit la référence depuis le JSON après validation. Le rechargement de la page retrouve la référence, la taille et le thème dans le localStorage. Le pilote dirige le téléchargement vers un dossier temporaire et fournit le fichier fictif au sélecteur par le protocole du moteur.

## Recontrôle

Dossier de livraison sur CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-v4-demo.1-ZI\`. Archive `Chrime-0.1.0-v4-demo.1-win-x64.zip`. SHA-256 `ED1DA161A1E4341A710774D6EF6F008C4639E57DE32167164175193E009EBA24`. Le sous-dossier local `comparaison` contient les deux séries de six PNG et les mesures détaillées dans `mesures.json`.

1. Extraire le paquet et lancer **Chrime.DemoV4.exe**. Pour une comparaison initiale manuelle, utiliser un compte de test neuf. Depuis la racine du checkout lancer `dotnet run --project recette-v4/reference/ReferenceV4.csproj -c Release` pour ouvrir simultanément l’original dans une seconde fenêtre. L’hôte de référence fonctionne hors du paquet et crée un nouveau profil temporaire.
2. Pour répéter la comparaison automatisée sur la VM, compiler la référence en Release, puis exécuter `node recette-v4/comparer.mjs "C:\chemin\extrait\Chrime.DemoV4.exe"` depuis le checkout. Le script affiche le dossier temporaire de cette exécution. Lancer ensuite `python recette-v4/pixels.py "C:\chemin\de\ce\dossier"` pour comparer les captures intégrales. Node, Python et Pillow servent uniquement à la recette.
3. La comparaison porte sur le contenu, au DPI et au zoom mesurés sur cette VM. Les autres DPI, les configurations multi-écrans et Zenith Ice restent hors recette. Le choix du fichier de restauration dans le dialogue système n’a pas été fait à la souris. La persistance a été vérifiée par rechargement dans le même profil. Les mesures ne couvrent pas chaque séquence possible de la maquette.

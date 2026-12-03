# CHR-004 · Mon univers dans la V4

**0.1.0-atelier.5, prête pour la recette indépendante de Dot.** Le lancement normal a été essayé sans argument sur CODEX_VM après vérification de l’absence du nouveau répertoire. La base créée contenait zéro dossier, fiche personnelle, ressource, association et source. SQLite et WebView2 utilisent le répertoire propre à CHR-004. [Guide pratique et commandes d’isolation](../demo-v4/GUIDE.md)

## Parcours livré

Créer → Dossier ou Lien ouvre les formulaires V4. La fiche et le menu contextuel permettent la modification. Une ressource créée à la racine se retrouve dans À classer. La commande Associer à un dossier ajoute un rattachement. L’édition des métadonnées préserve les autres rattachements. L’arbre montre les occurrences de classement, la liste et le graphe utilisent l’identité de la ressource, les tuiles présentent le contenu du dossier parcouru. La fiche affiche les tags, les dates et les provenances disponibles. Le profil d’ouverture est vide. Les opérations réservées aux jalons suivants signalent leur indisponibilité.

La table des URL exactes est commune au classement et à l’import. Les titres personnels, commentaire, tags, date déclarée et horodatages de création et de modification de la fiche sont distincts des occurrences et provenances importées. Chaque association référence un dossier et une ressource, avec une position unique dans son dossier. Les clés étrangères, l’unicité et le contrôle des cycles sont appliqués en SQLite. Une transaction couvre chaque écriture. La projection JavaScript est reconstruite depuis SQLite. Seules les préférences de présentation sont enregistrées par la page dans localStorage.

Le moteur de rendu et les modales proviennent du HTML canonique (blob `3126b205a6cd8d3d510b91a2b488b9b297cb95b1`). L’hôte assemble la page avec les adaptateurs locaux avant son premier rendu. Le placement des cadres évite les collisions et tient compte des arêtes multiples. Le graphe conserve les limites annoncées de la V4.

## Recette depuis le ZIP extrait

Deux parcours indépendants, exécutés dans des processus Windows avec GUID neufs. Le pilote emploie des clics par coordonnées, la saisie clavier, le clic droit et le vrai sélecteur Windows. Les listes déroulantes et les champs de date et de couleur sont renseignés par programmation dans la page. Les observations SQLite se font en lecture seule, sauf le test de cycle exécuté sur la base jetable.

| Contrôle | Observation |
|---|---|
| Création, édition et dates | Création de dossiers dont un imbriqué, modification du nom du sous-dossier, création et édition d’une ressource. Les tags, le commentaire, les dates déclarées et les horodatages sont conservés. Une date d’ajout laissée vide reste NULL. |
| Association et intégrité | Même ressource rattachée au parent et à l’enfant par la commande du menu contextuel. Répéter l’association conserve deux lignes. Modifier ensuite le commentaire conserve les deux positions. SQLite rejette la tentative de cycle et les dossiers restent identiques. |
| Quatre vues | Sélection de la même ressource dans chaque représentation. Le graphe réel montre une seule fois le lien partagé, ses deux rattachements et les deux arêtes de hiérarchie. Les cadres mesurés sur cette fixture ne se recouvrent pas. Le clic sur le nœud ouvre la fiche attendue. |
| Fermeture réelle | Fermeture de la fenêtre, attente de la fin du processus, lancement d’un nouveau processus avec le même GUID. Les lignes complètes de dossier, fiche et association sont identiques. La ressource éditée est visible dans son sous-dossier. |
| Régression CHR-003 | Import via le dialogue Windows de la fixture atelier-003 : sept occurrences. Rejet du glossaire avant aperçu, toujours sept occurrences. L’import conserve les fiches personnelles. Une fiche personnelle créée ensuite sur une URL déjà importée réutilise la ressource et conserve le titre d’occurrence « Été 🌿 ». |
| Séparation | Le profil d’ouverture proposé dans le formulaire est vide. Le titre personnel témoin est absent du localStorage. La construction Release des anciens appelants du moteur a aussi réussi. |

## Comparaison visuelle

L’original et le programme du ZIP sont ouverts simultanément. La référence reçoit `univers-reference.json`. Le pilote recrée les mêmes éléments, valeurs, dates et rattachements dans la bibliothèque neuve du programme via les formulaires et le menu V4. Les deux surfaces mesurent **1 244 × 771 px CSS**, à DPR 1 et échelle 1. Les rectangles contrôlés des volets, du titre et du contenu concordent pour les quatre vues. Les PNG couvrent la zone de contenu entière.

| Capture | Pixels RGB différents, sur 959 124 |
|---|---:|
| Tuiles | 39 |
| Arbre | 66 |
| Liste | 99 |
| Graphe | 14 |
| Deux rails repliés, sombre, texte 20 px | 0 |

Les deux passages ont donné les mêmes comptes. L’inspection de la planche montre les mêmes placements et libellés dans les états comparés. La cause des écarts de pixels résiduels en thème clair n’est pas établie. Les fiches métier ajoutent les informations réelles de dates et de provenance demandées. Des captures distinctes documentent le premier écran vide et la fiche réellement éditée. La recette couvre le DPI de CODEX_VM, les deux fixtures personnelles et la régression nominale/refus d’import. Les autres DPI, Zenith Ice, les écritures simultanées entre plusieurs instances et une reprise exhaustive de la campagne CHR-003 restent hors vérification.

## Livraison et recontrôle

ZIP Windows x64 sur CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.5-ZI\Chrime-0.1.0-atelier.5-win-x64.zip`. SHA-256 : `A6B108854308FB7EE5EB479EFBB80AB5E792A41F5999687A2719180DB80AFF6F`.

Extraire intégralement puis lancer `.\Chrime.Atelier.exe --essai <GUID>` avec un GUID neuf. SQLite et WebView2 sont sous `%TEMP%\Chrime-Atelier-004\<GUID>\`. Le même GUID rouvre cet essai. Le sous-dossier `comparaison` de la livraison contient la planche `inspection.jpg` et les deux séries `oBo3oZ` et `wniE10`, avec PNG de référence et du paquet, mesures de disposition et décompte des pixels.

Depuis le checkout sur CODEX_VM :

```powershell
dotnet build recette-v4/reference/ReferenceV4.csproj -c Release
node recette-v4/univers.mjs "C:\chemin\extrait\Chrime.Atelier.exe"
python recette-v4/pixels-univers.py "C:\dossier\de\comparaison\annoncé"
```

[Fixture comparable à la référence](../fixtures/univers-reference.json) · [Données pour les gestes de création, édition et association](../fixtures/univers-gestes.json)

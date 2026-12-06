# CHR-015 — Graphe, identité Windows et dates des ressources

**Atelier.24 est prêt pour la recette sur Zenith Ice.** Le Setup a mis à jour la véritable charge .23 sur CODEX_VM. Les contrôles portent exclusivement sur des bibliothèques fictives. La correction des dates fonctionne dès la première ouverture, sans migration ni réimport.

## Dates des ressources

L’importateur lit déjà les secondes Unix de `ADD_DATE` et de `LAST_MODIFIED`. Il conserve un attribut absent à NULL et signale une valeur invalide dans l’aperçu. SQLite conserve les dates de chaque occurrence courante et la dernière provenance connue par couple source/ressource. En .23, Mon univers affichait uniquement `personal.date`, souvent vide, et triait l’ajout sur la création de la fiche. Une date pouvait donc apparaître dans la provenance et manquer dans la ligne juste à côté. Les attributs du favori concernent son ajout ou sa modification dans le navigateur. [Writer HTML de Chromium cité dans le brief](https://chromium.googlesource.com/experimental/chromium/src/+/refs/tags/72.0.3626.20/chrome/browser/bookmarks/bookmark_html_writer.cc)

La date personnelle saisie prime. À défaut, la projection SQLite calcule la plus ancienne date d’ajout valide parmi les occurrences et provenances encore enregistrées pour la ressource. La liste et la fiche indiquent « Ajout source ». Les tris d’ajout utilisent cette même priorité et placent les inconnues à la fin dans les deux sens. La modification de fiche garde son tri propre. L’éditeur ouvre le seul champ personnel. La fiche distingue création et modification personnelles, dates de provenance et dernier import de la source.

Dans Sources Chrome, chaque occurrence garde ses propres dates, dossiers compris. Copier un dossier dans Mon univers crée un dossier personnel avec sa date de création réelle. Le schéma v7 ne conserve pas de correspondance durable entre ce dossier et l’occurrence source. Sa date personnalisable reste donc vide. Une date disparue de toutes les occurrences et provenances conservées reste inconnue.

| Cas dans les deux exports fictifs (5 URL distinctes) | Résultat .24 |
|---|---|
| Même URL ajoutée en 2000, puis 2021 dans A, puis 2025 dans B | Ajout source du 01/01/2000, même si la dernière provenance de A porte 2021 |
| Ajout source en 2025 et date personnelle du 16/03/1995 | Date personnelle du 16/03/1995 |
| Ajout source du 04/12/2026 | Date source affichée |
| Un ajout absent et un ajout invalide | Deux dates inconnues |

Sur les 350 ressources de l’essai avant mise à jour, les cinq ci-dessus donnent trois dates connues et deux inconnues. Les 345 autres témoins sont volontairement sans date d’ajout. Les contrôles ont couvert les deux tris, le redémarrage, le réimport de A, la conservation de la date personnelle, l’édition d’un commentaire avec date personnelle NULL, la copie du dossier et une nouvelle fiche manuelle. Aucune estimation sur la bibliothèque de David. [Exports fictifs](../fixtures/dates) · [Pilote de recette](../recette-v4/chr015.mjs)

## Graphe

L’ancien cadre avait une hauteur fixe de 530 px, bordure comprise. Le repère fixe du dessin limitait aussi la taille des nœuds. Les commandes et la légende occupent désormais leur hauteur naturelle et le cadre reçoit toute la hauteur restante. Le cadrage mesure les bornes du dessin et les dimensions réelles du SVG. Il conserve les proportions, une marge et un plafond de grossissement pour les petites branches. Un redimensionnement recalcule ce cadrage. « Recentrer » y revient après un zoom ou un déplacement. La hiérarchie, les associations et les limites de portée restent celles de .23.

Comparaison WebView2 en pixels CSS, à 1600 × 1100, même bibliothèque, thème sombre, texte à 19 px et volets ouverts. La zone centrale inclut commandes et légende. Le dernier espace sous la légende mesure 8 px en .24 dans les deux cas.

| Contexte | Zone centrale | Cadre intérieur .23 → .24 | Taille du libellé à l’écran .23 → .24 | Captures |
|---|---:|---:|---:|---|
| Racine dense | 744 px | 528 → 651 px | 4,6 → 5,5 px | [Avant](CHR-015/avant-root.png) · [Après](CHR-015/apres-root.png) |
| Branche peu peuplée | 787 px | 528 → 694 px | 17,2 → 22,4 px | [Avant](CHR-015/avant-2.png) · [Après](CHR-015/apres-2.png) |

La petite branche se lit dès l’ouverture. Sur la racine dense, le cadrage d’ensemble montre les relations mais les libellés restent petits. Il faut zoomer pour les lire confortablement. La fenêtre Windows restaurée puis maximisée a été observée sur la VM. Dans WebView2, les contrôles ont exercé les deux thèmes, les deux modes d’associations, sélection et détail, zoom, déplacement et recentrage. Le graphe Sources a également été vérifié avec la molette, à 1690 × 988 et 1050 × 760, en changeant les volets et la taille de texte.

## Logo Windows

Le SVG autonome correspond au dessin inclus dans l’en-tête V4. Son rendu transparent a été recadré et centré dans un ICO de 16, 24, 32, 48, 64, 128 et 256 px. Windows utilise cette ressource dans l’EXE, la fenêtre WPF, le raccourci Chrime et le Setup. Le registre de désinstallation pointe vers l’EXE installé. L’AppId demeure `Trucabule.Chrime`.

À 16, 24, 32, 48 et 256 px, les pixels RGBA extraits par Windows à l’index 0 de l’EXE installé et du Setup sont identiques à ceux de l’ICO. La loupe est reconnaissable dès 16 px. Vérification visuelle de la barre de titre, du Setup dans l’Explorateur, du raccourci dans le dossier du menu Démarrer et de la ligne Chrime .24 dans « Programmes et fonctionnalités ». Le rendu d’une épingle existante dans la barre des tâches reste à vérifier sur Zenith Ice. [Rendus extraits](CHR-015/icones.png)

## Mise à jour et contrôles de conservation

- Installation du Setup .23 livré précédemment, bibliothèque isolée de 350 dossiers et 350 liens, associations et profils fictifs. Deux imports HTML par le sélecteur Windows. Une date personnelle témoin a été préparée dans cette base. Installation du Setup .24 au même emplacement, avec le même identifiant d’essai.
- SHA-256 du fichier SQLite identique avant installation et après ouverture et fermeture en .24, avant le test de réimport : `396f0c35c2c7b50ac195fcf7b2e64d317d144e691dfc2a7acc54a5690f039129`. Schéma v7. Le thème sombre, la taille 19 et la vue Liste ont été retrouvés.
- Sauvegarde/restauration dans un essai séparé avec dialogues Windows, annulation, confirmation, copie de secours, refus de double instance, redémarrage et comparaison identique des captures centrales. Routage vers le profil cible contrôlé dans les différentes vues, par Entrée et double-clic, avec interception du lancement Chrome.
- Régression CHR-014 avec événements WebView2 : profil par lot, annulation/rétablissement, dossier et sous-dossier dans Ranger, dépôt et défilements autonomes. Le sélecteur d’un ancien test de navigation ciblait le dernier bouton de la fiche, désormais occupé par une autre commande. Le test vise maintenant le bouton « hors du sous-arbre » et passe dans les deux thèmes.
- La charge de recette a été désinstallée. L’enregistrement de la contre-recette préexistante a été rétabli et comparé à son export initial. Aucune opération sur Zenith Ice.

## Livraison privée

Dossier de CODEX_VM : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.24-ZI\`. Il contient le Setup, le ZIP Windows x64 et leurs manifestes. L’Explorateur a exécuté « Extraire tout ». L’inventaire et les SHA-256 des 20 fichiers extraits concordent avec ceux du paquet de construction. Les trois livraisons locales sont .22, .23 et .24.

| Fichier livré | SHA-256 recalculé dans le dossier de livraison |
|---|---|
| Chrime-Setup.exe | `0f5ff05f9f4f00f95b888c20fceb3830495c5fa4b13b58c5adb4b8fe26ad947c` |
| Chrime-0.1.0-atelier.24-win-x64.zip | `cb4c01e6128544d4feaba99ff79f1e7b478df128d3b83f948c6fa8c4bacc5706` |

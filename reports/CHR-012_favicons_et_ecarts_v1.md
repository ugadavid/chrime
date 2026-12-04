# CHR-012 — Favicons locaux et contre-inventaire V1

Candidat atelier.21, construit sur CODEX_VM. Le guide du ZIP et [le guide de recette](../demo-v4/GUIDE-012.md) décrivent la bibliothèque jetable et les quatre fichiers fictifs. La maquette canonique et la livraison atelier.20 sont conservées.

## Données et affichage

Un export Netscape peut fournir un PNG embarqué dans ICON. Une fiche personnelle peut recevoir un PNG choisi dans le dialogue Windows. Limites par image : 64 Kio et 128 × 128 pixels. Le lecteur vérifie signature, dimensions et CRC, retire les métadonnées accessoires et normalise les pixels en 24 × 24. SQLite conserve une image par empreinte des pixels, ses affectations aux sources et les choix manuels par ressource. Le modèle des vues transporte les clés. WebView2 demande les PNG visibles sur une route virtuelle locale interceptée dans le processus. Les dossiers gardent leurs pictogrammes et le graphe garde ses formes.

L’image manuelle a priorité. Son retrait restitue l’image importée disponible dans l’ordre stable des identifiants de source. Les images absentes, distantes, SVG, surdimensionnées ou invalides laissent le lien utilisable avec son pictogramme. L’archive de bibliothèque annonce le format 2, schéma 7 ; la restauration vérifie les empreintes des pixels. Le lancement crée une bibliothèque distincte.

## Contre-inventaire des commandes

| Surface | Situation dans le candidat | Contrôle |
|---|---|---|
| Sauvegarder, restaurer | Menus reliés aux dialogues Windows et au format courant | Parcours complet, annulation, secours, restauration et redémarrage. L’ancien champ HTML de restauration reste inactif. |
| Ouvrir, fiche, lot, menu, Entrée, double-clic, favoris et recherche | Résolution réelle de CHR-010, choix explicite si ambigu. La fiche indique où choisir le profil. | Pilote des routes dans les quatre vues avec profils simulés pour contrôler les décisions. |
| Créer, modifier, associer, déplacer, supprimer, annuler/rétablir, corbeille | Opérations du classement personnel déjà branchées | Relecture des gestionnaires. Régression ciblée annuler/rétablir sur icône et restauration d’un élément de corbeille. |
| Sources Chrome | Import réel. Ouvrir, associer et épingler des liens utilisent les fiches. Modifier, déplacer, retirer ou mettre à la corbeille un original restent interdits. | Relecture des permissions, imports depuis le dialogue Windows. |
| Ranger | Gestes de classement existants ; Vue, Tri, Profils et Commentaires restent inactifs dans ce contexte | Relecture, gestes de rangement hors campagne de ce jalon. |
| Remise à zéro de démonstration | Indisponible volontairement | Aucun traitement destructeur ajouté. |
| Finitions de titre et distribution | Reportées | Hors qualification de ce candidat. |

La relecture croisée des commandes de la maquette et des adaptateurs n’a révélé aucune autre exigence fonctionnelle V1 confirmée à brancher dans ce jalon.

## Preuves et limites

- L’Explorateur Windows a exécuté « Extraire tout ». Les 451 fichiers de l’extraction correspondent individuellement au manifeste ARBRE-SHA256.txt. ZIP sous Documents/Livraisons/Chrime-0.1.0-atelier.21-ZI ; SHA-256 c8b233a9410ceb2c95c6b46bcf46acb9c65328dbb40536c4676a4e3d705e3249.
- Depuis le dossier extrait Chrime012-Explorer-021 sous TEMP, le pilote [favicons.mjs](../recette-v4/favicons.mjs) a déclenché les commandes de la WebView et utilisé les dialogues Windows du processus. Six liens importés, un PNG décodé à 24 pixels, cinq liens sans image de site. Choix et retrait du PNG rose passés. Captures clair.png et sombre.png sous %TEMP%/Chrime-V4-comparaison-6zxkd3. La sonde Network de cette page a relevé uniquement les deux routes d’images locales pendant le parcours import, affichage, choix et recherche. Sa portée est celle de la page WebView2.
- Tests SQLite --favicons : partage entre sources, déduplication, priorité après deux réimports, annulation, rétablissement, retrait, sauvegarde et restauration des deux images et des affectations. Les contrôles --chrome et --backup ont aussi été exécutés sur données fictives.
- Depuis le même exécutable extrait, ouverture-routes.mjs a contrôlé les accès V1 et les profils ambigus, absents et restaurés. sauvegarde.mjs a vérifié le refus d’une seconde instance, les dialogues, l’annulation, la copie de secours, le contenu visible, la recherche, le redémarrage, la récupération et un nouvel import. Capture centrale identique avant et après restauration, preuves sous %TEMP%/Chrime-V4-comparaison-f8hDjZ.
- Les gestes de la surface ont été déclenchés par le pilote WebView. La campagne n’inclut pas de nouvelle observation native de Chrome à froid, de mesure réseau système, ni de comparaison visuelle exhaustive de chaque vue. La recette indépendante reste à Dot.

## Contrôle indépendant Dot

Atelier.21 : SHA du paquet et 451 chemins/contenus de l’extraction Explorer vérifiés. Depuis cette extraction, le test SQLite --favicons est passé (partage, priorité personnelle, réimport, annulation et restauration) et favicons.mjs a confirmé six liens, un PNG, cinq replis, choix/retrait via le dialogue Windows automatisé et seulement deux routes PNG virtuelles locales vues par WebView2. Les deux captures produites ont été relues : image dans la tuile et la fiche, pictogramme de repli lisible dans les deux thèmes. Pas de mesure des connexions de tout le système ni de geste natif Chrime. Candidat intermédiaire non remis à David.

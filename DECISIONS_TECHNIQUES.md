# Chrime — décisions techniques validées le 3 décembre 2026

Le propriétaire valide les arbitrages issus de [CHR-001](reports/CHR-001_cadrage_technique.md), de la contre-expertise indépendante de Dot et de la synthèse GPTouille. Ce document prévaut sur les propositions antérieures contradictoires. CHR-001 reste historiquement Partiel : la recette visuelle directe n'a pas été effectuée par Codex.

## Architecture retenue
- Windows x64, WPF comme enveloppe minimale, une WebView2 locale pour l'ensemble de l'interface, .NET 10/C# pour le métier et l'intégration Windows, SQLite pour la bibliothèque. Pas de WPF pur/XAML pour reconstruire les vues, Electron, serveur local, framework web lourd ni chaîne Node imposée. Réutiliser CSS, SVG et gestes pertinents de la [V4](maquettes/chrime-v4.html), sans reprendre ses données fictives ou son moteur localStorage comme stockage métier.
- Graphe SVG local, mêmes identifiants et relations métier que les autres vues. Mini-graphe dès la première alpha de bout en bout : une ressource, deux dossiers, deux associations ; retrait de l'une sans perte de l'autre. Pas de relation graphique fictive présentée comme classement réel.
- Interface locale uniquement ; messages hôte limités et validés, origine contrôlée, aucune navigation Web externe dans WebView2. Import HTML traité comme données, rendu textuel sûr, requêtes paramétrées. Pas d'accès aux cookies/identifiants, pas d'écriture dans les profils Chrome.

## Données et réimports
- Une fiche par URL exacte après décodage HTML, comparaison sensible à la casse ; conserver paramètres, ordre, fragments et encodage. Identité technique stable, titre personnel distinct des titres importés. Profil d'ouverture indépendant des provenances ; choix explicite en cas d'ambiguïté, réassociation si absent.
- Dernier état validé par source, avec empreinte, date, hiérarchie, ordre, titres et dates propres aux occurrences. Pas d'archive de tous les exports. Fichier identique pour la même source : sans effet. Export modifié : remplacement atomique de l'état courant ; échec : état précédent intact. Ne pas rapprocher arbitrairement des dossiers homonymes.
- Si une URL disparaît de l'export, elle disparaît de la vue courante de cette source, pas de la bibliothèque, du classement personnel ou de la corbeille. Garder une provenance historique minimale utile (source/profil, dernière occurrence connue avec titre, chemin et dates disponibles), distincte des occurrences actuelles. Ne pas accumuler d'historique exhaustif de snapshots. Même URL dans deux profils : une ressource, provenances distinctes. Réimport d'une ressource en corbeille : pas de résurrection automatique.
- Associations multiples, dossiers sans cycles, opérations par lot atomiques. Annuler/rétablir limité à la session ; corbeille persistante. Préférences d'affichage distinctes du métier. Les modalités de détail restent à établir au moment des missions concernées.

## Distribution Trucabule
Application locale Windows uniquement, facile à installer, sans SDK ni installation manuelle de dépendances. Setup Inno Setup gérant .NET et WebView2 si nécessaire (Evergreen privilégié). L'utilisation de la bibliothèque hors ligne après installation est requise ; l'installation sur machine sans réseau n'est pas une exigence absolue. Distinguer et documenter les deux. Chrome nécessaire seulement pour l'ouverture ciblée. Désinstallation sans effacement silencieux des données personnelles. Recenser composants et notices, prévoir aide Sources et licences hors ligne avant distribution ; licence du code maison encore ouverte.

## Trajectoire
1. CHR-002 : fenêtre fidèle à V4, hôte WebView2 et premier import HTML réel dans SQLite, sur données fictives.
2. Jalon suivant (à autoriser séparément) : première alpha installée de bout en bout, recherche, classement multiple, réimport, ouverture Chrome ciblée et mini-graphe. Commentaires, épingles et tris avancés peuvent être complétés ensuite.
3. Compléter le périmètre V1 par missions courtes : rangement et récupération, quatre vues, ouvertures groupées, sauvegarde/restauration et distribution. Rien du périmètre V1 n'est abandonné.

## Coordination
Dot a confronté les deux expertises mais n'a pas pu joindre directement le fil Codex CHR-001 depuis les environnements accessibles. Pas d'accord négocié à prétendre. GitHub reste le canal canonique ; aucune nouvelle procédure d'issues imposée. Une coordination technique autonome de Dot est une piste à expérimenter, pas une capacité établie. Le propriétaire et GPTouille gardent la direction et les arbitrages structurants.

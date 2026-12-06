# CHR-016 — Dates Chrome, personnalisation et illustrations du Setup

6 décembre 2026. Mandat du propriétaire après validation utilisateur du graphe et de l'icône Windows d'atelier.24. Base : 18838e66459f7a0644208b2b3d1d29c22220b6fc. Lire AGENTS.md, PERIMETRE_V1.md, DECISIONS_TECHNIQUES.md, CHR-009, CHR-014, CHR-015 et les règles en vigueur de la Boîte contre l'oubli si accessible. Mission ciblée, sans refonte des vues.

## 1. Date du favori Chrome avant tout

Le propriétaire précise explicitement que la date qui l'intéresse dans les représentations de ses liens est celle à laquelle il a ajouté le favori dans son navigateur, non celle à laquelle une fiche a été créée ou modifiée dans Chrime. Cette décision corrige la priorité proposée dans CHR-015 : la date personnelle ne doit plus masquer une date d'ajout Chrome connue.

- Dans les tuiles, la liste, l'arbre lorsque la date y est affichée, et la fiche, présenter en priorité l'ajout source (libellé clair, éventuellement « Favori depuis »). Pour une ressource à plusieurs provenances, conserver la convention CHR-015 de la plus ancienne date d'ajout source connue et conservée. Sources Chrome conserve la date propre à chaque occurrence.
- Tri par date d'ajout : même sémantique source, inconnues à la fin dans les deux sens. Ne pas substituer la date de création/import/modification Chrime. Si aucune date Chrome n'existe, indiquer l'absence de date source ; conserver et montrer séparément les dates personnelles et de fiche lorsqu'elles existent. Ne pas écraser le champ personnel ni le préremplir à partir d'une date dérivée.
- Ne pas inventer de date historique pour les dossiers copiés, dont le schéma v7 ne conserve pas la correspondance durable. Ne pas réimporter les données utilisateur. Si une ambiguïté de conception réellement importante subsiste, la soumettre au propriétaire avant de choisir.
- Recette : date source plus ancienne/récente que date personnelle, source multiple, source absente, fiche manuelle, tri, redémarrage, données existantes de .24 sans réimport.

## 2. Icônes personnelles de dossier partout

Le composant Arbre commun dans demo-v4/arbre.js impose actuellement 📁 aux dossiers, même lorsqu'une icône personnelle est enregistrée. Respecter l'icône choisie dans toutes les représentations pertinentes : volet latéral, Arbre central, Liste, Tuiles, Graphe, Ranger côté personnel, fiche, favoris et autres affichages de dossier existants. Remplacer le pictogramme générique au même emplacement, sans en ajouter un second ; dossier sans icône personnalisée et dossiers sources conservent leur représentation par défaut. Préserver la structure compacte CHR-009 et les gestes. Utiliser un rendu sûr des valeurs enregistrées.

## 3. Palette d'icônes de dossier enrichie

Passer de huit choix à au moins 80 icônes réellement distinctes et utiles, organisées de façon lisible et facilement repérables, par exemple par catégories thématiques. Réutiliser les acquis de Textothèque si accessibles en lecture seule et pertinents, sans modifier ce projet ; sinon s'appuyer sur des pictogrammes locaux compatibles avec l'identité actuelle. Pas de dépendance réseau, de police externe ni de téléchargement automatique. Préserver toutes les icônes déjà enregistrées, le choix libre existant s'il est utile et le rendu des deux thèmes. Même sélecteur pour création et modification. Ne pas transformer le formulaire en grille interminable : zone de sélection défilante, recherche ou catégories si approprié. Vérifier choix au clavier et au pointeur, annulation et persistance.

## 4. Couleurs favorites

Dans le sélecteur de couleur de dossier, permettre d'ajouter la couleur courante aux favoris, de réutiliser une couleur favorite d'un clic et de la retirer des favoris. Palette personnelle persistante entre sessions, commune à création et modification, distincte des couleurs affectées aux dossiers. Ne pas changer une couleur de dossier en supprimant un favori. Éviter les doublons, conserver le choix libre. Stockage dans les préférences locales existantes si possible, sans changement du schéma SQLite ; préciser le périmètre de sauvegarde des préférences sans prétendre qu'elles sont incluses si ce n'est pas le cas. Tester couleurs arbitraires, ajout/retrait, réutilisation, redémarrage et deux thèmes.

## 5. Illustrations du Setup Inno

La petite icône de titre/EXE/Setup de CHR-015 est validée. Remplacer aussi les illustrations génériques de boîte/CD visibles en haut à droite pendant l'installation et dans le grand panneau latéral des pages d'accueil/fin par le véritable logo Chrime existant. Utiliser les directives Inno adaptées (WizardImageFile, WizardSmallImageFile ou équivalent de la version installée). Adapter les images aux formats, fonds et DPI nécessaires, sans déformation, étirement ni réinterprétation du logo. Vérifier les vraies pages du Setup, notamment progression et fin, et fournir des captures fictives. Conserver l'AppId et les icônes Windows déjà validées.

## 6. Périmètre et clôture

Préserver intégralement bibliothèque réelle et réglages pour cette mise à jour ; aucune migration, réinitialisation ni réimport obligatoire. Si incompatibilité indispensable, demander arbitrage. CODEX_VM exclusivement, données fictives, aucune intervention sur Zenith Ice ; dépôt public sans captures utilisateur ni données privées. La suppression de la barre d'actions, le nettoyage de la barre d'état et le redimensionnement des volets sont réservés à CHR-017 ; ne pas les anticiper. Préserver le graphe pleine hauteur et le défilement indépendant.

Construire atelier.25 (sauf collision), Setup Inno même AppId, test réel de mise à jour depuis la véritable .24 sur bibliothèque fictive existante, conservation SQLite et réglages, vérifications ciblées des points précédents et non-régression pertinente sauvegarde/restauration, profils par lot, Arbre et graphe. Distinguer gestes natifs observés et tests WebView2, préciser les limites. Vérifier extraction finale Windows Extraire tout, inventaire et SHA-256. Livraison locale dans C:\Users\codex\Documents\Livraisons\Chrime-<version>-ZI\, fenêtre glissante de trois versions, nettoyage des seuls temporaires jetables de cette mission. Aucun binaire publié sur GitHub.

Rapport obligatoire reports/CHR-016_dates_personnalisation_installateur.md, causes, corrections, résultats par exigence, captures fictives utiles, limites, version, chemins et SHA-256, preuve de préservation des données. Même en cas de résultat partiel, négatif ou bloqué : commit des livrables et du rapport, push main, vérifier SHA distant et accessibilité du rapport, transmettre lien, SHA, statut et livraison. Si push échoue communiquer SHA local et blocage. Puis arrêt pour validation, sans lancer CHR-017.

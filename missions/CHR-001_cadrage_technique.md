# CHR-001 — Cadrage technique et trajectoire vers la première alpha

3 décembre 2026 — mission d'étude sur CODEX_VM. Le propriétaire a validé la direction graphique et demandé le passage à l'équipe technique. Cette mission ne constitue pas un GO de développement.

## Objectif
Recommander une architecture légère, maintenable, permettant de réaliser fidèlement Chrime et de livrer une première alpha Windows autonome. Ne pas refaire l'audit déjà mené par Dot ni réinventer un navigateur. Préparer une décision argumentée et un découpage court des prochains jalons.

## Références canoniques
- [Règles du dépôt](../AGENTS.md)
- [Périmètre cible V1](../PERIMETRE_V1.md)
- [Maquette HTML v4, référence ergonomique](../maquettes/chrime-v4.html), commit aaa0475137549e37c026577eb3436a8d1d8d4415.
- [Logo SVG validé](../maquettes/chrime-logo.svg) et [historique des maquettes et limites](../maquettes/README.md).
- Audit Chrome Organizer : version 0.7.0, commit 358fafa841a28c4a5515ff5ee12f6351ac2432d5. Retenir les cas de test pertinents (Unicode, homonymes, ordre, dossiers imbriqués), pas son moteur de sauvegarde/restauration.

## Acquis et contraintes
- Windows, application indépendante, locale, sans extension ni modification des données Chrome. Import HTML Netscape de favoris ; les groupes nommés d'onglets enregistrés en favoris deviennent des dossiers. Un essai réel a conservé hiérarchie, ordre, titres Unicode et URL exactes avec paramètres et fragments ; ni couleur de groupe ni identité du profil n'étaient dans l'export. Le fichier témoin fictif existe sur ZI ; si indisponible sur VM, utiliser une fixture synthétique clairement identifiée, sans prétendre avoir testé l'original.
- Inventaire des profils par lecture de Local State (profile.info_cache), identité technique distincte du libellé. Ouverture via chrome.exe --profile-directory="Profile N" URL : comportement testé par le propriétaire sur ZI avec profil actif ou fermé. Ne pas ouvrir dans un autre profil silencieusement ; ne pas promettre l'activation d'un onglet existant.
- Dates d'origine ADD_DATE et LAST_MODIFIED en secondes Unix quand présentes : vérifier leur portée selon les éléments ; ne pas substituer date d'import à date inconnue.
- Une ressource peut appartenir à plusieurs dossiers. Séparer ressource, occurrence/provenance importée, classement, contexte d'ouverture et préférences visuelles. Les vues lisent et modifient les mêmes objets. Préserver les URL exactes ; ne pas reprendre aveuglément le filtre de Chrome Organizer qui rejette %20.
- La maquette v4 est une référence visuelle et de gestes, pas un choix de technologie ni une implémentation de production. Respecter ses couleurs, son logo (étoile violette agrandie, décalée de 15 unités, masquée par la loupe), menus discrets, recherche extensible, navigation Mon univers / Sources Chrome / Ranger, barre de favoris immédiatement accessible, en-tête central compact avec menu de vues, volets indépendants repliables avec raccourcis et état mémorisé. Ne pas remplacer ces choix par une interface générique. Dates des dossiers et liens, commentaires, sélection Ctrl/Maj et déplacement de toute la sélection. Les simulations, bugs et limites de la maquette ne sont pas des spécifications à reproduire.

## Travail demandé
1. Examiner les outils réellement présents sur CODEX_VM et les contraintes de livraison Windows autonome x64. Comparer WPF/.NET + SQLite (piste Dot), Electron et une alternative légère pertinente si utile. Évaluer fidélité à la maquette, graphe interactif, réglages typographiques et DPI multi-écrans, drag/drop, clavier, accessibilité, packaging, sécurité, maintenance et licences. Ne pas imposer une pile uniquement par habitude. Distinguer mesures, constats documentés et estimations.
2. Proposer un modèle conceptuel et les invariants : identité URL/profil, occurrences sources et leurs dates/ordre, dossiers et associations multiples, tags, favoris, récents, corbeille, annulation et réimport non destructif. Définir les gestes déplacer/associer/retirer/supprimer et le refus des cycles. Expliquer comment gérer profils homonymes/renommés/absents et sauvegarde/restauration. Ne pas surarchitecturer.
3. Décrire la frontière de sécurité de l'import et du lanceur (HTML non exécuté, validation des URL, arguments de processus séparés, absence de shell et d'accès aux cookies/identifiants, favicons sans requêtes automatiques non consenties).
4. Proposer une première alpha testable de bout en bout : importer un HTML fictif, retrouver/classer, ouvrir une URL dans un profil de test, conserver les données après fermeture ; interface fidèle dès le départ. Puis découper le reste du périmètre V1 en missions courtes avec critères de recette, sans abandonner les dix compléments validés. Chronologie exploratoire ; liens morts, capture directe navigateur et indexation de pages reportés.
5. Identifier les risques et arbitrages demandant une décision humaine. Proposer des tests proportionnés, dont Unicode, ordre source distinct du tri, dates manquantes, réimport, multi-associations, sélection multiple et ouverture ciblée. Pas de campagne de tests inutile.

## Autorisations et limites
Lecture des sources et inventaire non destructif sur CODEX_VM autorisés. Étude documentaire et éventuels contrôles légers sans modification des environnements autorisés. Pas de développement applicatif, de prototype technique permanent, d'installation de dépendances, de changement de framework/stockage acté, de modification des maquettes, de création de dépôt, ni d'intervention sur ZI. Aucune lecture des vrais profils ou exports personnels. Dépôt public : ne publier ni chemins personnels, secrets, données réelles ni binaires ; fixtures fictives uniquement. Zéro migration pour les seules données de test déclarées jetables.

## Livrable et clôture
Publier `reports/CHR-001_cadrage_technique.md` : recommandation argumentée, options écartées, modèle proposé, plan des jalons, critères d'acceptation, contrôles réellement effectués/non effectués, limites et décisions attendues. Même si résultat partiel, négatif ou bloqué, commiter les livrables autorisés et pousser sur main ; vérifier que le commit et le rapport sont accessibles sur GitHub. Donner le lien exact, le SHA distant vérifié et le statut Terminé / Partiel / Bloqué. En cas d'échec du push, donner le SHA local et le blocage. S'arrêter ensuite pour arbitrage du propriétaire et GPTouille ; ne pas lancer CHR-002.

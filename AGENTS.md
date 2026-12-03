# Règles de collaboration — Chrime

## Périmètre
Projet en conception. Une mission d'étude ne vaut pas autorisation d'implémenter. Ne pas lancer la mission suivante sans accord. Le propriétaire arbitre ; GPTouille cadre les missions et les décisions ; Dot contribue aux investigations ; Codex réalise les missions autorisées.

## Cycle de mission
Lire le brief canonique dans missions/ et les rapports pertinents. Consulter, si autorisé et accessible, le référentiel documentaire privé du propriétaire avant préparation de mission ; ne pas en recopier les informations privées ici.
À chaque clôture, même partielle, négative ou bloquée : rédiger le rapport dans reports/, commiter les livrables autorisés, pousser sur la branche prévue, vérifier le SHA distant et transmettre le lien du rapport, le SHA et le statut. Si le push échoue, signaler le blocage et le SHA local. Puis s'arrêter.

## Principes techniques et données
- Application indépendante de Chrome ; pas d'extension en V1 ni modification des données internes du navigateur.
- Ressources, classement, provenance et contexte d'ouverture séparés. Les vues partagent les mêmes données.
- Tests proportionnés à l'impact ; préciser les contrôles exécutés et non exécutés. Ne pas imposer une campagne exhaustive à chaque retouche.
- Zéro migration pour les seules données de test explicitement jetables. Protéger les données réelles et le travail existant.
- Dépôt public : jamais d'exports personnels, de profils réels, secrets ou données privées. Jeux de démonstration fictifs uniquement.
- Livraisons binaires hors GitHub sauf accord explicite. Pour transfert manuel vers ZI depuis CODEX_VM : racine C:\Users\codex\Documents\Livraisons\, sous-dossier Chrime-version-ZI.
- Les maquettes sont exploratoires et ne fixent ni le framework ni le stockage définitifs.

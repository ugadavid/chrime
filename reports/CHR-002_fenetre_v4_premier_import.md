# CHR-002 — Fenêtre V4 et premier import HTML

**Statut : Terminé pour recette sur Zenith Ice.** Version 0.1.0-alpha.1, jalon technique Windows x64. La fenêtre ouvre une bibliothèque vide. Fichier → Importer des favoris permet de choisir un HTML Netscape, de lire son aperçu et de lui attribuer une source et un profil facultatif. Sources Chrome présente ses dossiers et liens dans l’ordre du fichier. La sélection ouvre la fiche avec l’URL, le profil déclaré et les dates disponibles. Les sources et les réglages survivent à la fermeture.

## Livraison sur CODEX_VM

Dossier de transfert : `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-alpha.1-ZI\`.

Archive : `Chrime-0.1.0-alpha.1-win-x64.zip` (67 563 988 octets). SHA-256 recalculé dans le dossier de transfert : `3E0E44516D0B67EE446350919E1BB8E97FA2A5DFDCA81215F559A79A0477642B`.

Extraire le ZIP en entier et ouvrir **Chrime.exe**. Le runtime .NET et le moteur SQLite sont embarqués. WebView2 Evergreen x64 doit être présent. Le paquet contient les deux HTML de recette, les notices et les instructions de lancement. Aucun Setup à ce jalon. [Guide de lancement et de recette](../LANCEMENT.md)

## Architecture livrée

Une fenêtre WPF, une WebView2, une interface HTML/CSS/JS embarquée et un domaine virtuel local. Le C# autorise uniquement la page applicative pour la navigation et vérifie l’origine et les commandes des messages. Les opérations exposées sont la lecture d’état, les préférences et le cycle choisir/annuler/valider de l’import. Le dialogue natif est la seule entrée de fichier. Les permissions web, téléchargements et nouvelles fenêtres sont bloqués. L’application ne récupère pas de favicons et n’accède à aucun profil Chrome.

AngleSharp lit le HTML comme données, hors ligne. Les titres sont rendus avec des nœuds texte. L’aperçu compte dossiers et liens, montre un échantillon de titres et explique les URL exclues. Les limites sont 4 Mio, 64 niveaux sous la liste racine, 20 000 entrées, 4 096 caractères par titre et 8 192 par URL. Les dates absentes restent inconnues. Le nom de source identifie l’import à remplacer. Réutiliser le nom du premier import lors de l’essai avec la variante.

SQLite conserve les URL exactes avec identité stable. Chaque occurrence porte son parent, sa position dans le parcours du fichier, son titre et ses dates. Un fichier identique pour la même source ne change rien. Le remplacement de la source, ses occurrences, son empreinte et la mise à jour des provenances forment une transaction. Une URL disparue reste en bibliothèque avec la dernière provenance connue pour ce couple source–ressource. Aucune archive d’instantanés. Les préférences sont dans une table distincte. [Décisions](../DECISIONS_TECHNIQUES.md) · [Dépendances verrouillées](../src/packages.lock.json)

## Fenêtre et fidélité à la V4

Les règles CSS ont été reprises de la V4 (seul un commentaire diffère), ainsi que son SVG de bandeau, vérifié identique. Les textes et les commandes reflètent ce que cette version sait faire. Les favoris et Mon univers ont des états vides. Ranger annonce le prochain jalon. Recherche, classement, commentaires, autres vues et ouverture Chrome sont indisponibles. Le rail gauche permet de rejoindre une source ou un dossier racine et d’importer. Le rail droit redonne le focus à la fiche ou aux dates. Avec les deux volets ouverts, le groupe de commandes central peut passer à la ligne selon la largeur.

Captures de la surface WebView2 de la vraie fenêtre sur CODEX_VM, avec la fixture uniquement : [volets ouverts](CHR-002/ouverte.png) · [volets repliés](CHR-002/repliee.png).

## Vérifications exécutées

| Essai | Résultat observé |
|---|---|
| Import synthétique | Deux dossiers frères Atelier distincts, sous-dossier Notes, ordre vérifié, titre Été 🌿 et URL avec %20, paramètres et fragment préservés. Trois dossiers, trois occurrences de liens, deux URL exclues. Dates présentes et absentes contrôlées. Le titre ressemblant à une balise reste du texte dans la fiche. |
| Identité et remplacement | Fichier identique sans effet. Après import dans deux sources puis remplacement de la première par la variante : trois occurrences courantes dans la première, six dans la seconde, trois ressources distinctes et cinq couples de provenance conservés. |
| Échec en cours d’écriture | Une erreur SQLite injectée sur la deuxième occurrence dans une base jetable interrompt le remplacement. L’ancien état, l’empreinte et le profil déclaré restent intacts. |
| Fenêtre réelle | Recette automatisée sur WPF/WebView2 avec sélection du chemin de fixture injectée à la place du sélecteur Windows. Aperçu, annulation sans source créée, validation, dépliage, sélection et focus, fiche, quatre états des rails, largeur de 52 px repliée, raccourcis, thème sombre, tailles de 14 et 24 px et redimensionnement à 900 unités vérifiés. |
| Réouverture | Après fermeture de la fenêtre et de la connexion SQLite, une nouvelle fenêtre utilisant le même répertoire fictif retrouve les six entrées, la source et les préférences. |
| Distribution | Publication Release autonome, extraction complète, comparaison SHA-256 de chaque fichier extrait à la publication, lancement de Chrime.exe depuis le dossier extrait. Fenêtre Chrime répondante sur CODEX_VM. Empreinte du ZIP vérifiée après copie. |

La recette est reproductible depuis la racine du dépôt. Le projet de tests crée ses propres bases temporaires. [Scénarios automatisés](../tests/Program.cs) · [Fixture initiale](../fixtures/atelier.html) · [Variante](../fixtures/atelier-variante.html)

**Limites de vérification.** La comparaison à la V4 porte sur les styles, le SVG et les captures applicatives. Aucune comparaison interactive côte à côte à échelle identique, manipulation manuelle du dialogue de fichiers, recette multi-écrans/DPI ou exécution sur Zenith Ice. Le test de réouverture de la bibliothèque fictive ferme et recrée la fenêtre dans le même processus de recette. Le lancement du binaire extrait a été contrôlé séparément. La compatibilité de l’environnement ZI et le confort visuel restent à confirmer par le propriétaire.

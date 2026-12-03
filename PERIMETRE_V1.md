# Chrime — périmètre fonctionnel V1

3 décembre 2026 — référence de conception. Les fonctionnalités ci-dessous constituent le périmètre cible, non une exigence de livraison en une seule mission. Architecture et règles de réimport arrêtées : voir [décisions techniques du 3 décembre](DECISIONS_TECHNIQUES.md).

## Socle
- Application Windows indépendante, locale, sans extension Chrome en V1 ni modification des données internes du navigateur.
- Import HTML des favoris et des onglets préalablement enregistrés en favoris ; prévisualisation, profil source, hiérarchie, ordre et dates disponibles conservés. Réimport non destructif : ne pas écraser le classement personnel ni créer inutilement des doublons.
- Organisation personnelle distincte des sources importées, dossiers imbriqués à profondeur libre, tags, commentaires sur dossiers et liens, création et édition manuelles, couleurs et icônes personnalisables.
- Ressources, associations de classement, provenance et profil d'ouverture distincts. Une ressource peut appartenir à plusieurs dossiers. Une fiche par URL exacte ; provenances et profil d'ouverture distincts, voir décisions techniques.
- Recherche globale et filtres, ouverture dans le profil Chrome approprié. Si le profil manque, demander une réassociation ; ne pas ouvrir silencieusement ailleurs.
- Arbre, graphe, liste et tuiles sur les mêmes données. Chronologie : piste exploratoire, non imposée à la V1.
- Dates d'origine visibles, distinctes de la date d'import ; ne pas inventer les dates inconnues. Tri chronologique, alphabétique et ordre manuel distinct de l'ordre source. Un tri visuel ne modifie pas le classement.
- Interface esprit Trucabule : « Un outil sérieux qui ne se prend pas au sérieux. » Lisibilité, thèmes clair/sombre, taille de caractères réglable indépendamment de Windows.

## Dix compléments explicitement validés
1. Sélection multiple : opérations de classement, déplacement et tags par lot.
2. Annuler / rétablir les modifications (Ctrl+Z / Ctrl+Y).
3. Corbeille avec récupération des éléments supprimés.
4. Menus contextuels adaptés à l'objet.
5. Sauvegarde et restauration de la bibliothèque personnelle.
6. Réimportation non destructive.
7. Ouvertures récentes depuis Chrime (ne pas les confondre avec l'historique Chrome).
8. Ouverture groupée des ressources sélectionnées ou d'un dossier, dans leurs profils respectifs ; modalités et confirmation des gros lots à préciser.
9. Favicons : reconnaître visuellement les sites ; politique de récupération et de cache à préciser sans requêtes réseau automatiques non souhaitées.
10. Favoris de Chrime : épingler dossiers et ressources pour un accès immédiat, indépendamment de leur classement.

## Gestes à distinguer
Déplacer une occurrence (sans perdre les autres associations), associer à un autre dossier, retirer une association, supprimer la ressource globalement via la corbeille. Déplacer une branche entière sans cycle. Les modalités précises de suppression/restauration de dossiers et de l'annulation restent à concevoir.

## Reporté explicitement (non abandonné)
- Détection des liens morts.
- Capture directe de liens depuis Chrome, notamment via une future extension.
- Recherche dans le contenu des pages.

## Points ouverts et propositions
- Répartition entre première alpha utilisable et V1 stabilisée ; aucune cadence imposée.
- Mémorisation de l'environnement de travail (dernière vue/dossier, branches, dimensions, préférences) : proposition à valider.
- Vues côte à côte pour le rangement, espace À classer, affichage des commentaires : à éprouver dans la maquette.
- Politique des dates multiples, des profils renommés/supprimés, sécurité des URL, stockage, sauvegardes et distribution à préciser.
- Maquette HTML v4 validée comme référence ; premier jalon CHR-002 autorisé. Annulation limitée à la session, corbeille persistante. Mini-graphe dès la première alpha complète. Les modalités de détail restent à établir.

Source : décisions de conception et sélection explicite du propriétaire du 3 décembre 2026. Aucune donnée privée ni export réel dans ce document.

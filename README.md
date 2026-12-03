# Chrime

> Un outil sérieux qui ne se prend pas au sérieux.

Un bricolage Trucabule : assistant de navigation Windows indépendant de Chrome, pour organiser, retrouver et ouvrir ses ressources web dans le bon profil.

## État

Conception technique arbitrée le 3 décembre 2026. Chrime est un nom de code ; licence encore à déterminer. Architecture retenue : WPF minimal, WebView2, .NET 10 et SQLite. [Décisions techniques](DECISIONS_TECHNIQUES.md). [CHR-002](missions/CHR-002_fenetre_v4_premier_import.md) autorisée et publiée ; exécution à lancer par le propriétaire.

## Intentions

- Organisation personnelle libre, distincte des sources importées et des profils Chrome.
- Dossiers imbriqués, tags, commentaires, dates et recherche.
- Arbre, graphe, liste et tuiles sur les mêmes données ; chronologie à explorer.
- Import HTML des favoris, conservation de la provenance et ouverture multiprofil sans extension en V1.
- Interface colorée, lisible et personnalisable.

Le [périmètre fonctionnel V1](PERIMETRE_V1.md) rassemble les fonctionnalités retenues et les pistes reportées.

## Dépôt

- [missions](missions/) : briefs autorisés.
- [reports](reports/) : résultats et preuves.
- [maquettes](maquettes/) : prototypes exploratoires HTML.
- [AGENTS.md](AGENTS.md) : conventions de collaboration.

Dépôt public : aucune donnée personnelle, export réel, secret ou binaire de livraison sans autorisation appropriée.

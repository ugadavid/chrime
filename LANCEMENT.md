# Chrime 0.1.0-alpha.2 · recette Windows x64

Extraire **toute** l’archive dans un dossier accessible en écriture, puis lancer `Chrime.exe`. Le runtime .NET est inclus. Microsoft Edge WebView2 Runtime Evergreen x64 doit déjà être installé sur Zenith Ice. S’il manque, utiliser le programme officiel Microsoft avant la recette. La bibliothèque fonctionne ensuite hors ligne. Cette livraison est un dossier portable de recette, sans Setup. [Runtime WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)

Pour une recette isolée du ZIP, utiliser un compte Windows de test dont la bibliothèque Chrime est neuve. Extraire le ZIP dans un autre dossier ne change pas la bibliothèque utilisée. La recette automatisée en fin de guide utilise directement un répertoire temporaire unique.

1. Ouvrir **Fichier → Importer des favoris…** et choisir `fixtures/atelier.html`. L’aperçu doit annoncer trois dossiers, trois liens acceptés et deux liens exclus. Annuler une première fois et vérifier que Sources Chrome reste vide sur une bibliothèque neuve.
2. Recommencer. Nommer la source **Atelier**, saisir un profil fictif facultatif, puis valider. Dans **Sources Chrome**, déplier le premier Atelier et sélectionner **Été 🌿**. Vérifier la fiche, le fragment d’URL et la date. Les deux dossiers Atelier restent distincts.
3. Replier les volets, changer la taille du texte et le thème. Fermer puis relancer Chrime. Retrouver les réglages, ouvrir Sources Chrome et vérifier l’arborescence.
4. Réimporter le même fichier sous **Atelier**. Chrime signale le fichier identique. Importer ensuite `fixtures/atelier-variante.html` et **choisir le nom Atelier** dans la liste des sources pour remplacer son contenu courant. Un autre nom crée une source indépendante.

5. Importer aussi Atelier sous un second nom témoin. Choisir ensuite le glossaire fictif : le message doit refuser ce HTML. Choisir vide.html pour Atelier, valider, puis refuser ou appuyer sur Échap. Vérifier les deux sources. Recommencer avec exclus.html : la confirmation annonce un lien exclu et zéro lien importable. Annuler. Enfin confirmer vide.html pour Atelier : seule sa vue courante devient vide. Le même fichier réimporté sous Atelier est identique, sans confirmation.

La base est conservée dans `%LOCALAPPDATA%\Trucabule\Chrime\bibliotheque.sqlite`, hors du dossier extrait. Conserver ce dossier de données entre les essais. Aucun profil Chrome n’est utilisé. La recherche, le classement, les commentaires et les autres vues sont réservés aux jalons suivants.

## Composants redistribués

Voir le dossier `notices` du paquet pour les textes. Le verrou NuGet dans les sources liste les versions transitives exactes.

| Composant | Version du paquet de recette | Conditions |
|---|---|---|
| .NET et Windows Desktop | 10.0.15 | Notices des distributions Microsoft incluses |
| SDK WebView2 et chargeur natif | 1.0.4370.26 | Licence et notice Microsoft WebView2 |
| Microsoft.Data.Sqlite et Core | 10.0.15 | MIT, Microsoft Corporation |
| AngleSharp | 1.11.0 | MIT, Copyright 2013–2026 AngleSharp |
| SQLitePCLRaw (core, bundle, provider, lib.e_sqlite3) | 2.1.13 | Licences indiquées par les paquets NuGet, moteur SQLite dans le domaine public |

Pour reconstruire depuis la racine du dépôt avec le SDK .NET 10 : `dotnet restore src/Chrime.csproj --locked-mode --source https://api.nuget.org/v3/index.json`, puis `dotnet publish src/Chrime.csproj -c Release -r win-x64 --self-contained true --no-restore -o dist/Chrime`. La recette ciblée s’exécute sous Windows avec WebView2 via `dotnet run --project tests/Recette.csproj -c Release`. Elle utilise un nouveau répertoire temporaire par exécution.

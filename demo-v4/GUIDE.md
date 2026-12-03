# Chrime · Démo visuelle V4

Extraire tout le ZIP Windows x64 et lancer **Chrime.DemoV4.exe**. Le paquet inclut .NET. Microsoft Edge WebView2 Runtime Evergreen x64 doit être présent. La fenêtre porte le titre « Chrime — Démo visuelle V4 ».

La surface est la maquette autonome V4. Les exemples, l’import, les ouvertures et les gestes de classement sont ceux de la démonstration. Les préférences et les données fictives persistent dans le localStorage du profil WebView2 dédié, sous `%LOCALAPPDATA%\Trucabule\Chrime-DemoV4\WebView2`. Les commandes Sauvegarder et Restaurer utilisent le format JSON de la maquette. Pour la recette, choisir un dossier jetable et uniquement des sauvegardes fictives.

Sur CODEX_VM, pour ouvrir simultanément la référence indépendante, depuis la racine du checkout lancer `dotnet run --project recette-v4/reference/ReferenceV4.csproj -c Release`. Cette seconde fenêtre ouvre le fichier original directement sur disque et crée son propre profil temporaire à chaque lancement. Utiliser les mêmes dimensions et le même écran pour comparer.

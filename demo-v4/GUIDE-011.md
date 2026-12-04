# Atelier.20 — Sauvegarde et restauration

Dans PowerShell depuis le paquet extrait, lancer une bibliothèque fictive isolée :

~~~powershell
$id = [guid]::NewGuid().ToString()
.\Chrime.Atelier.exe --essai $id
~~~

SQLite, WebView2 et la racine Chrome de test résident sous %TEMP%\Chrime-Atelier-011\<GUID>. Deux fenêtres de Chrime ne peuvent ouvrir la même bibliothèque en même temps.

Dans Fichier, choisir Sauvegarder, puis un emplacement privé. Le fichier .chrime contient en clair les URL, notes, sources, classements et récents de Chrime. Il comprend un identifiant de format, une version, une empreinte SHA-256 et un instantané SQLite cohérent. Les préférences visuelles locales et l’annulation de session sont distinctes de la bibliothèque.

Pour la recette, fermer la première fenêtre et relancer avec un autre GUID. Créer une fiche témoin, puis ouvrir Fichier et Restaurer. Sélectionner la sauvegarde. Annuler à la confirmation et retrouver le témoin. Recommencer et confirmer : la bibliothèque de la sauvegarde remplace la bibliothèque actuelle. Le message de succès indique le chemin du fichier Secours-…chrime. Ce fichier permet de retrouver la bibliothèque précédente par la même commande. Une nouvelle session d’annulation commence.

Un profil de ressource ou de source restauré porte « à confirmer ». Choisir le profil dans la fiche et valider pour rétablir le rattachement permanent. Une ouverture ponctuelle demande un choix, même si le répertoire enregistré est présent dans l’inventaire local. Fermer et rouvrir avec le même GUID pour vérifier la persistance.

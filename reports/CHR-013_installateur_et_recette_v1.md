# CHR-013 — Candidat privé atelier.22

[Procédure de première installation et de contre-recette](../installateur/LIRE-MOI.txt). Le ZIP unique se trouve sur CODEX_VM dans Documents/Livraisons/Chrime-0.1.0-atelier.22-ZI. SHA-256 du ZIP 357fde0731a4470da63d45c0e2cf9219ac4d4ef7da7f00c52e1f59b59a66d74d ; du Setup 2476019c230bb5e7e126d323a98b6c6e4e53661884a45c7ae120f84788b2c34a. Le paquet contient le Setup, la notice et des fichiers fictifs. Aucun binaire publié sur GitHub.

| Exigence | Résultat sur CODEX_VM |
|---|---|
| Archive Windows | « Extraire tout » vers %TEMP%/Chrime013-Explorer-022. Les 20 chemins et SHA-256 correspondent au manifeste. Le Setup exécuté pour la mise à jour et la réinstallation provenait de cette extraction. |
| Installation par utilisateur | Inno Setup, AppId Trucabule.Chrime. Programme et raccourcis Chrime et Sources et licences créés. Publication autonome .NET 10.0.15 x64. Les notices sont consultables depuis Démarrer. Le dossier programme d’essai était %TEMP%/Chrime013-Codex-programme. |
| WebView2 | Evergreen 158.0.4370.45 détecté sur la VM. Si absent, le script récupère le bootstrapper Microsoft, exige une signature Authenticode valide de Microsoft, attend sa fin et vérifie le runtime. Cette branche et son échec réseau restent non éprouvés sur un poste dépourvu du runtime. |
| Mise à jour | Installation d’une version de recette enregistrée 0.1.0-atelier.21-test puis du Setup .22 au même emplacement. Même AppId et bibliothèque fictive préexistante, empreinte SQLite identique après installation. Les deux Setup utilisaient la charge applicative .22 ; il s’agit d’un changement réel de version du Setup, sans migration de schéma. |
| Données et reprise | Désinstallation normale Inno, disparition du programme et de son enregistrement. SHA de la base et de la sauvegarde identiques. Réinstallation, relecture de la fiche Partagée dans le même GUID puis désinstallation vérifiée. La destination indépendante de Dot est décrite dans la notice. |
| Hors ligne | Recherche de Partagée avec la connexion de la seule page WebView2 émulée hors ligne et navigator.onLine à false. Aucun réglage réseau global modifié. |
| Imports, organisation, recherche et restauration | atelier.mjs --classement, sauvegarde.mjs et favicons.mjs depuis le programme installé. Imports et annulations, réimport non destructif, redémarrage, graphes à deux zooms, recherche, sauvegarde, annulation de restauration, secours, restauration et récupération passés. Capture centrale avant/après identique. Images locales et cinq replis contrôlés. |
| Chrome et récents | ouverture-routes.mjs a contrôlé les décisions de routage, les deux provenances, le lot, les profils absents, l’annulation sans récent, les accès par les quatre vues. Ce pilote intercepte la transmission. Aucune nouvelle observation d’un lot reçu par deux fenêtres Chrome ni d’une ouverture à froid sur .22. Les deux onglets à chaud observés sur .18 restent une preuve historique. |
| Portée | Commandes de la WebView automatisées, dialogues de fichiers Windows du processus, extraction dans le véritable Explorateur. Installation, mise à jour et désinstallation en mode silencieux Inno. Pas de qualification des gestes physiques de Chrime. Les différents parcours portent sur des GUID distincts ; l’enchaînement continu jusqu’à deux fenêtres Chrome reste à contrôler. |

## Recontrôle

Le [guide](../installateur/LIRE-MOI.txt) précise la destination de programme isolée et le GUID. Pour contrôler l’arrivée effective dans Chrome, créer les deux profils fictifs dans %TEMP%/Chrime-Atelier-012/<GUID>/Chrome depuis Chrome lui-même, conserver leurs fenêtres actives et utiliser les deux marqueurs locaux de fixtures/marqueurs. Choisir un profil différent pour chaque lien. Après ouverture du lot, comparer chaque URL et le chemin dans chrome://version dans un autre onglet de la même fenêtre. Les récents attestent seulement la transmission. Respecter la réserve native à froid.

Preuves locales sous %TEMP%/Chrime-V4-comparaison-J6ezC2 (classement), p3fagG (sauvegarde, sous le même préfixe), Z7fX1f (routage), N9NfNV (favicons). Bibliothèque de reprise 6916d237-6e93-4a1e-96ff-4c48c9d27e0a. Les fichiers programme ont été désinstallés pour libérer le compte de recette.

## Construction

Publier demo-v4/Chrime.DemoV4.csproj avec dotnet publish -c Release -r win-x64 --self-contained true -o dist/chr013-app. Copier les notices des dépendances de la publication .21 à versions identiques, la licence du compilateur Inno, Sources-et-licences.txt et les fixtures fictives dans cette charge. Compiler installateur/Chrime.iss avec ISCC. Ajouter LIRE-MOI.txt et fixtures au répertoire dist/chr013-package puis utiliser recette-v4/zip_windows.py sur ce répertoire et des destinations neuves. Le paramètre de compilation Version permet de fabriquer le prédécesseur de recette avec le même AppId dans une sortie distincte.

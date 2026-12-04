# CHR-011 — Sauvegarde et restauration de bibliothèque

Atelier.20, candidat pour la recette indépendante. Point de départ documentaire e926b30bb83d137c19a722f1d67f68801e9598d9. Travail sur CODEX_VM avec des bibliothèques fictives et des GUID distincts.

## Commandes et format

Les commandes Sauvegarder et Restaurer du menu Fichier ouvrent les dialogues de fichiers Windows. Le format .chrime v1 contient un en-tête, une empreinte SHA-256 et une copie transactionnelle SQLite compacte (VACUUM INTO). Le fichier est en clair et contient les URL, les notes, les sources et le classement. Une sauvegarde terminée est publiée par renommage depuis un fichier temporaire dans le même dossier. Les données Chrome, les originaux HTML et le profil WebView2 restent hors du fichier. Les préférences visuelles restent locales. L’annulation est limitée à la session.

La restauration prépare une base temporaire dans le répertoire privé de la bibliothèque. Elle vérifie en-tête, version, empreinte, schéma exact (tables, index et déclencheurs), intégrité SQLite, types, clés étrangères, références polymorphes, parcours des hiérarchies, tags et URL. Après confirmation explicite, elle sauvegarde la bibliothèque courante dans un fichier Secours distinct. La copie vers la base active utilise la transaction d’écriture de l’API de sauvegarde SQLite. En cas d’échec avant cette étape, la connexion à l’original reste ouverte. Un verrou exclusif de fichier interdit une deuxième instance Chrime pour la même bibliothèque.

## Rattachements Chrome

Chaque association de source ou préférence de ressource conserve son identifiant de répertoire et revient à l’état « à confirmer ». La fiche permet sa reconfirmation ou sa réassociation. Une préférence de ressource en attente empêche toute résolution automatique, y compris quand le seul candidat disponible a exactement le même identifiant. Un choix ponctuel dans la boîte permet une ouverture ; le rattachement permanent passe par la fiche. L’hôte vérifie aussi les demandes automatiques avant transmission.

## Recette observée

| Contrôle | Résultat |
|---|---|
| Deux sources, URL commune, hiérarchie et dates connues/inconnues, deux associations, note, tags, favori, corbeille et récents | Égalité bidirectionnelle des lignes de source, occurrence, resource, provenance, personal, folder, association, pin, bin, hidden, opened et sqlite_sequence. Les associations Chrome ont la modification attendue de confirmation. |
| Destination remplie, annulation puis remplacement | Le témoin est resté après annulation. Après confirmation, le contenu source a remplacé la destination. La copie de secours a permis de retrouver le témoin. |
| Fichier tronqué, version inconnue, table absente, référence étrangère ou épingle invalide | Refus avant confirmation, état d’origine conservé. |
| Verrou au moment de la copie de secours | Verrou SQLite exclusif injecté après validation. Échec de restauration et original intact après libération. |
| Deux instances sur le même GUID | La seconde présente le dialogue d’erreur d’ouverture et quitte après Échap ; la première continue la recette. |
| Profil homonyme avec le même répertoire | Le pilote de routage sur l’extraction présente le choix vide pour une source ou une préférence personnelle restaurée avec Default comme seul candidat. Le test du moteur vérifie le refus d’une demande automatique puis l’acceptation après rattachement explicite. |
| Dialogues et rendu | Depuis l’exécutable extrait, le pilote déclenche les commandes dans WebView2 et renseigne les vrais dialogues Windows du processus d’essai. Sauvegarde, annulation, confirmation, redémarrage, recherche, récupération de corbeille et nouvel import HTML réussis. Captures PNG de la zone centrale strictement identiques avant/après. |

Le remplissage des dialogues Windows a été automatisé par messages aux contrôles du processus de recette. Les actions dans la page utilisent WebView2. Le test d’homonymie injecte un inventaire fictif et intercepte la transmission. Aucun lancement réel de Chrome n’était requis pour ce contrôle. Le disque physiquement plein et la coupure d’alimentation pendant la transaction n’ont pas été provoqués.

## Livraison et reproduction

ZIP : C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.20-ZI\Chrime-0.1.0-atelier.20-win-x64.zip

SHA-256 : 1af796c86197ad2fea480d26c2521660b6ebd39538525bc0fb16d849d0292fd8. « Extraire tout » de Windows a produit 446 fichiers dans %TEMP%\Chrime011-Explorer-020, tous comparés par SHA-256 au manifeste. Les pilotes ont lancé Chrime.Atelier.exe depuis ce dossier.

Sur CODEX_VM, les captures contenu-avant.png, contenu-apres.png et restauree.png se trouvent dans %TEMP%\Chrime-V4-comparaison-A0ybAM. Le test --backup génère et affiche le chemin de sa fixture. Depuis le checkout :

~~~powershell
$exe = Join-Path $env:TEMP 'Chrime011-Explorer-020\Chrime.Atelier.exe'
dotnet run --project tests/Recette.csproj -- --backup
# Utiliser le dossier affiché par le test précédent.
node recette-v4/sauvegarde.mjs $exe "<dossier affiché>\source.sqlite"
node recette-v4/ouverture-routes.mjs $exe
~~~

Le guide inclus dans le ZIP explique la recette manuelle sur deux GUID et la restauration du secours.

## Contrôle indépendant Dot

Atelier.20 : SHA-256 du paquet et égalité exacte des 446 chemins et contenus de l’extraction Explorer contrôlés. Depuis ces fichiers, le parcours de sauvegarde avec dialogues Windows automatisés, annulation, confirmation, redémarrage, recherche, récupération, nouvel import et restauration du secours a réussi ; les captures centrales avant/après sont identiques. La comparaison SQLite et les refus (fichier tronqué, version inconnue, références invalides, verrou) ont réussi avec un jeu neuf. Le choix reste vide avec un profil restauré homonyme, côté source et ressource. Pas de test au pointeur Windows, de disque physiquement plein ni de coupure, ni de livraison intermédiaire.

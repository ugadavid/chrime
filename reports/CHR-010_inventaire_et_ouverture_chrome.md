# CHR-010 — Ouverture Chrome et récents

**Atelier.19 est candidat à la recette indépendante.** L’inventaire V1 a été publié et vérifié sur main au commit 8e1332d9b5438b049c66af71f767be64e7a9298c avant le premier changement applicatif.

## Comportement livré

La fiche peut associer explicitement la source à un répertoire local de profil, ou enregistrer une préférence propre à la ressource. Le libellé importé reste distinct. Le choix affiche nom et répertoire, y compris pour deux homonymes. Dans Sources Chrome, seules les provenances des occurrences choisies interviennent. Dans l’espace personnel et la recherche agrégée, chaque provenance connue intervient. Une association manquante, disparue ou divergente ouvre un choix sans présélection. Une préférence de ressource a priorité. Si elle a disparu, le choix reste obligatoire. Pour une création personnelle sans provenance ni préférence, un unique profil disponible suffit.

Le lancement utilise le chemin de Chrome, des arguments structurés, une URL HTTP(S) et un dernier contrôle du profil avant chaque transmission. Un lot dédoublonne les ressources. À partir de dix liens, le dialogue demande confirmation. Les récents SQLite enregistrent les ressources transmises et la date de leur dernière ouverture. Une fiche ouvre sa propre cible. Les libellés des commandes branchées ont été actualisés dans la surface assemblée par l’hôte. La maquette canonique est intacte.

## Preuves et limites

- **Vraies fenêtres Chrome, atelier.18.** Sur CODEX_VM, Chrome a créé Default et Profile 1 dans une racine temporaire propre. Les deux profils renommés « Atelier fictif » ont été distingués dans la boîte. Le chemin de chacun a été lu dans chrome://version. Après un lot mixte lancé depuis Chrime, les documents alpha.html et beta.html et leur marqueur ont été lus dans les deux fenêtres correspondantes. L’annulation et la persistance des récents ont été vérifiées. Les contrôles côté Chrime utilisaient WebView2.
- **Démarrage à froid, atelier.18.** Après fermeture des fenêtres et vérification de l’absence de processus dans la racine d’essai, Chrime a indiqué « 1/1 transmis ». Le contrôle Windows a refusé le rattachement à la nouvelle fenêtre car il ne pouvait déterminer son URL avec assez de confiance. L’onglet et le chemin du profil à froid restent à observer indépendamment.
- **Décisions d’atelier.19 depuis l’extraction Explorer.** ouverture-routes.mjs injecte une projection fictive dans la WebView2 de l’exécutable et intercepte la frontière de lancement. Il déclenche des événements DOM et contrôle le contenu du dialogue ou la commande émise. Entrée, double-clic et fiche dans les quatre représentations, recherche personnelle, recherche agrégée et source, favori, menu contextuel, lot, fiche dossier et fiche lien avec ancienne sélection multiple ont passé. Deux occurrences divergentes donnent un choix vide. La source A explicitement ouverte conserve sa propre association. Une préférence valide prévaut. Une préférence disparue avec un autre candidat présent donne un choix vide et son annulation conserve les récents sans émettre de commande. Le dialogue montre le titre de l’occurrence. Ce pilote ne lance pas Chrome et ne démontre pas un geste Windows natif.
- **SQLite réel.** Le test --chrome importe une source, la rattache, la réimporte avec un libellé différent, vérifie son rattachement, la réassocie puis rouvre la bibliothèque. La nouvelle association est retrouvée sur disque.
- **Régression depuis atelier.19 extrait par Explorer.** Le pilote atelier.mjs --classement a passé l’import natif, les annulations, le fichier identique, le remplacement et le redémarrage. Graphes de 8 et 31 cadres à deux zooms : aucune intersection. Captures dans %TEMP%\Chrime-V4-comparaison-ddJzMN ; dialogue de profil manquant dans %TEMP%\Chrime-V4-comparaison-UWbbHh\routes\profil-disparu.png.
- **À qualifier indépendamment.** La suppression effective d’un profil dans Chrome, le rendu à froid et les gestes physiques sur chaque accès de l’atelier.19 restent à rejouer. La réserve sur le démarrage à froid demeure. Les observations d’onglets avec Chrome déjà actif portent sur atelier.18.

## Paquet et reproduction

Candidat Windows x64 : C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-atelier.19-ZI\Chrime-0.1.0-atelier.19-win-x64.zip

SHA-256 : ac22a8adab9d6b609e81aad9df9475db67b06e627dd405d14840a217a8be13de. Le générateur zip_windows.py a contrôlé le Deflate et les chemins. « Extraire tout » dans l’Explorateur Windows a extrait le paquet final vers %TEMP%\Chrime010-Explorer-019-final. Les 446 fichiers correspondent individuellement à ARBRE-SHA256.txt. La copie au chemin de livraison usuel porte la même empreinte.

Le GUIDE.md livré décrit le lancement isolé, les deux profils fictifs et leurs marqueurs HTTP locaux. Pour les contrôles automatisés depuis le checkout :

~~~powershell
$exe = Join-Path $env:TEMP 'Chrime010-Explorer-019-final\Chrime.Atelier.exe'
node recette-v4/ouverture-routes.mjs $exe
dotnet run --project tests/Recette.csproj -- --chrome
$env:CHRIME_ATELIER_ESSAI = 'Chrime-Atelier-010'
node recette-v4/atelier.mjs $exe --classement
~~~

## Contrôle indépendant Dot

Atelier.19 : SHA-256 vérifié au chemin de livraison, et 446 fichiers comparés individuellement (chemin et contenu) avec l’extraction effectuée par l’Explorateur Windows. Depuis cette extraction, ouverture-routes.mjs confirme les routes, les choix de profil, l’annulation sans lancement ni récent et le choix de la bonne cible de fiche. Capture du dialogue consultée. Le test SQLite --chrome confirme réimport et réassociation persistante. Le pilote atelier.mjs --classement passe de nouveau les rejets, annulations, réimports, le remplacement et le redémarrage. Ces contrôles ne sont pas une observation native des onglets d’atelier.19 ; les deux onglets réels observés à chaud restent ceux d’atelier.18. La qualification à froid demeure ouverte, sans contournement du refus de contrôle. Ce jalon n’est pas livré à David séparément et la réserve suit la recette consolidée.

# Atelier.19 — Ouverture Chrome et récents

Extraire tout dans un dossier neuf avant de démarrer. Pour la recette, ouvrir PowerShell dans le dossier extrait et utiliser un GUID neuf :

~~~powershell
$id = [guid]::NewGuid().ToString()
$racine = Join-Path $env:TEMP "Chrime-Atelier-010\$id"
$chrome = Join-Path $env:ProgramFiles 'Google\Chrome\Application\chrome.exe'
& $chrome "--user-data-dir=$racine\Chrome" --no-first-run --disable-sync chrome://version
.\Chrime.Atelier.exe --essai $id
~~~

Chrome crée ses propres données. Dans cette fenêtre de Chrome uniquement, créer un deuxième profil sans compte et donner aux deux le même libellé via Personnaliser le profil. Dans chaque fenêtre, ouvrir chrome://version et noter le chemin de profil. Les chemins se terminent par deux répertoires distincts sous la racine Chrome du GUID. SQLite et WebView2 résident à côté, sous ce même GUID. Relancer Chrime avec le même GUID pour vérifier les récents.

Dans Chrime, créer deux liens vers http://127.0.0.1:18743/alpha.html et http://127.0.0.1:18743/beta.html. Pour afficher les marqueurs, démarrer dans un second PowerShell depuis le dossier extrait :
~~~powershell
python -m http.server 18743 --bind 127.0.0.1 --directory fixtures/marqueurs
~~~
Choisir pour chaque fiche un profil différent, en lisant le répertoire entre parenthèses. Double-cliquer un lien. Dans la fenêtre qui affiche le marqueur, ouvrir chrome://version dans un **autre onglet de la même fenêtre**. Comparer le chemin attendu, le titre et l’adresse du premier onglet. Fermer seulement les fenêtres fictives, puis recommencer pour un démarrage à froid. Tester une sélection contenant les deux ressources et vérifier les deux fenêtres. Dix ressources distinctes déclenchent la confirmation de lot.

Importer un HTML de test ; dans la fiche source associer explicitement son profil. Une fiche personnelle peut choisir son propre profil. Renommer le profil dans Chrome et répéter ; le répertoire reste stable. Pour le test de disparition, supprimer uniquement un profil jetable via les commandes Chrome de cette racine. Annuler le nouveau choix : vérifier les onglets et les récents avant et après. Aucun historique de navigation Chrome n’est nécessaire.

Ouvrir les récents depuis la navigation de Chrime. Les entrées attestent la transmission au navigateur. La page du marqueur et chrome://version permettent de contrôler séparément l’arrivée et le profil.

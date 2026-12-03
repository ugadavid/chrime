# CHR-002 · Protection du remplacement sans favori

**Version 0.1.0-alpha.2, Windows x64.** Le lecteur vérifie la déclaration de type Netscape Bookmark File et la présence de la liste de favoris. Les deux exports du jalon restent acceptés. Un glossaire HTML ordinaire avec une liste de définitions est refusé avant la création de l’aperçu.

Valider un export modifié sans lien importable sur une source existante ouvre une confirmation Windows qui nomme la source et indique les nombres de liens exclus et de dossiers qui seront conservés dans la vue courante. Annuler est le choix par défaut. La réponse ne vaut que pour cet appel et son aperçu en mémoire. La transaction vérifie à nouveau l’empreinte de la source avant toute écriture. Un fichier identique garde son traitement sans effet.

## Vérifications sur CODEX_VM

La commande de recette est passée en Release avec des bibliothèques temporaires neuves. Le scénario du correctif ouvre la vraie fenêtre WPF/WebView2 et son sélecteur Windows. Windows UI Automation renseigne le chemin de chaque fixture et actionne Ouvrir. Le formulaire de la page embarquée soumet la source. Le test actionne ensuite le vrai dialogue de confirmation, y compris par la touche Échap.

- Deux sources alimentées par les mêmes données fictives. Refus du glossaire, choix Non, changement de source puis Échap, changement de fichier puis Annuler sur les liens tous exclus. Après chaque essai, comparaison de toutes les colonnes et lignes des tables source, occurrence, resource et provenance à leur état initial, y compris hiérarchie, profil, empreinte et date.
- Confirmation de l’export vide sur la première source. Les six occurrences restantes appartiennent à la source témoin. Toutes les lignes de cette seconde source, les ressources et les provenances sont identiques à leur état initial. Le réimport du vide identique se termine sans confirmation et laisse les quatre tables intactes.
- La recette existante passe également, dont hiérarchie, dates, exclusions, remplacement avec liens, rollback SQLite et réouverture de la fenêtre. Les captures de cette exécution restent avec les données temporaires.
- Publication autonome Windows x64, extraction du ZIP et comparaison SHA-256 de chaque fichier extrait avec son original de publication. La recette interactive automatisée utilise la compilation Release du projet de test. Le binaire extrait et Zenith Ice restent à essayer indépendamment.

## Livraison et reproduction

Sur CODEX_VM, le ZIP se trouve dans `C:\Users\codex\Documents\Livraisons\Chrime-0.1.0-alpha.2-ZI\Chrime-0.1.0-alpha.2-win-x64.zip`. Taille 67 565 858 octets. SHA-256 `D9AAE29897C7B59A74EA0799F32C2BB481F62D167DA29F0F043BBC08FA918E0F`.

Pour la recette automatisée, depuis la racine du dépôt sur CODEX_VM, exécuter `dotnet run --project tests/Recette.csproj -c Release --no-restore`. Pour le ZIP, employer un compte Windows de test avec bibliothèque neuve, vérifier SHA256.txt, extraire intégralement et suivre les étapes du guide avec les fixtures fournies. [Guide de lancement et de recette](../LANCEMENT.md)

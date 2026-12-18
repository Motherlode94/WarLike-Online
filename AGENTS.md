# Règles du dépôt — WarLike Online

## Ce dépôt

Le réseau social de WarLike, relié aux comptes de WarLike Server. L'interface est dans `public/`, le service dans `worker/` (un Worker Cloudflare avec une base D1 et un stockage R2), et `_worker.js` relaie les requêtes du projet Pages vers ce Worker. `tools/transcribe/` est un outil distinct hébergé dans le même dépôt.

**Fusionner ne déploie pas le Worker.** Une mise à jour du site Pages ne publie que le relais ; le Worker se déploie à part, par le propriétaire.

## Avant de proposer un changement

```sh
npm test
node --check worker/src/index.js && node --check worker/theme/worker.js && node --check public/app.js
```

## Interdit ici

- Affaiblir une vérification du Worker : session, origine de la requête, rôle, auteur d'une publication, taille ou type d'un média. Une route nouvelle a ses tests de refus avant ses tests de succès.
- Créer un compte local ou garder un mot de passe : l'identité vient de WarLike Server, et sa révocation coupe la session ici.
- Vrais comptes, vrais noms ou vrais messages dans les tests, les exemples ou les captures : uniquement des comptes fictifs.
- Journaliser le contenu d'un message, un jeton de session ou une adresse de média privé.
- Modifier une migration déjà appliquée : un changement de schéma est une nouvelle migration (WL-DATA-001). Supprimer des publications ou des médias pour corriger un défaut d'affichage.
- Affaiblir la politique de sécurité que pose `worker/theme/worker.js` ; écrire un script dans la page, un `onclick="…"`, ou charger une ressource d'un autre site (WL-WEB-004).
- Dire qu'un changement du Worker est « en ligne » tant que le propriétaire ne l'a pas déployé (WL-HONEST-001).

## Autorisations

- Travail sur branche dédiée ; cinq pull requests ouvertes au plus (WL-PR-005).
- Ouvrir une PR, fusionner, modifier `main`, déployer ou toucher à Cloudflare : autorisation explicite du propriétaire (WL-PR-006).

## Règles communes

Ce dépôt suit la bible de production WarLike (dépôt `WarLike-Bible-`). Quand les capacités changent, le README et la version changent dans la même PR (WL-WORK-004).

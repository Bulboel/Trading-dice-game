# Publication automatique sur Google Play

À chaque merge sur `main`, la construction « Application Android » (GitHub Actions) fabrique l'AAB signé puis l'envoie sur Google Play, avec des notes de version tirées des Annonces du jeu.

L'envoi ne se fait que si le secret `PLAY_SERVICE_ACCOUNT_JSON` existe. Sans lui, rien ne change : l'AAB reste téléchargeable dans les artefacts, comme avant.

## Réglages à faire une seule fois

### 1. Créer un compte de service (Google Cloud)

1. Ouvrir https://console.cloud.google.com et choisir un projet (ou en créer un, par exemple « hackenia-play »).
2. Activer l'API : menu **API et services › Bibliothèque**, chercher **Google Play Android Developer API**, puis **Activer**.
3. Menu **IAM et administration › Comptes de service**, puis **Créer un compte de service**.
   - Nom : `hackenia-publication`. Aucun rôle Google Cloud n'est nécessaire : passer les étapes facultatives.
4. Ouvrir le compte créé, onglet **Clés**, puis **Ajouter une clé › Créer une clé › JSON**. Un fichier `.json` se télécharge.
   - Ce fichier est un mot de passe : ne le partager avec personne et ne jamais le mettre dans le dépôt.
5. Noter l'adresse e-mail du compte de service (du type `hackenia-publication@….iam.gserviceaccount.com`).

### 2. Autoriser ce compte dans la Play Console

1. Play Console, menu **Utilisateurs et autorisations**, puis **Inviter de nouveaux utilisateurs**.
2. Coller l'adresse e-mail du compte de service.
3. Onglet **Autorisations des applications** : ajouter **Hackénia : Trading Dice Game**, puis cocher au minimum :
   - **Publier en production, exclure des appareils et utiliser la signature d'application Play** ;
   - **Publier des applications sur les canaux de test** ;
   - **Gérer les canaux de test et modifier les listes de testeurs**.
4. **Inviter l'utilisateur**. Les droits peuvent mettre quelques minutes, parfois jusqu'à 24 h, à s'appliquer.

### 3. Ajouter la clé dans GitHub

1. Dépôt GitHub, **Settings › Secrets and variables › Actions**, onglet **Secrets**, puis **New repository secret**.
2. Nom : `PLAY_SERVICE_ACCOUNT_JSON`. Valeur : tout le contenu du fichier `.json` (l'ouvrir avec un éditeur de texte, tout copier, coller).
3. Supprimer ensuite le fichier `.json` de l'ordinateur, ou le ranger en lieu sûr.

### 4. Choisir la piste (facultatif)

Même page, onglet **Variables**, puis **New repository variable** :

| Variable | Valeur | Effet |
|---|---|---|
| `PLAY_TRACK` | `alpha` (par défaut) | Test fermé (la piste créée par défaut par la Play Console) |
| `PLAY_TRACK` | `internal` | Test interne |
| `PLAY_TRACK` | `production` | Version publique, déployée à 100 % |
| `PLAY_LANGS` | `fr-FR` (par défaut), ou `fr-FR,en-US` | Langues des notes de version (elles doivent exister dans la fiche Play Store) |

Si le test fermé a été créé avec un nom personnalisé, son identifiant de piste figure dans la Play Console (**Tests › Test fermé › Gérer la piste**). C'est la valeur à mettre dans `PLAY_TRACK`.

## Vérifier que ça marche

1. Faire un merge sur `main`, ou lancer à la main : **Actions › Application Android › Run workflow** sur `main`.
2. L'étape **Publication sur Google Play** doit être verte.
3. Dans la Play Console, la nouvelle version apparaît dans la piste choisie, avec ses notes de version.

## Si l'étape échoue

| Message | Cause probable |
|---|---|
| `The caller does not have permission` | Droits pas encore actifs (attendre), ou application non cochée à l'étape 2. |
| `Google Play Android Developer API has not been used` | API pas activée à l'étape 1.2. |
| `Track not found` | Mauvaise valeur de `PLAY_TRACK`. |
| `Version code … has already been used` | Version déjà envoyée : relancer la construction (le numéro augmente à chaque exécution). |
| Erreur sur une langue des notes de version | Langue absente de la fiche Play Store : corriger `PLAY_LANGS`. |

Les notes de version sont fabriquées par `scripts/play-whatsnew.cjs`, à partir des titres des dernières Annonces (500 caractères au plus).

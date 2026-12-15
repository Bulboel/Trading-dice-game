# Statistiques et avis des joueurs

## Mise en route (une seule fois)

1. Supabase → **SQL Editor** → New query.
2. Coller `online/sql/20-stats-avis.sql`, puis cliquer sur **Run**.

C'est tout : rien à déployer, aucun secret à ajouter.

## Où les voir

1. Ouvrir le jeu avec `#admin` à la fin de l'adresse et se connecter avec le compte administrateur.
2. Deux boutons sont disponibles :
   - **📊 Statistiques** : le tableau de bord ;
   - **💬 Avis** : les messages des joueurs.

## Statistiques

Elles sont calculées à partir des **sauvegardes en ligne déjà existantes**. Le jeu n'envoie aucune donnée en plus.
Seuls des totaux sont affichés, jamais le détail d'un joueur.

| Indicateur | Ce que ça veut dire |
|---|---|
| Joueurs au total | Comptes ayant une sauvegarde en ligne |
| Nouveaux (24 h / 7 j / 30 j) | Comptes créés pendant la période |
| Actifs (24 h / 7 j / 30 j) | Joueurs dont la progression a changé pendant la période |
| Reviennent-ils ? (1 / 7 / 30 jours) | Parmi les joueurs inscrits depuis au moins N jours, part de ceux qui ont encore joué N jours ou plus après leur arrivée |
| Où les joueurs s'arrêtent | Nombre de joueurs à chaque étape : héros, premiers dés, fin du parcours débutant, 1re partie, 1re victoire, 5 / 20 / 100 parties, parties d'histoire. En rouge : la perte par rapport à l'étape précédente |
| Avancée dans l'Histoire | Joueurs ayant fini au moins une partie de chaque chapitre |
| Nouveaux joueurs par jour | Les 30 derniers jours |

### Comment lire les chiffres

- La **plus grosse perte en rouge** montre l'étape à améliorer en priorité.
- **Retour après 1 jour** : vers 30 % ou plus, c'est bien pour un jeu mobile.
- **Retour après 7 jours** : au-dessus de 10 %, le jeu accroche.
- Les chiffres deviennent fiables à partir d'une centaine de joueurs.

## Avis

- Le joueur les envoie depuis le **dé doré « Ton avis »**, en bas du menu principal.
- Une invitation discrète apparaît aussi :
  - une fois après 5 parties ;
  - une dernière fois après 25 parties s'il a répondu « Plus tard ».
- Chaque avis contient :
  - son type (avis, idée, bug, autre) ;
  - une note sur 5 (pour les avis) ;
  - le message, de 1 000 caractères au maximum ;
  - des repères : version, Android ou web, langue, parties jouées, chapitre, nombre de dés ;
  - le nom du héros, visible seulement dans l'écran administrateur.
- Un joueur peut envoyer au plus 5 messages par jour.
- Dans l'écran administrateur, chaque avis peut être marqué **lu**, **traité** ou **supprimé**.

## Play Console

Dans **Contenu de l'application → Sécurité des données**, déclarer une donnée collectée :
- **Messages → Autres messages intégrés à l'application** (les avis) ;
- **non partagée** ;
- **facultative** ;
- finalité : « Fonctionnalités de l'application » et « Assistance ».

La politique de confidentialité (`confidentialite.html`) est déjà à jour.

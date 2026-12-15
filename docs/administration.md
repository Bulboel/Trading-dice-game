# Espace administrateur : statistiques, joueurs, avis

## Mise en route (une seule fois)

1. Supabase → **SQL Editor** → New query.
2. Coller `online/sql/20-administration.sql`, puis cliquer sur **Run**.
   (Il remplace l'ancien `20-stats-avis.sql` ; on peut le relancer sans risque.)

C'est tout : rien à déployer, aucun secret à ajouter.

## Où les voir

1. Ouvrir le jeu avec `#admin` à la fin de l'adresse et se connecter avec le compte administrateur.
2. Six onglets :
   - **Tableau de bord** : ce qui attend une action (avis à lire, dés à valider), chiffres clés, rétention, parcours des joueurs, Histoire ;
   - **Joueurs** : recherche, tri, filtres (vrais joueurs, actifs, nouveaux, Pack Sage, comptes vides, masqués) et fiche détaillée de chaque joueur
     (offrir des Bubulles ou un dé testeur, attribuer le Pack Sage, masquer, copier l'identifiant) ;
   - **Avis** : messages des joueurs ;
   - **Dés proposés** et **Contes** : comme avant ;
   - **Outils** : masquer ce téléphone, masquer les comptes vides, carte de l'Histoire.
3. Toute action sensible demande un second appui pour confirmer.

## Sécurité

- Seul un compte inscrit dans la table `hackenia_admins` peut lire ou modifier ces données : chaque fonction vérifie `is_hackenia_admin()` côté serveur.
- N'importe qui peut afficher la page de connexion, mais sans l'email et le mot de passe du compte administrateur, le serveur refuse tout.

## Comptes de test et robots

- Les robots de test de Google Play (Firebase Test Lab) et les navigateurs automatisés n'ouvrent plus de session en ligne
  depuis la version 0.6.76 : ils n'apparaissent plus dans la liste.
- **Outils → Masquer les comptes vides** : masque les comptes arrivés il y a plus d'un jour sans héros, sans partie, sans histoire ni avis.
- **Outils → C'est moi : masquer ce téléphone** : masque vos propres parties de test.
- Un compte masqué est exclu des statistiques et reste visible dans le filtre « Masqués » ; on peut l'afficher à nouveau à tout moment.

## Statistiques

Elles sont calculées à partir des **sauvegardes en ligne déjà existantes**. Le jeu n'envoie aucune donnée en plus.
Les comptes masqués ne sont pas comptés.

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
- Aucune fenêtre ne s'ouvre d'elle-même : le joueur choisit de donner son avis ou non.
- Le formulaire s'ouvre directement dans le jeu (pas de renvoi vers le Play Store).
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
- finalité : « Fonctionnalités de l’application » (et « Analyses » si tu veux).

La politique de confidentialité (`confidentialite.html`) est déjà à jour.

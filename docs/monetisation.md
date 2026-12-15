# Monétisation — achats intégrés Google Play

Les achats en argent réel n'existent **que dans l'application Android** installée depuis Google Play.
Sur le site web, rien n'est proposé : tout reste disponible en Bubulles.

## Ce qui est vendu

| Produit (ID Play Console) | Type | Prix conseillé | Contenu |
|---|---|---|---|
| `pack_sage` | Unique (non consommable) | **2,99 €** | Pack Sage : bague de sage, ouverture par 100, recyclage automatique, Bubulles |
| `pack_elementaire` | Consommable | 1,99 € | Pack Élémentaire : élément du héros + 4 dés **montrés avant l'achat** + 500 Bubulles |
| `soutien_petit` | Consommable | 1,99 € | Soutien sans avantage de jeu, badge « Mécène d'Hackénia » |
| `soutien_grand` | Consommable | 4,99 € | Même chose, plus gros soutien |

Les deux packs restent aussi achetables en Bubulles : on n'oblige jamais à payer.
Le **Pack Aventurier** (boubourse au contenu aléatoire) reste **uniquement en Bubulles**. On ne vend jamais de contenu aléatoire contre de l'argent réel, c'est-à-dire pas de « loot box ».
Pour la même raison, le Pack Élémentaire affiche les 4 dés exacts avant le paiement.

Un bouton payant n'apparaît que lorsque Google a renvoyé le prix du produit.
Tant qu'un produit n'est pas créé et actif dans la Play Console, le jeu ne propose donc rien.

## Fonctionnement

1. Le joueur paie dans la fenêtre Google Play (module `@capgo/native-purchases`, `assets/billing-v537.js`).
2. Le jeu envoie le jeton d'achat à la fonction serveur `play-purchase` (`online/functions/play-purchase`).
3. Le serveur vérifie l'achat chez Google, puis :
   - il contrôle qu'il est bien payé et bien lié à ce joueur ;
   - il l'enregistre une seule fois ;
   - il crée le droit ;
   - il **acquitte** l'achat (Pack Sage) ou le **consomme** (les autres).
4. Le jeu récupère les droits avec `claim_purchase_grants()`. Chaque droit est livré une seule fois, même avec plusieurs appareils.

Un achat payé mais non livré est retenté à chaque lancement :
- application fermée pendant la vérification ;
- paiement en attente (espèces, virement) devenu valide.

Google rembourse automatiquement un achat qui n'a pas été acquitté sous 3 jours.

## À faire une fois — Play Console

1. **Profil de paiement** : *Configuration → Profil de paiement*. Créer ou lier le profil marchand Google Payments (coordonnées bancaires et fiscales).
2. **Statut de commerçant (UE)** : *Règles et programmes → Statut de commerçant*. Déclarer « commerçant ». Google affiche alors publiquement une adresse et un téléphone ou un e-mail de contact.
3. **Produits** : *Monétiser avec Play → Produits → Produits intégrés à l'application*.
   - Créer les 4 ID ci-dessus **à l'identique**.
   - Pour chacun : nom, description, prix (Play convertit les autres devises), puis **Activer**.
   - `pack_sage` est un achat unique. Les trois autres sont rachetables : le jeu les consomme lui-même, il n'y a rien à cocher.
4. **Testeurs de licence** : *Configuration → Test de licence*. Ajouter son propre compte Google. Les achats de test sont alors gratuits et marqués « test ».
5. **Questionnaires de la fiche** :
   - *Classification du contenu* : répondre « oui » aux achats numériques ;
   - *Sécurité des données* : « Historique des achats » est collecté pour faire fonctionner l'application, pas partagé.

Les achats ne marchent que dans une version **installée depuis Google Play** (test interne, test ouvert ou production), et à partir de la version 0.6.76.

## À faire une fois — compte de service Google

La fonction serveur a besoin d'un compte de service pour interroger Google.

1. Dans Google Cloud (le projet lié à la Play Console) :
   - activer l'API **Google Play Android Developer API** ;
   - créer un **compte de service** ;
   - lui créer une **clé JSON**.
2. Play Console : *Utilisateurs et autorisations → Inviter un utilisateur*.
   - Coller l'e-mail du compte de service.
   - Donner les autorisations **« Afficher les données financières »** et **« Gérer les commandes et les abonnements »**.
   - Les autorisations peuvent mettre jusqu'à 24 h à s'appliquer.
3. La clé JSON ne se colle **jamais** dans le code ni dans une conversation. Elle va uniquement dans le secret Supabase ci-dessous.

## À faire une fois — Supabase

1. *SQL Editor* : exécuter `online/sql/19-achats-play.sql`.
2. *Edge Functions → Deploy a new function* : nom **`play-purchase`**. Coller `index.ts` et `core.js` du dossier `online/functions/play-purchase`.
   Ou, en ligne de commande : `supabase functions deploy play-purchase`.
3. *Edge Functions → Secrets* : ajouter `GOOGLE_SERVICE_ACCOUNT_JSON` avec le contenu complet de la clé JSON.
   `SUPABASE_URL`, `SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY` sont fournis automatiquement par Supabase.

## Vérifier

- Avec un compte testeur de licence, sur une version installée depuis Play :
  1. Boutique → Packs ;
  2. les boutons dorés « Acheter · 2,99 € » apparaissent ;
  3. acheter : la carte de test est acceptée sans être débitée.
- Supabase, *Table editor* : on voit les tables `play_purchases` et `purchase_grants`. Côté administrateur, `admin_list_purchases()` liste les ventes.
- Play Console, *Commandes* : l'achat apparaît avec l'état « Facturé » puis « Acquitté » (ou consommé).

## Si quelque chose ne marche pas

- **Pas de bouton payant** : le produit n'est pas actif, l'application n'a pas été installée depuis Play, ou le compte Google du téléphone n'est pas dans un pays où l'application est distribuée.
- **« L'achat n'a pas pu être vérifié »** : la fonction n'est pas déployée, le secret manque, ou le compte de service n'a pas encore ses autorisations.
  L'achat est retenté automatiquement au lancement suivant. S'il n'est pas acquitté sous 3 jours, Google le rembourse tout seul.
- Logs : Supabase → *Edge Functions → play-purchase → Logs*.

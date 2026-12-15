# Portfolio

Portfolio full-stack avec un site public et un espace d’administration.

| Partie | Technologies |
| --- | --- |
| Interface (`client/`) | React 19, React Router, Vite, **SASS** |
| API (`server/`) | **Node.js**, Express 5, mysql2, JWT en cookie httpOnly, multer |
| Base de données (`database/`) | **MySQL / MariaDB**, gérée avec **phpMyAdmin** |

## Fonctionnalités

**Site public** : accueil (présentation, projets mis en avant, compétences,
parcours), liste des projets filtrable par catégorie, page détail avec galerie
et visionneuse, CV en PDF (affichage et téléchargement), formulaire de contact,
thème clair/sombre, mise en page responsive.

**Administration** (`/admin`) : tableau de bord, gestion des projets (labels,
couverture, galerie, brouillon/publié, mise en avant), catégories, labels,
compétences, médiathèque d’images, parcours, messages reçus, profil et CV.

## Installation

### 1. Base de données

**Avec phpMyAdmin existant (XAMPP, WAMP, MAMP…)**

1. Ouvrir phpMyAdmin et créer une base (par exemple `portfolio`), en
   interclassement `utf8mb4_unicode_ci`.
2. Cliquer sur cette base dans la colonne de gauche, puis onglet **Importer**.
3. Importer `database/schema.sql` (crée les tables dans la base sélectionnée).
4. Importer `database/seed.sql` (contenu de démonstration, facultatif).
5. Reporter le nom de la base dans `DB_NAME` du fichier `server/.env`.

**Avec Docker** : `docker compose up -d` démarre MySQL et phpMyAdmin
(http://localhost:8080, utilisateur `portfolio` / mot de passe `portfolio`).
Le schéma et les données de démonstration sont importés automatiquement.

### 2. Configuration de l’API

```bash
cp server/.env.example server/.env
```

Adapter `DB_NAME` (nom exact de la base), `DB_USER`, `DB_PASSWORD`… et définir `JWT_SECRET` (longue chaîne aléatoire).

### 3. Dépendances et compte administrateur

```bash
npm install
npm run install:all
npm run create-admin --prefix server
```

Le script demande l’e-mail et le mot de passe (12 caractères minimum) du compte
administrateur. Il peut être relancé pour changer le mot de passe.

### 4. Lancement en développement

```bash
npm run dev
```

- Site : http://localhost:5173 — administration : http://localhost:5173/admin
- API : http://localhost:3001 (Vite redirige `/api` et `/uploads` vers elle)

## Production

```bash
npm run build
NODE_ENV=production npm start
```

Le serveur Node sert alors l’API **et** l’application React compilée sur le
même port. Les fichiers envoyés (images, CV) sont stockés dans `server/uploads/`
(à sauvegarder avec la base de données).

## Organisation

```
client/src/
  api/            appels à l’API
  components/     éléments communs (en-tête, cartes, visionneuse…)
  pages/          pages publiques
  admin/          écrans d’administration
  styles/         SASS : abstracts (variables, mixins), base, layout,
                  components, pages, admin — point d’entrée main.scss
server/src/
  routes/         routes publiques, authentification, admin
  services/       requêtes SQL réutilisées
  middleware/     session, envoi de fichiers, erreurs
database/         schema.sql, seed.sql
```

La liste des routes de l’API est dans [`ROUTES.md`](./ROUTES.md).

Le dossier `assets/` contient les styles et scripts de l’ancien site ; il n’est
plus utilisé par la nouvelle application et peut être supprimé une fois la
migration validée.

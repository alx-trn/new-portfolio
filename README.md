# Portfolio

Portfolio full-stack avec un site public et un espace d’administration.

| Partie | Technologies |
| --- | --- |
| Interface (`client/`) | React 19, React Router, Vite, **SASS** |
| API (`server/`) | **Node.js**, Express 5, mysql2, JWT en cookie httpOnly, multer |
| Base de données (`database/`) | **MySQL / MariaDB**, gérée avec **phpMyAdmin** |

## Fonctionnalités

**Site public** : accueil (présentation, projets récents, compétences par
niveau, contact), liste des projets filtrable par catégorie, page détail
(labels, compétences utilisées, galerie et visionneuse), CV en PDF (affichage
et téléchargement direct), formulaire de contact, thème clair/sombre, mise en
page responsive. L’administration s’ouvre par le petit masque (clin d’œil à
*Majora’s Mask*) qui sert de point final au nom, en haut de l’accueil.

L’accueil se lit de haut en bas : le nom en très grand sur toute la largeur, la
présentation et les liens en dessous, puis À propos, Projets, Compétences et
Contact, chacune dans une carte légèrement teintée (titre à gauche, contenu à
droite). Titres en Cormorant Garamond, texte en Inter. Pas de bouton coloré : les actions sont
des liens soulignés. Animations : lettres du nom au chargement, parallaxe du
haut de page, compteurs, première phrase de l’À propos dévoilée mot à mot,
contenus qui apparaissent au défilement, lignes de projet surlignées au survol,
fil de lecture et défilement fluide. L’administration reprend la même identité
(titres Fraunces, couleurs, halo discret).

**Administration** (`/admin`) : tableau de bord, gestion des projets (catégorie,
labels, compétences, images, lien du site en ligne), catégories, labels,
compétences, images, messages reçus, profil et CV.

**Captures automatiques** : quand un projet a un lien « Site en ligne » et pas
encore d’image, l’enregistrement ajoute trois captures du site (ordinateur haut
et suite de page, mobile), prises par un navigateur invisible (Puppeteer). Le
bouton « Capturer le site en ligne » permet de les refaire. Seuls les sites
publics sont acceptés. L’installation (`npm run install:all`) télécharge une
fois Chrome pour Puppeteer (environ 170 Mo).

## Base de données

Le schéma suit le MCD / MLD / MPD du projet (9 tables) :

| Table | Contenu |
| --- | --- |
| `utilisateur` | Propriétaire du portfolio : profil, liens, CV et compte d’administration (mot de passe chiffré avec bcrypt) |
| `projet` | Projets — publié par un utilisateur (`utilisateur_id`), appartient à une catégorie (`categorie_id`) ; `lien_site` (site en ligne) a été ajouté au MPD d’origine |
| `image` | Images d’un projet (`projet_id`) ; la première sert de couverture |
| `categorie`, `label`, `competence` | Listes gérées dans l’administration |
| `projet_label`, `projet_competence` | Associations plusieurs-à-plusieurs entre projets et labels / compétences |
| `message` | Messages du formulaire de contact, reçus par un utilisateur (`utilisateur_id`) |

Les textes fixes de l’accueil (titre, accroche, disponibilité, e-mail de
contact affiché) ne sont pas en
base : ils se modifient dans `client/src/site.js`.

Le CV n’est pas dans le dépôt : il s’envoie depuis **Administration → Profil & CV**.
Le bouton « Télécharger le CV » le télécharge alors directement.

## Easter eggs

Des clins d’œil discrets à *The Legend of Zelda*, chacun avec sa petite animation :

| Où | Comment l’activer | Effet |
| --- | --- | --- |
| N’importe où | Taper `zelda` | Éclair d’épée qui balaie l’écran |
| N’importe où | Taper `rubis` | Pluie de rubis |
| N’importe où | Taper `ocarina` | Notes de musique qui s’envolent |
| N’importe où | Taper `tempete` | Chant des tempêtes : il pleut sur la page |
| N’importe où | Taper `soleil` | Chant du soleil : bascule jour / nuit |
| N’importe où | ↑ ↑ ↓ ↓ ← → ← → B A | Une fée traverse l’écran |
| N’importe où | ← ↑ → ← ↑ → | Berceuse de Zelda : notes de musique |
| N’importe où | Ne pas cliquer pendant 45 s | « Hey ! Listen ! » (une fois par visite) |
| Haut de page | 5 clics rapides sur le nom | Des cœurs jaillissent |
| En-tête | 3 clics rapides sur le bouton de thème | La lune tombe (« plus que 72 heures ! ») |
| Projets (accueil) | Survoler un projet plus de 2,5 s | Navi apparaît : « Hey ! Regarde ! » (une fois par visite) |
| Compétences | Double-cliquer une compétence | « Tu as obtenu : … ! » avec des étincelles |
| Bas de l’accueil | Faire défiler jusqu’en bas | Un Korok sort : « Yahaha ! » (une fois par visite) |
| En-tête | Survoler puis cliquer la petite Triforce après « Portfolio » | Elle s’allume, puis pluie de Triforces |
| Pied de page | 10 clics rapides sur « Portfolio » | Les Cocottes débarquent |
| Haut de page | Survoler le masque qui termine le nom | Il prend ses couleurs, ses yeux suivent la souris ; un clic ouvre l’administration |

Les commandes sont ignorées pendant la saisie dans un formulaire, et les
animations sont désactivées si le système demande de réduire les animations.

## Installation

### 1. Base de données

**Avec phpMyAdmin existant (XAMPP, WAMP, MAMP…)**

1. Ouvrir phpMyAdmin et créer une base (par exemple `portfolio`), en
   interclassement `utf8mb4_unicode_ci`.
2. Cliquer sur cette base dans la colonne de gauche, puis onglet **Importer**.
3. Importer `database/schema.sql` (crée les tables dans la base sélectionnée ;
   **les anciennes tables et leurs données sont supprimées**).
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

Le script demande l’e-mail et le mot de passe du compte administrateur. Le mot
de passe doit être fort : 14 caractères minimum, au moins 3 types de caractères
(minuscules, majuscules, chiffres, symboles), sans mot trop courant (« admin »,
« azerty », « motdepasse »…) ni l’adresse e-mail. Si les données de démonstration sont importées, il reprend
l’utilisateur « alex tiron » et lui donne cet e-mail et ce mot de passe ; sinon il
demande aussi le prénom et le nom. Il peut être relancé pour changer le mot de passe.

### 4. Lancement en développement

```bash
npm run dev
```

- Site : http://localhost:5173 — administration : http://localhost:5173/admin
- API : http://localhost:3001 (Vite redirige `/api` et `/uploads` vers elle)

## Recevoir les messages de contact par e-mail

Chaque message du formulaire est enregistré dans la table `message` (visible
dans **Administration → Messages**). Pour le recevoir aussi par e-mail, le plus
simple avec une adresse Gmail est l’envoi SMTP :

1. Activer la **validation en deux étapes** du compte Google.
2. Créer un **mot de passe d’application** sur
   https://myaccount.google.com/apppasswords (16 caractères).
3. Dans `server/.env` :

   ```
   CONTACT_TO=votre.adresse@gmail.com
   SMTP_USER=votre.adresse@gmail.com
   SMTP_PASS=le-mot-de-passe-d-application
   ```

4. Redémarrer le serveur : la console affiche « E-mails de contact : envoi SMTP… ».
5. Dans le tableau de bord de l’administration, cliquer sur **Envoyer un e-mail
   de test** pour vérifier la réception.

L’API Resend reste possible (`RESEND_API_KEY`) si `SMTP_USER` est vide. Le mot
de passe d’application et la clé API ne doivent jamais être commités : ils
restent dans `server/.env`, ignoré par Git.

## Sécurité de l’administration

L’accès par le masque reste visible de tous, mais la connexion est protégée :

- **Mot de passe fort** imposé par `npm run create-admin` (voir plus haut),
  stocké chiffré avec bcrypt.
- **Verrouillage du compte** : après 5 échecs (mot de passe ou code), la
  connexion est bloquée 15 minutes, puis 30, 60… (24 h au maximum), quelle que
  soit l’adresse IP de l’attaquant. Une limite de 10 essais par adresse IP
  s’ajoute.
- **Double authentification** (code à 6 chiffres) : à activer dans
  **Administration → Profil & CV**, en scannant le QR code avec Google
  Authenticator, Microsoft Authenticator, 2FAS… Ensuite, chaque connexion
  demande le mot de passe puis le code. Un code ne sert qu’une fois.

L’état (verrouillages, secret de la double authentification) est conservé dans
`server/data/security.json`, ignoré par Git. Outils de secours, à lancer sur
l’ordinateur qui fait tourner le serveur :

```bash
npm run security --prefix server -- unlock votre@email.fr   # débloquer le compte
npm run security --prefix server -- disable-2fa             # téléphone perdu
npm run security --prefix server -- status                  # état actuel
```

## Production

```bash
npm run build
NODE_ENV=production npm start
```

Le serveur Node sert alors l’API **et** l’application React compilée sur le
même port. Les fichiers envoyés (images, CV) sont stockés dans `server/uploads/`
(à sauvegarder avec la base de données).

`npm run build` compile aussi la version « serveur » des pages
(`client/dist-ssr/`) : le serveur Node écrit le texte de chaque page publique
directement dans le HTML envoyé (lisible par Google et par les aperçus de
liens). L’hébergeur doit donc faire tourner Node.js, comme avant.

## Référencement (SEO)

Une fois le nom de domaine connu, ajoutez-le dans `server/.env` puis
redémarrez le serveur :

```
SITE_URL=https://mon-domaine.fr
```

Cette adresse sert aux liens « officiels » de chaque page, au plan du site et
aux aperçus de liens. En production, toute autre adresse (www ou non, http)
redirige vers elle.

| Élément | Où |
| --- | --- |
| Titres, descriptions, aperçus de liens, données structurées | `client/src/seo.js` |
| Plan du site (mis à jour automatiquement avec les projets) | `/sitemap.xml` |
| Consignes pour les robots | `/robots.txt` |
| Image d’aperçu par défaut (1200 × 630) | `client/public/og-image.jpg` |
| Icônes de l’onglet | `client/public/favicon.ico`, `favicon-32.png`, `apple-touch-icon.png` |

L’image d’aperçu d’un projet est sa première image si elle est en PNG ou JPEG ;
sinon l’image par défaut est utilisée. Les pages d’administration ne sont
jamais indexées.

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

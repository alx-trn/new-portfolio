# Routes de l’API

Toutes les routes commencent par `/api`. Les réponses sont en JSON ; en cas
d’erreur : `{ "error": "message", "details": { "champ": "message" } }`.

## Public

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/health` | État de l’API et de la base |
| GET | `/portfolio` | Profil (table `utilisateur`), compétences, catégories, 3 projets les plus récents |
| GET | `/projects` | Projets et catégories |
| GET | `/projects/:id` | Un projet (catégorie, labels, compétences, images) + projets précédent/suivant |
| GET | `/cv` | CV en PDF (`?download=1` pour le télécharger) |
| POST | `/contact` | Envoyer un message (`name`, `email`, `message`) — 5 envois / 15 min |

## Authentification

| Méthode | Route | Rôle |
| --- | --- | --- |
| POST | `/auth/login` | Connexion (`email`, `password`) — pose un cookie httpOnly, 10 essais / 15 min |
| POST | `/auth/logout` | Déconnexion |
| GET | `/auth/me` | `{ user }` ou `{ user: null }` |

## Administration (connexion requise)

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/admin/dashboard` | Compteurs et derniers messages |
| GET, POST | `/admin/projects` | Lister / créer (`title`, `description`, `githubUrl`, `date`, `categoryId`) |
| GET, PUT, DELETE | `/admin/projects/:id` | Lire / modifier / supprimer (`labelIds`, `skillIds` : listes d’identifiants) |
| GET, POST | `/admin/categories`, `/admin/skills`, `/admin/labels` | Lister / créer |
| PUT, DELETE | `/admin/categories/:id`, `/admin/skills/:id`, `/admin/labels/:id` | Modifier / supprimer |
| GET | `/admin/images` | Toutes les images (avec leur projet) |
| POST | `/admin/images` | Envoyer une image (multipart : `image`, `alt`, `projectId` obligatoire) — 5 Mo max |
| PUT, DELETE | `/admin/images/:id` | Modifier (`alt`, `projectId`) / supprimer |
| GET, PUT | `/admin/profile` | Consulter / modifier son profil (`firstName`, `lastName`, `email`, `about`, `githubUrl`, `linkedinUrl`) |
| POST | `/admin/profile/avatar` | Envoyer la photo de profil (multipart : `image`) |
| POST, DELETE | `/admin/profile/cv` | Envoyer (multipart : `cv`, PDF 10 Mo max) / retirer le CV |
| GET | `/admin/messages` | Messages reçus |
| DELETE | `/admin/messages/:id` | Supprimer un message |

## Hors API (référencement)

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/sitemap.xml` | Plan du site : pages publiques et projets |
| GET | `/robots.txt` | Consignes pour les robots, avec l’adresse du plan du site |

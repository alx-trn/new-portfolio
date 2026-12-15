# Routes de l’API

Toutes les routes commencent par `/api`. Les réponses sont en JSON ; en cas
d’erreur : `{ "error": "message", "details": { "champ": "message" } }`.

## Public

| Méthode | Route | Rôle |
| --- | --- | --- |
| GET | `/health` | État de l’API et de la base |
| GET | `/portfolio` | Profil, compétences, parcours, catégories, projets mis en avant |
| GET | `/projects` | Projets publiés et catégories |
| GET | `/projects/:id` | Un projet (labels, galerie) + projets précédent/suivant |
| GET | `/cv` | CV en PDF (`?download=1` pour le télécharger) |
| POST | `/contact` | Envoyer un message (`name`, `email`, `subject`, `message`) — 5 envois / 15 min |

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
| GET, POST | `/admin/projects` | Lister (brouillons compris) / créer |
| GET, PUT, DELETE | `/admin/projects/:id` | Lire / modifier / supprimer (`labelIds` : liste d’identifiants) |
| GET, POST | `/admin/categories`, `/admin/skills`, `/admin/labels` | Lister / créer |
| PUT, DELETE | `/admin/categories/:id`, `/admin/skills/:id`, `/admin/labels/:id` | Modifier / supprimer |
| GET | `/admin/images` | Médiathèque |
| POST | `/admin/images` | Envoyer une image (multipart : `image`, `alt`, `projectId`) — 5 Mo max |
| PUT, DELETE | `/admin/images/:id` | Modifier (`alt`, `projectId`, `position`) / supprimer |
| GET, PUT | `/admin/profile` | Consulter / modifier le profil |
| POST, DELETE | `/admin/profile/cv` | Envoyer (multipart : `cv`, PDF 10 Mo max) / retirer le CV |
| GET, PUT | `/admin/activities` | Consulter / remplacer le parcours (`{ activities: [...] }`) |
| GET | `/admin/messages` | Messages reçus |
| PUT, DELETE | `/admin/messages/:id` | Marquer lu/non lu (`isRead`) / supprimer |

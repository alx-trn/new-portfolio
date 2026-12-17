-- =====================================================================
--  Données de démonstration — à importer APRÈS schema.sql,
--  dans la même base (sélectionnée dans phpMyAdmin).
--
--  L'utilisateur n'a pas encore de mot de passe : il ne peut pas se
--  connecter tant que vous n'avez pas lancé
--      cd server && npm run create-admin -- votre@email.fr "MotDePasseSolide"
--  (le script reprend ce compte et lui donne votre e-mail et votre mot de passe).
--  Le CV (PDF) s'ajoute ensuite dans Administration → Profil & CV.
-- =====================================================================

SET NAMES utf8mb4;

INSERT INTO utilisateur (id_utilisateur, nom, prenom, email, mot_de_passe, description, lien_github, lien_linkedin)
VALUES (1, 'tiron', 'alex', 'admin@exemple.fr', '',
  'Étudiant en deuxième année de Bachelor Développeur Full-Stack à la 3W Academy, j''ai réalisé lors de mon premier stage une application web de gestion des notes de frais : développement de l''application, gestion de la base de données et intégration d''API.\n\nJ''aime construire des outils utiles, de la modélisation des données jusqu''à l''interface, avec une attention particulière à la sécurité. Je recherche un stage de 4 mois, du 5 avril au 31 juillet 2027.',
  'https://github.com/alx-trn',
  'https://www.linkedin.com/in/alex-tiron/'
);

INSERT INTO categorie (id_categorie, nom) VALUES
  (1, 'Application web'),
  (2, 'Jeu'),
  (3, 'Site vitrine');

INSERT INTO label (id_label, nom) VALUES
  (1, 'Stage'),
  (2, 'Projet individuel'),
  (3, 'Projet en groupe'),
  (4, 'Responsive');

INSERT INTO competence (id_competence, nom, niveau) VALUES
  (1,  'HTML',       'Avancé'),
  (2,  'CSS / Sass', 'Avancé'),
  (3,  'JavaScript', 'Intermédiaire'),
  (4,  'PHP',        'Intermédiaire'),
  (5,  'MVC / POO',  'Intermédiaire'),
  (6,  'Node.js',    'Notions'),
  (7,  'SQL / MySQL','Intermédiaire'),
  (8,  'Git / GitHub','Intermédiaire'),
  (9,  'Docker',     'Notions'),
  (10, 'Figma',      'Notions');

INSERT INTO projet (id_projet, titre, description, lien_github, date_realisation, utilisateur_id, categorie_id) VALUES
  (1, 'Application de notes de frais',
   'Application web complète permettant la saisie, le suivi et la validation des notes de frais, réalisée pendant mon stage chez FSPBA CGT.\n\nAuthentification sécurisée avec rôles et droits d''accès (employés, administrateur), module de justificatifs (upload, contrôle des formats, stockage sécurisé), workflow de validation multi-étapes, base de données MySQL et API de géolocalisation pour calculer automatiquement les distances et les indemnités kilométriques.',
   NULL, '2026-07-31', 1, 1),
  (2, 'Akinator — jeu de questions-réponses',
   'Jeu de questions-réponses développé en PHP selon une architecture MVC.\n\nLes données sont gérées avec MySQL et affichées dynamiquement à l''aide de templates PHTML.',
   NULL, '2026-02-15', 1, 2),
  (3, 'Snake — jeu web',
   'Développement de la logique du jeu : déplacements, collisions et score.\n\nLes meilleurs scores sont sauvegardés dans le navigateur avec localStorage. Réalisé en HTML, CSS et JavaScript (Canvas).',
   NULL, '2025-12-15', 1, 2),
  (4, 'Site vitrine — boulangerie allemande',
   'Intégration d''un site vitrine responsive, adapté aux mobiles et aux ordinateurs.',
   NULL, '2025-09-30', 1, 3);

INSERT INTO projet_label (projet_id, label_id) VALUES
  (1, 1),
  (2, 2),
  (3, 3),
  (4, 3), (4, 4);

INSERT INTO projet_competence (projet_id, competence_id) VALUES
  (1, 1), (1, 2), (1, 3), (1, 4), (1, 7),
  (2, 4), (2, 5), (2, 7), (2, 2),
  (3, 1), (3, 2), (3, 3),
  (4, 1), (4, 2);

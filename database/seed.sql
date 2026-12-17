-- =====================================================================
--  Données de démonstration — à importer APRÈS schema.sql,
--  dans la même base (sélectionnée dans phpMyAdmin).
--
--  L'utilisateur n'a pas encore de mot de passe : il ne peut pas se
--  connecter tant que vous n'avez pas lancé
--      cd server && npm run create-admin -- votre@email.fr "MotDePasseSolide"
--  (le script reprend ce compte et lui donne votre e-mail et votre mot de passe).
-- =====================================================================

SET NAMES utf8mb4;

INSERT INTO utilisateur (id_utilisateur, nom, prenom, email, mot_de_passe, description, lien_github, lien_linkedin)
VALUES (1, 'tiron', 'alex', 'admin@exemple.fr', '',
  'Passionné par le développement web, je travaille principalement avec React, Node.js et MySQL.\n\nJ''aime les projets où le design et la technique avancent ensemble : des interfaces rapides, accessibles et faciles à maintenir.',
  'https://github.com/',
  'https://www.linkedin.com/'
);

INSERT INTO categorie (id_categorie, nom) VALUES
  (1, 'Web'),
  (2, 'Mobile'),
  (3, 'Design');

INSERT INTO label (id_label, nom) VALUES
  (1, 'Application web'),
  (2, 'API REST'),
  (3, 'Responsive'),
  (4, 'UI / UX');

INSERT INTO competence (id_competence, nom, niveau) VALUES
  (1, 'React',      'Avancé'),
  (2, 'JavaScript', 'Avancé'),
  (3, 'SASS / CSS', 'Avancé'),
  (4, 'Node.js',    'Intermédiaire'),
  (5, 'Express',    'Intermédiaire'),
  (6, 'MySQL',      'Intermédiaire'),
  (7, 'Git',        'Intermédiaire'),
  (8, 'Figma',      'Notions');

INSERT INTO projet (id_projet, titre, description, lien_github, date_realisation, utilisateur_id, categorie_id) VALUES
  (1, 'Portfolio full-stack',
   'Ce portfolio : une partie publique en React et un espace d''administration.\n\nLes contenus (projets, compétences, profil) sont stockés dans MySQL et modifiables sans toucher au code.',
   'https://github.com/', '2026-01-15', 1, 1),
  (2, 'Application de réservation',
   'Prise de rendez-vous en ligne avec calendrier et notifications.\n\nInterface responsive, API REST et tableau de bord pour le gérant.',
   NULL, '2025-06-01', 1, 1),
  (3, 'Maquette d''application mobile',
   'Conception UI/UX d''une application de suivi sportif : recherche utilisateur, parcours, wireframes puis maquettes haute fidélité.',
   NULL, '2025-02-10', 1, 3);

INSERT INTO projet_label (projet_id, label_id) VALUES
  (1, 1), (1, 2), (1, 3),
  (2, 1), (2, 2), (2, 3),
  (3, 3), (3, 4);

INSERT INTO projet_competence (projet_id, competence_id) VALUES
  (1, 1), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7),
  (2, 1), (2, 2), (2, 4), (2, 6),
  (3, 8);

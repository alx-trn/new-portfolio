-- =====================================================================
--  Données de démonstration — à importer APRÈS schema.sql,
--  dans la même base (sélectionnée dans phpMyAdmin).
--  Le compte administrateur se crée avec : cd server && npm run create-admin
-- =====================================================================

SET NAMES utf8mb4;

INSERT INTO profile (id, full_name, job_title, tagline, about, email, location, github_url, linkedin_url)
VALUES (1,
  'alex tiron',
  'Développeur web full-stack',
  'Je conçois des interfaces soignées et des API solides, du prototype à la mise en production.',
  'Passionné par le développement web, je travaille principalement avec React, Node.js et MySQL.\n\nJ''aime les projets où le design et la technique avancent ensemble : des interfaces rapides, accessibles et faciles à maintenir.',
  'contact@exemple.fr',
  'France',
  'https://github.com/',
  'https://www.linkedin.com/'
);

INSERT INTO categories (name, slug, position) VALUES
  ('Web',        'web',        1),
  ('Mobile',     'mobile',     2),
  ('Design',     'design',     3);

INSERT INTO labels (name, color) VALUES
  ('React',   '#61dafb'),
  ('Node.js', '#68a063'),
  ('MySQL',   '#f29111'),
  ('SASS',    '#cd6799'),
  ('Figma',   '#a259ff');

INSERT INTO skills (name, skill_group, level, position) VALUES
  ('React',      'Front-end', 85, 1),
  ('SASS / CSS', 'Front-end', 90, 2),
  ('JavaScript', 'Front-end', 85, 3),
  ('Node.js',    'Back-end',  80, 4),
  ('Express',    'Back-end',  75, 5),
  ('MySQL',      'Back-end',  75, 6),
  ('Git',        'Outils',    80, 7),
  ('Figma',      'Outils',    65, 8);

INSERT INTO projects (title, summary, description, category_id, year, featured, position) VALUES
  ('Portfolio full-stack',
   'Ce portfolio : React, API Node.js/Express et base MySQL administrable.',
   'Application complète avec une partie publique et un espace d''administration.\n\nLes contenus (projets, compétences, parcours) sont stockés dans MySQL et modifiables sans toucher au code.',
   1, 2026, 1, 1),
  ('Application de réservation',
   'Prise de rendez-vous en ligne avec calendrier et notifications.',
   'Interface de réservation responsive, API REST et tableau de bord pour le gérant.',
   1, 2025, 1, 2),
  ('Maquette d''application mobile',
   'Conception UI/UX d''une application de suivi sportif.',
   'Recherche utilisateur, parcours, wireframes puis maquettes haute fidélité.',
   3, 2025, 0, 3);

INSERT INTO project_labels (project_id, label_id) VALUES
  (1, 1), (1, 2), (1, 3), (1, 4),
  (2, 1), (2, 2), (2, 3),
  (3, 5);

INSERT INTO activities (title, organization, period, description, position) VALUES
  ('Développeur web',        'Entreprise exemple', '2025 — aujourd''hui', 'Développement d''applications React et d''API Node.js.', 1),
  ('Formation développement', 'École exemple',     '2023 — 2025',         'Front-end, back-end, bases de données et gestion de projet.', 2);

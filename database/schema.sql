-- =====================================================================
--  Portfolio — schéma de la base de données (MySQL 8 / MariaDB 10.6+)
--
--  Dans phpMyAdmin : cliquez d'abord sur VOTRE base dans la colonne de
--  gauche (ex. « new-portfolio »), puis onglet « Importer » > ce fichier.
--  Les tables sont créées dans la base sélectionnée.
--  Le nom de la base doit être le même que DB_NAME dans server/.env.
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS project_labels;
DROP TABLE IF EXISTS project_images;
DROP TABLE IF EXISTS images;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS labels;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS skills;
DROP TABLE IF EXISTS activities;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS profile;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- Administrateurs ------------------------------------------------------
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email         VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Profil (une seule ligne, id = 1) ---------------------------------------
CREATE TABLE profile (
  id           TINYINT UNSIGNED NOT NULL DEFAULT 1,
  full_name    VARCHAR(120) NOT NULL DEFAULT '',
  job_title    VARCHAR(160) NOT NULL DEFAULT '',
  tagline      VARCHAR(255) NOT NULL DEFAULT '',
  about        TEXT         NULL,
  email        VARCHAR(190) NOT NULL DEFAULT '',
  phone        VARCHAR(40)  NOT NULL DEFAULT '',
  location     VARCHAR(120) NOT NULL DEFAULT '',
  github_url   VARCHAR(255) NOT NULL DEFAULT '',
  linkedin_url VARCHAR(255) NOT NULL DEFAULT '',
  avatar_url   VARCHAR(255) NOT NULL DEFAULT '',
  cv_file      VARCHAR(255) NOT NULL DEFAULT '',
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Catégories de projets --------------------------------------------------
CREATE TABLE categories (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(80)  NOT NULL,
  slug       VARCHAR(90)  NOT NULL,
  position   INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Labels (technologies, outils…) associés aux projets -------------------
CREATE TABLE labels (
  id    INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name  VARCHAR(60)  NOT NULL,
  color CHAR(7)      NOT NULL DEFAULT '#7c8cff',
  PRIMARY KEY (id),
  UNIQUE KEY uq_labels_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Compétences -------------------------------------------------------------
CREATE TABLE skills (
  id         INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  name       VARCHAR(80)      NOT NULL,
  skill_group VARCHAR(60)     NOT NULL DEFAULT 'Général',
  level      TINYINT UNSIGNED NOT NULL DEFAULT 50,
  position   INT              NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  CONSTRAINT chk_skills_level CHECK (level BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Projets -----------------------------------------------------------------
CREATE TABLE projects (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title       VARCHAR(160) NOT NULL,
  summary     VARCHAR(300) NOT NULL DEFAULT '',
  description TEXT         NULL,
  category_id INT UNSIGNED NULL,
  cover_url   VARCHAR(255) NOT NULL DEFAULT '',
  repo_url    VARCHAR(255) NOT NULL DEFAULT '',
  demo_url    VARCHAR(255) NOT NULL DEFAULT '',
  year        SMALLINT UNSIGNED NULL,
  featured    TINYINT(1)   NOT NULL DEFAULT 0,
  published   TINYINT(1)   NOT NULL DEFAULT 1,
  position    INT          NOT NULL DEFAULT 0,
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_projects_category (category_id),
  CONSTRAINT fk_projects_category FOREIGN KEY (category_id)
    REFERENCES categories (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE project_labels (
  project_id INT UNSIGNED NOT NULL,
  label_id   INT UNSIGNED NOT NULL,
  PRIMARY KEY (project_id, label_id),
  CONSTRAINT fk_pl_project FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
  CONSTRAINT fk_pl_label   FOREIGN KEY (label_id)   REFERENCES labels (id)   ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Images téléversées (galerie des projets, couverture, avatar…) ---------
CREATE TABLE images (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  filename      VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL DEFAULT '',
  alt           VARCHAR(255) NOT NULL DEFAULT '',
  mime_type     VARCHAR(60)  NOT NULL,
  size_bytes    INT UNSIGNED NOT NULL DEFAULT 0,
  project_id    INT UNSIGNED NULL,
  position      INT          NOT NULL DEFAULT 0,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_images_filename (filename),
  KEY idx_images_project (project_id),
  CONSTRAINT fk_images_project FOREIGN KEY (project_id)
    REFERENCES projects (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Activités / expériences (parcours) ------------------------------------
CREATE TABLE activities (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title        VARCHAR(160) NOT NULL,
  organization VARCHAR(160) NOT NULL DEFAULT '',
  period       VARCHAR(80)  NOT NULL DEFAULT '',
  description  TEXT         NULL,
  url          VARCHAR(255) NOT NULL DEFAULT '',
  position     INT          NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Messages du formulaire de contact -------------------------------------
CREATE TABLE messages (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(120) NOT NULL,
  email      VARCHAR(190) NOT NULL,
  subject    VARCHAR(160) NOT NULL DEFAULT '',
  body       TEXT         NOT NULL,
  is_read    TINYINT(1)   NOT NULL DEFAULT 0,
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_messages_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

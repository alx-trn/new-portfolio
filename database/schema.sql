SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS projet_competence;
DROP TABLE IF EXISTS projet_label;
DROP TABLE IF EXISTS image;
DROP TABLE IF EXISTS message;
DROP TABLE IF EXISTS projet;
DROP TABLE IF EXISTS label;
DROP TABLE IF EXISTS competence;
DROP TABLE IF EXISTS categorie;
DROP TABLE IF EXISTS utilisateur;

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

CREATE TABLE utilisateur (
  id_utilisateur INT          NOT NULL AUTO_INCREMENT,
  nom            VARCHAR(100) NOT NULL,
  prenom         VARCHAR(100) NOT NULL,
  email          VARCHAR(255) NOT NULL,
  mot_de_passe   VARCHAR(255) NOT NULL,
  image_profil   VARCHAR(255) NULL,
  description    TEXT         NULL,
  lien_cv        VARCHAR(255) NULL,
  lien_github    VARCHAR(255) NULL,
  lien_linkedin  VARCHAR(255) NULL,
  PRIMARY KEY (id_utilisateur),
  UNIQUE KEY uq_utilisateur_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categorie (
  id_categorie INT          NOT NULL AUTO_INCREMENT,
  nom          VARCHAR(100) NOT NULL,
  PRIMARY KEY (id_categorie),
  UNIQUE KEY uq_categorie_nom (nom)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE competence (
  id_competence INT          NOT NULL AUTO_INCREMENT,
  nom           VARCHAR(100) NOT NULL,
  niveau        VARCHAR(50)  NULL,
  PRIMARY KEY (id_competence),
  UNIQUE KEY uq_competence_nom (nom)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE label (
  id_label INT          NOT NULL AUTO_INCREMENT,
  nom      VARCHAR(100) NOT NULL,
  PRIMARY KEY (id_label),
  UNIQUE KEY uq_label_nom (nom)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE projet (
  id_projet        INT          NOT NULL AUTO_INCREMENT,
  titre            VARCHAR(150) NOT NULL,
  description      TEXT         NULL,
  lien_github      VARCHAR(255) NULL,
  lien_site        VARCHAR(255) NULL,
  date_realisation DATE         NULL,
  utilisateur_id   INT          NOT NULL,
  categorie_id     INT          NOT NULL,
  PRIMARY KEY (id_projet),
  KEY idx_projet_utilisateur (utilisateur_id),
  KEY idx_projet_categorie (categorie_id),
  CONSTRAINT fk_projet_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateur (id_utilisateur) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_projet_categorie FOREIGN KEY (categorie_id)
    REFERENCES categorie (id_categorie) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE image (
  id_image  INT          NOT NULL AUTO_INCREMENT,
  chemin    VARCHAR(255) NOT NULL,
  alt       VARCHAR(255) NULL,
  projet_id INT          NOT NULL,
  PRIMARY KEY (id_image),
  KEY idx_image_projet (projet_id),
  CONSTRAINT fk_image_projet FOREIGN KEY (projet_id)
    REFERENCES projet (id_projet) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE message (
  id_message     INT          NOT NULL AUTO_INCREMENT,
  nom            VARCHAR(100) NOT NULL,
  email          VARCHAR(255) NOT NULL,
  contenu        TEXT         NOT NULL,
  date_envoi     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  utilisateur_id INT          NOT NULL,
  PRIMARY KEY (id_message),
  KEY idx_message_utilisateur (utilisateur_id),
  CONSTRAINT fk_message_utilisateur FOREIGN KEY (utilisateur_id)
    REFERENCES utilisateur (id_utilisateur) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE projet_label (
  projet_id INT NOT NULL,
  label_id  INT NOT NULL,
  PRIMARY KEY (projet_id, label_id),
  KEY idx_projet_label_label (label_id),
  CONSTRAINT fk_projet_label_projet FOREIGN KEY (projet_id)
    REFERENCES projet (id_projet) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_projet_label_label FOREIGN KEY (label_id)
    REFERENCES label (id_label) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE projet_competence (
  projet_id     INT NOT NULL,
  competence_id INT NOT NULL,
  PRIMARY KEY (projet_id, competence_id),
  KEY idx_projet_competence_competence (competence_id),
  CONSTRAINT fk_projet_competence_projet FOREIGN KEY (projet_id)
    REFERENCES projet (id_projet) ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_projet_competence_competence FOREIGN KEY (competence_id)
    REFERENCES competence (id_competence) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

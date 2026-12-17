-- Met le nom affiché sur le site à « alex tiron ».
-- phpMyAdmin : cliquez sur votre base (ex. new-portfolio), onglet « SQL »,
-- collez cette requête puis « Exécuter » (ou onglet « Importer » > ce fichier).
-- Équivalent : Administration > Profil & CV > Nom complet.

INSERT INTO profile (id, full_name) VALUES (1, 'alex tiron')
  ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);

-- ============================================================
-- Smart Agriculture Platform — Seed Data
-- Base de données : smart_agriculture
-- ============================================================
-- Mots de passe :
--   admin@ecofarm.com      → admin123
--   Tous les autres users  → password123
-- ============================================================

USE smart_agriculture;

-- Désactiver les contraintes FK temporairement
SET FOREIGN_KEY_CHECKS = 0;

-- Vider les tables (ordre inverse des dépendances)
TRUNCATE TABLE recommendation;
TRUNCATE TABLE message;
TRUNCATE TABLE detectionmaladie;
TRUNCATE TABLE prediction;
TRUNCATE TABLE parcelle;
TRUNCATE TABLE product;
TRUNCATE TABLE news;
TRUNCATE TABLE plante;
TRUNCATE TABLE user;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 1. USERS (3 farmers, 2 buyers, 1 admin)
-- ============================================================
INSERT INTO user (id, Nom, Email, Password, Role) VALUES
(1, 'Admin EcoFarm',    'admin@ecofarm.com',    '$2b$12$YnHMBvF9kewHjMdgLoOl6u9g6GdtEJutf7KLCGbAPyNzVDqrwEh1m', 'admin'),
(2, 'Ahmed Benali',     'ahmed@ecofarm.com',    '$2b$12$HAYMoh2dlCTxp6JDHLUzy.qV3X2Shm6vhKZx5krP9fV0vTo6aNkH.', 'farmer'),
(3, 'Fatima Zahra',     'fatima@ecofarm.com',   '$2b$12$HAYMoh2dlCTxp6JDHLUzy.qV3X2Shm6vhKZx5krP9fV0vTo6aNkH.', 'farmer'),
(4, 'Youssef Amrani',   'youssef@ecofarm.com',  '$2b$12$HAYMoh2dlCTxp6JDHLUzy.qV3X2Shm6vhKZx5krP9fV0vTo6aNkH.', 'farmer'),
(5, 'Sara Moussaoui',   'sara@ecofarm.com',     '$2b$12$HAYMoh2dlCTxp6JDHLUzy.qV3X2Shm6vhKZx5krP9fV0vTo6aNkH.', 'buyer'),
(6, 'Karim El Fassi',   'karim@ecofarm.com',    '$2b$12$HAYMoh2dlCTxp6JDHLUzy.qV3X2Shm6vhKZx5krP9fV0vTo6aNkH.', 'buyer');

-- ============================================================
-- 2. PLANTES (catalogue de plantes)
-- ============================================================
INSERT INTO plante (id, nom, Categorie, Description, BesoinEau) VALUES
(1, 'Tomate',    'Légume',  'Plante potagère cultivée pour ses fruits charnus.',           'Élevé'),
(2, 'Blé',       'Céréale', 'Céréale majeure utilisée pour la farine et le couscous.',     'Moyen'),
(3, 'Maïs',      'Céréale', 'Céréale utilisée en alimentation humaine et animale.',        'Élevé'),
(4, 'Orge',      'Céréale', 'Céréale résistante utilisée pour l''alimentation animale.',   'Faible'),
(5, 'Agrumes',   'Fruit',   'Arbres fruitiers (oranges, citrons, mandarines).',            'Moyen'),
(6, 'Menthe',    'Herbe',   'Plante aromatique essentielle au thé marocain.',              'Moyen'),
(7, 'Olivier',   'Fruit',   'Arbre cultivé pour l''huile d''olive et les olives de table.','Faible'),
(8, 'Palmier dattier', 'Fruit', 'Arbre des oasis produisant des dattes.',                  'Faible');

-- ============================================================
-- 3. PRODUCTS (10 produits agricoles — prix en DH)
-- ============================================================
INSERT INTO product (id, nom, prix, quantite, description, Status, image_path, category, unit, location, UserId) VALUES
(1,  'Tomates Bio Fraîches',        15.00,  500,  'Tomates cultivées sans pesticides, récoltées à maturité.',                   'active', NULL, 'vegetables', 'kg', 'Marrakech', 2),
(2,  'Huile d''Olive Extra Vierge', 85.00,  200,  'Huile d''olive pressée à froid, première récolte 2024. Acidité < 0.5%.',     'active', NULL, 'herbs',      'litre', 'Marrakech', 2),
(3,  'Blé Dur Biologique',           8.50,  2000, 'Blé dur de qualité supérieure, idéal pour le couscous.',                     'active', NULL, 'grains',     'kg', 'Fès', 3),
(4,  'Menthe Fraîche',               5.00,  100,  'Menthe nanah fraîchement coupée, parfaite pour le thé marocain.',            'active', NULL, 'herbs',      'kg', 'Fès', 3),
(5,  'Oranges Navel',               12.00,  1000, 'Oranges sucrées et juteuses de la région du Souss.',                        'active', NULL, 'fruits',     'kg', 'Agadir', 4),
(6,  'Dattes Medjool Premium',      120.00, 300,  'Dattes Medjool de qualité export, charnues et naturellement sucrées.',       'active', NULL, 'fruits',     'kg', 'Agadir', 4),
(7,  'Poivrons Tricolores',         18.00,  300,  'Mélange de poivrons rouges, jaunes et verts.',                              'active', NULL, 'vegetables', 'kg', 'Marrakech', 2),
(8,  'Lentilles Vertes',            14.00,  800,  'Lentilles vertes du Moyen Atlas, riches en protéines.',                     'active', NULL, 'grains',     'kg', 'Fès', 3),
(9,  'Safran Pur de Taliouine',    950.00,  5,    'Safran AOP de Taliouine, récolté à la main.',                              'active', NULL, 'herbs',      'g',  'Taliouine', 4),
(10, 'Courgettes Bio',              10.00,  400,  'Courgettes fraîches de saison, agriculture biologique certifiée.',          'active', NULL, 'vegetables', 'kg', 'Marrakech', 2);

-- ============================================================
-- 4. PARCELLES (terrains des fermiers)
-- ============================================================
INSERT INTO parcelle (id, Nom, Localisation, Surface, TypeSol, Humidite, ph, Temperature, TypeArrosage, PlantId, UserId) VALUES
(1, 'Parcelle Tomates',     'Marrakech',  '3 hectares',  'Argileux',  55.0, 6.5, 28.0, 'Goutte-à-goutte', 1, 2),
(2, 'Champ de Blé',         'Fès',        '10 hectares', 'Limoneux',  50.0, 7.0, 22.0, 'Aspersion',       2, 3),
(3, 'Verger d''Agrumes',    'Agadir',     '5 hectares',  'Sableux',   40.0, 6.8, 26.0, 'Goutte-à-goutte', 5, 4),
(4, 'Champ de Maïs',        'Fès',        '8 hectares',  'Limoneux',  60.0, 6.5, 25.0, 'Aspersion',       3, 3),
(5, 'Oliveraie',            'Marrakech',  '6 hectares',  'Argileux',  45.0, 7.2, 24.0, 'Gravitaire',      7, 2),
(6, 'Palmeraie',            'Agadir',     '4 hectares',  'Sableux',   35.0, 7.5, 30.0, 'Goutte-à-goutte', 8, 4);

-- ============================================================
-- 5. PREDICTIONS (6 prédictions)
-- ============================================================
INSERT INTO prediction (id, Date, RendementPrevue, RisK, Profits, ProductId, UserId) VALUES
(1, '2025-03-01', 42.0,  'Low',    12600.00, 1, 2),
(2, '2025-03-05', 85.0,  'Medium', 38250.00, 2, 2),
(3, '2025-03-10', 56.0,  'Low',    15680.00, 3, 3),
(4, '2025-03-12', 36.0,  'Low',     8640.00, 4, 3),
(5, '2025-03-15', 75.0,  'Medium', 45000.00, 5, 4),
(6, '2025-03-18', 150.0, 'Low',    27000.00, 6, 4);

-- ============================================================
-- 6. RECOMMENDATIONS (une par prédiction)
-- ============================================================
INSERT INTO recommendation (id, ConseilIrrigation, ConseilEngrais, ConseilPlantation, TempsRecolte, AmeliorationRendement, PredictionId, UserId) VALUES
(1, 'Irrigation goutte-à-goutte 3 fois par semaine.',          'Engrais NPK 15-15-15 au stade végétatif.',          'Espacement de 50 cm entre les rangs.',            '2025-07-15', 'Utiliser des variétés résistantes aux maladies.', 1, 2),
(2, 'Réduire l''irrigation en période de pluie.',              'Privilégier un engrais organique.',                  'Rotation des cultures recommandée.',              '2025-09-01', 'Améliorer le drainage du sol.',                    2, 2),
(3, 'Augmenter la fréquence d''irrigation en été.',            'Ajouter du phosphore pour la floraison.',            'Semer à 3-5 cm de profondeur.',                   '2025-08-10', 'Installer des filets anti-grêle.',                 3, 3),
(4, 'Irrigation par aspersion toutes les semaines.',           'Engrais azoté au stade tallage.',                    'Semis précoce pour profiter des pluies.',          '2025-06-01', 'Désherbage mécanique en décembre.',                4, 3),
(5, 'Goutte-à-goutte avec capteurs d''humidité.',              'Fertilisation potassique pour la qualité.',           'Taille de formation après la récolte.',            '2025-11-15', 'Traitement contre la mineuse des agrumes.',        5, 4),
(6, 'Aspersion régulière pendant la croissance.',              'Engrais organique au moment de la plantation.',      'Buttage régulier toutes les 3 semaines.',          '2025-07-20', 'Rotation avec légumineuses recommandée.',          6, 4);

-- ============================================================
-- 7. DETECTIONS DE MALADIES (5 détections)
-- ============================================================
INSERT INTO detectionmaladie (id, NomMaladie, Description, Date, NiveauGravite, Solution, Symptome, PlantId, UserId) VALUES
(1, 'Mildiou (Phytophthora infestans)',   'Maladie destructrice causée par un oomycète. Provoque des lésions aqueuses sur les feuilles.',                               '2025-03-05', 'Élevé', 'Appliquer un fongicide systémique (métalaxyl). Détruire les parties infectées.',                   'Taches brunes aqueuses sur les feuilles, moisissure blanche par temps humide.',         1, 2),
(2, 'Oïdium (Powdery Mildew)',            'Maladie fongique reconnaissable par un dépôt blanc poudreux sur les feuilles.',                                               '2025-03-08', 'Faible','Appliquer du soufre ou un fongicide à base de bicarbonate de potassium.',                          'Poudre blanche sur la surface des feuilles, déformation et jaunissement.',              1, 2),
(3, 'Rouille du blé (Puccinia triticina)','Maladie fongique formant des pustules orange-brun sur les feuilles, réduisant le rendement de 20 à 50%.',                     '2025-03-10', 'Élevé', 'Appliquer un fongicide triazole dès les premiers symptômes.',                                      'Pustules orange-brun sur la face inférieure des feuilles, jaunissement progressif.',    2, 3),
(4, 'Tristeza des agrumes (CTV)',          'Maladie virale transmise par les pucerons, affectant la croissance et la production des agrumes.',                           '2025-03-12', 'Élevé', 'Arracher les arbres infectés. Contrôler les pucerons vecteurs.',                                   'Décoloration des nervures, nanisme, chute prématurée des feuilles.',                    5, 4),
(5, 'Helminthosporiose du maïs',          'Maladie fongique provoquant de longues lésions gris-vert en forme de cigare sur les feuilles.',                               '2025-03-14', 'Moyen', 'Appliquer un fongicide strobilurine au stade 8-10 feuilles.',                                      'Lésions allongées gris-vert sur les feuilles, réduction de la surface foliaire.',       3, 3);

-- ============================================================
-- 8. NEWS (6 articles)
-- ============================================================
INSERT INTO news (id, title, Content, Image, Categorie, Date, Source) VALUES
(1, 'L''Intelligence Artificielle Révolutionne l''Agriculture Marocaine',
'L''agriculture marocaine connaît une transformation sans précédent grâce à l''intelligence artificielle. Des drones équipés de caméras multispectrales survolent désormais les champs pour détecter les maladies des plantes avant qu''elles ne soient visibles à l''œil nu. Selon le ministère de l''Agriculture, l''adoption de ces technologies a permis une augmentation moyenne de 25% des rendements dans les exploitations pilotes.',
NULL, 'technology', '2025-03-01', 'Admin EcoFarm'),

(2, 'Guide Complet : Comment Détecter les Maladies des Plantes',
'La détection précoce des maladies des plantes est essentielle pour protéger vos cultures. Les taches jaunes, brunes ou noires sur les feuilles sont souvent le premier signe d''une infection. L''enroulement ou la déformation des feuilles peuvent indiquer une attaque virale. Avec EcoFarm, photographiez une feuille suspecte et obtenez un diagnostic instantané.',
NULL, 'tips', '2025-03-05', 'Admin EcoFarm'),

(3, 'Marché Agricole 2025 : Tendances et Opportunités au Maroc',
'Le marché agricole marocain offre des opportunités exceptionnelles en 2025. La demande pour les produits bio a augmenté de 40% en 2024. Le Maroc reste le premier exportateur africain d''agrumes avec 2.5 millions de tonnes prévues. L''huile d''argan continue de conquérir les marchés internationaux avec une hausse de 15%.',
NULL, 'market trends', '2025-03-08', 'Admin EcoFarm'),

(4, 'Agriculture Durable : 10 Pratiques pour Protéger l''Environnement',
'L''agriculture durable est une nécessité. Parmi les pratiques clés : rotation des cultures, compostage, irrigation goutte-à-goutte (économie de 40-60% d''eau), couverture du sol, lutte biologique, haies brise-vent, semis direct, économie circulaire, énergie solaire et formation continue.',
NULL, 'sustainability', '2025-03-10', 'Admin EcoFarm'),

(5, 'Les Capteurs IoT pour une Irrigation Intelligente',
'Les capteurs IoT transforment la gestion de l''eau dans l''agriculture marocaine. Placés dans le sol, ils mesurent en continu l''humidité, la température et la conductivité électrique. Avantages : économie d''eau de 30 à 50%, réduction des coûts énergétiques de 25%. Un système complet pour 1 hectare coûte entre 5 000 et 15 000 DH.',
NULL, 'technology', '2025-03-12', 'Admin EcoFarm'),

(6, 'Nouvelles Variétés de Blé Résistantes à la Sécheresse',
'L''INRA Maroc a développé trois nouvelles variétés de blé tendre résistantes à la sécheresse : Rihane-25 (45 qx/ha en stress hydrique), Atlas-Gold (tolérance >40°C), et Saïss-Dry (cycle court 120 jours). Ces variétés seront disponibles à partir de la campagne 2025-2026.',
NULL, 'research', '2025-03-14', 'Admin EcoFarm');

-- ============================================================
-- 9. MESSAGES (conversations entre users)
-- ============================================================
INSERT INTO message (id, contenu, Date, expediteur, destinataire, statusMessage, produits) VALUES
(1,  'Bonjour Ahmed, vos tomates bio sont-elles disponibles ? Je suis intéressée par 50 kg.',                                    '2025-03-10', 5, 2, 'lu',      1),
(2,  'Bonjour Sara ! Oui, nous avons du stock. Livraison possible sur Casablanca.',                                               '2025-03-10', 2, 5, 'lu',      1),
(3,  'Parfait ! Quel est le délai de livraison et le prix pour 50 kg ?',                                                          '2025-03-10', 5, 2, 'lu',      1),
(4,  'Pour 50 kg, je peux faire 14 DH/kg au lieu de 15. Livraison en 24h.',                                                       '2025-03-10', 2, 5, 'lu',      1),
(5,  'Super, je prends ! Comment je peux passer commande ?',                                                                      '2025-03-10', 5, 2, 'non_lu',  1),
(6,  'Salam, les dattes Medjool sont de quelle récolte ?',                                                                        '2025-03-11', 6, 4, 'lu',      6),
(7,  'Salam Karim ! Récolte octobre 2024, calibre Jumbo. Nous avons le certificat GlobalGAP.',                                    '2025-03-11', 4, 6, 'lu',      6),
(8,  'Excellent ! Vous pouvez envoyer des échantillons ?',                                                                        '2025-03-11', 6, 4, 'lu',      6),
(9,  'Bien sûr, je peux envoyer 2 kg en échantillon gratuit.',                                                                    '2025-03-11', 4, 6, 'non_lu',  6),
(10, 'Bonjour Fatima, livrez-vous la menthe fraîche sur Casablanca ?',                                                            '2025-03-12', 5, 3, 'lu',      4),
(11, 'Bonjour Sara ! Oui, nous livrons dans tout le Maroc. Minimum 10 kg.',                                                       '2025-03-12', 3, 5, 'lu',      4),
(12, 'Parfait, je voudrais 20 kg pour mon restaurant. Possible pour vendredi ?',                                                   '2025-03-12', 5, 3, 'non_lu',  4),
(13, 'Bonjour, votre huile d''olive est de quelle région exactement ?',                                                           '2025-03-13', 6, 2, 'lu',      2),
(14, 'Bonjour Karim, c''est de l''huile d''olive de l''Atlas, pressée à froid dans notre moulin artisanal.',                       '2025-03-13', 2, 6, 'non_lu',  2);

-- ============================================================
-- Vérification
-- ============================================================
SELECT 'user' AS `table`, COUNT(*) AS `count` FROM user
UNION ALL SELECT 'plante', COUNT(*) FROM plante
UNION ALL SELECT 'product', COUNT(*) FROM product
UNION ALL SELECT 'parcelle', COUNT(*) FROM parcelle
UNION ALL SELECT 'prediction', COUNT(*) FROM prediction
UNION ALL SELECT 'recommendation', COUNT(*) FROM recommendation
UNION ALL SELECT 'detectionmaladie', COUNT(*) FROM detectionmaladie
UNION ALL SELECT 'news', COUNT(*) FROM news
UNION ALL SELECT 'message', COUNT(*) FROM message;

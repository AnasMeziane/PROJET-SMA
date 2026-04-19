-- =========================
-- TABLE USER
-- =========================
CREATE TABLE User (
    id INT AUTO_INCREMENT PRIMARY KEY,
    Nom VARCHAR(100),
    Email VARCHAR(150) UNIQUE,
    Password VARCHAR(255),
    Role VARCHAR(50)
);

-- =========================
-- TABLE PLANTE
-- =========================
CREATE TABLE Plante (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100),
    Categorie VARCHAR(100),
    Description TEXT,
    BesoinEau VARCHAR(100)
);

-- =========================
-- TABLE PRODUCT
-- =========================
CREATE TABLE Product (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100),
    prix FLOAT,
    quantite INT,
    description TEXT,
    Status VARCHAR(50),
    UserId INT,
    
    FOREIGN KEY (UserId) REFERENCES User(id)
        ON DELETE CASCADE
);

-- =========================
-- TABLE PARCELLE
-- =========================
CREATE TABLE Parcelle (
    id INT AUTO_INCREMENT PRIMARY KEY,
    Nom VARCHAR(100),
    Localisation VARCHAR(150),
    Surface VARCHAR(50),
    TypeSol VARCHAR(100),
    Humidite FLOAT,
    ph FLOAT,
    Temperature FLOAT,
    TypeArrosage VARCHAR(100),
    PlantId INT,
    UserId INT,

    FOREIGN KEY (PlantId) REFERENCES Plante(id),
    FOREIGN KEY (UserId) REFERENCES User(id)
);

-- =========================
-- TABLE MESSAGE
-- =========================
CREATE TABLE Message (
    id INT AUTO_INCREMENT PRIMARY KEY,
    contenu TEXT,
    Date DATE,
    expediteur INT,
    destinataire INT,
    statusMessage VARCHAR(50),
    produits INT,

    FOREIGN KEY (expediteur) REFERENCES User(id),
    FOREIGN KEY (destinataire) REFERENCES User(id),
    FOREIGN KEY (produits) REFERENCES Product(id)
);

-- =========================
-- TABLE PREDICTION
-- =========================
CREATE TABLE Prediction (
    id INT AUTO_INCREMENT PRIMARY KEY,
    Date DATE,
    RendementPrevue FLOAT,
    RisK VARCHAR(100),
    Profits FLOAT,
    ProductId INT,
    UserId INT,

    FOREIGN KEY (ProductId) REFERENCES Product(id),
    FOREIGN KEY (UserId) REFERENCES User(id)
);

-- =========================
-- TABLE RECOMMENDATION
-- =========================
CREATE TABLE Recommendation (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ConseilIrrigation TEXT,
    ConseilEngrais TEXT,
    ConseilPlantation TEXT,
    TempsRecolte DATE,
    AmeliorationRendement TEXT,
    PredictionId INT,
    UserId INT,

    FOREIGN KEY (PredictionId) REFERENCES Prediction(id),
    FOREIGN KEY (UserId) REFERENCES User(id)
);

-- =========================
-- TABLE DETECTION MALADIE
-- =========================
CREATE TABLE DetectionMaladie (
    id INT AUTO_INCREMENT PRIMARY KEY,
    NomMaladie VARCHAR(100),
    Description TEXT,
    Date DATE,
    NiveauGravite VARCHAR(50),
    Solution TEXT,
    Symptome TEXT,
    PlantId INT,
    UserId INT,

    FOREIGN KEY (PlantId) REFERENCES Plante(id),
    FOREIGN KEY (UserId) REFERENCES User(id)
);

-- =========================
-- TABLE NEWS
-- =========================
CREATE TABLE News (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200),
    Content TEXT,
    Image VARCHAR(255),
    Categorie VARCHAR(100),
    Date DATE,
    Source VARCHAR(150)
);
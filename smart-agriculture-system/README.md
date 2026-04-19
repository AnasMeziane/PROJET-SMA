# 🌾 Smart Agriculture System - EcoFarm

Plateforme intelligente d'agriculture avec prédiction de rendement par **CropCareAI** (Machine Learning), détection de maladies, et marketplace agricole.

---

## 📋 Prérequis

- **Python 3.12+** (backend)
- **Node.js 18+** et **npm** (frontend)
- **MySQL 8.0+** (base de données)
- **XAMPP** ou **MySQL Server** en cours d'exécution

---

## 🚀 Comment démarrer le projet

### **1️⃣ Démarrer MySQL (XAMPP)**

1. Ouvrir **XAMPP Control Panel**
2. Cliquer sur **Start** pour **MySQL**
3. Vérifier que MySQL tourne sur le port **3306**

---

### **2️⃣ Démarrer le Backend (FastAPI)**

Ouvrir un **nouveau terminal PowerShell** ou **CMD** :

```powershell
# Naviguer vers le dossier backend
cd C:\Users\anas-\OneDrive\Desktop\SMA\smart-agriculture-system\sma-backend

# Démarrer le serveur FastAPI
python -m uvicorn app.main:app --reload --port 8000
```

✅ **Backend disponible sur :** http://localhost:8000  
📚 **Documentation API :** http://localhost:8000/docs

**Le backend doit afficher :**
```
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [XXXX] using StatReload
INFO:     Started server process [XXXX]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

---

### **3️⃣ Démarrer le Frontend (React)**

Ouvrir un **NOUVEAU terminal PowerShell** ou **CMD** (laisser le backend tourner) :

```powershell
# Naviguer vers le dossier frontend
cd C:\Users\anas-\OneDrive\Desktop\SMA\smart-agriculture-system\sma-frontend

# Démarrer le serveur React
npm start
```

✅ **Frontend disponible sur :** http://localhost:3001

**Le frontend doit afficher :**
```
Compiled successfully!

You can now view sma-frontend in the browser.

  Local:            http://localhost:3001
  On Your Network:  http://192.168.x.x:3001
```

> **Note :** Si le port 3001 est occupé, React vous demandera si vous voulez utiliser un autre port. Tapez **Y** pour accepter.

---

## 👤 Comptes de test

| Rôle     | Email                  | Mot de passe  |
|----------|------------------------|---------------|
| **Admin**   | admin@ecofarm.com   | admin123      |
| **Farmer**  | ahmed@ecofarm.com   | password123   |
| **Buyer**   | sara@ecofarm.com    | password123   |

---

## 🧪 Tester CropCareAI (Prédiction de rendement)

1. Se connecter avec un compte **Farmer** ou **Admin**
2. Aller dans **Dashboard** → **Predictions**
3. Remplir le formulaire :
   - **Crop Type** : wheat, rice, corn, tomato, etc.
   - **Land Area** : 5.0 hectares
   - **Soil Type** : loamy, clay, sandy, etc.
   - **Irrigation Type** : drip, sprinkler, flood, etc.
   - **Planting Date** : date de plantation
   - **Location** : Marrakech, Casablanca, Rabat, etc.
4. Cliquer sur **Get Prediction**
5. Le système va :
   - Récupérer la météo en temps réel (température, humidité, précipitations)
   - Analyser avec les modèles ML CropCareAI
   - Afficher : rendement prévu, niveau de risque, profit estimé
   - Générer des recommandations personnalisées (irrigation, engrais, plantation)
6. La prédiction est sauvegardée dans l'historique

---

## 🤖 Architecture CropCareAI

### **Modèles ML entraînés**
- `yield_model.pkl` — Prédiction du rendement total (RandomForest, R²=0.74)
- `yield_ha_model.pkl` — Rendement par hectare (RandomForest, R²=0.78)
- `risk_model.pkl` — Classification du risque Low/Medium/High (RandomForest, accuracy=85.9%)

### **Base de connaissances agricole**
- 13 cultures supportées (wheat, rice, corn, tomato, olive, date, citrus, etc.)
- Conditions optimales par culture (température, humidité, précipitations)
- Multiplicateurs de sol (clay, sandy, loamy, silt, peat, chalky, saline)
- Efficacité d'irrigation (drip, sprinkler, flood, rainfed, center_pivot, manual)
- Prix du marché par tonne
- Recommandations contextuelles (plantation, irrigation, engrais)

### **Fichiers CropCareAI**
```
sma-backend/
├── app/ml/
│   ├── crop_data.py          # Base de connaissances agricoles
│   ├── train_models.py       # Script d'entraînement des modèles
│   └── models/
│       ├── yield_model.pkl
│       ├── yield_ha_model.pkl
│       ├── risk_model.pkl
│       └── risk_encoder.pkl
├── app/services/
│   └── prediction_service.py # Service ML (charge les modèles)
└── app/routers/
    └── predictions.py        # API endpoints
```

---

## 🔧 Réentraîner les modèles CropCareAI

Si vous voulez réentraîner les modèles ML avec de nouvelles données :

```powershell
cd sma-backend
python -m app.ml.train_models
```

Cela va générer 5000 échantillons synthétiques basés sur la science agricole et entraîner les 3 modèles RandomForest.

---

## 📦 Structure du projet

```
smart-agriculture-system/
├── sma-backend/          # Backend FastAPI + CropCareAI
│   ├── app/
│   │   ├── ml/           # Module Machine Learning
│   │   ├── models/       # SQLAlchemy models
│   │   ├── schemas/      # Pydantic schemas
│   │   ├── routers/      # API endpoints
│   │   ├── services/     # Business logic
│   │   └── core/         # Config, DB, security
│   └── seed.sql          # Données de test
│
└── sma-frontend/         # Frontend React
    ├── src/
    │   ├── components/   # Composants réutilisables
    │   ├── pages/        # Pages (Dashboard, Predictions, etc.)
    │   ├── services/     # API client (axios)
    │   └── context/      # AuthContext
    └── .env              # PORT=3001
```

---

## 🛑 Arrêter le projet

1. **Backend** : Dans le terminal backend, appuyer sur **CTRL+C**
2. **Frontend** : Dans le terminal frontend, appuyer sur **CTRL+C**
3. **MySQL** : Dans XAMPP, cliquer sur **Stop** pour MySQL

---

## 🐛 Dépannage

### **Erreur : Port 8000 déjà utilisé**
```powershell
# Trouver le processus
netstat -ano | findstr :8000

# Tuer le processus (remplacer XXXX par le PID)
taskkill /F /PID XXXX
```

### **Erreur : Port 3001 déjà utilisé**
```powershell
# Trouver le processus
netstat -ano | findstr :3001

# Tuer le processus
taskkill /F /PID XXXX
```

### **Erreur : Module 'sklearn' not found**
```powershell
cd sma-backend
pip install scikit-learn numpy joblib
```

### **Erreur : MySQL connection refused**
- Vérifier que MySQL tourne dans XAMPP
- Vérifier les credentials dans `sma-backend/app/core/database.py`
- Par défaut : `user=root`, `password=anas`, `db=smart_agriculture`

---

## 📞 Support

Pour toute question sur CropCareAI ou le projet, consulter :
- Documentation API : http://localhost:8000/docs
- Fichier `doc.md` pour le PRD complet
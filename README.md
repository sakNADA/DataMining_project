# Data Mining Project: Sentiment Analysis with NLP

## 📋 Projet de Data Mining - Analyse de Sentiment dans les Tweets

Ce projet implémente un pipeline complet d'analyse de sentiment avec un accent particulier sur les étapes de prétraitement et de préparation des données.

## 🎯 Objectifs du Projet

- **Pipeline de prétraitement NLP complet** : nettoyage, tokenisation, lemmatisation, stopwords, TF-IDF
- **Modèles de Machine Learning** : Logistic Regression, Naive Bayes, SVM
- **Évaluation des performances** : Accuracy, Precision, Recall, F1-Score
- **Visualisation du preprocessing** : avant/après transformation
- **Interface utilisateur moderne** : Design responsive avec support du mode sombre

## 🛠️ Technologies Utilisées

### Backend
- **Flask** : API REST
- **SQLite** : Base de données locale
- **scikit-learn** : Modèles ML (Logistic Regression, Naive Bayes, SVM)
- **NLTK** : Prétraitement NLP (tokenisation, lemmatisation, stopwords)
- **pandas** : Manipulation de données
- **numpy** : Calculs numériques

### Frontend
- **React** : Interface utilisateur
- **React Bootstrap** : Composants UI
- **Recharts** : Visualisations
- **React Icons** : Icônes
- **React Toastify** : Notifications

## 📦 Installation

### 1. Backend

```bash
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1  # Windows PowerShell
pip install -r requirements.txt
```

### 2. Frontend

```bash
npm install
```

## 🚀 Utilisation

### 1. Démarrer le backend

```bash
cd backend
.\venv\Scripts\Activate.ps1
python app.py
```

Le serveur démarre sur `http://localhost:5000`

### 2. Démarrer le frontend

```bash
npm start
```

L'application s'ouvre sur `http://localhost:3000`

## 📊 Fonctionnalités

### 1. Upload de Dataset
- Support du format **Sentiment140** (Kaggle)
- Format personnalisé avec colonnes `text` et `sentiment`
- Chargement depuis Reddit (optionnel)
- Suppression de datasets

### 2. Pipeline de Prétraitement NLP
- **Nettoyage** : Suppression URLs, mentions, caractères spéciaux
- **Tokenisation** : Découpage en mots
- **Stopwords** : Suppression des mots vides
- **Lemmatisation** : Réduction à la forme canonique
- **TF-IDF** : Vectorisation pour ML
- Visualisation interactive avec statistiques

### 3. Entraînement de Modèles
- **Logistic Regression** : Rapide et interprétable
- **Naive Bayes** : Efficace pour la classification de texte
- **SVM** : Puissant pour les patterns complexes
- Gestion des classes déséquilibrées
- Suppression de modèles

### 4. Évaluation
- Métriques : Accuracy, Precision, Recall, F1-Score
- Visualisation des résultats d'entraînement

### 5. Prédiction
- Prédiction en temps réel
- Probabilités par classe
- Visualisation des résultats avec barres de progression
- Affichage du texte préprocessé

## 📁 Structure du Projet

```
feelscope-dashboard/
├── backend/
│   ├── app.py                 # API Flask (routes Data Mining)
│   ├── nlp_preprocessing.py  # Module de prétraitement NLP
│   ├── ml_models.py          # Classes des modèles ML
│   ├── db_fallback.py        # Base de données SQLite
│   └── requirements.txt      # Dépendances Python
├── src/
│   ├── pages/
│   │   ├── Datasets.jsx      # Gestion des datasets
│   │   ├── Preprocessing.jsx  # Visualisation preprocessing
│   │   ├── ModelTraining.jsx  # Entraînement des modèles
│   │   └── Prediction.jsx    # Prédiction de sentiment
│   └── Components/
│       ├── Sidebar.jsx        # Navigation
│       └── Topbar.jsx         # Barre supérieure
└── README.md
```

## 🔬 Techniques de Prétraitement Implémentées

1. **Nettoyage du texte**
   - Suppression URLs (`http://`, `https://`, `www.`)
   - Suppression mentions (`@user`)
   - Traitement hashtags (garder le mot)
   - Suppression caractères spéciaux
   - Normalisation espaces

2. **Tokenisation**
   - Découpage en tokens avec NLTK

3. **Suppression stopwords**
   - Liste anglaise de NLTK

4. **Lemmatisation**
   - Réduction à la forme canonique (WordNet)

5. **Vectorisation TF-IDF**
   - Max features: 5000
   - N-grams: (1, 2)
   - Min/Max document frequency

## 🤖 Modèles ML

### Logistic Regression
- **Avantages** : Rapide, interprétable, bon pour les grandes datasets
- **Utilisation** : Classification binaire/multi-classe

### Naive Bayes
- **Avantages** : Efficace pour le texte, rapide, bon avec peu de données
- **Utilisation** : Classification probabiliste

### Support Vector Machine (SVM)
- **Avantages** : Puissant, bon pour patterns complexes
- **Utilisation** : Classification avec kernel linéaire

## 📈 Métriques d'Évaluation

- **Accuracy** : Précision globale
- **Precision** : Précision par classe
- **Recall** : Rappel par classe
- **F1-Score** : Moyenne harmonique de precision et recall

## 🗄️ Base de Données

**SQLite** : Base de données locale (`feelscope.db`)
- Tables : `datasets`, `dataset_data`, `models`
- Pas de configuration nécessaire
- Données stockées localement

## 📝 Format de Dataset

### Sentiment140 (Kaggle)
Format : 6 colonnes sans en-têtes
```
polarity,id,date,query,user,text
0,1467810369,Mon Apr 06 22:19:45 PDT 2009,NO_QUERY,scotthamilton,...
```

Mapping :
- `0` → `negative`
- `2` → `neutral`
- `4` → `positive`

### Format Personnalisé
CSV avec colonnes :
- `text` : Le texte à analyser
- `sentiment` : `positive`, `negative`, ou `neutral`

## 🎨 Interface Utilisateur

- **Design moderne** : Dégradés, ombres, animations
- **Mode sombre** : Support complet du thème sombre
- **Responsive** : Adapté à tous les écrans
- **Interactif** : Animations au survol, transitions fluides

## 🎓 Justification des Choix

### Prétraitement
- **NLTK** : Bibliothèque standard pour NLP
- **TF-IDF** : Efficace pour la classification de texte, capture l'importance des mots

### Modèles ML
- **scikit-learn** : Bibliothèque standard, bien documentée
- **Choix des modèles** : Couvrent différents paradigmes (linéaire, probabiliste, kernel)

### Base de données
- **SQLite** : Simple, pas de configuration, parfait pour un projet académique

## 📚 Références

- Sentiment140 Dataset : https://www.kaggle.com/datasets/kazanova/sentiment140
- NLTK Documentation : https://www.nltk.org/
- scikit-learn Documentation : https://scikit-learn.org/

## 👤 EL JEBBARI Nada

Projet de Data Mining - Analyse de Sentiment

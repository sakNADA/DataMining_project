from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timezone
import csv
import io
import requests
import json
import re
import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from nlp_preprocessing import NLPPreprocessor
from ml_models import SentimentClassifier
from db_fallback import SQLiteDB

app = Flask(__name__)
CORS(app)

# --- Database setup ---
# Use SQLite only for simplicity
sqlite_db = SQLiteDB()
print("[OK] SQLite database initialized (feelscope.db)")

# Initialize NLP preprocessor
nlp_preprocessor = NLPPreprocessor()

# Store trained models in memory (in production, use Redis or file storage)
trained_models = {}

# ==================== DATA MINING ROUTES ====================

# --- Route: Upload dataset (CSV file) ---
@app.route('/dataset/upload', methods=['POST'])
def upload_dataset():
    """Upload a CSV dataset file"""
    try:
        if 'file' not in request.files:
            return jsonify({"error": "No file provided"}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Read CSV - try different encodings for Sentiment140 dataset
        encodings = ['utf-8', 'latin-1', 'iso-8859-1', 'cp1252']
        df = None
        encoding_used = None
        
        for enc in encodings:
            try:
                file.seek(0)  # Reset file pointer
                df = pd.read_csv(file, encoding=enc, on_bad_lines='skip')
                encoding_used = enc
                break
            except (UnicodeDecodeError, pd.errors.ParserError):
                continue
        
        if df is None:
            return jsonify({"error": "Could not read CSV file. Please ensure it's a valid CSV file."}), 400
        
        # Expected format: text column and sentiment column (0=negative, 2=neutral, 4=positive for Sentiment140)
        # Or custom format with 'text' and 'sentiment' columns
        required_columns = []
        
        # Check if it's a custom format with 'text' and 'sentiment' columns
        if 'text' in df.columns and 'sentiment' in df.columns:
            required_columns = ['text', 'sentiment']
        # Check if it's Sentiment140 format (6 columns: polarity, id, date, query, user, text)
        elif len(df.columns) >= 6:
            # Sentiment140 has no headers, so we assign them
            df.columns = ['polarity', 'id', 'date', 'query', 'user', 'text']
            # Map polarity: 0=negative, 2=neutral, 4=positive
            df['sentiment'] = df['polarity'].map({0: 'negative', 2: 'neutral', 4: 'positive'})
            required_columns = ['text', 'sentiment']
        # Try to detect Sentiment140 format by checking first column values
        elif len(df.columns) == 1:
            # Might be a single column CSV, try to split by comma
            first_col = df.columns[0]
            if df[first_col].dtype == 'object':
                # Try to split into columns
                df_split = df[first_col].str.split(',', expand=True, n=5)
                if len(df_split.columns) >= 6:
                    df = df_split
                    df.columns = ['polarity', 'id', 'date', 'query', 'user', 'text']
                    df['sentiment'] = df['polarity'].map({0: 'negative', 2: 'neutral', 4: 'positive'})
                    required_columns = ['text', 'sentiment']
                else:
                    return jsonify({"error": "Invalid dataset format. Need 'text' and 'sentiment' columns or Sentiment140 format"}), 400
            else:
                return jsonify({"error": "Invalid dataset format. Need 'text' and 'sentiment' columns or Sentiment140 format"}), 400
        else:
            return jsonify({"error": f"Invalid dataset format. Found {len(df.columns)} columns. Need 'text' and 'sentiment' columns or Sentiment140 format (6 columns)"}), 400
        
        # Limit dataset size for demo (first 10000 rows)
        df = df.head(10000)
        
        # Remove rows with missing values
        df = df.dropna(subset=['text', 'sentiment'])
        
        # Convert to dict for database
        dataset_records = df[['text', 'sentiment']].to_dict('records')
        
        # Save dataset info
        dataset_info = {
            "name": file.filename,
            "size": len(dataset_records),
            "uploaded_at": datetime.now(timezone.utc).isoformat(),
            "sentiment_distribution": df['sentiment'].value_counts().to_dict()
        }
        
        # Store dataset info and get ID
        dataset_id = sqlite_db.insert_dataset(dataset_info)
        
        # Store actual data records
        sqlite_db.insert_dataset_data(dataset_id, dataset_records)
        
        return jsonify({
            "message": "Dataset uploaded successfully",
            "dataset_id": dataset_id,
            "size": len(dataset_records),
            "distribution": dataset_info["sentiment_distribution"]
        })
    except Exception as e:
        print(f"Dataset upload error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

# --- Route: Load dataset from Reddit ---
@app.route('/dataset/load-reddit', methods=['POST'])
def load_reddit_dataset():
    """Load dataset from Reddit posts"""
    try:
        data = request.json
        subreddit = data.get('subreddit', 'all')
        limit = min(int(data.get('limit', 100)), 1000)  # Max 1000
        
        # Fetch posts from Reddit
        reddit_url = f"https://www.reddit.com/r/{subreddit}/hot.json?limit={limit}"
        headers = {"User-agent": "FeelScopeBot/0.1"}
        response = requests.get(reddit_url, headers=headers)
        response.raise_for_status()
        
        reddit_data = response.json()
        posts = [child["data"]["title"] for child in reddit_data["data"]["children"]]
        
        # Use improved sentiment labeling based on keywords and patterns
        dataset_records = []
        positive_keywords = ['love', 'great', 'amazing', 'awesome', 'best', 'excellent', 'happy', 'good', 'nice', 'wonderful', 'fantastic', 'perfect', 'beautiful', 'enjoy', 'enjoyed', 'thanks', 'thank', 'appreciate', 'cool', 'sweet', 'brilliant', 'outstanding', 'superb', 'delighted', 'pleased', 'satisfied', 'recommend', 'win', 'won', 'success', 'achievement', 'congrats', 'congratulations']
        negative_keywords = ['hate', 'terrible', 'awful', 'bad', 'worst', 'horrible', 'sad', 'angry', 'disappointed', 'frustrated', 'annoyed', 'disgusting', 'stupid', 'idiot', 'fail', 'failed', 'failure', 'problem', 'issue', 'error', 'bug', 'broken', 'crashed', 'disaster', 'nightmare', 'regret', 'waste', 'useless', 'pointless', 'ridiculous', 'pathetic', 'sucks', 'suck']
        neutral_keywords = ['maybe', 'perhaps', 'probably', 'might', 'could', 'question', 'wonder', 'think', 'guess', 'seems', 'appears', 'looks like']
        
        for post in posts:
            text_lower = post.lower()
            
            # Count positive and negative keywords
            positive_count = sum(1 for word in positive_keywords if word in text_lower)
            negative_count = sum(1 for word in negative_keywords if word in text_lower)
            
            # Determine sentiment based on keyword counts
            if positive_count > negative_count and positive_count > 0:
                sentiment = 'positive'
            elif negative_count > positive_count and negative_count > 0:
                sentiment = 'negative'
            elif positive_count == negative_count and positive_count > 0:
                # If equal, check for neutral indicators
                if any(word in text_lower for word in neutral_keywords):
                    sentiment = 'neutral'
                else:
                    # Default to positive if equal (slightly optimistic)
                    sentiment = 'positive'
            else:
                # No clear sentiment indicators, use neutral
                sentiment = 'neutral'
            
            dataset_records.append({
                "text": post,
                "sentiment": sentiment,
                "source": "reddit"
            })
        
        # Save dataset info
        sentiment_dist = pd.Series([r['sentiment'] for r in dataset_records]).value_counts().to_dict()
        dataset_info = {
            "name": f"reddit_{subreddit}",
            "size": len(dataset_records),
            "uploaded_at": datetime.now(timezone.utc).isoformat(),
            "sentiment_distribution": sentiment_dist
        }
        
        dataset_id = sqlite_db.insert_dataset(dataset_info)
        
        # Store records
        sqlite_db.insert_dataset_data(dataset_id, dataset_records)
        
        return jsonify({
            "message": "Reddit dataset loaded successfully",
            "dataset_id": dataset_id,
            "size": len(dataset_records),
            "distribution": sentiment_dist
        })
    except Exception as e:
        print(f"Reddit dataset load error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

# --- Route: Get dataset info ---
@app.route('/dataset/<dataset_id>', methods=['GET'])
def get_dataset_info(dataset_id):
    """Get dataset information"""
    try:
        datasets = sqlite_db.get_datasets()
        dataset = next((d for d in datasets if str(d['id']) == dataset_id), None)
        if not dataset:
            return jsonify({"error": "Dataset not found"}), 404
        
        # Parse sentiment_distribution if it's JSON
        if dataset.get('sentiment_distribution') and isinstance(dataset['sentiment_distribution'], str):
            try:
                dataset['sentiment_distribution'] = json.loads(dataset['sentiment_distribution'])
            except:
                pass
        
        dataset['_id'] = str(dataset['id'])
        return jsonify(dataset)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- Route: Preprocess text sample ---
@app.route('/preprocess', methods=['POST'])
def preprocess_text():
    """Preprocess a single text and return stats"""
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({"error": "No text provided"}), 400
        
        # Get preprocessed text
        preprocessed = nlp_preprocessor.preprocess_pipeline(text)
        tokens = nlp_preprocessor.preprocess_pipeline(text, return_tokens=True)
        
        # Get stats
        stats = nlp_preprocessor.get_preprocessing_stats(text, preprocessed)
        
        return jsonify({
            "original": text,
            "preprocessed": preprocessed,
            "tokens": tokens,
            "stats": stats
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- Route: Train model ---
@app.route('/model/train', methods=['POST'])
def train_model():
    """Train a sentiment classification model"""
    try:
        data = request.json
        dataset_id = data.get('dataset_id')
        model_type = data.get('model_type', 'logistic_regression')  # logistic_regression, naive_bayes, svm
        test_size = float(data.get('test_size', 0.2))
        
        if not dataset_id:
            return jsonify({"error": "Dataset ID required"}), 400
        
        # Load dataset from database
        records = sqlite_db.get_dataset_data(dataset_id)
        if not records:
            return jsonify({"error": "Dataset not found"}), 404
        
        # Prepare data
        texts = [r['text'] for r in records]
        sentiments = [r['sentiment'] for r in records]
        
        # Fit TF-IDF (it will preprocess internally)
        print("Fitting TF-IDF...")
        nlp_preprocessor.fit_tfidf(texts)
        
        # Transform to TF-IDF vectors (it will preprocess internally)
        print("Transforming to TF-IDF vectors...")
        X = nlp_preprocessor.transform_tfidf(texts)
        y = np.array(sentiments)
        
        # Check class distribution
        unique_classes, class_counts = np.unique(y, return_counts=True)
        print(f"Class distribution: {dict(zip(unique_classes, class_counts))}")
        
        # Check if we have at least 2 classes
        if len(unique_classes) < 2:
            return jsonify({
                "error": f"Dataset has only one class: '{unique_classes[0]}'. Need at least 2 classes for classification. Please upload a dataset with multiple sentiment classes (positive, negative, neutral), or load more Reddit posts to get variety.",
                "suggestion": "Try loading more Reddit posts (increase limit) or upload a Sentiment140 CSV file which has balanced classes."
            }), 400
        
        # Check minimum samples per class
        min_samples_per_class = min(class_counts)
        
        # Warn if classes are very imbalanced
        max_samples = max(class_counts)
        imbalance_ratio = max_samples / min_samples_per_class if min_samples_per_class > 0 else float('inf')
        
        if imbalance_ratio > 10:
            print(f"Warning: Classes are imbalanced. Ratio: {imbalance_ratio:.2f}")
        
        # Use stratification only if all classes have at least 2 samples
        # But allow training even with imbalanced classes or classes with 1 sample
        use_stratify = min_samples_per_class >= 2
        
        if min_samples_per_class < 2:
            print(f"Warning: Some classes have less than 2 samples. Stratification disabled. Training will proceed but may have limited evaluation.")
            use_stratify = False
        
        # Split data
        # Adjust test_size if dataset is too small
        if len(y) < 10:
            test_size = 0.1  # Use smaller test set for very small datasets
        
        if use_stratify:
            try:
                X_train, X_test, y_train, y_test = train_test_split(
                    X, y, test_size=test_size, random_state=42, stratify=y
                )
            except ValueError:
                # If stratification fails, try without it
                print("Stratification failed, using random split instead")
                X_train, X_test, y_train, y_test = train_test_split(
                    X, y, test_size=test_size, random_state=42
                )
        else:
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=test_size, random_state=42
            )
        
        # Check class distribution in train/test sets
        train_classes = np.unique(y_train)
        test_classes = np.unique(y_test)
        
        if len(train_classes) < len(unique_classes):
            print(f"Warning: Not all classes present in training set. Training classes: {train_classes}")
        
        if len(test_classes) < len(unique_classes):
            print(f"Warning: Not all classes present in test set. Test classes: {test_classes}")
        
        # Train model
        print(f"Training {model_type} model...")
        classifier = SentimentClassifier(model_type=model_type)
        classifier.train(X_train, y_train)
        
        # Evaluate
        print("Evaluating model...")
        evaluation = classifier.evaluate(X_test, y_test)
        
        # Save model info
        # Use shape[0] for sparse matrices instead of len()
        training_size = X_train.shape[0] if hasattr(X_train, 'shape') else len(X_train)
        test_size = X_test.shape[0] if hasattr(X_test, 'shape') else len(X_test)
        
        model_info = {
            "model_type": model_type,
            "dataset_id": dataset_id,
            "trained_at": datetime.now(timezone.utc).isoformat(),
            "training_size": training_size,
            "test_size": test_size,
            "evaluation": evaluation
        }
        
        model_id = sqlite_db.insert_model(model_info)
        
        # Store model in memory (in production, save to disk)
        trained_models[str(model_id)] = {
            "classifier": classifier,
            "preprocessor": nlp_preprocessor,
            "model_info": model_info
        }
        
        return jsonify({
            "message": "Model trained successfully",
            "model_id": str(model_id),
            "evaluation": evaluation
        })
    except Exception as e:
        print(f"Model training error: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

# --- Route: Predict with trained model ---
@app.route('/model/<model_id>/predict', methods=['POST'])
def predict_sentiment(model_id):
    """Predict sentiment using a trained model"""
    try:
        data = request.json
        text = data.get('text', '')
        
        if not text:
            return jsonify({"error": "No text provided"}), 400
        
        if model_id not in trained_models:
            return jsonify({"error": "Model not found. Please train a model first."}), 404
        
        model_data = trained_models[model_id]
        classifier = model_data["classifier"]
        preprocessor = model_data["preprocessor"]
        
        # Preprocess text first
        preprocessed_text = preprocessor.preprocess_pipeline(text)
        print(f"Original text: {text}")
        print(f"Preprocessed text: {preprocessed_text}")
        
        # Transform to TF-IDF
        X = preprocessor.transform_tfidf([text])
        
        # Check if vector is empty (no matching features)
        if hasattr(X, 'nnz') and X.nnz == 0:
            return jsonify({
                "error": "No matching features found in text. The text may not contain words from the training vocabulary.",
                "text": text,
                "preprocessed": preprocessed_text,
                "suggestion": "Try using text with similar vocabulary to the training data."
            }), 400
        
        # Predict
        prediction = classifier.predict(X)[0]
        probabilities = classifier.predict_proba(X)
        
        # Get class probabilities
        proba_dict = {}
        if probabilities is not None:
            classes = classifier.model.classes_
            for i, cls in enumerate(classes):
                proba_dict[cls] = float(probabilities[0][i])
        
        # Debug: print prediction details
        print(f"Prediction: {prediction}")
        print(f"Probabilities: {proba_dict}")
        
        return jsonify({
            "text": text,
            "preprocessed": preprocessed_text,
            "prediction": prediction,
            "probabilities": proba_dict
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- Route: Get all models ---
@app.route('/models', methods=['GET'])
def get_models():
    """Get list of all trained models"""
    try:
        models = sqlite_db.get_models()
        for m in models:
            m["_id"] = str(m["id"])
        return jsonify(models)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- Route: Get all datasets ---
@app.route('/datasets', methods=['GET'])
def get_datasets():
    """Get list of all datasets"""
    try:
        datasets = sqlite_db.get_datasets()
        for d in datasets:
            d["_id"] = str(d["id"])
            # Parse sentiment_distribution if it's JSON
            if d.get('sentiment_distribution') and isinstance(d['sentiment_distribution'], str):
                try:
                    d['sentiment_distribution'] = json.loads(d['sentiment_distribution'])
                except:
                    pass
        return jsonify(datasets)
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"error": str(e)}), 500

# --- Route: Delete dataset ---
@app.route('/dataset/<dataset_id>', methods=['DELETE'])
def delete_dataset(dataset_id):
    """Delete a dataset and its data"""
    try:
        success = sqlite_db.delete_dataset(dataset_id)
        if success:
            # Also remove from memory if model was using this dataset
            models_to_remove = []
            for model_id, model_data in trained_models.items():
                if model_data["model_info"].get("dataset_id") == dataset_id:
                    models_to_remove.append(model_id)
            for model_id in models_to_remove:
                del trained_models[model_id]
            return jsonify({"message": "Dataset deleted successfully"})
        else:
            return jsonify({"error": "Dataset not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- Route: Delete model ---
@app.route('/model/<model_id>', methods=['DELETE'])
def delete_model(model_id):
    """Delete a trained model"""
    try:
        success = sqlite_db.delete_model(model_id)
        if success:
            # Remove from memory
            if model_id in trained_models:
                del trained_models[model_id]
            return jsonify({"message": "Model deleted successfully"})
        else:
            return jsonify({"error": "Model not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# --- Run App ---
if __name__ == "__main__":
    app.run(debug=True, port=5000)

"""
Database Fallback Module
Uses SQLite as fallback if MongoDB is not available
"""
import sqlite3
import json
from datetime import datetime
import os

class SQLiteDB:
    def __init__(self, db_path="feelscope.db"):
        self.db_path = db_path
        self.conn = sqlite3.connect(db_path, check_same_thread=False)
        self.conn.row_factory = sqlite3.Row
        self._init_db()
    
    def _init_db(self):
        """Initialize database tables"""
        cursor = self.conn.cursor()
        
        # Analyses table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS analyses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                text TEXT NOT NULL,
                sentiment TEXT,
                emotion TEXT,
                topic TEXT,
                timestamp TEXT,
                source TEXT
            )
        """)
        
        # Datasets table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS datasets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT,
                size INTEGER,
                uploaded_at TEXT,
                sentiment_distribution TEXT
            )
        """)
        
        # Dataset data table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS dataset_data (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                dataset_id TEXT,
                text TEXT,
                sentiment TEXT
            )
        """)
        
        # Models table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS models (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                model_type TEXT,
                dataset_id TEXT,
                trained_at TEXT,
                training_size INTEGER,
                test_size INTEGER,
                evaluation TEXT
            )
        """)
        
        self.conn.commit()
    
    def insert_analysis(self, analysis):
        """Insert analysis record"""
        cursor = self.conn.cursor()
        cursor.execute("""
            INSERT INTO analyses (text, sentiment, emotion, topic, timestamp, source)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            analysis.get('text'),
            analysis.get('sentiment'),
            json.dumps(analysis.get('emotion')) if isinstance(analysis.get('emotion'), list) else analysis.get('emotion'),
            analysis.get('topic'),
            analysis.get('timestamp', datetime.now().isoformat()),
            analysis.get('source')
        ))
        self.conn.commit()
        return cursor.lastrowid
    
    def get_analyses(self, limit=None):
        """Get all analyses"""
        cursor = self.conn.cursor()
        query = "SELECT * FROM analyses ORDER BY timestamp DESC"
        if limit:
            query += f" LIMIT {limit}"
        cursor.execute(query)
        rows = cursor.fetchall()
        return [dict(row) for row in rows]
    
    def clear_analyses(self):
        """Clear all analyses"""
        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM analyses")
        self.conn.commit()
    
    def get_chart_data(self, source_filter=None):
        """Get chart data"""
        cursor = self.conn.cursor()
        query = "SELECT sentiment, emotion FROM analyses"
        if source_filter:
            query += f" WHERE source = '{source_filter}'"
        cursor.execute(query)
        rows = cursor.fetchall()
        
        sentiment_counts = {}
        emotion_counts = {}
        
        for row in rows:
            sentiment = row['sentiment']
            emotion = row['emotion']
            
            if sentiment:
                sentiment_counts[sentiment] = sentiment_counts.get(sentiment, 0) + 1
            
            if emotion:
                try:
                    emotions = json.loads(emotion) if isinstance(emotion, str) and emotion.startswith('[') else [emotion]
                    for e in emotions:
                        emotion_counts[e] = emotion_counts.get(e, 0) + 1
                except:
                    emotion_counts[emotion] = emotion_counts.get(emotion, 0) + 1
        
        sentiment_list = [{"name": k, "count": v} for k, v in sentiment_counts.items()]
        emotion_list = [{"name": k, "count": v} for k, v in emotion_counts.items()]
        
        return {"sentiments": sentiment_list, "emotions": emotion_list}
    
    def insert_dataset(self, dataset_info):
        """Insert dataset info"""
        cursor = self.conn.cursor()
        cursor.execute("""
            INSERT INTO datasets (name, size, uploaded_at, sentiment_distribution)
            VALUES (?, ?, ?, ?)
        """, (
            dataset_info.get('name'),
            dataset_info.get('size'),
            dataset_info.get('uploaded_at', datetime.now().isoformat()),
            json.dumps(dataset_info.get('sentiment_distribution', {}))
        ))
        self.conn.commit()
        return str(cursor.lastrowid)
    
    def insert_dataset_data(self, dataset_id, records):
        """Insert dataset data records"""
        cursor = self.conn.cursor()
        for record in records:
            cursor.execute("""
                INSERT INTO dataset_data (dataset_id, text, sentiment)
                VALUES (?, ?, ?)
            """, (dataset_id, record.get('text'), record.get('sentiment')))
        self.conn.commit()
    
    def get_datasets(self):
        """Get all datasets"""
        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM datasets ORDER BY uploaded_at DESC")
        rows = cursor.fetchall()
        return [dict(row) for row in rows]
    
    def get_dataset_data(self, dataset_id):
        """Get dataset data records"""
        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM dataset_data WHERE dataset_id = ?", (dataset_id,))
        rows = cursor.fetchall()
        return [dict(row) for row in rows]
    
    def insert_model(self, model_info):
        """Insert model info"""
        cursor = self.conn.cursor()
        cursor.execute("""
            INSERT INTO models (model_type, dataset_id, trained_at, training_size, test_size, evaluation)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            model_info.get('model_type'),
            model_info.get('dataset_id'),
            model_info.get('trained_at', datetime.now().isoformat()),
            model_info.get('training_size'),
            model_info.get('test_size'),
            json.dumps(model_info.get('evaluation', {}))
        ))
        self.conn.commit()
        return str(cursor.lastrowid)
    
    def delete_dataset(self, dataset_id):
        """Delete dataset and its data"""
        cursor = self.conn.cursor()
        # Delete dataset data first (foreign key constraint)
        cursor.execute("DELETE FROM dataset_data WHERE dataset_id = ?", (dataset_id,))
        # Delete dataset info
        cursor.execute("DELETE FROM datasets WHERE id = ?", (dataset_id,))
        self.conn.commit()
        return cursor.rowcount > 0
    
    def delete_model(self, model_id):
        """Delete model"""
        cursor = self.conn.cursor()
        cursor.execute("DELETE FROM models WHERE id = ?", (model_id,))
        self.conn.commit()
        return cursor.rowcount > 0
    
    def get_models(self):
        """Get all models"""
        cursor = self.conn.cursor()
        cursor.execute("SELECT * FROM models ORDER BY trained_at DESC")
        rows = cursor.fetchall()
        results = []
        for row in rows:
            model = dict(row)
            if model.get('evaluation'):
                try:
                    model['evaluation'] = json.loads(model['evaluation'])
                except:
                    pass
            results.append(model)
        return results


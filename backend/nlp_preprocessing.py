"""
NLP Preprocessing Module for Data Mining Project
Implements: cleaning, tokenization, lemmatization, stopwords removal, TF-IDF
"""
import re
import nltk
from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from nltk.stem import WordNetLemmatizer
from sklearn.feature_extraction.text import TfidfVectorizer
import pandas as pd

# Download required NLTK data
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt', quiet=True)

try:
    nltk.data.find('corpora/stopwords')
except LookupError:
    nltk.download('stopwords', quiet=True)

try:
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('wordnet', quiet=True)

class NLPPreprocessor:
    def __init__(self):
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words('english'))
        self.tfidf_vectorizer = None
        
    def clean_text(self, text):
        """
        Clean text: remove URLs, mentions, special characters, extra spaces
        """
        if not isinstance(text, str):
            text = str(text)
        
        # Remove URLs
        text = re.sub(r'http\S+|www\S+|https\S+', '', text, flags=re.MULTILINE)
        
        # Remove user mentions and hashtags (keep the word)
        text = re.sub(r'@\w+', '', text)
        text = re.sub(r'#(\w+)', r'\1', text)
        
        # Remove special characters but keep basic punctuation
        text = re.sub(r'[^\w\s.,!?]', '', text)
        
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Convert to lowercase
        text = text.lower().strip()
        
        return text
    
    def tokenize(self, text):
        """
        Tokenize text into words
        """
        return word_tokenize(text)
    
    def remove_stopwords(self, tokens):
        """
        Remove stopwords from tokenized text
        """
        return [token for token in tokens if token not in self.stop_words]
    
    def lemmatize(self, tokens):
        """
        Lemmatize tokens (convert to base form)
        """
        return [self.lemmatizer.lemmatize(token) for token in tokens]
    
    def preprocess_pipeline(self, text, return_tokens=False):
        """
        Complete preprocessing pipeline
        Returns: cleaned text string or list of tokens
        """
        # Step 1: Clean
        cleaned = self.clean_text(text)
        
        # Step 2: Tokenize
        tokens = self.tokenize(cleaned)
        
        # Step 3: Remove stopwords
        tokens = self.remove_stopwords(tokens)
        
        # Step 4: Lemmatize
        tokens = self.lemmatize(tokens)
        
        # Filter out very short tokens
        tokens = [t for t in tokens if len(t) > 2]
        
        if return_tokens:
            return tokens
        else:
            return ' '.join(tokens)
    
    def fit_tfidf(self, texts):
        """
        Fit TF-IDF vectorizer on a collection of texts
        """
        preprocessed_texts = [self.preprocess_pipeline(text) for text in texts]
        self.tfidf_vectorizer = TfidfVectorizer(
            max_features=5000,
            ngram_range=(1, 2),
            min_df=2,
            max_df=0.95
        )
        self.tfidf_vectorizer.fit(preprocessed_texts)
        return self.tfidf_vectorizer
    
    def transform_tfidf(self, texts):
        """
        Transform texts to TF-IDF vectors
        """
        if self.tfidf_vectorizer is None:
            raise ValueError("TF-IDF vectorizer not fitted. Call fit_tfidf first.")
        
        preprocessed_texts = [self.preprocess_pipeline(text) for text in texts]
        return self.tfidf_vectorizer.transform(preprocessed_texts)
    
    def get_preprocessing_stats(self, original_text, preprocessed_text):
        """
        Get statistics about preprocessing
        """
        original_tokens = word_tokenize(original_text.lower())
        preprocessed_tokens = preprocessed_text.split() if isinstance(preprocessed_text, str) else preprocessed_text
        
        return {
            'original_length': len(original_text),
            'preprocessed_length': len(preprocessed_text) if isinstance(preprocessed_text, str) else len(' '.join(preprocessed_text)),
            'original_tokens': len(original_tokens),
            'preprocessed_tokens': len(preprocessed_tokens),
            'removed_tokens': len(original_tokens) - len(preprocessed_tokens),
            'reduction_percentage': round((1 - len(preprocessed_tokens) / len(original_tokens)) * 100, 2) if len(original_tokens) > 0 else 0
        }


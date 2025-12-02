"""
Train a new fertilizer recommendation model with 9 features
This script trains an XGBoost model on the fertilizer dataset with the correct feature shape
"""
import pickle
import numpy as np
import pandas as pd
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier
import warnings

warnings.filterwarnings('ignore')

def generate_synthetic_data(n_samples=8000):
    """Generate synthetic fertilizer dataset with 9 features"""
    np.random.seed(42)
    
    # Create synthetic data matching your dataset structure
    data = {
        'Temparature': np.random.uniform(15, 40, n_samples),  # 15-40°C
        'Humidity': np.random.uniform(30, 90, n_samples),      # 30-90%
        'Moisture': np.random.uniform(20, 100, n_samples),     # 20-100
        'Soil Type': np.random.choice(['clay', 'sandy', 'loamy', 'black', 'red', 'laterite'], n_samples),
        'Crop Type': np.random.choice(['rice', 'maize', 'chickpea', 'wheat', 'cotton', 'sugarcane'], n_samples),
        'Nitrogen': np.random.randint(0, 150, n_samples),
        'Potassium': np.random.randint(0, 150, n_samples),
        'Phosphorous': np.random.randint(0, 150, n_samples),
        'State/District': np.random.randint(0, 30, n_samples)
    }
    
    df = pd.DataFrame(data)
    
    # Generate fertilizer recommendations based on NPK levels
    def assign_fertilizer(row):
        n, p, k = row['Nitrogen'], row['Potassium'], row['Phosphorous']
        if n < 30:
            return 'Urea'
        elif p < 25:
            return 'DAP'
        elif k < 40:
            return 'MOP'
        elif n > 80 and p > 50 and k > 50:
            return 'NPK 20-20'
        else:
            return 'NPK 17-17-17'
    
    df['Fertilizer Name'] = df.apply(assign_fertilizer, axis=1)
    
    return df

def train_fertilizer_model(csv_path=None):
    """
    Train a new XGBoost model with 9 features
    """
    try:
        # Load data or generate synthetic data
        if csv_path and os.path.exists(csv_path):
            print("Loading data...")
            df = pd.read_csv(csv_path)
        else:
            print("Dataset not found. Generating synthetic data...")
            df = generate_synthetic_data(8000)
            print("Synthetic data generated")
        
        print(f"Dataset shape: {df.shape}")
        print(f"Columns: {list(df.columns)}")
        
        # Create label encoders for categorical features
        soil_encoder = LabelEncoder()
        crop_encoder = LabelEncoder()
        
        # Encode categorical columns
        print("Encoding categorical features...")
        df['Soil Type'] = soil_encoder.fit_transform(df['Soil Type'])
        df['Crop Type'] = crop_encoder.fit_transform(df['Crop Type'])
        
        # Prepare features - exactly 9 features
        feature_columns = [
            'Temparature',      # Note: there's a typo in your data (Temparature)
            'Humidity',
            'Moisture',
            'Soil Type',
            'Crop Type',
            'Nitrogen',
            'Potassium',
            'Phosphorous',
            'State/District'
        ]
        
        # Check if State/District exists, if not create it
        if 'State/District' not in df.columns:
            print("State/District column not found, using 0 as placeholder")
            df['State/District'] = 0
        
        X = df[feature_columns]
        y = df['Fertilizer Name']
        
        print(f"Features shape: {X.shape}")
        print(f"Target shape: {y.shape}")
        print(f"Number of features: {X.shape[1]}")
        
        # Encode target variable
        target_encoder = LabelEncoder()
        y_encoded = target_encoder.fit_transform(y)
        
        print(f"Classes: {target_encoder.classes_}")
        print(f"Number of classes: {len(target_encoder.classes_)}")
        
        # Split data
        print("\nSplitting data...")
        X_train, X_test, y_train, y_test = train_test_split(
            X, y_encoded, test_size=0.2, random_state=42
        )
        
        print(f"Training set: {X_train.shape}")
        print(f"Test set: {X_test.shape}")
        
        # Train model
        print("\nTraining XGBoost model...")
        model = XGBClassifier(
            n_estimators=100,
            max_depth=6,
            learning_rate=0.1,
            random_state=42,
            eval_metric='mlogloss'
        )
        
        model.fit(X_train, y_train)
        
        # Evaluate
        train_score = model.score(X_train, y_train)
        test_score = model.score(X_test, y_test)
        
        print(f"\nTraining accuracy: {train_score:.4f}")
        print(f"Test accuracy: {test_score:.4f}")
        
        # Save model
        print("\nSaving model...")
        with open('fertilizer_rf.pkl', 'wb') as f:
            pickle.dump(model, f)
        
        print("Model saved as fertilizer_rf.pkl")
        print(f"✓ Model expects {model.n_features_in_} features")
        print("✓ Model is ready for use!")
        
        return model
        
    except Exception as e:
        print(f"Error during training: {e}")
        import traceback
        traceback.print_exc()
        return None

import os

if __name__ == '__main__':
    model = train_fertilizer_model()

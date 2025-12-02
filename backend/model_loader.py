import pickle
import numpy as np
import pandas as pd
from sklearn.preprocessing import LabelEncoder
import os
import warnings

# Suppress XGBoost warnings about model version
warnings.filterwarnings('ignore', category=UserWarning, module='xgboost')

# Global label encoders for categorical features
label_encoders = {}

def load_model(model_path):
    """Load the pickle model from file"""
    if not os.path.exists(model_path):
        raise FileNotFoundError(f"Model file not found: {model_path}")
    
    with open(model_path, 'rb') as f:
        model = pickle.load(f)
    
    return model

def encode_categorical_features(data_dict):
    """Encode categorical features using label encoders"""
    # Common crop names mapping
    crop_mapping = {
        'rice': 0, 'maize': 1, 'chickpea': 2, 'kidneybeans': 3, 'pigeonpeas': 4,
        'mothbeans': 5, 'mungbean': 6, 'blackgram': 7, 'lentil': 8, 'pomegranate': 9,
        'banana': 10, 'mango': 11, 'grapes': 12, 'watermelon': 13, 'muskmelon': 14,
        'apple': 15, 'orange': 16, 'papaya': 17, 'coconut': 18, 'cotton': 19,
        'jute': 20, 'coffee': 21, 'wheat': 22, 'sugarcane': 23, 'soybean': 24,
        'potato': 25, 'tomato': 26, 'onion': 27, 'chili': 28
    }
    
    # Soil type mapping
    soil_mapping = {
        'clay': 0, 'sandy': 1, 'loamy': 2, 'black': 3, 'red': 4,
        'laterite': 5, 'mountain': 6, 'desert': 7
    }
    
    # Encode crop
    crop_lower = str(data_dict.get('crop', '')).lower()
    crop_encoded = None
    for crop_key, crop_val in crop_mapping.items():
        if crop_key in crop_lower:
            crop_encoded = crop_val
            break
    if crop_encoded is None:
        crop_encoded = 0  # Default to rice
    
    # Encode soil type
    soil_lower = str(data_dict.get('soil_type', '')).lower()
    soil_encoded = None
    for soil_key, soil_val in soil_mapping.items():
        if soil_key in soil_lower:
            soil_encoded = soil_val
            break
    if soil_encoded is None:
        soil_encoded = 2  # Default to loamy
    
    return crop_encoded, soil_encoded

def predict_fertilizer(model, location=None, crop=None, soil_type=None, 
                       temperature=25.0, humidity=60.0, ph=6.5, 
                       rainfall=100.0, nitrogen=20.0, phosphorus=15.0, 
                       potassium=20.0):
    """
    Predict fertilizer recommendation using the loaded model
    
    Args:
        model: The loaded ML model
        location: Location string (used for context, may not be directly used by model)
        crop: Crop name
        soil_type: Type of soil
        temperature: Temperature in Celsius
        humidity: Humidity percentage
        ph: Soil pH level
        rainfall: Rainfall in mm
        nitrogen: Nitrogen level in soil
        phosphorus: Phosphorus level in soil
        potassium: Potassium level in soil
    
    Returns:
        Dictionary with prediction results and NPK balance information
    """
    try:
        # Encode categorical features
        crop_encoded, soil_encoded = encode_categorical_features({
            'crop': crop or '',
            'soil_type': soil_type or ''
        })
        
        # Try to detect model's expected features
        n_features = getattr(model, 'n_features_in_', None)
        feature_names = getattr(model, 'feature_names_in_', None)
        
        # Prepare feature array based on expected number of features
        if feature_names is not None:
            # Use feature names if available
            feature_dict = {
                'temperature': float(temperature),
                'humidity': float(humidity),
                'ph': float(ph),
                'rainfall': float(rainfall),
                'nitrogen': float(nitrogen),
                'phosphorus': float(phosphorus),
                'potassium': float(potassium),
                'crop': float(crop_encoded),
                'soil': float(soil_encoded),
                'N': float(nitrogen),
                'P': float(phosphorus),
                'K': float(potassium),
            }
            
            features_list = []
            for name in feature_names:
                if name in feature_dict:
                    features_list.append(feature_dict[name])
                else:
                    features_list.append(0.0)  # Default value for unknown features
            
            features = np.array([features_list])
        else:
            # Build features based on expected number
            # Create 9 core features: Temperature, Humidity, Moisture, Soil Type, Crop Type, Nitrogen, Potassium, Phosphorous, State/District
            if n_features == 9 or n_features is None:
                base_features = [
                    float(temperature),              # 0 - Temperature
                    float(humidity),                 # 1 - Humidity
                    float(rainfall),                 # 2 - Moisture
                    float(soil_encoded),             # 3 - Soil Type (encoded)
                    float(crop_encoded),             # 4 - Crop Type (encoded)
                    float(nitrogen),                 # 5 - Nitrogen
                    float(potassium),                # 6 - Potassium
                    float(phosphorus),               # 7 - Phosphorous
                    0.0,                             # 8 - State/District placeholder
                ]
                features = np.array([base_features])
            else:
                # Fallback for other feature counts - use 9 features
                base_features = [
                    float(temperature),
                    float(humidity),
                    float(rainfall),
                    float(soil_encoded),
                    float(crop_encoded),
                    float(nitrogen),
                    float(potassium),
                    float(phosphorus),
                    0.0
                ]
                features = np.array([base_features[:n_features] if n_features else base_features])
        
        # Try to predict
        prediction = model.predict(features)
        
        # Get prediction probabilities if available
        prediction_proba = None
        if hasattr(model, 'predict_proba'):
            try:
                prediction_proba = model.predict_proba(features)[0]
            except:
                pass
        
        # Get output classes if available
        if hasattr(model, 'classes_'):
            fertilizer_types = [str(c) for c in model.classes_]
        else:
            # Common fertilizer types as fallback
            fertilizer_types = [
                'Urea', 'DAP', '14-35-14', '17-17-17', '20-20', '28-28', 
                '10-26-26', 'NPK 19:19:19', 'NPK 12:32:16', 'MOP',
                'NPK 20:20:20', 'NPK 15:15:15', 'NPK 12:32:16'
            ]
        
        # Get fertilizer recommendation
        if isinstance(prediction, np.ndarray):
            fertilizer_idx = int(prediction[0]) if len(prediction) > 0 else 0
        else:
            fertilizer_idx = int(prediction) if isinstance(prediction, (int, np.integer)) else 0
        
        if fertilizer_idx >= len(fertilizer_types):
            fertilizer_idx = fertilizer_idx % len(fertilizer_types)
        
        recommended_fertilizer = fertilizer_types[fertilizer_idx]
        
        # Calculate NPK balance status
        npk_status = calculate_npk_balance(nitrogen, phosphorus, potassium, crop)
        
        # Generate advice based on crop and soil
        advice = generate_advice(crop, soil_type, npk_status)
        
        return {
            'fertilizer': recommended_fertilizer,
            'fertilizer_index': int(fertilizer_idx),
            'npk_balance': npk_status,
            'ph': ph,
            'temperature': temperature,
            'humidity': humidity,
            'rainfall': rainfall,
            'advice': advice,
            'prediction_confidence': float(prediction_proba.max()) if prediction_proba is not None else None
        }
        
    except Exception as e:
        # Fallback to rule-based recommendation if model prediction fails
        import traceback
        print(f"Model prediction error: {e}")
        print(traceback.format_exc())
        return fallback_recommendation(crop, soil_type, nitrogen, phosphorus, potassium)

def calculate_npk_balance(nitrogen, phosphorus, potassium, crop=None):
    """Calculate NPK balance status and recommendations"""
    # Ideal NPK ratios vary by crop, but general guidelines:
    # Balanced: N:P:K around 1:1:1 or 2:1:2
    # For most crops, ideal ranges:
    # Nitrogen: 20-30
    # Phosphorus: 15-25
    # Potassium: 20-30
    
    ideal_n = 25.0
    ideal_p = 20.0
    ideal_k = 25.0
    
    n_ratio = nitrogen / ideal_n if ideal_n > 0 else 1.0
    p_ratio = phosphorus / ideal_p if ideal_p > 0 else 1.0
    k_ratio = potassium / ideal_k if ideal_k > 0 else 1.0
    
    # Determine status
    avg_ratio = (n_ratio + p_ratio + k_ratio) / 3.0
    
    if 0.8 <= avg_ratio <= 1.2:
        status = 'balanced'
        recommendation = 'NPK levels are balanced. Maintain current fertilization schedule.'
    elif avg_ratio < 0.8:
        status = 'low'
        recommendations = []
        if n_ratio < 0.8:
            recommendations.append('Increase nitrogen application')
        if p_ratio < 0.8:
            recommendations.append('Increase phosphorus application')
        if k_ratio < 0.8:
            recommendations.append('Increase potassium application')
        recommendation = 'NPK levels are low. ' + '. '.join(recommendations) + '.'
    else:
        status = 'high'
        recommendations = []
        if n_ratio > 1.2:
            recommendations.append('Reduce nitrogen application')
        if p_ratio > 1.2:
            recommendations.append('Reduce phosphorus application')
        if k_ratio > 1.2:
            recommendations.append('Reduce potassium application')
        recommendation = 'NPK levels are high. ' + '. '.join(recommendations) + '.'
    
    return {
        'nitrogen': float(nitrogen),
        'phosphorus': float(phosphorus),
        'potassium': float(potassium),
        'status': status,
        'recommendation': recommendation,
        'n_ratio': float(n_ratio),
        'p_ratio': float(p_ratio),
        'k_ratio': float(k_ratio)
    }

def generate_advice(crop, soil_type, npk_status):
    """Generate crop-specific advice"""
    advice_parts = []
    
    if crop:
        crop_lower = str(crop).lower()
        if 'wheat' in crop_lower or 'गेहूं' in crop_lower:
            advice_parts.append('Wheat grows best in loamy soil. Ensure proper irrigation during growth phase.')
        elif 'rice' in crop_lower or 'चावल' in crop_lower:
            advice_parts.append('Rice requires consistent water supply. Maintain 5-7cm water level in fields.')
        elif 'cotton' in crop_lower or 'कपास' in crop_lower:
            advice_parts.append('Cotton needs well-drained soil. Plant spacing should be 30-45cm.')
        else:
            advice_parts.append(f'{crop} is suitable for your soil type. Maintain proper pH level between 6.0-7.5.')
    
    if soil_type:
        soil_lower = str(soil_type).lower()
        if 'clay' in soil_lower or 'चिकनी' in soil_lower:
            advice_parts.append('Clay soil retains water well. Avoid over-irrigation.')
        elif 'sandy' in soil_lower or 'बलुई' in soil_lower:
            advice_parts.append('Sandy soil drains quickly. Apply fertilizers in smaller, frequent doses.')
        elif 'loamy' in soil_lower or 'दोमट' in soil_lower:
            advice_parts.append('Loamy soil is ideal for most crops. Maintain organic matter content.')
    
    if npk_status['status'] == 'low':
        advice_parts.append('Consider soil testing for accurate fertilizer requirements.')
    
    return ' '.join(advice_parts) if advice_parts else 'A soil test is recommended to determine exact fertilizer requirements.'

def fallback_recommendation(crop, soil_type, nitrogen, phosphorus, potassium):
    """Fallback recommendation when model prediction fails"""
    npk_status = calculate_npk_balance(nitrogen, phosphorus, potassium, crop)
    advice = generate_advice(crop, soil_type, npk_status)
    
    # Simple rule-based fertilizer selection
    if npk_status['status'] == 'low':
        fertilizer = 'NPK 19:19:19'
    elif npk_status['n_ratio'] < 0.8:
        fertilizer = 'Urea'
    elif npk_status['p_ratio'] < 0.8:
        fertilizer = 'DAP'
    elif npk_status['k_ratio'] < 0.8:
        fertilizer = 'MOP'
    else:
        fertilizer = 'NPK 17:17:17'
    
    return {
        'fertilizer': fertilizer,
        'npk_balance': npk_status,
        'ph': 6.5,
        'temperature': 25.0,
        'humidity': 60.0,
        'rainfall': 100.0,
        'advice': advice
    }


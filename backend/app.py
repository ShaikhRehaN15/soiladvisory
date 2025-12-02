from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from datetime import datetime, timedelta
import os
from config import config
from model_loader import load_model, predict_fertilizer

# Get environment
env = os.getenv('FLASK_ENV', 'development')
app = Flask(__name__)
app.config.from_object(config.get(env, config['default']))

# Override JWT_ACCESS_TOKEN_EXPIRES to be a timedelta
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(seconds=app.config.get('JWT_ACCESS_TOKEN_EXPIRES', 2592000))

CORS(app, origins=app.config.get('CORS_ORIGINS', ['*']))
db = SQLAlchemy(app)
jwt = JWTManager(app)

# Database Models
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    phone = db.Column(db.String(20), unique=True, nullable=False)
    location = db.Column(db.String(200))
    district = db.Column(db.String(100))
    village = db.Column(db.String(100))
    land_size = db.Column(db.String(50))
    soil_type = db.Column(db.String(100))
    main_crop = db.Column(db.String(100))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'phone': self.phone,
            'location': self.location,
            'district': self.district,
            'village': self.village,
            'landSize': self.land_size,
            'soilType': self.soil_type,
            'mainCrop': self.main_crop,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }

# Load the model once at startup
model = None
try:
    model_path = app.config.get('MODEL_PATH', 'fertilizer_rf.pkl')
    model = load_model(model_path)
    print(f"Model loaded successfully from {model_path}")
except Exception as e:
    print(f"Error loading model: {e}")
    print("API will work but predictions will use fallback recommendations")

# Routes
@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'ok', 'model_loaded': model is not None}), 200

@app.route('/api/signup', methods=['POST'])
def signup():
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data.get('phone'):
            return jsonify({'error': 'Phone number is required'}), 400
        
        # Check if user already exists
        existing_user = User.query.filter_by(phone=data['phone']).first()
        if existing_user:
            # Update existing user
            for key, value in data.items():
                if key == 'phone':
                    continue
                if key == 'landSize':
                    existing_user.land_size = value
                elif key == 'soilType':
                    existing_user.soil_type = value
                elif key == 'mainCrop':
                    existing_user.main_crop = value
                elif hasattr(existing_user, key):
                    setattr(existing_user, key, value)
            db.session.commit()
            access_token = create_access_token(identity=existing_user.id)
            return jsonify({
                'message': 'User updated successfully',
                'user': existing_user.to_dict(),
                'token': access_token
            }), 200
        
        # Create new user
        new_user = User(
            name=data.get('name', ''),
            phone=data['phone'],
            location=data.get('location', ''),
            district=data.get('district', ''),
            village=data.get('village', ''),
            land_size=data.get('landSize', ''),
            soil_type=data.get('soilType', ''),
            main_crop=data.get('mainCrop', '')
        )
        
        db.session.add(new_user)
        db.session.commit()
        
        access_token = create_access_token(identity=new_user.id)
        
        return jsonify({
            'message': 'User created successfully',
            'user': new_user.to_dict(),
            'token': access_token
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        phone = data.get('phone')
        
        if not phone:
            return jsonify({'error': 'Phone number is required'}), 400
        
        user = User.query.filter_by(phone=phone).first()
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        access_token = create_access_token(identity=user.id)
        
        return jsonify({
            'message': 'Login successful',
            'user': user.to_dict(),
            'token': access_token
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Use fallback if model not loaded
        use_fallback = model is None
        
        # Get location and crop from user data
        location = user.location or user.district or ''
        crop = user.main_crop or ''
        
        if not location or not crop:
            return jsonify({
                'error': 'Location and crop information required',
                'user': user.to_dict()
            }), 400
        
        # Predict fertilizer using the model or fallback
        try:
            if use_fallback:
                # Use fallback recommendation
                from model_loader import fallback_recommendation
                prediction_result = fallback_recommendation(
                    crop=crop,
                    soil_type=user.soil_type,
                    nitrogen=20.0,
                    phosphorus=15.0,
                    potassium=20.0
                )
            else:
                prediction_result = predict_fertilizer(
                    model, 
                    location=location,
                    crop=crop,
                    soil_type=user.soil_type,
                    temperature=25.0,  # Default values, can be enhanced later
                    humidity=60.0,
                    ph=6.5,
                    rainfall=100.0,
                    nitrogen=20.0,
                    phosphorus=15.0,
                    potassium=20.0
                )
            
            # Get NPK balance levels
            npk_balance = prediction_result.get('npk_balance', {})
            
            return jsonify({
                'soilDetails': {
                    'type': user.soil_type or 'Not specified',
                    'location': location,
                    'district': user.district,
                    'village': user.village,
                    'ph': prediction_result.get('ph', 6.5),
                    'temperature': prediction_result.get('temperature', 25.0),
                    'humidity': prediction_result.get('humidity', 60.0),
                    'rainfall': prediction_result.get('rainfall', 100.0)
                },
                'npkBalance': {
                    'nitrogen': npk_balance.get('nitrogen', 20.0),
                    'phosphorus': npk_balance.get('phosphorus', 15.0),
                    'potassium': npk_balance.get('potassium', 20.0),
                    'status': npk_balance.get('status', 'balanced'),
                    'recommendation': npk_balance.get('recommendation', '')
                },
                'crop': {
                    'name': crop,
                    'recommendedFertilizer': prediction_result.get('fertilizer', 'NPK 19:19:19'),
                    'advice': prediction_result.get('advice', '')
                },
                'user': user.to_dict()
            }), 200
            
        except Exception as e:
            return jsonify({
                'error': f'Error predicting fertilizer: {str(e)}',
                'user': user.to_dict()
            }), 500
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/user', methods=['GET'])
@jwt_required()
def get_user():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({'user': user.to_dict()}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/user', methods=['PUT'])
@jwt_required()
def update_user():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        data = request.get_json()
        
        # Update user fields
        if 'name' in data:
            user.name = data['name']
        if 'location' in data:
            user.location = data['location']
        if 'district' in data:
            user.district = data['district']
        if 'village' in data:
            user.village = data['village']
        if 'landSize' in data:
            user.land_size = data['landSize']
        if 'soilType' in data:
            user.soil_type = data['soilType']
        if 'mainCrop' in data:
            user.main_crop = data['mainCrop']
        
        db.session.commit()
        
        return jsonify({
            'message': 'User updated successfully',
            'user': user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# 404 handler for undefined routes
@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found', 'message': 'The requested API endpoint does not exist'}), 404

# 500 handler for server errors
@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error', 'message': 'An unexpected error occurred'}), 500

# Initialize database
def init_db():
    with app.app_context():
        db.create_all()

if __name__ == '__main__':
    init_db()
    app.run(debug=True, host='0.0.0.0', port=5000)


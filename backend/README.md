# Soil Advisory Backend API

Backend API for the Soil Advisory application that provides fertilizer recommendations based on soil analysis and crop information.

## Features

- User authentication and signup
- Dashboard data with soil details, NPK balance, and crop recommendations
- ML model integration for fertilizer prediction
- RESTful API endpoints

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Create a `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

3. Update the `.env` file with your configuration:
- `DATABASE_URL`: Database connection string (default: SQLite)
- `JWT_SECRET_KEY`: Secret key for JWT tokens (change in production)
- `FLASK_ENV`: Environment (development/production)

4. Run the application:
```bash
python app.py
```

The API will be available at `http://localhost:5000`

## API Endpoints

### Health Check
- `GET /api/health` - Check API and model status

### Authentication
- `POST /api/signup` - Create a new user account
  - Body: `{ "name", "phone", "location", "district", "village", "landSize", "soilType", "mainCrop" }`
  - Returns: User data and JWT token

- `POST /api/login` - Login with phone number
  - Body: `{ "phone" }`
  - Returns: User data and JWT token

### User Management
- `GET /api/user` - Get current user data (requires authentication)
- `PUT /api/user` - Update user data (requires authentication)

### Dashboard
- `GET /api/dashboard` - Get dashboard data (requires authentication)
  - Returns:
    - `soilDetails`: Soil type, location, pH, temperature, humidity, rainfall
    - `npkBalance`: Nitrogen, Phosphorus, Potassium levels and status
    - `crop`: Crop name, recommended fertilizer, and advice
    - `user`: User information

## Model

The backend uses a Random Forest model (`fertilizer_rf.pkl`) to predict fertilizer recommendations based on:
- Location
- Crop type
- Soil type
- Temperature, Humidity, pH, Rainfall
- Current NPK levels (Nitrogen, Phosphorus, Potassium)

## Database

The application uses SQLAlchemy with SQLite by default. The database is automatically created on first run.

## CORS

CORS is enabled for all origins. In production, configure CORS to allow only your frontend domain.


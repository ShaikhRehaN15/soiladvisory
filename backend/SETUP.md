# Backend Setup Guide

## Quick Start

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **If your model requires additional libraries** (like xgboost, lightgbm, etc.), install them:
   ```bash
   pip install xgboost  # or whatever your model needs
   ```

3. **Create environment file:**
   ```bash
   # Copy the example and edit it
   # Note: .env.example might be blocked, so create .env manually
   ```
   
   Create a `.env` file with:
   ```
   DATABASE_URL=sqlite:///soil_advisory.db
   JWT_SECRET_KEY=your-secret-key-change-in-production
   FLASK_ENV=development
   MODEL_PATH=fertilizer_rf.pkl
   ```

4. **Inspect your model (optional):**
   ```bash
   python inspect_model.py
   ```
   This will show you what features the model expects.

5. **Run the server:**
   ```bash
   python app.py
   ```
   Or:
   ```bash
   python run.py
   ```

6. **Test the API:**
   ```bash
   python test_api.py
   ```

## API Endpoints

### Authentication Required
Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-token>
```

### Available Endpoints

- `GET /api/health` - Health check
- `POST /api/signup` - Create/update user account
- `POST /api/login` - Login with phone number
- `GET /api/dashboard` - Get dashboard data (requires auth)
- `GET /api/user` - Get user data (requires auth)
- `PUT /api/user` - Update user data (requires auth)

## Model Configuration

The model loader (`model_loader.py`) is designed to work with various model types:
- Scikit-learn models (RandomForest, etc.)
- XGBoost models
- Other sklearn-compatible models

If your model has specific feature requirements, you may need to adjust the `predict_fertilizer` function in `model_loader.py` to match your model's expected input format.

## Troubleshooting

### Model not loading
- Check that `fertilizer_rf.pkl` is in the backend directory
- Install any required model dependencies (xgboost, etc.)
- Run `python inspect_model.py` to see model details

### Database errors
- Delete `soil_advisory.db` and restart the server to recreate the database
- Check that SQLite is working properly

### CORS errors
- Update `CORS_ORIGINS` in `.env` to include your frontend URL
- Default allows all origins (`*`)

## Production Deployment

1. Set `FLASK_ENV=production` in `.env`
2. Use a proper database (PostgreSQL, MySQL) instead of SQLite
3. Set a strong `JWT_SECRET_KEY`
4. Configure `CORS_ORIGINS` to only allow your frontend domain
5. Use a production WSGI server (gunicorn, uWSGI)

Example with gunicorn:
```bash
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```



#!/usr/bin/env python
"""
Startup script for the Soil Advisory Backend API
"""
from app import app, init_db

if __name__ == '__main__':
    print("Initializing database...")
    init_db()
    print("Starting Flask server...")
    print("API will be available at http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)



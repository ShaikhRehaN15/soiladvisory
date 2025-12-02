"""
Test script to verify frontend-backend connection
"""
import requests
import json

def test_connection():
    print("=" * 60)
    print("FRONTEND-BACKEND CONNECTION TEST")
    print("=" * 60)
    print()
    
    # Test 1: Backend Health
    print("1. Testing Backend Health...")
    try:
        response = requests.get("http://localhost:5000/api/health")
        if response.status_code == 200:
            data = response.json()
            print(f"   ✓ Backend is running")
            print(f"   ✓ Status: {data.get('status')}")
            print(f"   ✓ Model loaded: {data.get('model_loaded')}")
        else:
            print(f"   ✗ Backend returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"   ✗ Cannot connect to backend: {e}")
        return False
    print()
    
    # Test 2: Frontend Health
    print("2. Testing Frontend Health...")
    try:
        response = requests.get("http://localhost:3000")
        if response.status_code == 200:
            print(f"   ✓ Frontend is running")
        else:
            print(f"   ✗ Frontend returned status {response.status_code}")
            return False
    except Exception as e:
        print(f"   ✗ Cannot connect to frontend: {e}")
        return False
    print()
    
    # Test 3: Signup Flow
    print("3. Testing Signup Flow...")
    try:
        signup_data = {
            "name": "Connection Test User",
            "phone": "9876543210",
            "location": "Test City, Test State",
            "district": "Test City",
            "village": "Test Village",
            "landSize": "10 acres",
            "soilType": "Loamy",
            "mainCrop": "Rice"
        }
        response = requests.post("http://localhost:5000/api/signup", json=signup_data)
        if response.status_code in [200, 201]:
            data = response.json()
            token = data.get('token')
            print(f"   ✓ Signup successful")
            print(f"   ✓ User ID: {data.get('user', {}).get('id')}")
            print(f"   ✓ Token received: {token[:20]}...")
        else:
            print(f"   ✗ Signup failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"   ✗ Signup error: {e}")
        return False
    print()
    
    # Test 4: Dashboard Data
    print("4. Testing Dashboard Data Retrieval...")
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get("http://localhost:5000/api/dashboard", headers=headers)
        if response.status_code == 200:
            data = response.json()
            print(f"   ✓ Dashboard data retrieved successfully")
            print(f"   ✓ Soil Details: {data.get('soilDetails', {}).get('type', 'N/A')}")
            print(f"   ✓ Crop: {data.get('crop', {}).get('name', 'N/A')}")
            print(f"   ✓ NPK Status: {data.get('npkBalance', {}).get('status', 'N/A')}")
            print(f"   ✓ Fertilizer: {data.get('crop', {}).get('recommendedFertilizer', 'N/A')}")
        else:
            print(f"   ✗ Dashboard failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return False
    except Exception as e:
        print(f"   ✗ Dashboard error: {e}")
        return False
    print()
    
    # Test 5: CORS Check
    print("5. Testing CORS Configuration...")
    try:
        response = requests.options(
            "http://localhost:5000/api/health",
            headers={
                "Origin": "http://localhost:3000",
                "Access-Control-Request-Method": "GET"
            }
        )
        cors_headers = response.headers.get("Access-Control-Allow-Origin")
        if cors_headers:
            print(f"   ✓ CORS is configured")
            print(f"   ✓ Allowed Origins: {cors_headers}")
        else:
            print(f"   ⚠ CORS headers not found (may still work)")
    except Exception as e:
        print(f"   ⚠ CORS test error: {e}")
    print()
    
    print("=" * 60)
    print("CONNECTION TEST SUMMARY")
    print("=" * 60)
    print("✓ Backend is running on http://localhost:5000")
    print("✓ Frontend is running on http://localhost:3000")
    print("✓ API endpoints are working")
    print("✓ Authentication is working")
    print("✓ Dashboard data is being generated")
    print()
    print("The frontend and backend are CONNECTED and WORKING!")
    print()
    print("Next steps:")
    print("1. Open http://localhost:3000 in your browser")
    print("2. Complete the signup form")
    print("3. View the dashboard with real data from the backend")
    print("=" * 60)

if __name__ == '__main__':
    test_connection()



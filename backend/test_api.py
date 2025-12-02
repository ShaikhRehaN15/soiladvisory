"""
Simple test script to verify the API endpoints
Run this after starting the server to test the API
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_health():
    """Test health check endpoint"""
    print("Testing /api/health...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    print()

def test_signup():
    """Test signup endpoint"""
    print("Testing /api/signup...")
    data = {
        "name": "Test User",
        "phone": "1234567890",
        "location": "Test District, Test Village",
        "district": "Test District",
        "village": "Test Village",
        "landSize": "5 acres",
        "soilType": "Loamy",
        "mainCrop": "Wheat"
    }
    response = requests.post(f"{BASE_URL}/signup", json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    print()
    return response.json().get('token')

def test_dashboard(token):
    """Test dashboard endpoint"""
    print("Testing /api/dashboard...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/dashboard", headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    print()

def test_user(token):
    """Test user endpoint"""
    print("Testing /api/user...")
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/user", headers=headers)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    print()

if __name__ == '__main__':
    print("=" * 50)
    print("API TEST SCRIPT")
    print("=" * 50)
    print()
    
    try:
        test_health()
        token = test_signup()
        if token:
            test_dashboard(token)
            test_user(token)
        print("=" * 50)
        print("Tests completed!")
        print("=" * 50)
    except requests.exceptions.ConnectionError:
        print("Error: Could not connect to the API.")
        print("Make sure the server is running on http://localhost:5000")
    except Exception as e:
        print(f"Error: {e}")



import requests
import sys
import json
from datetime import datetime

class FCRegionAPITester:
    def __init__(self, base_url="https://match-tracker-274.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}")
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "endpoint": endpoint
                })
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            self.failed_tests.append({
                "test": name,
                "error": str(e),
                "endpoint": endpoint
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_admin_login(self):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "admin/login",
            200,
            data={"username": "admin", "password": "admin123"}
        )
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_public_endpoints(self):
        """Test all public endpoints"""
        endpoints = [
            ("Get Players", "GET", "players", 200),
            ("Get Matches", "GET", "matches", 200),
            ("Get Matchday", "GET", "matchday", 200),
            ("Get League", "GET", "league", 200),
            ("Get News", "GET", "news", 200),
            ("Get Gallery", "GET", "gallery", 200),
            ("Get Statistics", "GET", "statistics", 200),
        ]
        
        results = []
        for name, method, endpoint, expected in endpoints:
            success, _ = self.run_test(name, method, endpoint, expected)
            results.append(success)
        
        return results

    def test_admin_crud_operations(self):
        """Test admin CRUD operations"""
        if not self.token:
            print("❌ No admin token available for CRUD tests")
            return []

        results = []
        
        # Test creating a player
        player_data = {
            "name": "Test Player",
            "number": 99,
            "position": "Forward",
            "bio": "Test player bio",
            "goals": 5,
            "assists": 3,
            "matches_played": 10
        }
        
        success, player_response = self.run_test(
            "Create Player",
            "POST",
            "admin/players",
            200,
            data=player_data
        )
        results.append(success)
        
        player_id = None
        if success and 'id' in player_response:
            player_id = player_response['id']
            print(f"   Created player with ID: {player_id}")
            
            # Test updating the player
            updated_data = player_data.copy()
            updated_data['goals'] = 7
            success, _ = self.run_test(
                "Update Player",
                "PUT",
                f"admin/players/{player_id}",
                200,
                data=updated_data
            )
            results.append(success)
            
            # Test deleting the player
            success, _ = self.run_test(
                "Delete Player",
                "DELETE",
                f"admin/players/{player_id}",
                200
            )
            results.append(success)
        
        # Test creating a match
        match_data = {
            "opponent": "Test Team",
            "date": "2024-12-31",
            "time": "15:00",
            "venue": "Test Stadium",
            "status": "upcoming",
            "is_home": True
        }
        
        success, match_response = self.run_test(
            "Create Match",
            "POST",
            "admin/matches",
            200,
            data=match_data
        )
        results.append(success)
        
        if success and 'id' in match_response:
            match_id = match_response['id']
            print(f"   Created match with ID: {match_id}")
            
            # Clean up - delete the match
            self.run_test(
                "Delete Match",
                "DELETE",
                f"admin/matches/{match_id}",
                200
            )
        
        # Test creating news
        news_data = {
            "title": "Test News",
            "content": "This is test news content",
            "cover_image": ""
        }
        
        success, news_response = self.run_test(
            "Create News",
            "POST",
            "admin/news",
            200,
            data=news_data
        )
        results.append(success)
        
        if success and 'id' in news_response:
            news_id = news_response['id']
            print(f"   Created news with ID: {news_id}")
            
            # Clean up - delete the news
            self.run_test(
                "Delete News",
                "DELETE",
                f"admin/news/{news_id}",
                200
            )
        
        # Test creating league team
        team_data = {
            "name": "Test Team",
            "matches_played": 5,
            "wins": 3,
            "draws": 1,
            "losses": 1,
            "goals_for": 10,
            "goals_against": 5,
            "points": 10,
            "position": 1
        }
        
        success, team_response = self.run_test(
            "Create League Team",
            "POST",
            "admin/league",
            200,
            data=team_data
        )
        results.append(success)
        
        if success and 'id' in team_response:
            team_id = team_response['id']
            print(f"   Created team with ID: {team_id}")
            
            # Clean up - delete the team
            self.run_test(
                "Delete League Team",
                "DELETE",
                f"admin/league/{team_id}",
                200
            )
        
        return results

    def test_application_submission(self):
        """Test join team application submission"""
        app_data = {
            "full_name": "Test Applicant",
            "age": 25,
            "position": "Midfielder",
            "experience": "5 years amateur football",
            "contact": "test@example.com"
        }
        
        success, response = self.run_test(
            "Submit Application",
            "POST",
            "applications",
            200,
            data=app_data
        )
        
        if success and 'id' in response:
            app_id = response['id']
            print(f"   Created application with ID: {app_id}")
            
            # Test admin can view applications
            if self.token:
                success, _ = self.run_test(
                    "Get Applications (Admin)",
                    "GET",
                    "admin/applications",
                    200
                )
                return [True, success]
        
        return [success]

def main():
    print("🚀 Starting FC Region API Tests...")
    print("=" * 50)
    
    tester = FCRegionAPITester()
    
    # Test root endpoint
    tester.test_root_endpoint()
    
    # Test public endpoints
    print("\n📋 Testing Public Endpoints...")
    public_results = tester.test_public_endpoints()
    
    # Test admin login
    print("\n🔐 Testing Admin Authentication...")
    login_success = tester.test_admin_login()
    
    # Test admin CRUD operations
    admin_results = []
    if login_success:
        print("\n⚙️ Testing Admin CRUD Operations...")
        admin_results = tester.test_admin_crud_operations()
    
    # Test application submission
    print("\n📝 Testing Application Submission...")
    app_results = tester.test_application_submission()
    
    # Print summary
    print("\n" + "=" * 50)
    print("📊 TEST SUMMARY")
    print("=" * 50)
    print(f"Total tests run: {tester.tests_run}")
    print(f"Tests passed: {tester.tests_passed}")
    print(f"Tests failed: {len(tester.failed_tests)}")
    print(f"Success rate: {(tester.tests_passed/tester.tests_run*100):.1f}%")
    
    if tester.failed_tests:
        print("\n❌ Failed Tests:")
        for failure in tester.failed_tests:
            error_msg = failure.get('error', f"Expected {failure.get('expected')}, got {failure.get('actual')}")
            print(f"  - {failure['test']}: {error_msg}")
    
    # Categorize results
    categories = {
        "Public Endpoints": len([r for r in public_results if r]),
        "Admin Authentication": 1 if login_success else 0,
        "Admin CRUD": len([r for r in admin_results if r]),
        "Applications": len([r for r in app_results if r])
    }
    
    print("\n📈 Results by Category:")
    for category, passed in categories.items():
        total = len(public_results) if category == "Public Endpoints" else len(admin_results) if category == "Admin CRUD" else len(app_results) if category == "Applications" else 1
        print(f"  {category}: {passed}/{total}")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())
import os
import sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.security import validate_password_strength, get_password_hash, record_failed_attempt, clear_failed_attempts
from app.agents.requirements import requirement_agent
from app.agents.design import design_agent

client = TestClient(app)

# ========================================================
# PART 1 & 3: PASSWORD STRENGTH & VALIDATION TESTS
# ========================================================
def test_password_strength_validation():
    # Less than 12 characters -> FAIL
    is_valid, msg = validate_password_strength("Short1!")
    assert not is_valid
    assert "at least 12 characters" in msg

    # Common compromised password -> FAIL
    is_valid, msg = validate_password_strength("password123456")
    assert not is_valid
    assert "too common" in msg

    # Long passphrase (16+ chars with spaces) -> PASS
    is_valid, msg = validate_password_strength("XYZ 8381234 Strong!")
    assert is_valid

    # Strong 12+ chars with mixed categories -> PASS
    is_valid, msg = validate_password_strength("PlotSphere#2026Client!")
    assert is_valid

# ========================================================
# PART 2: CLIENT REGISTRATION TESTS
# ========================================================
def test_client_registration_rules():
    # 1. Attempt registration with weak password (<12 chars) -> 400
    res = client.post("/api/v1/auth/register", json={
        "full_name": "Test Client User",
        "email": "testclient@plotsphere.com",
        "phone": "+1 (555) 019-9988",
        "password": "short",
        "confirm_password": "short",
        "accept_terms": True
    })
    assert res.status_code == 400
    assert "at least 12 characters" in res.json()["detail"]

    # 2. Attempt registration without accepting terms -> 400
    res = client.post("/api/v1/auth/register", json={
        "full_name": "Test Client User",
        "email": "testclient@plotsphere.com",
        "phone": "+1 (555) 019-9988",
        "password": "XYZ 8381234 Strong!",
        "confirm_password": "XYZ 8381234 Strong!",
        "accept_terms": False
    })
    assert res.status_code == 400
    assert "Terms and Privacy Policy" in res.json()["detail"]

    # 3. Successful registration -> Strictly assigns CLIENT role
    res = client.post("/api/v1/auth/register", json={
        "full_name": "Gaddam Sai",
        "email": "gaddamsai@plotsphere.com",
        "phone": "+91 98765 43210",
        "password": "XYZ 8381234 Strong!",
        "confirm_password": "XYZ 8381234 Strong!",
        "accept_terms": True
    })
    # Either 200 (created) or 400 (already exists from earlier run)
    assert res.status_code in [200, 400]
    if res.status_code == 200:
        data = res.json()
        assert data["role"] == "CLIENT"
        assert "access_token" in data

# ========================================================
# PART 1 & 3: LOGIN & RATE LIMITING / BRUTE FORCE TESTS
# ========================================================
def test_login_and_rate_limiting():
    test_id = "brute_force_test@example.com"
    clear_failed_attempts(test_id)

    # 1. Failed attempts with generic error
    for _ in range(4):
        res = client.post("/api/v1/auth/login", json={
            "identifier": test_id,
            "password": "WrongPassword123!"
        })
        assert res.status_code == 401
        assert "Invalid email/phone or password" in res.json()["detail"]

    # 2. 5th failure triggers 429 Too Many Requests (Account Locked)
    res = client.post("/api/v1/auth/login", json={
        "identifier": test_id,
        "password": "WrongPassword123!"
    })
    assert res.status_code == 429
    assert "locked" in res.json()["detail"].lower()

    # Clear for cleanup
    clear_failed_attempts(test_id)

def test_login_with_phone_number():
    # Login using K. Vikram Reddy's phone number
    res = client.post("/api/v1/auth/login", json={
        "identifier": "+91 98490 23456",
        "password": "PlotSphere#2026Client!"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["role"] == "CLIENT"
    assert "access_token" in data

def test_admin_mfa_requirement():
    # Admin login without MFA code -> returns requires_mfa = True
    res = client.post("/api/v1/auth/login", json={
        "identifier": "admin@plotsphere.com",
        "password": "PlotSphere#2026Admin!"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["requires_mfa"] is True
    assert data["access_token"] == ""

    # Admin login with valid MFA code -> succeeds
    res_mfa = client.post("/api/v1/auth/login", json={
        "identifier": "admin@plotsphere.com",
        "password": "PlotSphere#2026Admin!",
        "mfa_code": "123456"
    })
    assert res_mfa.status_code == 200
    data_mfa = res_mfa.json()
    assert data_mfa["requires_mfa"] is False
    assert data_mfa["role"] in ["ADMIN", "SUPER_ADMIN"]
    assert len(data_mfa["access_token"]) > 20

# ========================================================
# PART 7, 8 & 9: REQUIREMENT EXTRACTION & IMAGE VALIDATION
# ========================================================
def test_simple_2bhk_no_luxury_assumption():
    prompt = "Generate a simple 2BHK home design"
    specs = requirement_agent.extract_structured_requirements(prompt)

    # Must match Part 8 schema
    assert specs["property_type"] == "house"
    assert specs["house_style"] == "simple"
    assert specs["bedrooms"] == 2
    assert specs["floors"] in [1, None]
    assert "swimming pool" not in specs["required_features"]

    # Image generation must produce ONE image by default
    images = design_agent.generate_concept_set(prompt, specs, 1)
    assert len(images) == 1
    primary = images[0]

    # Verify no luxury villa or pool in result
    assert "luxury villa" not in primary["title"].lower()
    assert "swimming pool" not in primary["title"].lower()
    positive_prompt = primary["prompt_used"].lower().split("[negative")[0].split("no pool")[0]
    assert "pool" not in positive_prompt
    assert primary["validation_status"] in ["PASSED", "PASSED_AFTER_CORRECTION"]

def test_negative_requirements_handling():
    # Telugu/Tanglish prompt with negative constraints
    prompt = "2BHK house east facing, duplex vaddu, swimming pool vaddu"
    specs = requirement_agent.extract_structured_requirements(prompt)

    # Exclusions must be detected
    assert "duplex style" in specs["excluded_features"]
    assert "swimming pool" in specs["excluded_features"]
    assert specs["facing_direction"] == "east"

    # Image generation must strictly obey exclusions
    images = design_agent.generate_concept_set(prompt, specs, 1)
    assert len(images) == 1
    primary = images[0]

    assert "duplex" not in primary["title"].lower()
    assert "pool" not in primary["title"].lower()
    assert primary["validation_status"] in ["PASSED", "PASSED_AFTER_CORRECTION"]

def test_color_exclusion_telugu():
    prompt = "Kitchen lo red colour vaddu, simple single-story home"
    specs = requirement_agent.extract_structured_requirements(prompt)

    assert "red color kitchen cabinets" in specs["excluded_features"]
    assert specs["house_style"] == "simple"

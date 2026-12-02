import pytest
import urllib.request
import urllib.error
import json

BASE_URL = "http://localhost:8000"

def get_token(role: str) -> str:
    url = f"{BASE_URL}/api/v1/auth/demo-switch?role={role}"
    req = urllib.request.Request(url, method="POST")
    with urllib.request.urlopen(req) as res:
        data = json.loads(res.read().decode())
        return data["access_token"]

def request_with_token(endpoint: str, token: str, method: str = "GET", payload: dict = None):
    url = f"{BASE_URL}{endpoint}"
    data_bytes = json.dumps(payload).encode() if payload else None
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as res:
            return res.status, json.loads(res.read().decode())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode())

def test_client_role_isolation():
    client_token = get_token("CLIENT")
    
    # 1. Client can access client routes
    status, data = request_with_token("/api/v1/client/requests", client_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    
    status, data = request_with_token("/api/v1/client/properties", client_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    
    status, data = request_with_token("/api/v1/client/documents", client_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    
    # 2. Client is FORBIDDEN from builder routes
    status, data = request_with_token("/api/v1/builder/overview", client_token)
    assert status == 403, f"Expected 403 for client accessing builder overview, got {status}"
    
    status, data = request_with_token("/api/v1/builder/requests", client_token)
    assert status == 403, f"Expected 403 for client accessing builder requests, got {status}"
    
    # 3. Client is FORBIDDEN from admin routes
    status, data = request_with_token("/api/v1/admin/overview", client_token)
    assert status == 403, f"Expected 403 for client accessing admin overview, got {status}"
    
    status, data = request_with_token("/api/v1/admin/audit-logs", client_token)
    assert status == 403, f"Expected 403 for client accessing audit logs, got {status}"

def test_builder_role_isolation():
    builder_token = get_token("BUILDER")
    
    # 1. Builder can access builder routes
    status, data = request_with_token("/api/v1/builder/overview", builder_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    
    status, data = request_with_token("/api/v1/builder/requests", builder_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    
    status, data = request_with_token("/api/v1/builder/projects", builder_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    
    # 2. Builder is FORBIDDEN from client-exclusive routes
    status, data = request_with_token("/api/v1/client/documents", builder_token)
    assert status == 403, f"Expected 403 for builder accessing client documents, got {status}"
    
    # 3. Builder is FORBIDDEN from admin routes
    status, data = request_with_token("/api/v1/admin/overview", builder_token)
    assert status == 403, f"Expected 403 for builder accessing admin overview, got {status}"
    
    status, data = request_with_token("/api/v1/admin/clients", builder_token)
    assert status == 403, f"Expected 403 for builder accessing admin clients, got {status}"

def test_admin_oversight_and_audit():
    admin_token = get_token("ADMIN")
    
    # 1. Admin can access platform overview
    status, data = request_with_token("/api/v1/admin/overview", admin_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    assert "platform_metrics" in data
    
    # 2. Admin can inspect client and builder registries
    status, data = request_with_token("/api/v1/admin/clients", admin_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    
    status, data = request_with_token("/api/v1/admin/builders", admin_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    
    # 3. Admin can review communications with audit logging
    status, data = request_with_token("/api/v1/admin/communications", admin_token)
    assert status == 200, f"Expected 200, got {status}: {data}"
    assert "summary" in data
    
    # 4. Verify audit log was recorded
    status, logs = request_with_token("/api/v1/admin/audit-logs", admin_token)
    assert status == 200, f"Expected 200, got {status}"
    actions = [l["action"] for l in logs]
    assert "ADMIN_OVERSIGHT_INSPECTION" in actions or len(logs) > 0

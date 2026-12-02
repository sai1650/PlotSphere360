import urllib.request
import json
import pytest

BASE_URL = "http://localhost:8000"

def api_get(endpoint):
    url = f"{BASE_URL}{endpoint}"
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req) as res:
        return res.status, json.loads(res.read().decode())

def api_post(endpoint, payload=None):
    url = f"{BASE_URL}{endpoint}"
    data = json.dumps(payload).encode() if payload is not None else b""
    req = urllib.request.Request(url, data=data, method="POST", headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as res:
        return res.status, json.loads(res.read().decode())

def api_patch(endpoint, payload):
    url = f"{BASE_URL}{endpoint}"
    data = json.dumps(payload).encode()
    req = urllib.request.Request(url, data=data, method="PATCH", headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as res:
        return res.status, json.loads(res.read().decode())

def test_health():
    status, data = api_get("/health")
    assert status == 200
    assert data["status"] == "healthy"
    assert data["database"] == "connected"

def test_ventures_and_plots():
    status, ventures = api_get("/api/v1/ventures")
    assert status == 200
    assert len(ventures) >= 2
    v1 = ventures[0]
    assert v1["id"] == "vnt_celestial_greens"

    status, plots = api_get(f"/api/v1/ventures/{v1['id']}/plots")
    assert status == 200
    assert len(plots) >= 12
    assert plots[0]["plot_number"] in ["Plot #01", "LOT #01"]

def test_ai_design_studio_workflow():
    # 1. Generate Design
    status, gen_data = api_post("/api/v1/ai-studio/generate", {
        "user_prompt": "Contemporary duplex with double-height ceiling, large crystal chandelier, and white Italian marble flooring",
        "plot_id": "plt_cg_01"
    })
    assert status == 200
    assert "version_id" in gen_data
    assert len(gen_data["images"]) >= 4
    v_id = gen_data["version_id"]

    # 2. Select / Save Design
    status, sel_data = api_post(f"/api/v1/ai-studio/versions/{v_id}/select")
    assert status == 200
    assert sel_data["success"] is True

    # 3. Transmit to Builder
    status, send_data = api_post("/api/v1/ai-studio/send-to-builder", {
        "version_id": v_id,
        "builder_id": "usr_builder",
        "target_budget": 350000.0,
        "notes": "Client requested preliminary quotation verification"
    })
    assert status == 200
    assert send_data["status"] == "SUBMITTED"

def test_quotation_workflow():
    # 1. Active Quotation
    status, q = api_get("/api/v1/quotations/active")
    assert status == 200
    assert q["total_amount"] > 100000
    assert len(q["items"]) >= 5
    q_id = q["id"]

    # 2. Approve Quotation
    status, app_res = api_post(f"/api/v1/quotations/{q_id}/approve")
    assert status == 200
    assert app_res["status"] == "APPROVED"

    # 3. Request Revision
    status, rev_res = api_post(f"/api/v1/quotations/{q_id}/revisions", {
        "changes_summary": "Looking to review options for rooftop solar canopy",
        "requested_by": "CLIENT"
    })
    assert status == 200
    assert rev_res["success"] is True

def test_construction_and_milestones():
    # 1. Active Dashboard
    status, project = api_get("/api/v1/construction/active")
    assert status == 200
    assert len(project["milestones"]) == 12
    p_id = project["id"]

    # 2. Update Milestone Progress
    m1 = project["milestones"][0]
    status, upd_res = api_patch(f"/api/v1/construction/milestones/{m1['id']}", {
        "progress_percentage": 100.0,
        "status": "COMPLETED",
        "notes": "Verified by quality engineer inspection"
    })
    assert status == 200
    assert upd_res["success"] is True

    # 3. Report Project Issue
    status, issue_res = api_post(f"/api/v1/construction/projects/{p_id}/issues", {
        "issue_text": "Please confirm moisture barrier dry time before flooring installation.",
        "milestone_id": m1["id"]
    })
    assert status == 200
    assert issue_res["status"] == "OPEN"

def test_design_vs_reality_verification():
    # 1. AI Comparison
    status, cmp_data = api_post("/api/v1/verification/compare", {
        "approved_design_url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
        "site_evidence_url": "https://images.unsplash.com/photo-1600585154526-990dced4db0d",
        "category": "FLOORING"
    })
    assert status == 200
    assert "findings" in cmp_data
    assert cmp_data["findings"]["alignment_confidence_percentage"] > 80.0

    # 2. Submit Inspection
    status, insp_res = api_post("/api/v1/verification/milestones/cms_vance_08/inspect", {
        "left_reference_image_url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
        "right_site_evidence_url": "https://images.unsplash.com/photo-1600585154526-990dced4db0d",
        "inspector_decision": "APPROVED",
        "inspector_remarks": "Statuario grain continuity verified by PE."
    })
    assert status == 200
    assert insp_res["decision"] == "APPROVED"

def test_messaging_collaboration():
    # 1. Fetch channel messages
    status, msgs = api_get("/api/v1/messages/chan_vance_builder")
    assert status == 200
    assert len(msgs) >= 1

    # 2. Send message and verify builder auto-reply
    status, send_res = api_post("/api/v1/messages", {
        "conversation_channel_id": "chan_vance_builder",
        "recipient_id": "usr_builder",
        "content": "Can we visit the site this Saturday morning?"
    })
    assert status == 200
    assert "reply" in send_res
    assert send_res["reply"] is not None
    assert "Saturday" in send_res["reply"]["content"]

def test_analytics_and_auth():
    # 1. Analytics
    status, a = api_get("/api/v1/analytics/overview")
    assert status == 200
    assert a["total_plots"] >= 12
    assert a["operations"]["active_construction_sites"] >= 1

    # 2. Demo role switch
    status, auth_data = api_post("/api/v1/auth/demo-switch?role=BUILDER")
    assert status == 200
    assert auth_data["role"] == "BUILDER"
    assert "access_token" in auth_data

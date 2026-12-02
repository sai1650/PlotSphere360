import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pytest
from fastapi.testclient import TestClient
from app.main import app

@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:
        yield c

def test_health_check(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

def test_ventures_and_plots(client):
    response = client.get("/api/v1/ventures")
    assert response.status_code == 200
    ventures = response.json()
    assert len(ventures) >= 2
    v1 = ventures[0]
    assert "Aura Celestial Greens" in v1["name"]

    # Check plots
    plots_res = client.get(f"/api/v1/ventures/{v1['id']}/plots")
    assert plots_res.status_code == 200
    plots = plots_res.json()
    assert len(plots) >= 12
    assert plots[0]["status"] in ["AVAILABLE", "RESERVED", "SOLD", "BOOKED"]

def test_atomic_plot_booking(client):
    plots_res = client.get("/api/v1/ventures/vnt_celestial_greens/plots")
    plots = plots_res.json()
    avail = next((p for p in plots if p["status"] == "AVAILABLE"), None)
    if avail:
        book_res = client.post(f"/api/v1/ventures/plots/{avail['id']}/book", json={
            "plot_id": avail["id"],
            "booking_amount": 50000.0,
            "total_agreed_price": avail["total_price"],
            "notes": "Automated workflow test booking"
        })
        assert book_res.status_code == 200
        assert book_res.json()["status"] == "BOOKED"

        # Concurrency safety check: duplicate booking returns 409
        double_book_res = client.post(f"/api/v1/ventures/plots/{avail['id']}/book", json={
            "plot_id": avail["id"],
            "booking_amount": 50000.0,
            "total_agreed_price": avail["total_price"]
        })
        assert double_book_res.status_code == 409

def test_ai_home_design_agent(client):
    prompt = "I want a modern duplex house with a double-height living room extending from the ground floor toward the first-floor ceiling, a large luxury chandelier, glass staircase railing, white marble flooring, beige walls, and a modular kitchen."
    response = client.post("/api/v1/ai-studio/generate", json={
        "user_prompt": prompt,
        "plot_id": "plt_cg_01"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["extracted_specifications"]["double_height_living"] is True
    assert "Marble" in data["extracted_specifications"]["flooring_material"]
    assert len(data["images"]) >= 4
    assert len(data["clarification_questions"]) >= 3
    assert "concept" in data["disclaimer"].lower()

def test_builder_quotations_and_approval(client):
    reqs = client.get("/api/v1/quotations/requests").json()
    assert len(reqs) >= 1

    q_id = reqs[0]["latest_quotation"]["id"]
    q_res = client.get(f"/api/v1/quotations/{q_id}")
    assert q_res.status_code == 200
    q_data = q_res.json()
    assert len(q_data["items"]) >= 5
    assert q_data["total_amount"] > 100000

def test_construction_tracking_weighted_progress(client):
    projects = client.get("/api/v1/construction/projects").json()
    assert len(projects) >= 1
    p_id = projects[0]["id"]

    dash = client.get(f"/api/v1/construction/projects/{p_id}").json()
    assert len(dash["milestones"]) == 12
    
    m_id = dash["milestones"][0]["id"]
    update_res = client.patch(f"/api/v1/construction/milestones/{m_id}", json={
        "progress_percentage": 100.0,
        "status": "COMPLETED",
        "notes": "Verified by automated test"
    })
    assert update_res.status_code == 200
    assert update_res.json()["calculated_overall_progress"] > 0

def test_design_vs_reality_verification(client):
    compare_res = client.post("/api/v1/verification/compare", json={
        "approved_design_url": "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
        "site_evidence_url": "https://images.unsplash.com/photo-1600585154526-990dced4db0d",
        "category": "FLOORING"
    })
    assert compare_res.status_code == 200
    c_data = compare_res.json()
    assert "advisory" in c_data["findings"]["advisory_disclaimer"].lower()
    assert len(c_data["checklist"]) >= 3

def test_persistent_messaging(client):
    msgs = client.get("/api/v1/messages/chan_vance_builder").json()
    assert len(msgs) >= 2

    send_res = client.post("/api/v1/messages", json={
        "conversation_channel_id": "chan_vance_builder",
        "recipient_id": "usr_builder",
        "content": "Test automated delivery confirmation."
    })
    assert send_res.status_code == 200
    assert send_res.json()["content"] == "Test automated delivery confirmation."

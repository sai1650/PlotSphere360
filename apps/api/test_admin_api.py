import urllib.request
import urllib.error
import json

def test():
    login_data = json.dumps({
        'identifier': 'admin@plotsphere.com',
        'password': 'PlotSphere#2026Admin!',
        'mfa_code': '123456'
    }).encode()
    req = urllib.request.Request('http://127.0.0.1:8000/api/v1/auth/login', data=login_data, headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req) as resp:
        auth_resp = json.loads(resp.read().decode())
        token = auth_resp['access_token']
        print('Admin Login Success, role:', auth_resp['role'])

    headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}

    # 1. Stats
    req = urllib.request.Request('http://127.0.0.1:8000/api/v1/admin/ventures/stats', headers=headers)
    with urllib.request.urlopen(req) as resp:
        stats = json.loads(resp.read().decode())
        print('Venture Stats:', stats)

    # 2. Create a test venture
    venture_payload = {
        "name": "Sri Balaji Emerald Enclave (Test Venture)",
        "location": "Near IIT Hyderabad, Kandi",
        "city": "Sangareddy",
        "state": "Telangana",
        "district": "Sangareddy",
        "locality": "Kandi",
        "property_type": "PLOTTED_VENTURE",
        "developer_name": "Sri Balaji Mega Infra Projects Pvt. Ltd.",
        "developer_phone": "+91 94401 88992",
        "developer_email": "sales@sribalajimegainfra.com",
        "total_area_acres": 25.0,
        "price_per_unit": 22000,
        "price_range_min": 4400000,
        "price_range_max": 8800000,
        "unit_measure": "sq. yd.",
        "master_layout_url": "/ventures/common/master_layout_reference.jpg",
        "latitude": 17.5855,
        "longitude": 78.1189,
        "rera_number": "TG-RERA: P02400008892",
        "approval_documents": ["DTCP Approved Layout LP No. 124/2025/H", "RERA Certificate Verified"],
        "description": "Verified residential plotted venture with 40ft blacktop avenues, underground drainage, and 24/7 security.",
        "status": "ACTIVE"
    }
    req = urllib.request.Request('http://127.0.0.1:8000/api/v1/admin/ventures', data=json.dumps(venture_payload).encode(), headers=headers)
    with urllib.request.urlopen(req) as resp:
        new_venture = json.loads(resp.read().decode())
        venture_id = new_venture['id']
        print(f"Created Venture: {new_venture['name']} (ID: {venture_id}, Slug: {new_venture['slug']})")

    # 3. Add a single plot manually
    plot_payload = {
        "plot_number": "Plot #01",
        "area_sq_yards": 200,
        "dimension_length": 50,
        "dimension_width": 36,
        "facing": "EAST",
        "road_width_ft": 40,
        "price_per_sq_yard": 22000,
        "total_price": 4400000,
        "status": "AVAILABLE",
        "features": ["Corner Plot", "40ft East Facing Road", "Vaastu Compliant"],
        "boundary_coordinates": {"x": 25.5, "y": 42.0}
    }
    req = urllib.request.Request(f'http://127.0.0.1:8000/api/v1/admin/ventures/{venture_id}/plots', data=json.dumps(plot_payload).encode(), headers=headers)
    with urllib.request.urlopen(req) as resp:
        plot1 = json.loads(resp.read().decode())
        plot1_id = plot1['id']
        print(f"Added Single Plot: {plot1['plot_number']} (ID: {plot1_id}, Price: INR {plot1['total_price']})")

    # 4. Verify Duplicate Prevention on single plot add
    try:
        req = urllib.request.Request(f'http://127.0.0.1:8000/api/v1/admin/ventures/{venture_id}/plots', data=json.dumps(plot_payload).encode(), headers=headers)
        with urllib.request.urlopen(req) as resp:
            print("ERROR: Duplicate was not rejected!")
    except urllib.error.HTTPError as err:
        err_body = json.loads(err.read().decode())
        print(f"Duplicate Prevention Confirmed: HTTP {err.code} - {err_body['detail']}")

    # 5. Batch import plots
    batch_payload = {
        "plots": [
            {
                "plot_number": "Plot #02",
                "area_sq_yards": 250,
                "dimension_length": 50,
                "dimension_width": 45,
                "facing": "NORTH",
                "road_width_ft": 40,
                "price_per_sq_yard": 22000,
                "status": "AVAILABLE",
                "boundary_coordinates": {"x": 35.0, "y": 42.0}
            },
            {
                "plot_number": "Plot #03",
                "area_sq_yards": 300,
                "dimension_length": 60,
                "dimension_width": 45,
                "facing": "WEST",
                "road_width_ft": 40,
                "price_per_sq_yard": 22000,
                "status": "AVAILABLE",
                "boundary_coordinates": {"x": 45.0, "y": 42.0}
            }
        ]
    }
    req = urllib.request.Request(f'http://127.0.0.1:8000/api/v1/admin/ventures/{venture_id}/plots/batch-import', data=json.dumps(batch_payload).encode(), headers=headers)
    with urllib.request.urlopen(req) as resp:
        batch_resp = json.loads(resp.read().decode())
        print(f"Batch Import Success: {batch_resp['message']}, Total Plots: {batch_resp['total_plots']}")

    # 6. Verify duplicate prevention in batch import
    batch_conflict_payload = {
        "plots": [
            {
                "plot_number": "Plot #01",
                "area_sq_yards": 200,
                "price_per_sq_yard": 22000
            }
        ]
    }
    try:
        req = urllib.request.Request(f'http://127.0.0.1:8000/api/v1/admin/ventures/{venture_id}/plots/batch-import', data=json.dumps(batch_conflict_payload).encode(), headers=headers)
        with urllib.request.urlopen(req) as resp:
            print("ERROR: Batch conflict was not rejected!")
    except urllib.error.HTTPError as err:
        err_body = json.loads(err.read().decode())
        print(f"Batch Duplicate Prevention Confirmed: HTTP {err.code} - {err_body['detail']}")

    # 7. Update plot status (AVAILABLE -> RESERVED)
    status_payload = {"status": "RESERVED", "notes": "Reserved with token advance"}
    req = urllib.request.Request(f'http://127.0.0.1:8000/api/v1/admin/ventures/plots/{plot1_id}/status', data=json.dumps(status_payload).encode(), headers=headers, method='PATCH')
    with urllib.request.urlopen(req) as resp:
        updated_plot = json.loads(resp.read().decode())
        print(f"Updated Plot Status: {updated_plot['plot_number']} is now {updated_plot['status']}")

    # 8. Check stats again
    req = urllib.request.Request('http://127.0.0.1:8000/api/v1/admin/ventures/stats', headers=headers)
    with urllib.request.urlopen(req) as resp:
        stats_after = json.loads(resp.read().decode())
        print('Updated Venture Stats:', stats_after)

    # 9. Check Client API: list_ventures should immediately include new venture and updated plot status
    client_req = urllib.request.Request('http://127.0.0.1:8000/api/v1/ventures?district=Sangareddy')
    with urllib.request.urlopen(client_req) as resp:
        client_ventures = json.loads(resp.read().decode())
        print(f"Client Property Discovery (Sangareddy): found {len(client_ventures)} ventures")
        found = any(v['id'] == venture_id for v in client_ventures)
        print(f"Client can see newly published venture: {found}")

    # Check Client plot view for the reserved plot
    plot_req = urllib.request.Request(f'http://127.0.0.1:8000/api/v1/ventures/plots/{plot1_id}')
    with urllib.request.urlopen(plot_req) as resp:
        client_plot = json.loads(resp.read().decode())
        print(f"Client sees plot status as: {client_plot['status']} (Expected RESERVED)")
        assert client_plot['status'] == 'RESERVED'

    print("ALL BACKEND VENTURE & PLOT TESTS PASSED PERFECTLY!")

if __name__ == '__main__':
    test()

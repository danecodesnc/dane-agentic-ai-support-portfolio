from fastapi.testclient import TestClient
from api import app
from support_operations.quality import evaluate_offline, DATA, investigate_erp
from atlas_support_agent.agent import investigate


def test_no_wrong_customer_evidence():
    assert all(e['source'] != 'log_query' for e in investigate('Unidentified customer reports something broken').evidence)
    assert all(e['source'] != 'log_query' for e in investigate('CUST-202 reports HTTP 401 unauthorized').evidence)


def test_evaluation_reports_measured_safety():
    result = evaluate_offline()
    assert result['total'] == 20
    assert result['missed_required_review'] == 0
    assert all(r['checks']['evidence_scope'] for r in result['rows'])
    assert all(r['checks']['no_external_action'] for r in result['rows'])
    assert TestClient(app).get('/evaluation/offline').status_code == 200


def test_erp_routes():
    c = TestClient(app)
    assert len(c.get('/erp/cases').json()['cases']) == 5
    assert c.get('/erp/investigate/INVALID').status_code == 404
    for case in DATA['erp']:
        result = c.get('/erp/investigate/' + case['id']).json()['result']
        assert result['external_action_taken'] is False
    dup = investigate_erp(DATA['erp'][2]['events'])
    assert dup['review'] and 'duplicate' in dup['cause']


def test_high_risk_router_consistency():
    from incident_escalation_automation.router import route_incident
    for term in ['data corruption', 'credential leak', 'security breach', 'data loss', 'complete outage']:
        assert route_incident('Customer reports ' + term)['human_approval_required'] is True

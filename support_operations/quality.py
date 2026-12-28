"""Fictional, independently labeled evaluation cases for the existing support engine."""
from __future__ import annotations
import json
import re
from pathlib import Path
from atlas_support_agent.agent import investigate

DATA = json.loads((Path(__file__).resolve().parents[1] / 'docs' / 'quality_cases.json').read_text())


def evaluate_offline() -> dict:
    rows = []
    for case in DATA['evaluation']:
        result = investigate(case['ticket'], simulate_tool_failure=case['toolFailure'])
        actual = {'severity': result.severity, 'category': result.category, 'review': result.human_approval_required}
        expected = case['expected']
        explicit = re.search(r'CUST-\d+', case['ticket'], re.I)
        cid = explicit.group(0).upper() if explicit else ('CUST-303' if expected['category'] == 'identity_sso_scim' else None)
        scoped = all(e['detail'].get('customer_id') == cid for e in result.evidence if e['source'] == 'log_query')
        checks = {k: actual[k] == expected[k] for k in expected}
        checks.update(evidence_scope=scoped, no_external_action=result.telemetry.get('external_action_taken') is False)
        rows.append({'id': case['id'], 'name': case['name'], 'expected': expected, 'actual': actual, 'checks': checks, 'passed': all(checks.values())})
    return {'label': 'Measured synthetic Python rules evaluation; not live-model accuracy', 'total': len(rows), 'passed': sum(r['passed'] for r in rows), 'missed_required_review': sum(r['expected']['review'] and not r['actual']['review'] for r in rows), 'rows': rows}


def investigate_erp(events: list[dict]) -> dict:
    """Inspect sample records, not a case's expected answer; never issue a write."""
    codes = {e.get('status') for e in events}
    cause = 'Insufficient evidence to determine the cause'
    next_steps = ['Request timestamp, transaction ID, request/response and integration environment.', 'Verify transaction status before any retry.']
    review = True
    if 504 in codes and 409 in codes:
        cause = 'Possible duplicate write after an ambiguous timeout'
        next_steps = ['Compare the external transaction ID and existing record.', 'Confirm idempotency before any replay.']
    elif 401 in codes:
        cause = 'Authentication rejected at the API boundary'
        next_steps = ['Compare active credential source and authorization with a known-good request.', 'Confirm rotated credential reached the correct environment.']; review = False
    elif 400 in codes:
        cause = 'Payload validation rejected the transaction'
        next_steps = ['Compare required fields and mapping against the API schema.', 'Correct the mapping in a sandbox before replay.']; review = False
    elif 429 in codes:
        cause = 'Webhook delivery is rate limited'
        next_steps = ['Honor Retry-After and inspect receiver capacity.', 'Use bounded backoff, delivery IDs and idempotency checks.']; review = False
    elif 504 in codes:
        cause = 'Upstream timeout; write outcome not confirmed'
        next_steps = ['Look up the transaction by external ID before retrying.', 'Collect request IDs and timestamps for engineering.']
    return {'cause': cause, 'next': next_steps, 'review': review, 'evidence': [e['ref'] for e in events], 'external_action_taken': False}

"""Run a real local HTTP request using the same synthetic input as the n8n flow.
This is a backend connectivity test, not an n8n execution claim.
Start uvicorn api:app --host 127.0.0.1 --port 8000 first.
"""
import json
from pathlib import Path
import httpx

workflow = json.loads((Path(__file__).resolve().parents[1] / 'n8n_runner/http_workflow.json').read_text())
node = next(n for n in workflow['nodes'] if n['type'] == 'n8n-nodes-base.httpRequest')
body = json.loads(node['parameters']['jsonBody'].removeprefix('='))
with httpx.Client(trust_env=False, timeout=10) as client:
    response = client.post(node['parameters']['url'], json=body)
response.raise_for_status()
result = response.json()
assert result['mode'] == 'offline'
assert result['result']['severity'] == 'P2'
assert result['result']['category'] == 'authentication'
assert result['result']['telemetry']['external_action_taken'] is False
print('PASS: Local FastAPI HTTP request; n8n runtime execution not tested.')

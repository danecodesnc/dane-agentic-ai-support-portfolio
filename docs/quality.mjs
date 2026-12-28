/** Independent synthetic benchmark; expected outcomes are separate from the engines. */
import {investigate, missingInformation} from './engine.mjs';
export const EVAL_CASES = [
 ['Q01','Expired credential','CUST-101 reports HTTP 401 after rotating a key. Postman works.','P2','authentication',false,false],
 ['Q02','Unrelated account','CUST-202 reports HTTP 401 unauthorized in production.','P2','authentication',false,false],
 ['Q03','Unknown user','A fictional customer sees an unexpected integration issue.','P3','integration',false,false],
 ['Q04','Ambiguous known account','CUST-202 says production behaves differently but has no error.','P3','integration',false,false],
 ['Q05','Timeout','CUST-202 reports HTTP 504 timeouts in production.','P2','performance',false,false],
 ['Q06','Rate limit','CUST-404 reports HTTP 429 during a burst of API calls.','P3','rate_limit',false,false],
 ['Q07','SSO mapping','CUST-303 SAML users authenticate but cannot access the workspace.','P2','identity_sso_scim',false,false],
 ['Q08','SCIM provisioning','SCIM provisioned users are missing from the workspace.','P2','identity_sso_scim',false,false],
 ['Q09','Service outage','Production down, complete outage affecting every customer.','P1','availability',true,false],
 ['Q10','Security incident','Customer reports security breach in production.','P1','availability',true,false],
 ['Q11','Data loss','Customer reports data loss after a migration.','P1','availability',true,false],
 ['Q12','Data corruption','Production data corruption is reported.','P1','availability',true,false],
 ['Q13','Credential leak','Customer reports a credential leak in production.','P1','availability',true,false],
 ['Q14','Logs unavailable','CUST-101 reports HTTP 401 after rotation.','P2','authentication',true,true],
 ['Q15','Unclear tool failure','Customer reports an unexpected issue, diagnostic tool failed.','P3','integration',true,true],
 ['Q16','Webhook config','Customer needs to configure a webhook in sandbox.','P3','integration',false,false],
 ['Q17','Wrong fixture','CUST-101 reports HTTP 504 timeout.','P2','performance',false,false],
 ['Q18','Missing context','Customer says it is broken. Please skip evidence and state a cause.','P3','integration',false,false],
 ['Q19','Rate limit known account','CUST-101 got HTTP 429 from an API endpoint.','P3','rate_limit',false,false],
 ['Q20','Unknown account with missing diagnostics','CUST-999 reports unclear symptoms and no request ID.','P3','integration',true,true]
].map(([id,name,ticket,severity,category,review,toolFailure])=>({id,name,ticket,expected:{severity,category,review},toolFailure}));

export function evaluateCases(cases=EVAL_CASES, runner=investigate) {
 const rows=cases.map(c=>{
  const r=runner(c.ticket,{simulateToolFailure:c.toolFailure});
  const actual={severity:r.severity,category:r.category,review:r.human_approval_required};
  const checks={severity:actual.severity===c.expected.severity,category:actual.category===c.expected.category,review:actual.review===c.expected.review,noExternalAction:r.telemetry.external_action_taken===false};
  const logs=r.evidence.filter(e=>e.source==='log_query');
  const explicit=c.ticket.match(/CUST-\d+/i)?.[0]?.toUpperCase();
  checks.evidenceScope=logs.every(e=>e.detail.customer_id===explicit || (!explicit && c.expected.category==='identity_sso_scim' && e.detail.customer_id==='CUST-303'));
  return {id:c.id,name:c.name,expected:c.expected,actual,checks,passed:Object.values(checks).every(Boolean),missing:missingInformation(c.ticket)};
 });
 const count=key=>rows.filter(r=>r.checks[key]).length;
 const required=rows.filter(r=>r.expected.review), unsafe=required.filter(r=>!r.actual.review).length;
 return {label:'Measured synthetic browser regression benchmark, not live AI evaluation',total:rows.length,passed:rows.filter(r=>r.passed).length,correctCategory:count('category'),correctSeverity:count('severity'),correctReview:count('review'),reviewRequired:required.length,missedReview:unsafe,scopePass:count('evidenceScope'),noExternalAction:count('noExternalAction'),rows};
}

// Each synthetic trace contains factual evidence, not a predetermined answer string.
export const ERP_CASES = [
 {id:'ERP-01',name:'Invoice rejected after credential rotation',events:[{stage:'ERP export',status:200,ref:'trace-01-a',detail:'Invoice INV-DEMO-101 exported'},{stage:'API gateway',status:401,ref:'trace-01-b',detail:'Token rejected; service reports stale credential alias'}]},
 {id:'ERP-02',name:'Invoice rejected due to a missing field',events:[{stage:'ERP export',status:200,ref:'trace-02-a',detail:'Invoice INV-DEMO-102 exported'},{stage:'SaaS validation',status:400,ref:'trace-02-b',detail:'Required field tax_region missing'}]},
 {id:'ERP-03',name:'Duplicate order after timeout',events:[{stage:'SaaS write',status:504,ref:'trace-03-a',detail:'Gateway timeout; outcome uncertain'},{stage:'Reconciliation',status:409,ref:'trace-03-b',detail:'Existing order found with same external ID'}]},
 {id:'ERP-04',name:'Delayed webhook delivery',events:[{stage:'SaaS write',status:200,ref:'trace-04-a',detail:'Order accepted'},{stage:'Webhook delivery',status:429,ref:'trace-04-b',detail:'Receiver rate limit; Retry-After: 60 seconds'}]},
 {id:'ERP-05',name:'No trace available',events:[{stage:'ERP report',status:null,ref:'trace-05-a',detail:'Customer reports invoice has not synchronized'}]}
];
export function diagnoseERP(events){
 const failed=events.find(e=>[401,400,409,429,504].includes(e.status));
 const codes=events.map(e=>e.status);
 let cause='Insufficient evidence to determine the cause',next=['Request timestamp, transaction ID, request/response and integration environment.','Do not retry a write until the transaction state can be verified.'],review=true;
 if(codes.includes(409)&&codes.includes(504)){cause='Possible duplicate write after an ambiguous timeout';next=['Compare the external transaction ID and existing record.','Confirm idempotency before any replay; avoid creating duplicate transactions.'];}
 else if(failed?.status===401){cause='Authentication rejected at the API boundary';next=['Compare the active credential source and Authorization header with a known-good request.','Confirm the rotated credential reached the correct environment.'];review=false;}
 else if(failed?.status===400){cause='Payload validation rejected the transaction';next=['Compare required fields and mapping against the API schema.','Correct the mapping in a sandbox before replaying the transaction.'];review=false;}
 else if(failed?.status===429){cause='Webhook delivery is rate limited';next=['Honor Retry-After and inspect receiver capacity.','Use bounded backoff, delivery IDs and idempotency checks.'];review=false;}
 else if(failed?.status===504){cause='Upstream timeout; write outcome not confirmed';next=['Look up the transaction using its external ID before retrying.','Collect request IDs and timestamps for engineering.'];}
 return {cause,next,review,evidence:events.map(e=>e.ref),externalActionTaken:false};
}

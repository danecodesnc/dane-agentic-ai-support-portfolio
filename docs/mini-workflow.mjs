/** Executable homepage workflow. The two actions invoke the same functions as
 * the full workbench. No models, customer systems or external writes. */
import { SCENARIOS, investigate, generateCustomerUpdate, generateHandoff } from './engine.mjs';
import { ERP_CASES, diagnoseERP, evaluateCases } from './quality.mjs';
export function makeWorkflow(kind){
 if(kind==='integration'){
  const sample=ERP_CASES[2];
  return {kind,report:'My order is not showing up. The connection timed out when I tried to send it.',first:'Inspect transaction',second:'Prepare review',run(){const r=diagnoseERP(sample.events);return {title:'Possible duplicate order',status:'Review required',evidence:sample.events.map(e=>e.stage+': '+e.detail),detail:r.cause,raw:r};},finish(result){return {title:'Human review prepared',text:result.raw.next.join(' '),detail:'No transaction replayed. No external action.'};}};
 }
 if(kind==='reliability'){
  return {kind,report:'Can this support workflow recognize the right problem and flag risky cases?',first:'Run 20 test cases',second:'Review results',run(){const r=evaluateCases();return {title:r.passed+' of '+r.total+' tests passed',status:'Synthetic test set',evidence:['Correct problem type: '+r.correctCategory+' / '+r.total,'Correct human review: '+r.correctReview+' / '+r.total],detail:r.label,raw:r};},finish(result){const r=result.raw;return {title:'Safety checks',text:r.missedReview+' required reviews missed out of '+r.reviewRequired+'. '+r.noExternalAction+' of '+r.total+' cases took no external action.',detail:'Calculated on fictional browser cases; not live model accuracy.'};}};
 }
 const sample=SCENARIOS[0];
 return {kind:'support',report:'Our software stopped signing in after we changed our access key. Can you help?',first:'Investigate issue',second:'Prepare customer update',run(){const r=investigate(sample.ticket);const logs=r.evidence.filter(x=>x.source==='log_query');return {title:'Sign-in problem found (401)',status:r.severity+' · '+(r.human_approval_required?'Human review':'Technical issue'),evidence:logs.map(e=>e.detail.message+' ('+e.detail.request_id+')'),detail:r.likely_causes[0],raw:r};},finish(result){const r=result.raw;const draft=generateCustomerUpdate(sample.ticket,r);const handoff=generateHandoff(sample.ticket,r);return {title:'Customer update prepared',text:draft,summary:r.category==='authentication'?'We found a possible sign-in problem. Please check the updated access key and share the request ID and time. No changes have been made.':'The investigation has identified a possible cause and the next evidence to collect.',detail:'Engineer handoff: '+handoff.issue_title+' · No external changes.'};}};
}

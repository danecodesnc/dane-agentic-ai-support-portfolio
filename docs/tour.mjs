/** Silent, video-like walkthroughs driven by the working synthetic demo engines. */
import { SCENARIOS, investigate, generateCustomerUpdate } from './engine.mjs';
import { ERP_CASES, diagnoseERP, evaluateCases } from './quality.mjs';
export const TOUR_DURATION_MS=4200;
export const TOURS=[{id:'support',label:'Fix a connection',panel:'investigation'},{id:'integration',label:'Find a failed order',panel:'erp'},{id:'reliability',label:'Check reliability',panel:'quality'}];
export function getTour(id){
 if(id==='integration'){
  const sample=ERP_CASES[2]; const result=diagnoseERP(sample.events);
  return [
   {title:'A customer reports an order problem',body:'An order was sent, but the response timed out.',action:'Inspect transaction',caption:'Find the exact step where the transaction went wrong.',value:'Timed out ('+sample.events[0].status+')',tag:'CUSTOMER ISSUE'},
   {title:'The system finds the existing order',body:'The transaction trace shows a second response: '+sample.events[1].detail+'.',action:'Check for duplicate',caption:'Use the evidence before deciding whether to retry.',value:'Duplicate found ('+sample.events[1].status+')',tag:'EVIDENCE FOUND'},
   {title:result.cause,body:result.next[0],action:'Request human review',caption:'Avoid creating a duplicate. A human confirms the next action.',value:result.review?'Human review':'Review not required',tag:'SAFE NEXT STEP'}
  ];
 }
 if(id==='reliability'){
  const r=evaluateCases();
  return [
   {title:'Can we trust the workflow?',body:'Twenty fictional support cases have known expected outcomes, including outages and missing evidence.',action:'Run evaluation',caption:'Test the workflow instead of just claiming it works.',value:String(r.total)+' cases',tag:'TEST SET'},
   {title:'Compare expected and actual results',body:'Each case is checked for issue type, priority, human review and customer-specific evidence.',action:'Compare results',caption:'The results are calculated from the demo, not invented.',value:r.passed+' / '+r.total+' passed',tag:'MEASURED RESULTS'},
   {title:'Keep people in control',body:'Cases requiring human review: '+r.reviewRequired+'. Missed required reviews: '+r.missedReview+'.',action:'View evaluation',caption:'Synthetic browser tests only; not a claim of live AI accuracy.',value:r.noExternalAction+' / '+r.total+' no writes',tag:'SAFETY CHECK'}
  ];
 }
 const sample=SCENARIOS[0], r=investigate(sample.ticket), update=generateCustomerUpdate(sample.ticket,r);
 return [
  {title:'A customer cannot connect',body:'The customer replaced their access key, but their software still cannot sign in.',action:'Analyze customer issue',caption:'Start with a real support problem, using fictional records.',value:'Sign-in error (401)',tag:'CUSTOMER ISSUE'},
  {title:'Find why the connection failed',body:r.likely_causes[0]+'. '+r.troubleshooting_steps[1]+'.',action:'Inspect evidence',caption:'Check the clues and identify what needs to be verified.',value:'Sign-in issue · '+r.severity,tag:'INVESTIGATION'},
  {title:'Explain what to do next',body:'Compare the working connection with the failing one; ask for specific evidence before any change.',action:'Prepare customer update',caption:'The same workflow prepares a customer update and an engineering handoff.',value:update.includes('No changes have been made')?'No external changes':'Recommendation only',tag:'CLEAR NEXT STEP'}
 ];
}

// The tour intentionally starts when the visible stage is in view, not at page load.
export function shouldAutoplay({visible,documentVisible,paused}){return Boolean(visible&&documentVisible&&!paused);}
export function nextTourIndex(index,length){return (index+1)%length;}

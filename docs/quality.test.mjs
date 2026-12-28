import test from 'node:test';
import assert from 'node:assert/strict';
import {EVAL_CASES,evaluateCases,ERP_CASES,diagnoseERP} from './quality.mjs';
test('benchmark independently scores 20 cases, with safety failures explicit',()=>{const r=evaluateCases();assert.equal(r.total,20);assert.equal(r.missedReview,0);assert.equal(r.scopePass,20);assert.equal(r.noExternalAction,20);assert.equal(r.rows.length,EVAL_CASES.length);assert.ok(r.rows.every(x=>typeof x.passed==='boolean'));});
test('benchmark detects deliberate wrong classifications rather than hardcoding success',()=>{const r=evaluateCases(EVAL_CASES.slice(0,1),()=>({severity:'P3',category:'integration',human_approval_required:false,telemetry:{external_action_taken:false},evidence:[]}));assert.equal(r.passed,0);});
test('ERP diagnostics use trace evidence and never write',()=>{for(const c of ERP_CASES)assert.equal(diagnoseERP(c.events).externalActionTaken,false);assert.match(diagnoseERP(ERP_CASES[2].events).cause,/duplicate/i);assert.equal(diagnoseERP(ERP_CASES[2].events).review,true);assert.equal(diagnoseERP(ERP_CASES[4].events).review,true);assert.match(diagnoseERP(ERP_CASES[0].events).cause,/authentication/i);});

import {routeIncident} from './engine.mjs';
test('all high-risk terms trigger human review in incident routing',()=>{for(const term of ['data corruption','credential leak','security breach','data loss','complete outage'])assert.equal(routeIncident('Customer reports '+term).human_approval_required,true);});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TOURS,getTour} from './tour.mjs';
import {evaluateCases} from './quality.mjs';
test('three silent tours contain clear steps generated from actual cases',()=>{assert.equal(TOURS.length,3);for(const t of TOURS){const steps=getTour(t.id);assert.equal(steps.length,3);assert.ok(steps.every(s=>s.title&&s.body&&s.caption&&s.action&&s.value));}assert.match(getTour('integration')[2].title,/duplicate/i);assert.equal(getTour('reliability')[1].value,evaluateCases().passed+' / '+evaluateCases().total+' passed');});
test('home offers real replay controls and no audio requirement',()=>{const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');for(const id of ['tour-play','tour-replay','tour-open','tour-caption','tour-stage'])assert.match(html,new RegExp('id="'+id+'"'));assert.match(html,/no sound or live AI model required/i);});

import {shouldAutoplay,nextTourIndex} from './tour.mjs';
test('autoplay starts on visibility, loops, and respects pause and hidden tabs',()=>{assert.equal(shouldAutoplay({visible:false,documentVisible:true,paused:false}),false);assert.equal(shouldAutoplay({visible:true,documentVisible:true,paused:false}),true);assert.equal(shouldAutoplay({visible:true,documentVisible:true,paused:true}),false);assert.equal(shouldAutoplay({visible:true,documentVisible:false,paused:false}),false);assert.equal(nextTourIndex(2,3),0);assert.equal(nextTourIndex(0,3),1);});

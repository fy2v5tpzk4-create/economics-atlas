import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,step,act} from '../engine.js'
import {ranking,encode,decode} from '../runtime.js'
import {compose,project,priorities,briefing} from '../advisor.js'
import {recommendedWorld,validJournal,submitSetting,submitPlan,finishMonth,saveTrial,cumulative,reviewHtml} from '../first.js'

function run(w,days){
 for(let i=0;i<days;i++){step(w);finishMonth(w)}
}
const setup={mode:'single',role:'enterprise',difficulty:'easy',seed:123}
const trialFor=w=>{
 const plan=compose(priorities(w,'en',0),{price:50})
 return {plan,trial:project(w,'enterprise',plan)}
}
test('Existing easy enterprise scenario, target reachable with 50% adoption of the price suggestion',()=>{
 for(const accept of [true,false]){
  const w=recommendedWorld(),original=createWorld(setup)
  assert.deepEqual(w.ai,['government','consumer'])
  assert.equal(w.day,0)
  const {plan,trial}=trialFor(w)
  if(accept){
   assert.equal(plan[0].value,8.16)
   assert.ok(submitPlan(w,'enterprise',plan,trial))
   assert.ok(act(original,'enterprise',{key:'price',value:8.16,firm:0}))
  }
  run(w,30);run(original,30)
  const {first,...world}=w
  assert.deepEqual(world,original)
  assert.equal(first.review.met,accept)
  assert.equal(Math.round(first.review.total),accept?11737:8963)
  assert.equal(cumulative(w),original.history.reduce((sum,r)=>sum+r.profit,0))
  assert.equal(first.actions.length,Number(accept))
  assert.equal(w.over,false)
  assert.equal(finishMonth(w),false)
  const saved=structuredClone(first.review)
  run(w,10)
  assert.equal(w.day,40)
  assert.deepEqual(w.first.review,saved)
  assert.equal(w.first.actions.length,Number(accept))
 }
})
test('Preview never mutates play, saving a trial does not apply it, subsequent changes have timestamps',()=>{
 const w=recommendedWorld()
 run(w,4)
 const before=structuredClone(w)
 const {trial,plan}=trialFor(w)
 assert.deepEqual(w,before)
 assert.ok(saveTrial(w,trial,plan))
 assert.deepEqual(w.firms,before.firms)
 assert.ok(submitSetting(w,'enterprise',{key:'price',value:8.5,firm:0}))
 run(w,15)
 const resumed=decode(encode(w))
 assert.ok(validJournal(resumed))
 assert.ok(submitSetting(resumed,'enterprise',{key:'marketing',value:2,firm:0}))
 run(resumed,11)
 assert.ok(validJournal(resumed))
 const j=resumed.first
 assert.deepEqual([j.forecast.from,j.forecast.to,j.forecast.applied],[5,19,null])
 assert.deepEqual(j.review.observation,{end:19,profit:w.stats.profit,changed:true,financing:false,later:true})
 assert.equal(j.actions[1].day,19)
 assert.match(reviewHtml(resumed,'en'),/Days 5–19/)
 assert.match(reviewHtml(resumed,'zh'),/第 5–19 天/)
})
test('A late forecast has only a partial observation at day 30 and its own confirmation is not a subsequent edit',()=>{
 const w=recommendedWorld()
 run(w,20)
 const {trial,plan}=trialFor(w)
 assert.ok(submitPlan(w,'enterprise',plan,trial))
 assert.ok(!submitSetting(w,'enterprise',{firm:0,key:'wage',value:-10}))
 run(w,10)
 assert.equal(w.first.review.observation.changed,false)
 assert.equal(w.first.review.observation.end,30)
 assert.equal(w.first.forecast.to,35)
 assert.match(reviewHtml(w,'en'),/Forecast window incomplete/)
 assert.match(reviewHtml(w,'zh'),/第 21–30 天/)
 assert.ok(!saveTrial(w,trial,plan))
})
test('Priorities respond to blocked inputs and payroll. Hiding tips does not change outcomes',()=>{
 const w=recommendedWorld()
 assert.ok(briefing(w,'enterprise','en'))
 w.first.guide=false
 assert.equal(briefing(w,'enterprise','en'),'')
 submitSetting(w,'enterprise',{firm:0,key:'procurement',value:0})
 const rows=priorities(w,'en',0)
 assert.equal(rows[0].key,'procurement')
 assert.ok(rows.length>0&&rows.length<=3)
 assert.ok(rows.every(r=>r.problem&&r.risk))
 run(w,30)
 assert.ok(w.first.review)
 const tight=recommendedWorld()
 tight.firms[0].cash=1
 assert.equal(priorities(tight,'en')[0].key,'production')
 assert.ok(priorities(tight,'en')[0].delta<0)
})
test('Loans and investments are recorded separately from price or production edits',()=>{
 const w=recommendedWorld()
 const {trial,plan}=trialFor(w)
 assert.ok(saveTrial(w,trial,plan))
 assert.ok(submitSetting(w,'enterprise',{firm:0,key:'loan',value:1000}))
 assert.ok(submitSetting(w,'enterprise',{firm:0,key:'create',value:1}))
 run(w,30)
 const obs=w.first.review.observation
 assert.ok(obs.financing&&!obs.changed)
 assert.equal(w.first.actions[0].value,1000)
 assert.match(reviewHtml(w,'en'),/New subsidiary/)
 assert.match(reviewHtml(w,'zh'),/另有资金操作/)
})
test('Old saves and score eligibility do not acquire onboarding or a new scoring category',()=>{
 const old=createWorld(setup),w=recommendedWorld()
 run(old,30);run(w,30)
 for(const loaded of [decode(encode(old)),decode(JSON.stringify({version:1,world:old}))]){
  assert.ok(validJournal(loaded))
  assert.equal(loaded.first,undefined)
  assert.deepEqual(loaded,old)
  for(const assist of ['unaided','briefed','consulted','adopted']){
   assert.deepEqual(ranking(w,'same',assist),ranking(loaded,'same',assist))
  }
 }
 for(const mode of ['coop','sandbox'])assert.equal(ranking(createWorld({mode}),'id'),null)
 w.imported=true
 assert.equal(ranking(w,'id'),null)
})

test('Reject incomplete first-game backup metadata before slot replacement',()=>{
 const w=recommendedWorld()
 assert.ok(validJournal(w))
 const {trial,plan}=trialFor(w)
 submitPlan(w,'enterprise',plan,trial)
 run(w,30)
 assert.ok(validJournal(w))
 const j=w.first
 for(const change of [{actions:{}},{review:null},{forecast:{...j.forecast,plan:null}}]){
  assert.equal(validJournal({...w,first:{...j,...change}}),false)
 }
})

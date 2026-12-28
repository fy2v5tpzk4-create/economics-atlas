import test from 'node:test'
import assert from 'node:assert/strict'
import {step,act} from '../engine.js'
import {ranking} from '../runtime.js'
import {startLesson,lessonPlan,simulateLesson,cancelLessonPlan,decideLesson,lessonDay,lessonResults} from '../tutorial.js'

test('The fixed enterprise opening is a real, paused surplus and stays off the board',()=>{
 const s=startLesson(),f=s.w.firms[0]
 assert.deepEqual(s,startLesson())
 assert.deepEqual(s.w.ai,['government','consumer'])
 assert.equal(s.w.config.role,'enterprise')
 assert.equal(s.w.config.mode,'single')
 assert.equal(ranking(s.w,'lesson'),null)
 assert.equal(lessonDay(s),false)
 assert.ok(f.output>f.sold&&f.inventory>f.sold*1.5&&f.inventory>s.opening.inventory)
 assert.ok(f.profit>0&&f.cash<s.opening.firmCash)
 assert.ok(s.w.logs.some(l=>l.role==='government')&&s.w.logs.some(l=>l.role==='consumer'))
 assert.equal(act(s.w,'government',{key:'spending',value:10}),false)
})
test('Preview and cancellation preserve every world field, including PRNG, ledger and clock',()=>{
 const s=startLesson(),before=structuredClone(s.w)
 s.phase='simulate'
 s.levels={price:25,production:50}
 assert.equal(simulateLesson(s),false)
 s.levels.price=50
 assert.ok(simulateLesson(s))
 assert.deepEqual(s.w,before)
 assert.equal(decideLesson(s,true),false)
 assert.equal(lessonDay(s),false)
 assert.ok(cancelLessonPlan(s))
 assert.deepEqual(s.w,before)
 assert.equal(s.forecast,null)
 assert.deepEqual(lessonPlan(s),[])
 assert.equal(decideLesson(s,true),false)
})
test('Forecast, all production tiers and either decision reconcile to direct engine runs',()=>{
 for(const production of [0,25,50,75,100])for(const accept of [false,true]){
  const s=startLesson()
  const baseline=structuredClone(s.w),trial=structuredClone(s.w),actual=structuredClone(s.w)
  s.phase='simulate'
  s.levels={price:50,production}
  assert.ok(simulateLesson(s))
  for(const copy of [trial,...(accept?[actual]:[])]){
   act(copy,'enterprise',{key:'price',value:9-9*.06/2,firm:0})
   act(copy,'enterprise',{key:'production',value:1.1-.2*production/100,firm:0})
  }
  s.phase='decide'
  assert.ok(decideLesson(s,accept))
  if(!accept)assert.deepEqual(s.w,actual)
  assert.equal(decideLesson(s,!accept),false)
  baseline.seed=trial.seed=2026
  baseline.eventRate=trial.eventRate=0
  for(let i=1;i<=15;i++){
   for(const w of [baseline,trial,actual])step(w)
   assert.ok(lessonDay(s))
   if(i===5||i===10){
    assert.equal(s.phase,i===5?'checkStock':'checkWages')
    assert.equal(lessonDay(s),false)
    s.phase='run'
   }
  }
  assert.equal(s.phase,'recap')
  assert.equal(lessonDay(s),false)
  assert.ok(s.w.active.length)
  assert.equal(ranking(s.w,'tutorial'),null)
  for(const r of lessonResults(s)){
   const k=r.key==='firmCash'?'cash':r.key
   for(const [field,state] of [['base',baseline],['trial',trial],['actual',actual]]){
    assert.ok(Math.abs(r[field]-state.firms[0][k])<1e-6)
   }
   assert.equal(r.change,r.actual-r.initial)
   assert.equal(r.error,r.actual-(accept?r.trial:r.base))
  }
 }
})

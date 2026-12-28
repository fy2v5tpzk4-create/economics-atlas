import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,step,applyPlan,act} from '../engine.js'
import {advise,compose,briefing,conflicts} from '../advisor.js'
import {ranking} from '../runtime.js'
import {createAtlasServer} from '../server.js'

const roles=['government','enterprise','consumer']
const full=rows=>compose(rows,Object.fromEntries(rows.map(r=>[r.key,100])))
test('All three advisors use the active world, show bilingual tradeoffs and never act while drafting',()=>{
 const w=createWorld({mode:'linked',difficulty:'easy'})
 for(let i=0;i<40;i++)step(w)
 const before=structuredClone(w)
 for(const role of roles){
  const rows=advise(w,role)
  assert.ok(rows.length>=2)
  assert.equal(new Set(rows.map(r=>r.key)).size,rows.length)
  for(const r of rows){
   assert.ok(r.why&&r.effect&&r.risk&&r.delay>0&&r.delta!==0)
   assert.notEqual(r.why,advise(w,role,'en').find(a=>a.key===r.key).why)
   if(!r.discrete)for(const p of [0,25,50,75,100]){
    const actions=compose(rows,{[r.key]:p})
    if(!p)assert.deepEqual(actions,[])
    else assert.ok(Math.abs(actions[0].value-(r.base+r.delta*p/100))<1e-10)
   }
  }
  conflicts(w,role,full(rows))
 }
 assert.deepEqual(w,before)
})
test('Stagflation, inventory buildup and a tight household budget change the plan',()=>{
 const w=createWorld({mode:'linked',difficulty:'easy'})
 const rate=()=>advise(w,'government').find(r=>r.key==='rate').delta
 assert.ok(rate()<0)
 w.stats.inflation=.13;w.stats.unemployment=.15
 assert.ok(rate()>0)
 assert.ok(conflicts(w,'government',full(advise(w,'government'))).length>=2)
 const f=w.firms[0]
 f.inventory=0
 const price=()=>advise(w,'enterprise').find(r=>r.key==='price').delta
 assert.ok(price()>0)
 f.inventory=100000
 assert.ok(price()<0)
 assert.ok(conflicts(w,'enterprise',full(advise(w,'enterprise'))).length)
 w.home.cash=1
 assert.ok(conflicts(w,'consumer',full(advise(w,'consumer'))).length)
})
test('Binary decisions reject fractions. Stale and unauthorized batches are atomic',()=>{
 const w=createWorld({mode:'linked'})
 act(w,'consumer',{key:'seek',value:0})
 const rows=advise(w,'consumer')
 assert.ok(rows.find(r=>r.key==='seek').discrete)
 for(const p of [25,50,75])assert.throws(()=>compose(rows,{seek:p}))
 const plan=compose(rows,{seek:100,saving:25})
 assert.equal(plan.length,2)
 const before=structuredClone(w)
 assert.equal(applyPlan(w,'consumer',[...plan,{key:'loan',value:100}]),false)
 assert.equal(applyPlan(w,'consumer',[plan[0],{...plan[1],base:0}]),false)
 assert.deepEqual(w,before)
 assert.ok(applyPlan(w,'consumer',plan))
 assert.equal(w.home.seek,1)
 const single=createWorld()
 assert.deepEqual(advise(single,'enterprise'),[])
 assert.equal(applyPlan(single,'consumer',plan),false)
})
test('Selections preserve the company, bypass no delays and never replace queued policies',()=>{
 const w=createWorld({mode:'linked',firms:[{good:1},{good:3}]})
 const other=structuredClone(w.firms[0])
 const plan=full(advise(w,'enterprise','en',1))
 assert.ok(plan.length&&plan.every(a=>a.firm===1))
 assert.ok(applyPlan(w,'enterprise',plan))
 assert.deepEqual(w.firms[0],other)
 const gov=advise(w,'government')
 const actions=compose(gov,{rate:50,incomeTax:25})
 assert.ok(applyPlan(w,'government',actions))
 assert.equal(w.gov.rate,.03)
 assert.equal(w.pending.length,2)
 assert.equal(applyPlan(w,'government',actions),false)
 assert.ok(!advise(w,'government').some(r=>['rate','incomeTax'].includes(r.key)))
 for(let i=0;i<7;i++)step(w)
 assert.equal(w.gov.rate,actions[0].value)
 assert.equal(w.gov.incomeTax,.12)
 for(let i=0;i<7;i++)step(w)
 assert.equal(w.gov.incomeTax,.1225)
})
test('Difficulty controls proactive details. Ranking identifies assistance without changing points',()=>{
 const w=createWorld({difficulty:'easy'})
 assert.match(briefing(w,'government','en'),/Risk/)
 w.config.difficulty='normal'
 assert.doesNotMatch(briefing(w,'government','en'),/Risk/)
 assert.equal(advise(w,'government').length,3)
 w.config.difficulty='hard'
 assert.equal(briefing(w,'government','en'),'')
 assert.ok(advise(w,'government').length)
 step(w)
 assert.equal(ranking(w,'a','adopted').assist,'adopted')
 assert.equal(ranking(w,'a','adopted').score,ranking(w,'a').score)
})
test('Room server verifies seat, whole plan and sequence before scheduling',async t=>{
 const server=createAtlasServer({automatic:false})
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const api=body=>fetch('http://127.0.0.1:'+server.address().port+'/api/coop',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
 const role='government'
 const {room,token,world}=await (await api({op:'create',role,difficulty:'normal'})).json()
 const items=full(advise(world,role))
 const b={op:'plan',role,room,token,items,seq:1}
 assert.equal((await api({...b,items:[...items,{key:'hours',base:8,value:10}]})).status,422)
 const res=await api(b)
 assert.equal(res.status,200)
 assert.equal((await res.json()).world.pending.length,items.length)
 assert.equal((await api(b)).status,409)
})

import {project} from '../advisor.js'
test('Paired 15-day projections use isolated engine copies and preserve pending policies and live RNG',()=>{
 const w=createWorld({mode:'linked',difficulty:'easy',seed:99,eventRate:1})
 for(let i=0;i<10;i++)step(w)
 const saved=structuredClone(w)
 for(const role of roles){
  const items=full(advise(w,role))
  const result=project(w,role,items)
  assert.equal(result.days,15)
  assert.equal(result.rows.length,3)
  assert.ok(result.rows.every(r=>Number.isFinite(r.base)&&Number.isFinite(r.trial)))
  assert.deepEqual(result,project(w,role,items))
  const manual=structuredClone(w)
  manual.seed=2026;manual.eventRate=0
  for(const item of items)assert.ok(act(manual,role,item))
  for(let d=0;d<15;d++)step(manual)
  assert.equal(result.rows[0].trial,manual.stats[result.rows[0].key])
  assert.deepEqual(w,saved)
 }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {goods,industries,events,scenarios,tasks,advanceTasks,renderTasks} from '../content.js'
import {createWorld,step} from '../engine.js'

test('Bilingual catalog and references',()=>{
 for(const [list,n] of [[goods,30],[industries,15],[events,50],[scenarios,20],[tasks,150]]){
  for(const lang of ['zh','en'])assert.equal(new Set(list.map(t=>t[lang])).size,n)
 }
 assert.equal(new Set(tasks.map(t=>JSON.stringify(t.rules))).size,150)
 assert.equal(new Set(goods.map(g=>g.industry)).size,15)
 for(const g of goods)assert.ok(industries[g.industry] && goods[g.input] && g.price>0 && g.elasticity>0)
 for(const e of events)assert.ok((e.target===-1||goods[e.target])&&e.duration>0&&e.multiplier!==1)
})
test('Every scenario applies its own shock; normal effects expire',()=>{
 for(const [scenario,s] of scenarios.entries()){
  const w=createWorld({mode:'scenario',scenario,events:false})
  assert.equal(w.active[0].index,s.event)
  step(w)
  assert.equal(w.active[0].remaining,events[s.event].duration-1)
 }
 const w=createWorld({mode:'sandbox',events:false})
 w.active=[{index:0,remaining:1}]
 step(w)
 step(w)
 assert.deepEqual(w.active,[])
})
test('Check at 30-day intervals and only award an eligible recovery once',()=>{
 const w=createWorld({mode:'scenario',scenario:0})
 Object.assign(w.stats,{inflation:.02,unemployment:.06})
 for(w.day=1;w.day<90;w.day++)advanceTasks(w)
 assert.equal(w.achievements['0-0'],undefined)
 advanceTasks(w)
 w.day=120
 advanceTasks(w)
 assert.equal(w.achievements['0-0'],90)
 assert.equal(w.achievements['0-7'],undefined)
})
test('Checklist can render every chapter and locale',()=>{
 for(const lang of ['zh','en']){
  const select={},grid={}
  renderTasks({querySelector:k=>k==='select'?select:grid},lang,createWorld())
  for(let i=0;i<6;i++){
   select.value=i
   select.onchange()
   assert.ok(grid.innerHTML.includes(tasks.find(t=>t.chapter===i)[lang]))
  }
 }
})

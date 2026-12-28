import test from 'node:test'
import assert from 'node:assert/strict'
import {initialDiagram,solve,diagramSVG} from '../diagram.js'
import {comparePolicies,csvCell,marketMeasures} from '../classroom.js'
import {handover} from '../perspective.js'
import {act,step} from '../engine.js'
import {encode,decode} from '../runtime.js'
import {sheets} from '../worksheets.js'

test('All 39,204 control, shift and lock settings respect the current clearing price',()=>{
 let cases=0
 for(const curve of ['D','S'])for(let shift=-60;shift<=60;shift++){
  for(const rule of ['ceiling','floor'])for(let limit=60;limit<=140;limit++){
   const r=solve({...initialDiagram(),curve,shift,rule,limit})
   const eq=100+(curve==='D'?shift:-shift)/2
   assert.equal(r.p,eq)
   assert.equal(r.q,100+shift/2)
   assert.equal(r.shortage,rule==='ceiling'?Math.max(0,2*(eq-limit)):0)
   assert.equal(r.surplus,rule==='floor'?Math.max(0,2*(limit-eq)):0)
   assert.equal(r.price,rule==='ceiling'?Math.min(limit,eq):Math.max(limit,eq))
   assert.equal(r.traded,r.q-Math.abs(eq-r.price))
   assert.ok(r.demand>=0&&r.supply>=0)
   cases++
  }
 }
 assert.equal(cases,39204)
})
test('Moving along leaves both curves fixed. Shifting leaves the other curve fixed',()=>{
 for(const curve of ['D','S']){
  const s={...initialDiagram(),curve,mode:'along',point:120}
  const r=solve(s)
  assert.deepEqual([r.d,r.u,r.p,r.q,r.pointQ],[0,0,100,100,curve==='D'?80:120])
  assert.match(diagramSVG(s,'en','sample'),/A \(100, 100\) → B/)
  s.mode='shift';s.shift=40
  const shifted=solve(s)
  assert.deepEqual([shifted.q,shifted.p],[120,curve==='D'?120:80])
  assert.equal(curve==='D'?shifted.u:shifted.d,0)
  assert.match(diagramSVG(s,'zh','样本'),/E₁/)
 }
})
test('Independent replays from one serialized government save match every classroom cell',()=>{
 const raw=encode(handover()),w=decode(raw)
 const forecast=comparePolicies(w)
 assert.deepEqual([forecast.from,forecast.to],[31,45])
 for(const [key,value] of [['incomeTax',.13],['hold',null],['salesTax',.04]]){
  const replay=decode(raw)
  replay.seed=2026;replay.eventRate=0
  if(value)assert.ok(act(replay,'government',{key,value}))
  for(let i=0;i<15;i++)step(replay)
  assert.equal(replay.day,45)
  const m=marketMeasures(replay)
  assert.deepEqual(forecast[key],m)
  assert.equal(m.quantity,replay.market[0].sold)
  assert.equal(m.price,replay.market[0].price)
  const bread=replay.trades.filter(t=>t.good===0&&t.to==='home')
  assert.equal(m.units,bread.reduce((n,t)=>n+t.units,0))
  assert.ok(Math.abs(m.units*m.paid-bread.reduce((n,t)=>n+t.amount*(1+replay.gov.salesTax),0))<1e-8)
  assert.equal(m.profit,replay.firms[0].profit)
  assert.equal(m.balance,replay.stats.tax-replay.stats.spending)
 }
 assert.ok(forecast.salesTax.quantity>forecast.hold.quantity&&forecast.salesTax.balance<forecast.hold.balance)
 assert.ok(forecast.incomeTax.quantity<forecast.hold.quantity&&forecast.incomeTax.balance>forecast.hold.balance)
 const original=structuredClone(forecast)
 forecast.salesTax.quantity=0
 assert.deepEqual(forecast.incomeTax,original.incomeTax)
 assert.deepEqual(forecast.hold,original.hold)
 assert.deepEqual(comparePolicies(w),original)
 assert.equal(encode(w),raw)
})
test('Both blank papers exclude the worked plots and commentary',()=>{
 for(const lang of ['zh','en']){
  const prompt=sheets(lang)
  assert.equal(prompt.match(/<svg /g).length,3)
  assert.equal(prompt.match(/<li>/g).length,9)
  assert.doesNotMatch(prompt,/ea-example|<circle|stroke-dasharray|E₁/)
  assert.equal(prompt.match(/<article /g).length,3)
  assert.doesNotMatch(prompt,/solutionGraph|<script|<image|<foreignObject/)
 }
})
test('CSV exports numbers and escapes quotes, line breaks and formula starts in free text',()=>{
 assert.equal(csvCell(-3),'-3')
 assert.equal(csvCell('a,"b"\nc'),'"a,""b""\nc"')
 for(const v of [' =3+2','+4','-1','@sum','\tfoo'])assert.equal(csvCell(v),'"\''+v+'"')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {step,act,createWorld} from '../engine.js'
import {decode,encode,ranking} from '../runtime.js'
import {handover,compare,options,confirmChoice,observe,outcomes} from '../perspective.js'

const round=v=>Math.round(v*100)/100
const moves={hold:null,salesTax:.04,incomeTax:.13}
const advance=(w,n)=>{for(let i=0;i<n;i++)step(w)}

test('Handoff uses the first market and a real price order. Both private roles go to AI',()=>{
 const original=createWorld({mode:'single',difficulty:'easy',role:'enterprise',seed:123})
 advance(original,29)
 const w=handover(),j=w.perspective
 assert.deepEqual(w,handover())
 assert.equal(j.before.price,original.firms[0].price)
 assert.equal(j.before.profit,original.stats.profit)
 assert.ok(act(original,'enterprise',{firm:0,key:'price',value:8.16}))
 step(original)
 for(const k of ['firms','market','home','gov','history','seed','trades','pending'])assert.deepEqual(w[k],original[k])
 assert.equal(j.opening.profit,original.stats.profit)
 assert.equal(j.opening.balance,original.stats.tax-original.stats.spending)
 assert.equal(round(j.opening.expenses),round(original.home.expenses))
 assert.equal(w.config.role,'government')
 assert.deepEqual(w.ai,['enterprise','consumer'])
 assert.equal(act(w,'enterprise',{firm:0,key:'price',value:9}),false)
 assert.equal(act(w,'consumer',{key:'hours',value:6}),false)
 assert.equal(ranking(w,'run'),null)
 assert.ok(ranking(original,'run'))
})

test('All options reproduce the shared advisor projection, discarding it leaves every field untouched',()=>{
 const w=handover(),before=structuredClone(w)
 const f=compare(w)
 assert.deepEqual(f,compare(w))
 assert.deepEqual([f.from,f.to],[31,45])
 for(const lang of ['en','zh']){
  assert.deepEqual(options(w,lang).map(a=>[a.key,a.target,a.delay]),[['salesTax',.04,14],['incomeTax',.13,14]])
  assert.ok(options(w,lang).every(a=>a.effect&&a.risk))
 }
 for(const [key,value] of Object.entries(moves)){
  const trial=structuredClone(before)
  trial.seed=2026
  trial.eventRate=0
  if(value)assert.ok(act(trial,'government',{key,value}))
  advance(trial,15)
  assert.deepEqual(f[key],outcomes(trial))
 }
 assert.equal(confirmChoice(w,'salesTax',null),false)
 assert.equal(confirmChoice(w,'other',f),false)
 assert.equal(observe(w),false)
 assert.deepEqual(w,before)
})

test('Actual day 45 settlements show a fiscal trade-off, including resume and AI changes',()=>{
 const results={}
 for(const [key,value] of Object.entries(moves)){
  const w=handover(),reference=structuredClone(w),f=compare(w)
  assert.ok(confirmChoice(w,key,f))
  assert.equal(confirmChoice(w,'hold',f),false)
  assert.equal(w.day,30)
  assert.deepEqual(w.pending,value?[{key,value,day:44}]:[])
  if(value)assert.ok(act(reference,'government',{key,value}))
  advance(reference,15)
  for(let i=1;i<=13;i++)assert.ok(observe(w))
  assert.equal(w.gov.salesTax,.05)
  assert.equal(w.gov.incomeTax,.12)
  const resumed=decode(encode(w))
  assert.ok(observe(resumed))
  if(value)assert.equal(resumed.gov[key],value)
  assert.ok(observe(resumed))
  assert.equal(observe(resumed),false)
  const {perspective:j,...rest}=resumed
  delete reference.perspective
  assert.deepEqual(rest,reference)
  assert.equal(j.closing.day,45)
  assert.equal(j.closing.expenses,outcomes(reference).expenses)
  assert.equal(j.closing.profit,reference.stats.profit)
  assert.equal(j.closing.balance,reference.stats.tax-reference.stats.spending)
  assert.deepEqual(j.decision.forecast,f)
  assert.equal(ranking(resumed,'test'),null)
  for(const actor of ['enterprise','consumer'])assert.ok(j.changes.some(c=>c.changes.some(a=>a.actor===actor)))
  assert.equal(j.changes.some(c=>c.day===44&&c.changes.some(a=>a.actor==='government'&&a.key===key)),!!value)
  results[key]=j.closing
 }
 const {salesTax,hold,incomeTax}=results
 assert.ok(salesTax.profit>hold.profit&&salesTax.balance<hold.balance)
 assert.ok(incomeTax.profit<hold.profit&&incomeTax.balance>hold.balance&&incomeTax.expenses<hold.expenses)
 assert.deepEqual(Object.values(results).map(r=>[r.profit,r.expenses,r.balance].map(round)),
  [[797.67,71.42,-77866.80],[849.20,71.42,-83196.89],[752.14,70.63,-72572.14]])
})

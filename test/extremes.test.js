import test from 'node:test'
import assert from 'node:assert/strict'
import {act,createWorld,step} from '../engine.js'
import {goods} from '../content.js'
import {policies,firmActions} from '../bounds.js'
const all=value=>goods.map(()=>value)
const roles=['government','enterprise','consumer']
test('Zero competitor capacity cannot create output, inventory, wages or credit',()=>{
 const w=createWorld({mode:'sandbox',capacity:all(0),trade:0,events:false})
 w.ai=roles
 for(let i=0;i<90;i++){
  step(w)
  for(const f of w.firms.filter(f=>!f.player)){
   for(const key of ['cash','debt','capacity','inventory','inputs','employees','output','revenue'])assert.equal(f[key],0,key)
  }
 }
})
test('AI takeover reverses inherited shutdown and adjusts policy, costs and spending',()=>{
 const w=createWorld({mode:'coop',difficulty:'easy',events:false})
 for(const key of ['production','procurement','hiring'])assert.ok(act(w,'enterprise',{key,firm:0,value:0}))
 for(const key of ['food','housing','health','transport'])assert.ok(act(w,'consumer',{key,value:0}))
 for(let i=0;i<15;i++)step(w)
 const f=w.firms[0]
 assert.equal(f.output,0)
 assert.equal(w.home.needs,0)
 w.ai=roles
 const before=structuredClone(w)
 for(let i=0;i<40;i++)step(w)
 assert.equal(w.day,55)
 for(const key of ['production','procurement','hiring','output','employees'])assert.ok(f[key]>0,key)
 for(const key of ['price','wage'])assert.notEqual(f[key],before.firms[0][key])
 for(const key of ['incomeTax','rate'])assert.notEqual(w.gov[key],before.gov[key])
 for(const key of ['saving','food','housing','transport','health','needs'])assert.notEqual(w.home[key],before.home[key])
 for(const role of roles)assert.ok(w.logs.some(l=>l.role===role))
})
for(const high of [0,1])test('One year at '+(high?'upper':'lower')+' editor limits with daily shocks',()=>{
 const w=createWorld({mode:'sandbox',seed:812,population:high?1e6:500,wealth:high?1e6:0,debt:1e12,
 policies:Object.fromEntries(Object.entries(policies).map(([k,v])=>[k,v[high]])),
 prices:all(high?1000:.1),capacity:all(high?5:0),resources:all(high?5:0),trade:high?5:0,eventRate:1})
 w.ai=roles
 const stock=()=>[w.gov,w.public,w.bank,w.foreign,w.home,...w.firms].reduce((s,a)=>s+a.cash,0)
 const initial=stock()
 for(let i=1;i<=365;i++){
  step(w)
  assert.equal(w.day,i)
  assert.ok(Object.values(w.stats).every(Number.isFinite))
  for(const f of w.firms){
   assert.ok(f.hiring<=firmActions.hiring[1])
   assert.ok(f.inventory>=0&&f.inputs>=0&&f.cash>=0&&f.debt>=0)
  }
  const tax=w.flows.filter(x=>x.to==='gov'&&x.key==='tax').reduce((n,x)=>n+x.amount,0)
  assert.ok(Math.abs(tax-w.stats.tax)<.01)
  assert.ok(Math.abs(stock()-initial-w.created+w.destroyed)<Math.max(.01,initial*1e-12))
 }
})

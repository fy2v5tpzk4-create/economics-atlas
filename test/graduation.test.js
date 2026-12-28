import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,act,step} from '../engine.js'
import {goods} from '../content.js'
import {encode,decode} from '../runtime.js'
import {advise,compose,project} from '../advisor.js'
import {makeReport} from '../reports.js'
import {opening,reconcile} from './ledger.js'
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)
const roles=['government','enterprise','consumer']
function settle(w,edit){
 const start=opening(w)
 edit?.(w)
 step(w)
 return reconcile(start,w)
}

test('Daily stock-flow closure, including between-tick actions, default, credit, bonds and tax changes',()=>{
 let w=createWorld({mode:'sandbox',seed:42,eventRate:.12,policies:{bonds:2},
  firms:[{good:0,price:135},{good:5,cash:20},{good:6}]})
 const order=(role,key,value,firm=0)=>assert.ok(act(w,role,{key,value,firm}))
 for(let d=0;d<750;d++){
  const result=settle(w,()=>{
   if(!d){
    order('enterprise','create',4)
    order('enterprise','loan',30000)
    order('consumer','loan',1000)
   }
   if(d===20){order('consumer','loan',-50);order('government','bonds',-3)}
   if(d===42){order('government','salesTax',.19);order('government','tariff',.35)}
   if(d===125)w.ai=roles
  })
  if(!d)assert.ok(result.capAdjustment>0)
  if(d===35)assert.ok(w.gov.debt<1000000+33*20000)
  if(d===365)w=decode(encode(w))
 }
 assert.equal(w.day,750)
 assert.ok(w.created>0&&w.destroyed>0)
})
test('Each role and all three in linked play reconcile to paid transactions and trailing goals',()=>{
 for(const role of [...roles,'all']){
  const w=createWorld({role,mode:role==='all'?'linked':'single',difficulty:'easy',events:false})
  assert.deepEqual(w.ai,role==='all'?[]:roles.filter(r=>r!==role))
  for(const r of roles)assert.equal(advise(w,r).length>0,!w.ai.includes(r))
  for(let i=0;i<32;i++)settle(w)
  const changes=[w.gov.rate!==.03,w.firms[0].price!==8,w.home.saving!==.05]
  for(const [i,r] of roles.entries()){
   assert.equal(changes[i],w.ai.includes(r))
   assert.equal(w.logs.some(l=>l.role===r&&(r!=='enterprise'||l.en.startsWith('Group AI '))),w.ai.includes(r))
  }
  assert.ok(w.logs.some(l=>l.en.startsWith('Rival ')))
  for(const [i,k] of ['tax','profit','saving'].entries()){
   const avg=w.history.slice(-30).reduce((v,row)=>v+row[k],0)/30
   near(w.ratios[i],avg/w.targets[i])
  }
 }
})
test('Deliberate double counts and unmatched money fail independent reconciliation',()=>{
 const w=createWorld({mode:'sandbox',events:false})
 const b=opening(w)
 step(w)
 const result=reconcile(b,w)
 const marketing=w.flows.filter(f=>f.key==='marketing').reduce((n,x)=>n+x.amount,0)
 assert.ok(marketing>0)
 near(w.stats.gdp,result.expenditure)
 for(const change of [x=>x.stats.gdp+=marketing,x=>x.stats.tax+=1,x=>x.public.cash++,
  x=>x.home.debt++,x=>x.trades.push(x.trades[0]),x=>x.firms[0].inventory++,x=>x.stats.profit++,x=>x.stats.saving++]){
  const bad=structuredClone(w)
  change(bad)
  assert.throws(()=>reconcile(b,bad),/Day 1/)
 }
})
test('Pure marketing has no capital output. Tight funds ration services and spending cannot mint cash',()=>{
 for(const cash of [6000,180000]){
  const w=createWorld({mode:'sandbox',events:false,firms:[{cash,marketing:30,expansion:0,research:0,automation:0}]})
  settle(w)
  const rows=w.flows.filter(x=>x.from==='firm0')
  assert.ok(!rows.some(x=>x.key==='investment'))
  const amount=rows.find(x=>x.key==='marketing').amount
  near(amount,Math.min(30*w.firms[0].employees,cash-100*w.firms[0].employees))
 }
})
test('Own-price elasticity for two unrestricted household goods, and rationing at zero supply',()=>{
 const qty=(i,price,none=false)=>{
  const w=createWorld({mode:'sandbox',events:false,trade:0,prices:{[i]:price},capacity:{[i]:none?0:1},firms:[{good:1}]})
  for(const k of ['food','leisure','education','housing','health','transport'])
   assert.ok(act(w,'consumer',{key:k,value:['food','leisure'].includes(k)?3:0}))
  settle(w)
  return w.trades.filter(t=>t.to==='home'&&t.good===i).reduce((v,t)=>v+t.units,0)
 }
 for(const i of [0,4]){
  const {price,elasticity}=goods[i]
  near(qty(i,price*2)/qty(i,price),2**-elasticity)
  near(qty(i,price,true),0)
 }
})
test('Five levels for each advisor and both languages never authorize a live change',()=>{
 const w=createWorld({mode:'linked',difficulty:'easy',events:false})
 const before=encode(w)
 for(const lang of ['zh','en'])for(const role of roles){
  const rows=advise(w,role,lang)
  for(const a of rows)assert.ok(a.risk&&a.effect&&a.why&&a.delay>0)
  const r=rows.find(x=>!x.discrete)
  for(const p of [0,25,50,75,100]){
   const plan=compose(rows,{[r.key]:p})
   const trial=project(w,role,plan)
   if(p){assert.equal(trial.days,15);near(plan[0].value,r.base+r.delta*p/100)}
   else assert.equal(trial,null)
   assert.equal(encode(w),before)
  }
 }
 for(let i=0;i<35;i++)step(w)
 assert.deepEqual(w.ai,[])
 assert.deepEqual(w.pending,[])
 assert.equal(w.gov.rate,.03)
 assert.equal(w.firms[0].price,goods[0].price)
 assert.equal(w.home.saving,.05)
})
test('Earlier statistics stay frozen at the accounting boundary on old saves',()=>{
 const w=createWorld({mode:'sandbox'})
 for(let i=0;i<5;i++)step(w)
 delete w.capitalOnlyFrom
 const old=structuredClone(w.history)
 const resumed=decode(encode(w))
 settle(resumed);settle(resumed)
 assert.deepEqual(resumed.history.slice(0,5),old)
 assert.equal(resumed.capitalOnlyFrom,6)
 assert.match(JSON.stringify(makeReport(resumed,'en')),/From day 6 GDP/)
})
test('Closed firms stop producing and cannot borrow. Their liabilities remain on the books',()=>{
 const w=createWorld({mode:'sandbox',events:false,firms:[{cash:0,hiring:0}]})
 for(let i=0;i<31;i++)settle(w)
 assert.ok(w.firms[0].bankrupt)
 assert.equal(act(w,'enterprise',{firm:0,key:'loan',value:100}),false)
 assert.equal(w.firms[0].output,0)
})
test('Monetary settings alter credit capacity after seven days without creating a loan',()=>{
 for(const key of ['credit','money']){
  const w=createWorld({mode:'sandbox',events:false})
  assert.ok(act(w,'government',{key,value:.5}))
  const ceiling=()=>{
   const copy=structuredClone(w)
   assert.ok(act(copy,'consumer',{key:'loan',value:1e6}))
   return copy.home.debt
  }
  for(let i=1;i<=7;i++){
   settle(w)
   near(w.home.debt,0)
   near(ceiling(),i<7?3000:1500)
  }
  settle(w,()=>assert.ok(act(w,'consumer',{key:'loan',value:2000})))
  const interest=w.flows.find(x=>x.from==='home'&&x.key==='interest')
  near(interest.amount,1500*(w.gov.rate+.025)/365)
  near(w.home.debt,1500*(1-1/730))
 }
})
test('Corporate tax is levied after costs and carbon on positive income, not on losses or principal',()=>{
 const w=createWorld({mode:'sandbox',events:false,firms:[{good:0,price:7},{good:0,price:500}]})
 settle(w,()=>assert.ok(act(w,'enterprise',{firm:0,key:'loan',value:50000})))
 const [gain,loss]=w.firms
 assert.ok(gain.profit>0&&loss.profit<0)
 for(const f of [gain,loss]){
  const carbon=w.gov.carbonTax*f.revenue
  const taxable=f.revenue+f.subsidy-f.cost-carbon
  near(f.tax,carbon+Math.max(0,taxable)*w.gov.corporateTax)
 }
})

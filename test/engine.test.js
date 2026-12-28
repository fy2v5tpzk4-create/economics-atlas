import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,act,step} from '../engine.js'
import {goods,events} from '../content.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<.00001, a+' != '+b)
const days=(w,n)=>{for(let i=0;i<n;i++)step(w)}
const balances=w=>Object.fromEntries(['gov','home','public','bank','foreign'].map(k=>[k,w[k].cash]).concat(w.firms.map(f=>['firm'+f.id,f.cash])))
const total=w=>Object.values(balances(w)).reduce((a,b)=>a+b,0)
test('Ledger balances, loan principal, physical stocks and net income',()=>{
  const w=createWorld({mode:'linked'})
  const expected=balances(w), money=total(w)
  assert.ok(act(w,'consumer',{key:'loan',value:1000}))
  assert.ok(act(w,'enterprise',{firm:0,key:'create',value:2}))
  expected['firm'+(goods.length+1)]=0
  assert.ok(act(w,'enterprise',{firm:0,key:'loan',value:5000}))
  const prior=w.firms.map(f=>f.inventory)
  const debt=w.gov.debt
  step(w)
  let tax=0,spending=0,foreignSales=0,purchases=0
  for(const {from,to,amount,key} of w.flows){
    if(from!=='mint')expected[from]-=amount
    if(to!=='mint')expected[to]+=amount
    if(to==='gov')tax+=amount
    if(from==='gov')spending+=amount
    if(from==='foreign')foreignSales+=amount
    if(to==='foreign')purchases+=amount
    assert.ok(amount>0)
  }
  for(const [k,v] of Object.entries(balances(w)))near(v,expected[k])
  near(total(w),money+6000-6000/730)
  near(tax,w.stats.tax)
  near(spending,w.stats.spending)
  near(debt,w.stats.debt)
  near(w.stats.exports,foreignSales)
  near(w.stats.imports,purchases)
  near(w.stats.saving,w.home.income-w.home.expenses)
  for(const f of w.firms){
    near(f.inventory,prior[f.id]+f.output-f.sold)
    near(f.revenue,f.price*f.sold)
    near(f.profit,f.revenue+f.subsidy-f.cost-f.tax)
  }
  for(const [i,m] of w.market.entries())near(m.sold,m.imports+w.firms.filter(f=>f.good===i).reduce((v,f)=>v+f.sold,0))
  // Factory output less inputs, plus purchased capital services and product taxes.
  const output=w.firms.reduce((v,f)=>v+f.output*(f.price-.12*goods[f.good].price),0)
  const services=w.flows.filter(f=>f.key==='investment'&&f.to==='public').reduce((v,f)=>v+f.amount,0)
  near(services,w.stats.investment)
  assert.ok(w.flows.some(f=>f.key==='marketing'))
  assert.ok(w.flows.some(f=>f.key==='equity'&&f.amount===50000))
  const indirect=(w.home.expenses-1000*.055/365+w.flows.filter(f=>f.from==='public'&&f.to!=='gov').reduce((v,f)=>v+f.amount*(f.to==='foreign'?1.05:1),0)*1.05)*.05/1.05
  near(w.stats.gdp,output+services+indirect+(purchases-w.flows.filter(f=>f.from==='gov'&&f.to==='foreign').reduce((v,f)=>v+f.amount,0))*.05)
})
test('Role isolation and replacement of pending policy decisions',()=>{
  for(const role of ['government','enterprise','consumer']){
    const w=createWorld({role})
    for(const [r,key,value] of [['government','rate',.2],['enterprise','wage',110],['consumer','hours',9]])
      assert.equal(act(w,r,{key,value,firm:0}),r===role)
  }
  const w=createWorld({mode:'linked'})
  assert.equal(act(w,'enterprise',{key:'price',value:5,firm:1}),false)
  assert.equal(act(w,'consumer',{key:'hours',value:Infinity}),false)
  for(const value of [.17,.22])act(w,'government',{key:'incomeTax',value})
  act(w,'government',{key:'rate',value:.07})
  days(w,6);near(w.gov.rate,.03)
  step(w);near(w.gov.rate,.07)
  days(w,6);near(w.gov.incomeTax,.12)
  step(w);near(w.gov.incomeTax,.22)
})
test('Survival thresholds, recovery and full 30 elapsed days',()=>{
  for(const [difficulty,needed] of [['hard',1],['normal',2],['easy',3]]){
    for(let count=0;count<4;count++){
      const targets=[1,1,1].map((v,i)=>i<count?1e9:v)
      const w=createWorld({mode:'linked',difficulty,targets})
      // Use no payroll or operating expenses on day one while selling opening inventory.
      act(w,'enterprise',{key:'hiring',firm:0,value:0})
      step(w)
      assert.equal(w.crisis,count>=needed?30:0)
    }
  }
  const w=createWorld({mode:'linked',targets:[1e9,1e9,1e9]})
  days(w,30);assert.equal(w.crisis,1)
  const recovered=structuredClone(w)
  recovered.targets=[1,1,1]
  step(recovered);assert.equal(recovered.crisis,0);assert.ok(!recovered.over)
  days(w,5);assert.ok(w.over);assert.equal(w.day,31)
})
test('Forced shocks expire, all scenarios run and replay across JSON boundary',()=>{
  for(let scenario=0;scenario<20;scenario++){
    const w=createWorld({mode:'scenario',scenario,events:false})
    assert.equal(w.active[0].index,scenario)
    days(w,10)
    const other=JSON.parse(JSON.stringify(w))
    days(w,3);days(other,3)
    assert.deepEqual(w,other)
  }
  const w=createWorld({mode:'sandbox',events:false,initialEvents:[1]})
  days(w,events[1].duration+1)
  assert.equal(w.active.length,0)
})
test('Autonomous decade with shocks, calendar summaries, balanced stocks',()=>{
  const w=createWorld({mode:'sandbox',seed:42,targets:[1e9,1e9,1e9]})
  w.ai=['government','enterprise','consumer']
  const initial=total(w)
  for(let i=0;i<3652;i++){
    step(w)
    assert.ok(Object.values(w.stats).every(Number.isFinite))
    assert.ok(Object.values(balances(w)).every(x=>x>=0))
    assert.ok(w.firms.every(f=>f.inputs>=0&&f.inventory>=0))
    assert.ok(Math.abs(total(w)-initial-w.created+w.destroyed)<.01)
  }
  assert.equal(w.day,3652)
  assert.equal(w.years.length,10)
  assert.equal(w.quarters.length,40)
  assert.equal(w.months.length,120)
  assert.ok(w.stats.gdp>0&&w.stats.unemployment<.5)
  for(const role of w.ai)assert.ok(w.logs.some(x=>x.role===role))
})
test('Normal seed 123 does not force early losses for any single role',()=>{
  for(const role of ['government','enterprise','consumer']){
    const w=createWorld({role,seed:123})
    days(w,365)
    assert.equal(w.day,365)
    assert.ok(!w.over)
  }
})
test('Limits prevent extreme fiscal, pay and deprivation scores',()=>{
  const w=createWorld({mode:'sandbox',policies:{minimumWage:30,incomeTax:.7}})
  act(w,'enterprise',{firm:0,key:'wage',value:30})
  act(w,'consumer',{key:'food',value:0})
  step(w)
  assert.ok(w.ratios.every(r=>r<=0))
})

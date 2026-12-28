import test from 'node:test'
import assert from 'node:assert/strict'
import {createWorld,step,act} from '../engine.js'
import {goods,events} from '../content.js'
import {activities} from '../learning.js'
import {policies} from '../bounds.js'

test('Independent calculations from the 60 exercise prompts',()=>{
 const ref=[
  80-60,(80-4*5)/10,2*Math.log(2),30/3-30/5,(90-10)/2,
  (1-1/4)*100,10/6,-.2*50/30,2*10/70,20*20/2,
  30*10/2,30-8-8,25-(40-25),6*8/8,(100-20)/2,
  10*(20+20),30*(2-Math.sqrt(3)),20*15-100-100-40,100/25,50-(50-6)/2,
  (16-4)/2,40**2+3*20**2,4**1.5,21-30/5,100*1.05**2,
  100*(1.08/1.05-1),60/.2,75*4/50,4*(8-5),10/.2,
  20/.25,32/.4,80+20+30+10-25,180/1.2,100-80/2,
  -30/120*100,200*.98**3,100*(1.06/1.04-1),.3*140+.7*110,100*10/100,
  3-.5*(7-5),17/80*100,40-120*.25,60*1.05/1.02,100*(1-.8**2),
  10*(3-2),5*(60-2*15),12*(5-4),120/150*100,50-60+8-3,
  2*80-150,(90-70)/2,4*25-2*50,20*50,15-5-.1*(31**2-30**2),
  40-20,30*.2,100-80,100*(220/200-1),60/2-10
 ]
 assert.equal(ref.length,activities.length)
 ref.forEach((v,i)=>assert.ok(Math.abs(v-activities[i].n)<.00501,'Exercise '+(i+1)))
})
test('Sandbox crisis rehearsal and every policy delay',()=>{
 const w=createWorld({mode:'sandbox',targets:[1e9,1e9,1e9],crisisDays:3})
 assert.equal(Object.keys(policies).length,20)
 for(const [key,[lo,hi,d]] of Object.entries(policies))assert.ok(act(w,'government',{key,value:d===lo?hi:lo}))
 for(let i=1;i<=14;i++){
 step(w)
 if(i===1)assert.equal(w.crisis,3)
 if(i===4)assert.equal(w.crisis,0)
 assert.equal(w.over,false)
 for(const [key,[lo,hi,d]] of Object.entries(policies))assert.equal(w.gov[key],i<(['money','credit','rate'].includes(key)?7:14)?d:d===lo?hi:lo)
 }
})
test('Each event changes real prices, quantities, costs, financing or employment',()=>{
 for(const [i,event] of events.entries()){
 const run=initialEvents=>{
 const w=createWorld({mode:'sandbox',initialEvents,events:false})
 if(event.shock==='credit')act(w,'consumer',{key:'loan',value:1e6})
 for(let d=0;d<4;d++)step(w)
 return [w.stats,w.market,w.home.debt,w.firms.map(f=>[f.cost,f.output])]
 }
 assert.notDeepEqual(run([]),run([i]),event.en)
 }
})
test('Physical ledger reconciles with transactions and fixed basket CPI',()=>{
 const w=createWorld()
 for(let i=0;i<40;i++)step(w)
 const basket=[18,24,10,8,10,4]
 let cost=0
 for(const [i,g] of goods.entries()){
 const trades=w.trades.filter(x=>x.good===i)
 const sold=trades.reduce((n,x)=>n+x.units,0)
 assert.ok(Math.abs(sold-w.market[i].sold)<1e-6)
 const price=sold?trades.reduce((n,x)=>n+x.amount,0)/sold:w.market[i].price
 cost+=price*1.05/g.price*basket[g.category]/goods.filter(x=>x.category===g.category).length
 }
 assert.ok(Math.abs(100*cost/74-w.stats.cpi)<1e-7)
})

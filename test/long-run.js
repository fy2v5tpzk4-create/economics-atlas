// Run from the repository root. Redirect stdout to retain JSON evidence.
import assert from 'node:assert/strict'
import {createWorld,step,act,delayFor} from '../engine.js'
import {goods,events} from '../content.js'
import {opening,reconcile} from './ledger.js'

const roles=['government','enterprise','consumer']
const stock=w=>[w.gov,w.public,w.home,w.bank,w.foreign,...w.firms].reduce((s,a)=>s+a.cash,0)
function run(w,days,windows,prepare){
 const startDay=w.day,initial=stock(w)-w.created+w.destroyed
 const ranges={},means=windows.map(([from,to])=>({from,to}))
 let worst=null,streak=0,longest=0
 let maxDrift=0,maxGDPGap=0,trades=0,flows=0,noBuffer=0
 for(let i=1;i<=days;i++){
  const b=opening(w)
  if(prepare)prepare(w)
  step(w)
  const a=reconcile(b,w)
  assert.equal(w.day,i+startDay)
  assert.ok(Object.values(w.stats).every(Number.isFinite))
  const {gdp,cpi,inflation,unemployment,tax,spending,exchange}=w.stats
  assert.ok(cpi>0&&unemployment>=0&&unemployment<=1&&exchange>=.25&&exchange<=4)
  assert.ok(w.firms.every(f=>f.tech>=1&&f.tech<=2&&f.price>=.1&&f.price<=1000))
  maxDrift=Math.max(maxDrift,Math.abs(stock(w)-initial-w.created+w.destroyed))
  maxGDPGap=Math.max(maxGDPGap,Math.abs(gdp-a.expenditure))
  trades+=w.trades.length;flows+=w.flows.length
  if(w.gov.cash<w.population)noBuffer++
  streak=unemployment>.5?streak+1:0
  longest=Math.max(longest,streak)
  if(!worst||unemployment>worst.rate){
   worst={day:w.day,rate:unemployment,events:w.active.map(a=>events[a.index].zh),belowHalfAfter:null}
  }else if(worst.belowHalfAfter===null&&unemployment<=.5)worst.belowHalfAfter=w.day-worst.day
  const gross=w.firms.reduce((v,f)=>v+goods[f.good].price*f.output,0)
  const steel=w.firms.reduce((v,f)=>v+(f.good===14?f.output:0),0)
  const row={gdp,gross,cpi,pi:100*inflation,u:100*unemployment,steel,tax,balance:tax-spending,
   interest:w.flows.reduce((v,f)=>v+(f.key==='interest'&&f.to==='bank'?f.amount:0),0),
   cash:w.gov.cash,debt:w.gov.debt,exchange,stock:stock(w)}
  for(const [key,value] of Object.entries(row)){
   assert.ok(Number.isFinite(value))
   const r=ranges[key]??=[value,value]
   r[0]=Math.min(r[0],value);r[1]=Math.max(r[1],value)
   for(const avg of means)if(w.day>=avg.from&&w.day<=avg.to)avg[key]=(avg[key]||0)+value/(avg.to-avg.from+1)
  }
 }
 assert.ok(maxDrift<.01&&maxGDPGap<.01)
 return {days,years:w.years.length,gdp:w.stats.gdp,unemployment:w.stats.unemployment,maxDrift,maxGDPGap,
  trades,flows,noBuffer,worst,longest,closed:w.firms.filter(f=>f.bankrupt).length,ranges,means}
}
const long=[],scenarios=[]
for(const seed of [1,42,123,12345]){
 const w=createWorld({mode:'sandbox',seed})
 w.ai=roles
 const result=run(w,18262,[[1,365],[17898,18262]])
 assert.equal(result.years,50)
 long.push({seed,...result})
}
const windows=[[1,30],[61,90],[336,365],[701,730]]
// Change one initial event. Switch off subsequent random shocks in both worlds.
for(const index of [null,12,2,11,1,16]){
 const w=createWorld({mode:'sandbox',seed:123,events:false,initialEvents:index==null?[]:[index]})
 w.ai=roles
 scenarios.push({kind:'shock',id:index,name:events[index]?.zh??'同期对照',duration:events[index]?.duration??0,...run(w,730,windows)})
}
// From the same settled day 30, private actors keep their AI. Treasury holds
// settings after each decision. Track both immediate effectiveness and feedback.
const base=createWorld({mode:'sandbox',seed:123,events:false})
base.ai=['enterprise','consumer']
for(let i=0;i<30;i++)step(base)
const snapshot=JSON.stringify(base),prior=new Map()
const policyWindows=[[31,36],[37,43],[44,60],[91,120],[366,395],[731,760]]
for(const [key,target] of [['hold'],['spending',8],['salesTax',.04],['rate',.08],['rate',.01]]){
 const w=JSON.parse(snapshot)
 const due=key==='hold'?null:w.day+delayFor('government',key)
 if(due)assert.ok(act(w,'government',{key,value:target}))
 const start=w.day
 const result=run(w,730,policyWindows,world=>{
  if(!due){if(world.day<=44)prior.set(world.day,world.stats);return}
  assert.equal(world.gov[key],world.day<due?base.gov[key]:target)
  if(world.day<due)assert.deepEqual(world.stats,prior.get(world.day))
  if(world.day===due)assert.notDeepEqual(world.stats,prior.get(world.day))
 })
 scenarios.push({kind:'policy',key,target,due,start,...result})
 assert.equal(JSON.stringify(base),snapshot)
}
const decisions=scenarios.filter(s=>s.kind==='policy')
for(const row of decisions.slice(1)){
 for(let i=0;i<row.means.length;i++)if(row.means[i].to<row.due)assert.deepEqual(row.means[i],decisions[0].means[i])
 assert.notDeepEqual(row.means[2],decisions[0].means[2])
}
for(const s of scenarios.slice(1,6))assert.notDeepEqual(s.means[0],scenarios[0].means[0])
console.log(JSON.stringify({long,scenarios},null,2))

import {act,applyPlan,step} from './engine.js'
import {recommendedWorld} from './first.js'
import {advise,compose,project} from './advisor.js'
import {policies,firmActions,householdActions} from './bounds.js'

const role='government'
const taxes=['salesTax','incomeTax']
export function outcomes(w){
 // Spending on actual household purchases, including VAT but excluding loan interest.
 const expenses=w.trades.filter(t=>t.to==='home').reduce((sum,t)=>sum+t.amount*(1+w.gov.salesTax),0)
 return {profit:w.firms[0].profit,expenses,balance:w.stats.tax-w.stats.spending}
}
function snapshot(w){
 const f=w.firms[0]
 return {day:w.day,price:f.price,market:w.market[0].price,sold:f.sold,employed:w.home.employed,...outcomes(w)}
}
export function handover(){
 // Replay a standard first game, not the player's mutable save. Take half of
 // the opening price recommendation after 29 ordinary settlements.
 const w=recommendedWorld()
 delete w.first
 w.config.tutorial=true
 const [price]=compose(advise(w,'enterprise','en',0),{price:50})
 for(let d=0;d<29;d++)step(w)
 const before=snapshot(w)
 if(!act(w,'enterprise',price))throw Error('Unavailable price change')
 step(w)
 w.config.role=role
 w.ai=['enterprise','consumer']
 w.perspective={before,opening:snapshot(w),decision:null,changes:[]}
 return w
}
export function options(w,lang){
 const advice=advise(w,role,lang)
 return taxes.map(key=>advice.find(a=>a.key===key))
}
export function compare(w,measure=outcomes){
 const j=w.perspective
 if(j.decision||w.day!==j.opening.day)return null
 const forecast={from:w.day+1,to:w.day+15}
 for(const r of options(w,'en')){
  const plan=compose([r],{[r.key]:100})
  const result=project(w,role,plan,false,measure)
  if(!result||result.days!==15||result.ended)return null
  const read=column=>Object.fromEntries(result.rows.map(row=>[row.key,row[column]]))
  const hold=read('base')
  if(forecast.hold&&Object.keys(hold).some(k=>hold[k]!==forecast.hold[k]))throw Error('Mismatched baselines')
  forecast.hold=hold
  forecast[r.key]=read('trial')
 }
 return forecast
}
export function confirmChoice(w,key,forecast){
 const j=w.perspective
 if(j.decision||!forecast||forecast.from!==w.day+1||forecast.to!==w.day+15||
    w.day!==j.opening.day||w.over||!['hold',...taxes].includes(key))return false
 const advice=options(w,'en').find(a=>a.key===key)
 if(key!=='hold'&&(!advice||!applyPlan(w,role,compose([advice],{[key]:100}))))return false
 j.decision={key,forecast,base:advice?.base,target:advice?.target,due:advice?w.day+advice.delay:null}
 return true
}
export function observe(w){
 const j=w.perspective
 if(!j.decision||j.closing||w.over)return false
 const {gov,home,firms}=w
 const accounts={government:gov,enterprise:firms[0],consumer:home}
 const schemas={government:policies,enterprise:firmActions,consumer:householdActions}
 const prior={government:{...gov},enterprise:{...firms[0]},consumer:{...home}}
 step(w)
 const changes=[]
 for(const [actor,schema] of Object.entries(schemas)){
  for(const key of Object.keys(schema)){
   const from=prior[actor][key],to=accounts[actor][key]
   if(from!==to)changes.push({actor,key,from,to})
  }
 }
 if(home.employed!==prior.consumer.employed)changes.push({actor:'consumer',key:'employed',from:prior.consumer.employed,to:home.employed})
 const events=w.logs.filter(l=>l.day===w.day&&l.role==='event').map(l=>({zh:l.zh,en:l.en}))
 if(changes.length||events.length)j.changes.push({day:w.day,changes,events})
 if(w.day===j.decision.forecast.to||w.over)j.closing=snapshot(w)
 return true
}

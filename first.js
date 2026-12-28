import {createWorld,act,applyPlan} from './engine.js'
import {firmActions} from './bounds.js'
import {goods} from './content.js'

const role='enterprise',target=10000
const tr=lang=>(zh,en)=>lang==='zh'?zh:en
const n=v=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:4}):'—'
const amount=v=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}):'—'
const change=v=>(v>0?'+':'')+amount(v)
const snapshot=w=>{
 const f=w.firms[0]
 return {inventory:f.inventory,profit:f.profit,cash:f.cash}
}
export function recommendedWorld(){
 const w=createWorld({mode:'single',difficulty:'easy',role,seed:123})
 w.first={guide:true,target,opening:snapshot(w),actions:[],forecast:null,review:null}
 return w
}
// Optional in the existing save envelope. Reject a broken journal before import.
export function validJournal(w){
 const j=w.first
 if(j===undefined)return true
 const metrics=m=>['inventory','profit','cash'].every(k=>Number.isFinite(m?.[k]))
 const action=a=>Number.isInteger(a?.firm)&&w.firms[a.firm]?.player&&Number.isFinite(a.value)&&
  (Object.hasOwn(firmActions,a.key)||a.key==='loan'||a.key==='create')
 if(!j||w.config.mode!=='single'||w.config.role!==role||w.config.difficulty!=='easy'||
   !metrics(j.opening)||typeof j.guide!=='boolean'||j.target!==target||!Array.isArray(j.actions)||
   !j.actions.every(a=>action(a)&&Number.isInteger(a.day)&&a.day>=0&&a.day<=Math.min(29,w.day)))return false
 const f=j.forecast,r=j.review
 if(f&&(!Array.isArray(f.plan)||!f.plan.every(action)||!Number.isFinite(f.base)||!Number.isFinite(f.trial)||
   !Number.isInteger(f.after)||f.after<0||f.after>j.actions.length||!Number.isInteger(f.from)||
   !Number.isInteger(f.to)||f.from<1||f.from>w.day+1||f.to<f.from||f.to-f.from>=15))return false
 if(w.day<30)return !r
 return metrics(r?.closing)&&Number.isFinite(r.total)&&typeof r.met==='boolean'&&
  (!f||r.observation?.end===Math.min(30,f.to))
}
export function cumulative(w){
 return w.first?.review?.total??w.history.reduce((sum,r)=>sum+(r.day<=30?r.profit:0),0)
}
export function submitSetting(w,roleName,action){
 const track=w.first&&w.day<30&&roleName===role
 const {firm,key,value}=action
 const field=key==='loan'?'debt':key
 const f=track?w.firms[firm]:null
 const base=f?.[field]
 if(!act(w,roleName,action))return false
 if(track&&(key==='create'||base!==f[field])){
  w.first.actions.push({day:w.day,firm,key,base:base??null,value:key==='create'?value:f[field]})
 }
 return true
}

// Forecast comparison is by settlement number. A setting entered after day d
// can first affect settlement d+1. Only the most recently saved trial is retained.
export function saveTrial(w,trial,plan,applied=false){
 if(!w.first||w.day>=30||!trial||trial.day>w.day||!plan.length)return false
 const profit=trial.rows.find(r=>r.key==='profit')
 if(!profit)return false
 w.first.forecast={from:trial.day+1,to:trial.day+trial.days,base:profit.base,trial:profit.trial,
  plan:plan.map(({key,firm,value})=>({key,firm,value})),applied:applied?w.day:null,
  after:w.first.actions.length}
 return true
}
export function submitPlan(w,roleName,plan,trial){
 if(!applyPlan(w,roleName,plan))return false
 if(w.first&&w.day<30){
  for(const {firm,key,base,value} of plan)w.first.actions.push({day:w.day,firm,key,base,value,advisor:true})
  saveTrial(w,trial,plan,true)
 }
 return true
}
export function finishMonth(w){
 const journal=w.first
 if(!journal||w.day!==30||journal.review)return false
 const total=cumulative(w)
 const review={total,met:total>=journal.target,closing:snapshot(w)}
 const forecast=journal.forecast
 if(forecast){
  const end=Math.min(w.day,forecast.to)
  const subsequent=journal.actions.slice(forecast.after)
  review.observation={end,profit:w.history.find(r=>r.day===end)?.profit??null,
   changed:subsequent.some(a=>a.day<end&&Object.hasOwn(firmActions,a.key)),
   financing:subsequent.some(a=>a.day<end&&!Object.hasOwn(firmActions,a.key)),later:subsequent.some(a=>a.day>=end)}
 }
 journal.review=review
 return true
}
const measures=t=>[['inventory',t('库存','Inventory')],['profit',t('日净利润','Daily net profit')],['cash',t('现金','Cash')]]
export function firstHome(w,lang){
 const t=tr(lang),j=w.first,f=snapshot(w)
 const total=cumulative(w)
 return '<section class="first-home"><div class="row"><strong>'+t('推荐首局 · 面包厂 #0','First game · Bakery #0')+'</strong><span class="fill"></span>'+
 (j.review?'<button data-review>'+t('查看第 30 天复盘','Day 30 review')+'</button>':'<button data-guide>'+(j.guide?t('关闭引导','Hide guide'):t('开启引导','Show guide'))+'</button>')+
 '</div><div class="first-metrics">'+measures(t).map(([key,label])=>'<div class="card"><small>'+label+'</small><b>'+amount(f[key])+'</b></div>').join('')+'</div>'+
 (j.guide&&!j.review?'<section class="card first-goal"><div class="row"><b>'+t('30 天目标 · 集团累计净利润','30-day goal · Cumulative group profit')+'</b><span class="fill"></span><strong>'+amount(total)+' / '+n(j.target)+'</strong></div>'+
 '<progress value="'+Math.max(0,total)+'" max="'+j.target+'"></progress><p>'+t('已结算 '+w.day+' / 30 天。可以先试算小幅提价或调整生产，留意库存和现金。目标不影响生存或排名。',w.day+' / 30 days settled. Test a small price rise or adjust output. Watch stock and cash. The goal does not affect survival or scoring.')+'</p>'+
 '<div class="row"><button data-manage>'+t('自行经营','Manage settings')+'</button><small>'+t('政府与家庭由 AI 管理，可直接运行。','AI runs the government and households. You can run the clock anytime.')+'</small></div></section>':'')+'</section>'
}
function describe(a,t,lang){
 const key=a.key
 const label=Object.hasOwn(firmActions,key)?firmActions[key][lang==='zh'?4:5]:t('贷款余额','Loan balance')
 const operation=key==='create'?t('创建子公司','New subsidiary')+' · '+(goods[a.value]?.[lang]||'—'):
  label+' '+(a.base==null?'':n(a.base)+' → ')+n(a.value)
 return '#'+n(a.firm)+' '+operation
}
export function reviewHtml(w,lang){
 const t=tr(lang),j=w.first,r=j.review,forecast=j.forecast
 const details=j.actions.map(a=>'<li>'+t('第 '+n(a.day)+' 天','Day '+n(a.day))+' · '+describe(a,t,lang)+(a.advisor?t('（顾问）',' (advisor)'):'')+'</li>')
 let html='<h2>'+t('第 30 天 · 经营复盘','Day 30 · Business review')+'</h2>'+
 '<p><b class="chip">'+(r.met?t('目标达成','Goal met'):t('目标未达成','Goal missed'))+'</b> '+t('集团累计净利润 ','Cumulative group profit ')+amount(r.total)+' / '+n(j.target)+'</p>'+
 '<div class="first-table"><table><thead><tr>'+t('面包厂 开局 第30天 变化','Bakery Start Day-30 Change').split(' ').map(k=>'<th>'+k+'</th>').join('')+'</tr></thead><tbody>'+
 measures(t).map(([k,label])=>'<tr><td>'+label+'</td><td>'+amount(j.opening[k])+'</td><td>'+amount(r.closing[k])+'</td><td>'+change(r.closing[k]-j.opening[k])+'</td></tr>').join('')+'</tbody></table></div>'+
 '<h3>'+t('你的决策','Your decisions')+'</h3>'+
 (details.length?'<ul>'+details.slice(-3).join('')+'</ul>':t('未调整企业设置。','No settings changed.'))+
 (details.length>3?'<details><summary>'+t('更早的决策','Earlier decisions')+'</summary><ul>'+details.slice(0,-3).join('')+'</ul></details>':'')
 if(forecast){
  const obs=r.observation
  const interval=end=>t('第 '+n(forecast.from)+'–'+n(end)+' 天','Days '+n(forecast.from)+'–'+n(end))
  html+='<section data-forecast-review><h3>'+t('最近保存的试算 · 集团日净利润','Last saved forecast · Daily group profit')+'</h3><p>'+
   forecast.plan.map(a=>describe(a,t,lang)).join(' · ')+' · '+
   (forecast.applied===null?t('仅保存试算','Saved without applying'):t('第 '+n(forecast.applied)+' 天确认','Confirmed on day '+n(forecast.applied)))+'</p>'+
   '<p>'+t('预测区间 ','Forecast ')+interval(forecast.to)+t('，期末维持现状 ',' · final day unchanged ')+amount(forecast.base)+t('，采纳 ',' · with plan ')+amount(forecast.trial)+'</p>'+
   '<p>'+t('实际观察区间 ','Observed ')+interval(obs.end)+t('，期末实际 ',' · final day actual ')+amount(obs.profit)+'</p>'+
   '<p>'+t('保存或确认后，观察期内另改企业设置 ','Further settings changes during observation · ')+(obs.changed?t('有','Yes'):t('无','No'))+
   (obs.financing?t('。观察期内另有资金操作。',' There were additional financial decisions during this window.'): '')+
   (obs.later?t('。观察期结束后有其他操作。',' Additional decisions followed the observation window.'):'')+'</p>'+
   (obs.end<forecast.to?t('预测期尚未结束，不能直接比较期末值。','Forecast window incomplete. The endpoints are not comparable.'): '')+
   (forecast.applied!==null&&forecast.applied>=forecast.from?t('草案确认晚于预测起点。','The plan was confirmed after the forecast began.'):'')+'</section>'
 }
 return html+'<p class="muted">'+t('这里只记录本局变化。市场、事件和 AI 也会影响结果，单次模拟不能证明因果。目标不改变生存规则。','A single run cannot establish a causal link. Markets, events and AI also influence outcomes. Survival rules are unchanged.')+'</p>'
}

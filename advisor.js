import {policies,firmActions,householdActions} from './bounds.js'
import {delayFor,applyPlan,step} from './engine.js'
import {goods} from './content.js'

const schemas={government:policies,enterprise:firmActions,consumer:householdActions}
const tr=lang=>(zh,en)=>lang==='zh'?zh:en
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:Math.abs(n)>=100?2:5})
const percent=n=>fmt(n*100)+'%'
const choices=[0,25,50,75,100]
const company=(w,id)=>w.firms.find(f=>f.player&&!f.bankrupt&&(id==null||id===f.id))
export function advise(w,role,lang='zh',firmId){
 const t=tr(lang),s=w.stats,g=w.gov,h=w.home,rows=[]
 const f=company(w,firmId)
 const obj=role==='government'?g:role==='enterprise'?f:h
 if(w.over||!obj||w.ai.includes(role)||!Object.hasOwn(schemas,role))return []
 function add(key,delta,why,effect,risk){
  if(role==='government'&&w.pending.some(p=>p.key===key))return
  const spec=schemas[role][key],base=obj[key]
  const target=Math.max(spec[0],Math.min(spec[1],base+delta))
  if(Math.abs(target-base)<1e-8||rows.some(r=>r.key===key))return
  rows.push({role,key,base,target,delta:target-base,why,effect,risk,
   name:spec[lang==='zh'?4:5].replace(/ %$/,''),rate:spec[5].includes('%'),delay:delayFor(role,key),
   discrete:['seek','career','hiring'].includes(key),firm:role==='enterprise'?f.id:undefined})
 }
 if(role==='government'){
  const gap=(s.spending-s.tax)/w.population
  const hot=s.inflation>.04,slack=s.unemployment>.07
  const revenue=w.day>0&&w.ratios[0]<1
  const space=g.incomeTax+g.salesTax
  if(space>.60)add('incomeTax',-Math.min(g.incomeTax,space-.55),
   t('个税与消费税合计','Income and sales taxes total ')+percent(space),
   t('缓解家庭税负，远离稳定性上限。','Protect take-home pay and the stability margin.'),
   t('短期税收可能下降。','Receipts may fall initially.'))
  if(hot||slack||s.inflation<0||g.debt>0)add('rate',hot?.01:-.005,
   hot?t(w.day<=365?'相对首日物价已上涨 ':'过去 365 天物价已上涨 ',w.day<=365?'Prices since day one rose ':'Prices over 365 days rose ')+percent(s.inflation):t('国债余额 ','Public debt ')+fmt(g.debt)+t('，失业率 ',' · unemployment ')+percent(s.unemployment),
   hot?t('提高借贷成本，抑制信贷需求。','Higher borrowing costs can restrain credit.'):t('降低偿债成本，支持投资。','Lower debt service may support investment.'),
   hot?t('国债利息和企业成本上升。','Public interest and business costs rise.'):t('储户利息下降，需求可能过热。','Depositors earn less and demand could overheat.'))
  if(slack||gap>0)add('spending',slack?2:-1,
   slack?t('失业率超过 7%，当前 ','Unemployment exceeds 7% at ')+percent(s.unemployment):t('人均日赤字 ','Daily deficit per person ')+fmt(gap),
   slack?t('扩大政府订单，支撑招聘。','Support hiring through public orders.'):t('减少预算缺口。','Reduce the funding gap.'),
   slack?t('增加财政压力和物价压力。','Increases budget and price pressure.'):t('企业可能削减岗位。','Suppliers may cut jobs.'))
  if(space<=.60&&(revenue||gap>0||!w.day))add('incomeTax',.01,
   w.day?(gap>0?t('人均日赤字 ','Daily deficit per person ')+fmt(gap):t('税收达标率 ','Tax attainment ')+percent(w.ratios[0])):t('开局日税收目标 ','Opening daily tax target ')+fmt(w.targets[0]),
   t('在工资总额不变时增加税收。','Collect more on an unchanged payroll.'),
   t('可支配收入下降，消费可能走弱。','Lower disposable income may weaken consumption.'))
  if(g.cash<w.population*200||gap>0)add('bonds',2,t('人均国库余额 ','Treasury cash per person ')+fmt(g.cash/w.population),
   t('增加净融资，缓解付款压力。','Improve liquidity by increasing net issuance.'),
   t('债务和利息可能累积。','Debt and interest can accumulate.'))
  else if(g.debt>0)add('bonds',-1,t('国库现金高于 200 / 人，债务 ','Cash exceeds 200 per person. Debt ')+fmt(g.debt),
   t('减少净发债，节省未来利息。','Lower net issuance to save future interest.'),
   t('现金缓冲会变小。','Leaves less liquid cash.'))
  add('training',1,t('培训人均日预算 ','Daily training per person ')+fmt(g.training),
   t('实际采购到位后提高生产率。','Funded purchases raise productivity.'),
   t('增加开支，企业可能减少用工。','Costs rise and firms may need fewer workers.'))
  add('salesTax',-.01,t('消费税为 ','Sales tax is ')+percent(g.salesTax),
   t('降低含税价格，保护购买力。','Lower tax-inclusive prices.'),
   t('消费税收入可能下降。','Sales tax receipts may fall.'))
 }else if(role==='enterprise'){
  const m=w.market[f.good],stock=f.inventory/Math.max(1,f.sold||f.forecast)
  const excess=stock>1.5||f.price>m.price*1.05
  const tight=f.cash<7*f.hiring*Math.max(g.minimumWage,f.wage)
  if(f.procurement===0||f.inputs<=.01)add('procurement',f.procurement===0?1:.25,
   t('投入库存 ','Input stock ')+fmt(f.inputs)+t('，采购倍数 ',' · procurement × ')+fmt(f.procurement),
   t('补充后续生产所需的原料。','Replenish inputs for future production.'),
   t('占用流动资金。','Ties up working capital.'))
  if(f.hiring===0&&f.cash>=g.minimumWage*2)add('hiring',Math.min(5,Math.floor(f.capacity)),
   t('招聘目标为零。','Staffing target is zero.'),t('恢复生产用工。','Restart staffing.'),t('即使没有销售也需发工资。','Payroll is due even without sales.'))
  add('price',f.price*(excess?-.06:.04),t('市场价 ','Market price ')+fmt(m.price)+t('，本企业库存 ',' · own stock ')+fmt(f.inventory),
   excess?t('争取订单，消化积压。','Win orders and clear stock.'):t('提高每件成交收入。','Earn more per unit sold.'),
   excess?t('单位利润可能下降。','Unit margin may shrink.'):t('价格敏感的买家可能离开。','Price-sensitive buyers may leave.'))
  const reduce=f.production>0&&(stock>1.5||tight)
  add('production',reduce?-.2:.2,t('库存约覆盖 ','Stock covers about ')+fmt(stock)+t(' 天销量或预测量。',' days of sales or forecast.'),
   reduce?t('放缓库存和原料成本增长。','Slow stock and input cost growth.'):t('补充库存，减少缺货。','Rebuild stock to prevent shortages.'),
   reduce?t('需求反弹时可能缺货。','A rebound may exhaust stock.'):t('原料不足会限制产出，滞销会积压。','Inputs may bind or unsold goods accumulate.'))
  add('marketing',tight?-.5:1,t('现金 ','Cash ')+fmt(f.cash)+t('，日利润 ',' · daily profit ')+fmt(f.profit),
   tight?t('削减每日费用。','Cut daily expenses.'):t('提高订单分配权重。','Improve the share of customer orders.'),
   tight?t('市场份额可能下降。','Market share may fall.'):t('每名员工的成本增加。','Costs rise per employee.'))
  add('research',tight?-.5:1,t('生产技术系数 ','Technology factor ')+fmt(f.tech),
   tight?t('保留工资现金。','Preserve payroll cash.'):t('逐步提高劳动生产率。','Gradually raise worker productivity.'),
   tight?t('长期效率改善放慢。','Efficiency gains slow.'):t('当日成本上升，回报有上限。','Immediate costs rise and gains are capped.'))
 }else{
  const short=h.needs<.8||['food','housing','transport','health'].some(k=>h[k]<householdActions[k][2])
  const deficit=w.day>0&&w.ratios[2]<1
  if(!h.seek)add('seek',1,t('当前未求职。','Job search is off.'),t('有机会获得工资。','Become eligible for paid work.'),t('空缺与技能可能不匹配。','Vacancies may not match your skills.'))
  const career=h.skill>=1.5?2:h.skill>=1.15?1:0
  if(h.career!==career)add('career',career-h.career,t('当前技能 ','Current skill ')+fmt(h.skill),
   t('选择技能允许的最高职业等级。','Match the highest qualified occupation.'),
   t('就业仍受岗位数量限制。','Employment still depends on vacancies.'))
  if(short)for(const k of ['food','housing','transport','health']){
   if(h[k]>=householdActions[k][2]&&h.needs>=.8)continue
   add(k,Math.max(2,householdActions[k][2]-h[k]),t('基本需求满足率 ','Essential needs met ')+percent(h.needs),
    t('提高该项在家庭支出中的份额。','Allocate more to this essential.'),
    t('其他必需品和储蓄可能受挤压。','May crowd out other essentials or saving.'))
  }
  add('saving',short?-.04:.04,t('当前储蓄目标 ','Saving target ')+percent(h.saving)+t('，净储蓄 ',' · net saving ')+fmt(s.saving),
   short?t('放宽消费上限，优先满足生活需求。','Relax the spending cap for essentials.'):t('限制消费上限，积累缓冲。','Limit consumption to build a cushion.'),
   short?t('可留存资金减少。','Less cash may be retained.'):t('过度节俭可能触发生活约束。','Excessive cuts can breach the needs constraint.'))
  add('leisure',-2,t('娱乐预算 ','Leisure budget ')+fmt(h.leisure)+t('，债务 ',' · debt ')+fmt(h.debt),
   t('为必需品或偿债释放现金。','Free cash for essentials or debt.'),
   t('牺牲当期娱乐消费。','Sacrifices current recreation.'))
  if(h.hours>12||deficit)add('hours',h.hours>12?12-h.hours:Math.min(1,12-h.hours),
   t('每天工作 ','Working hours per day ')+fmt(h.hours),
   h.hours>12?t('降低超时风险。','Reduce overwork risk.'):t('在职时增加工资。','Increase wages when employed.'),
   h.hours>12?t('工资可能下降。','Wages can fall.'):t('可用闲暇减少。','Less free time.'))
  add('education',2,t('职业技能 ','Career skill ')+fmt(h.skill),
   t('实际购买教育服务后积累技能。','Purchased education builds skills.'),
   t('短期净储蓄可能下降。','Near-term saving may fall.'))
 }
 return rows.slice(0,w.config.difficulty==='normal'?3:7)
}

export function compose(rows,levels){
 return rows.flatMap(r=>{
  const p=levels[r.key]??0
  if(!choices.includes(p)||r.discrete&&p!==0&&p!==100)throw RangeError('Invalid adoption level')
  if(!p)return []
  const value=p===100?r.target:r.base+r.delta*p/100
  return [{key:r.key,base:r.base,value,...(r.firm==null?{}:{firm:r.firm})}]
 })
}

export function conflicts(w,role,plan,lang='zh'){
 const t=tr(lang),out=[]
 if(!plan.length)return out
 const d=Object.fromEntries(plan.map(x=>[x.key,x.value-x.base]))
 if(role==='government'){
  const g={...w.gov}
  for(const p of [...w.pending,...plan])g[p.key]=p.value
  if(g.incomeTax+g.salesTax>.65||g.corporateTax>.7)out.push(t('组合税率会触发政府稳定性约束。','Combined tax rates breach the stability limit.'))
  if(d.spending>0&&(d.rate>0||d.incomeTax>0||w.pending.some(p=>p.key==='rate'&&p.value>w.gov.rate)))out.push(t('扩大采购与加息或增税方向相反，需求刺激可能被抵消。','Higher rates or taxes may offset the demand boost from purchases.'))
  if(d.incomeTax>0&&d.salesTax<0)out.push(t('两种税率反向调整，税基不同，净收入未必增加。','Opposite tax changes affect different bases. Net receipts may not rise.'))
  if(d.spending>0&&w.stats.inflation>.04)out.push(t('当前通胀超过 4%，新增采购可能推高物价。','Inflation exceeds 4%. New orders may lift prices.'))
  if((d.spending||0)+(d.training||0)>0&&g.bonds<0)out.push(t('追加开支与偿债同时占用国库现金。','Higher spending and debt repayment both draw on cash.'))
 }else if(role==='enterprise'){
  const f=w.firms[plan[0].firm]
  if(d.price>0&&d.production>0)out.push(t('提价可能减少订单，增产可能放大积压。','A price increase may reduce orders while higher output builds stock.'))
  if(d.price<0&&d.production<0)out.push(t('降价可能加快去库存，同时减产有缺货风险。','Lower prices may clear stock faster than reduced production can replace it.'))
  if((d.marketing||0)+(d.research||0)>0&&f.cash<14*f.hiring*Math.max(f.wage,w.gov.minimumWage))out.push(t('现金不足两周目标工资，新增投入会加大周转压力。','Cash covers less than two weeks of target payroll. Added costs increase liquidity risk.'))
 }else{
  const h={...w.home,...Object.fromEntries(plan.map(x=>[x.key,x.value]))}
  const budget=['food','housing','transport','health','leisure','education'].reduce((n,k)=>n+h[k],0)
  const cap=Math.min(h.cash,Math.max(20,h.income||80)*(1-h.saving))
  if(budget>cap)out.push(t('预算合计 ','Budget ')+fmt(budget)+t(' 超过消费上限 ',' exceeds spending cap ')+fmt(cap)+t('，实际分配还受价格和供给影响。',' before price and supply effects.'))
  if(d.saving>0&&d.education>0)out.push(t('提高储蓄比例会挤压新增教育预算。','Higher saving may crowd out education.'))
  if(d.hours>0&&!h.seek)out.push(t('未开启求职，增加工时不会带来工资。','Longer hours will not earn wages while job search is off.'))
 }
 return out
}
function valueText(r,v,t){
 if(r.key==='career')return t(['普通','技术','专业'],['General','Technical','Professional'])[v]
 if(r.key==='seek')return v?t('求职','Active'):t('不求职','Inactive')
 return r.rate?percent(v):fmt(v)
}
function move(r,v,t){
 const d=v-r.base
 const amount=r.discrete?'':' ('+(d>0?'+':'')+fmt(d*(r.rate?100:1))+(r.rate?t(' 个百分点',' pp'):'')+')'
 return valueText(r,r.base,t)+' → '+valueText(r,v,t)+amount
}
// Surface blocked production and payroll risks before discretionary spending.
export function priorities(w,lang,firmId){
 const t=tr(lang),f=company(w,firmId)
 if(!f)return []
 const tight=f.cash<7*f.hiring*Math.max(f.wage,w.gov.minimumWage)
 const surplus=f.inventory>1.5*Math.max(1,f.sold||f.forecast)
 return advise(w,'enterprise',lang,f.id).map(r=>{
  const [priority,problem]={
   procurement:[100,t('原料补给不足','Input supply is low')],
   hiring:[100,t('没有招聘计划','No hiring planned')],
   price:[surplus?92:70,r.delta<0?t('积压或报价偏高','Excess stock or high price'):t('需要提高每件销售收入','Revenue per unit could improve')],
   production:[tight?95:surplus?90:60,r.delta<0?(tight?t('工资现金缓冲不足','Short payroll runway'):t('库存超过约一天半销量','Over 1.5 days of stock')):t('库存缓冲有限','Limited stock buffer')],
   marketing:[tight?91:40,tight?t('现金紧张','Tight cash'):t('订单需要与对手竞争','Competition for orders')],
   research:[tight?85:30,tight?t('现金紧张','Tight cash'):t('生产率有提升空间','Room to improve productivity')]
  }[r.key]||[0,r.name]
  return {...r,priority,problem}
 }).sort((a,b)=>b.priority-a.priority).slice(0,3)
}
function shortAdvice(r,t){
 return '<p><strong>'+t('问题 · ','Problem · ')+'</strong>'+r.problem+'</p><p class="ok"><b>'+t('建议 · ','Action · ')+r.name+' '+move(r,r.target,t)+'</b></p><p>'+t('主要代价 · ','Main cost · ')+r.risk+'</p>'
}
export function briefing(w,role,lang){
 if(w.config.difficulty==='hard'||w.over)return ''
 if(w.first&&(!w.first.guide||w.first.review))return ''
 const t=tr(lang),r=w.first?priorities(w,lang)[0]:advise(w,role,lang)[0]
 if(!r)return ''
 if(w.first)return '<section class="card briefing"><div>'+shortAdvice(r,t)+'</div><button class="primary" data-consult>'+t('展开建议与试算','Advice and forecast')+'</button></section>'
 const detail=w.config.difficulty==='easy'
 return '<section class="card briefing"><div><b>'+t('顾问建议','Advisor tip')+' · '+r.name+' '+move(r,r.target,t)+'</b><div>'+r.why+'</div>'+
 (detail?'<small>'+r.effect+' '+t('风险 · ','Risk · ')+r.risk+' · '+r.delay+t(' 天',' days')+'</small>':'')+
 '</div><button data-consult>'+t('查看方案','Review options')+'</button></section>'
}
// Paired counterfactuals use the real settlement loop without consuming the live RNG.
// No new random shocks, no further player actions, identical employment draws.
export function project(w,role,plan,includeFirmCash=false,measure=null){
 if(!plan.length||w.over)return null
 const copy=()=>JSON.parse(JSON.stringify(w))
 const base=copy(),trial=copy()
 if(!applyPlan(trial,role,plan))return null
 base.eventRate=trial.eventRate=0
 // Avoid leaking upcoming random employment and event outcomes.
 base.seed=trial.seed=2026
 let days=0
 while(days<15&&!trial.over&&!base.over){
  step(base);step(trial);days++
 }
 // A guided comparison can read other indicators from the same paired run.
 if(measure){
  const a=measure(base),b=measure(trial)
  return {day:w.day,days,ended:trial.over||base.over,rows:Object.keys(a).map(key=>({key,base:a[key],trial:b[key]}))}
 }
 const metrics=role==='government'?['tax','spending','unemployment']:role==='enterprise'?['profit','revenue','inventory']:['saving','needs','cash']
 const value=(state,k)=>{
  if(k==='firmCash')return state.firms[plan[0].firm].cash
  if(k==='cash'||k==='needs')return state.home[k]
  if(k==='revenue'||k==='inventory')return state.firms[plan[0].firm][k]
  return state.stats[k]
 }
 if(includeFirmCash&&role==='enterprise')metrics.push('firmCash')
 return {day:w.day,days,ended:trial.over||base.over,rows:metrics.map(k=>({key:k,base:value(base,k),trial:value(trial,k)}))}
}
function forecastHtml(result,t){
 if(!result)return ''
 const labels={tax:t('日税收','Daily tax'),spending:t('日支出','Daily outlays'),unemployment:t('失业率','Unemployment'),profit:t('集团日利润','Daily group profit'),revenue:t('企业日收入','Firm revenue'),inventory:t('企业库存','Firm stock'),saving:t('家庭日净储蓄','Daily net savings'),needs:t('需求满足率','Needs met'),cash:t('家庭现金','Home cash')}
 const body=result.rows.map(({key,base,trial})=>{
  const show=['unemployment','needs'].includes(key)?percent:fmt
  return '<tr><td>'+labels[key]+'</td><td>'+show(base)+'</td><td>'+show(trial)+'</td></tr>'
 }).join('')
 return '<h4>'+t('组合试算 · 第 ','Projection · days ')+(result.day+1)+'–'+(result.day+result.days)+t(' 天','')+'</h4><table><thead><tr><th>'+t('期末指标','End metric')+'</th><th>'+t('维持现状','Unchanged')+'</th><th>'+t('采纳组合','With plan')+'</th></tr></thead><tbody>'+body+'</tbody></table><p class="muted">'+t('两组使用相同的模拟随机种子，保留当前冲击与 AI，不加入新随机事件或后续玩家操作。结果仅供比较。','Both use a shared test seed, ongoing shocks and AI, without new random events or later player actions. Results are illustrative.')+'</p>'+(result.ended?'<p class="bad">'+t('至少一组已触发生存结束，试算停止。','At least one run ended. Comparison stopped.')+'</p>':'')
}
export function renderAdvisor(el,lang,initial,role,confirmPlan,onSaveTrial){
 const t=tr(lang)
 let current=initial,rows,levels,snapshot,firmId,edited=false,projectedPlan,forecast
 const compact=!!initial.first
 const q=s=>el.querySelector(s)
 const delay=r=>r.delay===1?t('下一次日结','Next daily settlement'):r.delay+t(' 天后',' days later')
 function reset(){
  snapshot=current.day
  levels={}
  projectedPlan=null
  edited=false
  const firms=current.firms.filter(f=>f.player&&!f.bankrupt)
  if(!company(current,firmId)||firmId==null)firmId=firms[0]?.id
  rows=compact?priorities(current,lang,firmId):advise(current,role,lang,firmId)
  const detail=!compact&&current.config.difficulty==='easy'
  const select=role==='enterprise'?'<select data-company aria-label="'+t('企业','Company')+'">'+firms.map(f=>'<option value="'+f.id+'" '+(f.id===firmId?'selected':'')+'>#'+f.id+' · '+goods[f.good][lang]+'</option>').join('')+'</select>':''
  const pending=role==='government'?current.pending.map(p=>policies[p.key][lang==='zh'?4:5]+' · '+(p.day-current.day)+t(' 天','d')).join(' / '):''
  el.innerHTML='<div class="row">'+select+'<small data-snapshot></small><span class="fill"></span><button data-reset>'+t('重新分析','Reassess')+'</button></div>'+
   '<p class="muted">'+t('按当前数据估计，效果不保证。确认前不会执行。','Estimates use current data. Results vary. Nothing runs before confirmation.')+'</p>'+
   (detail?'<p>'+t('先看原因，再选采纳比例。比如建议增加 2，选择 25% 只增加 0.5。下方组合会随选择更新。','Read the cause, then pick a share. Taking 25% of a suggested +2 adds 0.5. Review the combined settings below.')+'</p>':'')+
   (pending?'<p class="chip">'+t('保留待生效政策 · ','Keeping scheduled policies · ')+pending+'</p>':'')+
   (rows.length?'<div class="row">'+[0,50,100].map((p,i)=>'<button data-all="'+p+'">'+t(['全部忽略','全部半采纳','全部采纳'],['Ignore all','Half of all','Accept all'])[i]+'</button>').join('')+'</div>'+
   (rows.some(r=>r.discrete)?'<small>'+t('半采纳时，离散项默认拒绝，可单独接受。','Half adoption rejects discrete actions unless you accept them individually.')+'</small>':'')+
   '<div class="advice-list">'+rows.map(r=>'<section class="card">'+(compact?
   shortAdvice(r,t)+'<details><summary>'+t('详细数据','Show data')+'</summary><p>'+r.why+'</p><p>'+r.effect+' · '+delay(r)+'</p></details>':
   '<div class="row"><h3>'+r.name+'</h3><span class="fill"></span><small>'+delay(r)+'</small></div>'+
   '<p>'+r.why+'</p><b class="ok">'+t('建议调整 · ','Proposed change · ')+move(r,r.target,t)+'</b><p>'+t('预期 · ','Expected · ')+r.effect+'</p><p class="muted">'+t('风险 · ','Risk · ')+r.risk+'</p>')+
   '<div class="adoption" role="group" aria-label="'+r.name+'">'+(r.discrete?[0,100]:choices).map(p=>{
    const name=r.discrete?(p?t('接受','Accept'):t('拒绝','Reject')):t(['完全忽略','少量采纳','部分采纳','大部分采纳','完全采纳'],['Ignore','A little','Partly','Mostly','Fully'])[p/25]
    return '<button data-key="'+r.key+'" data-p="'+p+'">'+(r.discrete?'':p+'%<br>')+'<small>'+name+'</small></button>'
   }).join('')+'</div></section>').join('')+'</div><section class="card"><h3>'+t('最终组合','Final plan')+'</h3><div data-preview></div><div class="bad" data-risk></div><div data-projection></div>'+(compact?'<div class="row"><button data-cancel-trial>'+t('取消试算','Cancel forecast')+'</button><button data-save-trial>'+t('保存试算至复盘','Save for review')+'</button></div><small data-saved></small>':'')+'<button class="primary" data-confirm>'+t('确认执行','Confirm plan')+'</button></section>':
   '<p>'+t('暂无可执行建议。请检查当前身份、营业状态及政策队列。','No actionable options. Check role, operating status and pending policies.')+'</p>')
  q('[data-reset]').onclick=reset
  if(select)q('[data-company]').onchange=e=>{firmId=+e.target.value;reset()}
  el.querySelectorAll('[data-all]').forEach(b=>b.onclick=()=>{
   const p=+b.dataset.all
   for(const r of rows)levels[r.key]=r.discrete&&p===50?0:p
   edited=true;preview()
  })
  el.querySelectorAll('[data-key]').forEach(b=>b.onclick=()=>{
   levels[b.dataset.key]=+b.dataset.p;edited=true;preview()
  })
  if(compact&&rows.length){
   q('[data-cancel-trial]').onclick=reset
   q('[data-save-trial]').onclick=()=>{
    if(onSaveTrial?.(forecast,compose(rows,levels)))q('[data-saved]').textContent=t('本次试算已记录，未应用设置。','Saved without applying changes.')
   }
  }
  if(rows.length)q('[data-confirm]').onclick=()=>{
   const plan=compose(rows,levels)
   if(!plan.length||stale(plan))return
   if(confirmPlan(plan,forecast))reset()
  }
  preview()
 }
 function stale(plan){
  const obj=role==='government'?current.gov:role==='enterprise'?company(current,firmId):current.home
  return current.over||!obj||current.ai.includes(role)||plan.some(x=>obj[x.key]!==x.base||role==='government'&&current.pending.some(p=>p.key===x.key))
 }
 function preview(){
  q('[data-snapshot]').textContent=t('分析日 ','Snapshot day ')+snapshot+t(' · 当前日 ',' · current day ')+current.day+(edited?t(' · 已锁定草案',' · draft locked'):'')
  if(!rows.length)return
  const plan=compose(rows,levels)
  el.querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',String((levels[b.dataset.key]||0)===+b.dataset.p)))
  q('[data-preview]').innerHTML=plan.map(x=>{
   const r=rows.find(row=>row.key===x.key)
   return '<p>'+r.name+' <b>'+move(r,x.value,t)+'</b> · '+delay(r)+'</p>'
  }).join('')||t('没有变更。','No changes.')
  const invalid=stale(plan)
  const risks=invalid?[t('原值或权限已变，请重新分析。','Settings or access changed. Reassess first.')]:conflicts(current,role,plan,lang)
  q('[data-risk]').innerHTML=risks.map(x=>'<p>⚠ '+x+'</p>').join('')
  const signature=invalid?'invalid':JSON.stringify(plan)
  if(signature!==projectedPlan){
   projectedPlan=signature
   forecast=invalid?null:project(current,role,plan)
   q('[data-projection]').innerHTML=forecastHtml(forecast,t)
   if(compact)q('[data-saved]').textContent=forecast&&current.day<30?t('复盘只保留最近一次保存或确认的试算。','The review keeps your latest saved or confirmed forecast.') : ''
  }
  if(compact){
   q('[data-save-trial]').hidden=!forecast||current.day>=30
   q('[data-saved]').hidden=current.day>=30
   q('[data-cancel-trial]').hidden=!plan.length
  }
  q('[data-confirm]').disabled=invalid||!plan.length
 }
 reset()
 return w=>{
  const changed=current!==w
  current=w
  if(!edited&&(snapshot!==w.day||changed)&&!el.contains(document.activeElement)&&!el.matches(':active'))reset()
  else preview()
 }
}

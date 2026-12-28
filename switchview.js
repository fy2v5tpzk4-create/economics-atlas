import {handover,outcomes,options,compare,confirmChoice,observe} from './perspective.js'
import {readSlot,saveSlot} from './runtime.js'
import {policies,firmActions,householdActions} from './bounds.js'

const prefix='perspective.v1.'
const num=(v,d=2)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const pct=v=>num(100*v,0)+'%'
const keys=['hold','salesTax','incomeTax']
const button=(id,text,primary=false)=>'<button data-switch="'+id+'"'+(primary?' class="primary"':'')+'>'+text+'</button>'
function listGames(db){
 return new Promise((resolve,reject)=>{
  const store=db.transaction('games').objectStore('games')
  const request=store.getAllKeys(IDBKeyRange.bound(prefix,prefix+'~'))
  request.onsuccess=()=>resolve(request.result.reverse())
  request.onerror=()=>reject(request.error)
 })
}
function changeLog(j,t,lang){
 const actors={enterprise:t('企业 AI','Firm AI'),consumer:t('居民','Household'),government:t('政府','Government')}
 const schema={enterprise:firmActions,consumer:householdActions,government:policies}
 const employed=v=>v?t('就业','Employed'):t('未就业','Out of work')
 return j.changes.map(({day,changes,events})=>{
  const lines=changes.map(({actor,key,from,to})=>{
   if(key==='employed')return actors.consumer+' · '+employed(from)+' → '+employed(to)
   const spec=schema[actor][key]
   const format=spec[5].includes('%')?v=>num(v*100)+'%':v=>num(v,3)
   return actors[actor]+' · '+spec[lang==='zh'?4:5].replace(/ %$/,'')+' '+format(from)+' → '+format(to)
  })
  return '<li><b>'+t('第 '+day+' 天','Day '+day)+'</b><br>'+lines.concat(events.map(e=>e[lang])).join('<br>')+'</li>'
 }).join('')
}

export async function openPerspective(dialog,db,language,finish){
 let lang=language,w,id,rev=0,phase='loading',forecast=null,choice=null,files=[],busy=false,error=false
 const t=(zh,en)=>lang==='zh'?zh:en
 const day=d=>t('第 '+d+' 天','Day '+d)
 const names=()=>({hold:t('维持现状','Hold steady'),salesTax:t('降消费税','Cut sales tax'),incomeTax:t('提高个税','Raise income tax')})
 const labels=()=>({profit:t('面包厂净利润','Bakery profit'),expenses:t('居民生活支出','Living expenses'),balance:t('政府财政收支差额','Fiscal balance')})
 const note=()=>'<p class="muted">'+t('均为当日值。生活支出为样本家庭含税消费，财政差额为税收减支出，负数表示赤字。','Daily figures. Expenses cover the sample household’s purchases including tax. A negative balance means spending exceeds tax receipts.')+'</p>'
 function cards(a,b){
  return '<div class="switch-grid">'+Object.entries(labels()).map(([key,name])=>{
   const delta=b[key]-a[key]
   return '<section data-outcome="'+key+'"><strong>'+name+'</strong><small>'+day(a.day)+' · '+num(a[key])+'</small><b>'+num(b[key])+'</b><span>'+day(b.day)+t(' 变化 ',' change ')+(delta>0?'+':'')+num(delta)+'</span></section>'
  }).join('')+'</div>'+note()
 }
 function table(rows){
  return '<table><thead><tr><th>'+t('日值','Daily')+'</th>'+Object.values(labels()).map(label=>'<th>'+label+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(([label,row])=>'<tr><td>'+label+'</td>'+Object.keys(labels()).map(k=>'<td>'+num(row[k])+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function intro(j){
  const a=j.before,b=j.opening
  return '<h2>'+t('面包厂调价后，三方账本怎么变了？','What changed when the bakery raised its price?')+'</h2>'+
   '<p>'+t('按推荐首局的市场设定独立重演，种子 123。你从第 30 天接管政府，面包厂与居民交给 AI。','A separate replay of the first market, seed 123. Take over government on day 30. AI manages the bakery and household.')+'</p>'+
   '<div class="switch-price"><strong>'+t('面包售价','Bakery price')+'　'+num(a.price)+' → '+num(b.price)+'</strong><div>'+t('市场成交均价 ','Market average ')+num(a.market,3)+' → '+num(b.market,3)+' · '+t('面包厂销量 ','Units sold ')+num(a.sold)+' → '+num(b.sold)+'</div></div>'+
   cards(a,b)+'<p>'+t('面包卖得更贵，净利润也更高吗？仅凭这两天不能把三方变化都归因于提价。','Compare units sold with profit. Did the higher price offset the change in sales? Two days cannot isolate the effect of pricing.')+'</p>'+
   button('advisor',t('查看政府顾问的方案','See government options'),true)
 }
 function proposals(){
  const hold={key:'hold',effect:t('保留当前税率，不增加新的政策时滞。','Keep current rates and avoid another policy delay.'),risk:t('现有赤字可能持续，家庭没有获得额外减税。','The deficit may persist. No additional tax relief for households.')}
  return [hold,...options(w,lang)]
 }
 function advice(){
  const rows=proposals()
  return '<h2>'+t('你愿意承担哪一种代价？','Which cost would you accept?')+'</h2>'+
   '<p>'+t('降消费税可减轻含税价格压力，提高个税可争取缩小赤字。也可以先观察。两种税率调整都要等 '+rows[1].delay+' 天，第 '+(w.day+rows[1].delay)+' 天才生效。','Sales tax relief can ease price pressure. Higher income tax may help narrow the deficit. You can also wait. Both changes have a '+rows[1].delay+'-day delay and take effect on day '+(w.day+rows[1].delay)+'.')+'</p>'+
   '<div class="switch-grid">'+rows.map(r=>'<section><strong>'+names()[r.key]+'</strong><div>'+(r.key==='hold'?t('税率不变','No rate changes'):pct(r.base)+' → '+pct(r.target))+'</div><p>'+r.effect+'</p><b class="switch-cost">'+t('主要代价','Main cost')+'</b>'+r.risk+'</section>').join('')+'</div>'+
   '<div class="row">'+button('intro',t('回看调价','Price change'))+button('trial',t('对比三种方案 · 试算 15 天','Compare all three over 15 days'),true)+'</div>'
 }
 function reminder(){
  if(!choice)return t('选择一个方案后再确认。','Select a plan before confirming.')
  const r=proposals().find(a=>a.key===choice)
  return names()[choice]+(r.key==='hold'?'':' '+pct(r.base)+' → '+pct(r.target)+' · '+t('第 '+(w.day+r.delay)+' 天生效','Effective day '+(w.day+r.delay)))+' · '+r.risk
 }
 function comparison(){
  return '<h2>'+t('同一起点 · 第 '+forecast.to+' 天的预测','Same starting point · Day '+forecast.to+' forecast')+'</h2>'+
   '<p>'+t('从第 30 天同一快照试算第 31–45 天。使用相同测试种子和 AI，不增加随机事件。政策只在最后两天生效。','Days 31–45 start from the same day-30 snapshot with the same test seed and AI. No new random events. Tax changes apply only on the last two days.')+'</p>'+
   table(keys.map(k=>[names()[k],forecast[k]]))+note()+
   '<p>'+t('支出相同也可能买到不同数量。选一项，权衡企业利润、家庭预算和政府赤字。试算不保证实际结果。','The same outlay can buy different quantities. Weigh profit against the fiscal cost. Actual results may differ.')+'</p>'+
   '<div class="switch-choices">'+keys.map(k=>'<button data-switch="'+k+'" aria-pressed="'+(choice===k)+'">'+names()[k]+'</button>').join('')+'</div>'+
   '<p data-cost role="status">'+reminder()+'</p><div class="row">'+button('cancel',t('取消试算','Cancel forecast'))+'<span class="fill"></span><button class="primary" data-switch="confirm" '+(choice?'':'disabled')+'>'+t('确认选择','Confirm choice')+'</button></div>'
 }
 function decision(d){
  return '<strong>'+names()[d.key]+(d.due?' · '+pct(d.base)+' → '+pct(d.target)+' · '+t('第 '+d.due+' 天生效','Effective day '+d.due):t(' · 未提交新政策',' · No new policy'))+'</strong>'
 }
 function running(j){
  const to=j.decision.forecast.to
  return '<h2>'+t('观察三方的实际变化','Observe actual changes')+'</h2>'+decision(j.decision)+
   '<p>'+day(w.day)+' / '+day(to)+' · '+t('已暂停，推进后自动保存。','Paused. Progress saves after each advance.')+'</p>'+
   table([[day(w.day),outcomes(w)]])+note()+
   '<div class="row">'+button('day',t('推进 1 天','Advance one day'))+button('run',t('推进到第 '+to+' 天','Run to day '+to),true)+'</div>'
 }
 function recap(j){
  const a=j.opening,b=j.closing,d=j.decision,f=d.forecast
  const changes=j.changes.flatMap(c=>c.changes)
  const count=actor=>j.changes.filter(c=>c.changes.some(x=>x.actor===actor&&x.key!=='employed')).length
  const extra=changes.filter(x=>x.actor==='government'&&x.key!==d.key).length
  const events=j.changes.flatMap(c=>c.events).length
  return '<h2>'+t('三方复盘 · 第 '+b.day+' 天','Three perspectives · Day '+b.day)+'</h2>'+decision(d)+cards(a,b)+
   '<h3>'+t('预测第 '+f.from+'–'+f.to+' 天，实际观察第 '+(a.day+1)+'–'+b.day+' 天','Forecast days '+f.from+'–'+f.to+' · Observed days '+(a.day+1)+'–'+b.day)+'</h3>'+
   table([[t('所选方案预测','Forecast'),f[d.key]],[t('期末实际','Actual'),b]])+
   '<h3>'+t('同期还有哪些变化？','What else changed?')+'</h3>'+
   '<p>'+t('面包厂 AI 有 '+count('enterprise')+' 天调整设置，售价从 '+num(a.price,3)+' 变到 '+num(b.price,3)+'。居民 AI 有 '+count('consumer')+' 天调整设置。其他政策变动 '+extra+' 项，新增事件 '+events+' 个。','The bakery AI adjusted settings on '+count('enterprise')+' days. Its price moved from '+num(a.price,3)+' to '+num(b.price,3)+'. Household AI adjusted settings on '+count('consumer')+' days. Other policy changes · '+extra+'. New events · '+events+'.')+'</p>'+
   '<details><summary>'+t('查看逐日调整与就业变化','Daily adjustments and employment')+'</summary><ul>'+changeLog(j,t,lang)+'</ul></details>'+
   '<p>'+t('本次只实际运行了所选方案。市场、就业和 AI 也在变化，单次观察不能证明因果。','Only your choice was played out. Markets, employment and AI also changed. One run cannot establish causality.')+'</p>'+
   '<div class="row">'+button('new',t('另存新局再试','Try a new save'))+button('exit',t('返回原局','Back to game'),true)+'</div>'
 }
 function render(){
  const j=w?.perspective
  const content={
   loading:()=>t('正在读取独立存档…','Loading saves…'),
   library:()=>'<h2>'+t('独立情景存档','Scenario saves')+'</h2>'+button('new',t('开始新情景','Start a new scenario'),true)+
    files.map((s,i)=>'<div class="row switch-file"><span>#'+(files.length-i)+' · '+day(s.day)+' · '+(s.key?names()[s.key]:t('待决策','Undecided'))+'</span><span class="fill"></span>'+button('load'+i,s.done?t('查看复盘','Review'):t('继续','Resume'))+'</div>').join(''),
   intro:()=>intro(j),advisor:advice,trial:comparison,run:()=>running(j),recap:()=>recap(j)
  }
  dialog.innerHTML='<div class="row switch-head"><strong>'+t('换个身份 · 政府','Switch roles · Government')+'</strong><span class="fill"></span>'+button('lang',t('EN','中文'))+button('exit',t('退出','Exit'))+'</div>'+
   '<div class="switch-body" data-stage="'+phase+'">'+content[phase]()+
   '<p class="switch-status '+(error?'bad':'muted')+'" role="status">'+(error?t('存档无法读取或写入。当前进度仅在本页可用，未覆盖其他存档。','Storage unavailable or save conflict. Unsaved progress is available only on this page.'):t('独立存档 · 不占正式槽位 · 不计排名','Separate save · No regular slot or ranking'))+'</p></div>'
  dialog.scrollTop=0
 }
 async function save(){
  if(!db){error=true;return}
  try{rev=await saveSlot(db,id,rev,id,w,'consulted');error=false}catch{error=true}
 }
 async function start(){
  id=prefix+Date.now()+'.'+crypto.getRandomValues(new Uint32Array(2)).join('.')
  w=handover()
  rev=0
  forecast=choice=null
  phase='intro'
  await save()
 }
 function close(){
  if(busy)return
  dialog.onclick=dialog.oncancel=null
  dialog.close()
  dialog.replaceChildren()
  finish()
 }
 dialog.oncancel=e=>{e.preventDefault();close()}
 dialog.onclick=async e=>{
  const action=e.target.closest('[data-switch]')?.dataset.switch
  if(!action||busy)return
  if(action==='exit')return close()
  if(phase==='trial'&&keys.includes(action)){
   choice=action
   dialog.querySelectorAll('.switch-choices button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.switch===choice)))
   dialog.querySelector('[data-cost]').textContent=reminder()
   dialog.querySelector('[data-switch=confirm]').disabled=false
   return
  }
  busy=true
  try{
   if(action==='lang')lang=t('en','zh')
   else if(action==='new')await start()
   else if(action.startsWith('load')){
    id=files[+action.slice(4)].id
    const data=await readSlot(db,id)
    w=data.w;rev=data.rev
    phase=w.perspective.closing?'recap':w.perspective.decision?'run':'intro'
   }else if(action==='advisor'||action==='intro')phase=action
   else if(action==='trial'){
    forecast=compare(w)
    if(forecast)phase='trial'
   }else if(action==='cancel'){
    forecast=choice=null
    phase='advisor'
   }else if(action==='confirm'&&confirmChoice(w,choice,forecast)){
    phase='run'
    await save()
   }else if(action==='day'||action==='run'){
    do{if(!observe(w))break}while(action==='run'&&!w.perspective.closing)
    if(w.perspective.closing)phase='recap'
    await save()
   }
  }catch{error=true}
  finally{busy=false;render()}
 }
 busy=true
 dialog.showModal()
 render()
 try{
  if(db)for(const key of await listGames(db)){
   try{
    const {w:state}=await readSlot(db,key)
    const j=state.perspective
    files.push({id:key,day:state.day,key:j.decision?.key,done:!!j.closing})
   }catch{error=true}
  }
 }catch{error=true}
 if(files.length)phase='library'
 else await start()
 busy=false
 render()
}

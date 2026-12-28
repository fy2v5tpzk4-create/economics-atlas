import {createWorld,step,applyPlan} from './engine.js'
import {advise,compose,conflicts,project} from './advisor.js'
import {events} from './content.js'
import {advance,encode,decode} from './runtime.js'

export const tutorialKey='atlas.tutorial.v1'
const role='enterprise'
const tiers=[0,25,50,75,100]
const keys=['inventory','profit','firmCash']
const readFirm=w=>{
 const {inventory,profit,cash,price,production,dailyWage}=w.firms[0]
 return {inventory,profit,firmCash:cash,price,production,dailyWage}
}
export function startLesson(){
 const w=createWorld({tutorial:true,mode:'single',role,difficulty:'easy',seed:39,
  firms:[{good:0,price:9,production:1.1,cash:180000}]})
 const opening=readFirm(w)
 for(let i=0;i<10;i++)step(w)
 return {w,opening,initial:readFirm(w),day:w.day,phase:'inventory',levels:{},forecast:null,adopted:null}
}
export function lessonPlan(s){
 return compose(advise(s.w,role,'en',0).filter(r=>['price','production'].includes(r.key)),s.levels)
}
export function simulateLesson(s){
 if(s.phase!=='simulate'||s.levels.price!==50||!tiers.includes(s.levels.production))return false
 const items=lessonPlan(s)
 const result=project(s.w,role,items,true)
 if(!result||result.days!==15)return false
 s.forecast=result
 s.items=items
 s.phase='compare'
 return true
}
export function cancelLessonPlan(s){
 if(!['simulate','compare','tradeoff','decide'].includes(s.phase))return false
 s.forecast=null
 s.items=[]
 s.levels={}
 s.phase='price'
 return true
}
export function decideLesson(s,accept){
 if(s.phase!=='decide'||s.forecast?.day!==s.w.day||typeof accept!=='boolean')return false
 if(accept&&!applyPlan(s.w,role,s.items))return false
 s.adopted=accept
 s.phase='run'
 return true
}
export function lessonDay(s){
 if(s.phase!=='run'||s.adopted===null||s.w.over||s.w.day>=s.day+15)return false
 step(s.w)
 const elapsed=s.w.day-s.day
 if(elapsed===5)s.phase='checkStock'
 if(elapsed===10)s.phase='checkWages'
 if(elapsed===15)s.phase='recap'
 return true
}
export function lessonResults(s){
 const now=readFirm(s.w)
 return keys.map(key=>{
  const {base,trial}=s.forecast.rows.find(r=>r.key===key)
  return {key,base,trial,initial:s.initial[key],actual:now[key],change:now[key]-s.initial[key],
   error:now[key]-(s.adopted?trial:base)}
 })
}

const number=x=>x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
const signed=x=>(x>0?'+':'')+number(x)
const date=day=>new Date(Date.UTC(2026,0,1+day)).toISOString().slice(0,10)
const button=(id,text,primary=false)=>'<button type="button" data-lesson="'+id+'" class="'+(primary?'primary':'')+'">'+text+'</button>'
const phases=['inventory','profit','cash','advisor','risk','price','production','simulate','compare','tradeoff','decide','run','checkStock','checkWages','recap']

// The tutorial owns its own clock and storage. Only the host may close the dialog.
export function openTutorial(dialog,language,finish){
 let lang=language,s=null,saved=null,storageOK=true,frame=0,last=0,closed=false
 const clock={paused:true,rate:1,credit:0}
 const t=(zh,en)=>lang==='zh'?zh:en
 const q=selector=>dialog.querySelector(selector)
 const label=k=>({inventory:t('库存','Inventory'),profit:t('日净利润','Daily net profit'),firmCash:t('现金','Cash'),price:t('售价','Price'),production:t('生产倍数','Output multiplier')})[k]
 const checkpoint=()=>{
  if(!s)return
  try{localStorage.setItem(tutorialKey,JSON.stringify({...s,w:encode(s.w)}))}
  catch{storageOK=false}
 }
 try{
  const data=JSON.parse(localStorage.getItem(tutorialKey))
  if(data){
   data.w=decode(data.w)
   if(data.w.config.tutorial&&phases.includes(data.phase)&&data.w.config.role===role&&data.w.day>=10&&data.w.day<=25)saved=data
  }
 }catch{storageOK=false}
 const pause=()=>{clock.paused=true;cancelAnimationFrame(frame)}
 const hide=()=>{if(document.hidden&&s){pause();checkpoint();render()}}
 const exit=(first=false)=>{
  if(closed)return
  closed=true;pause();checkpoint()
  document.removeEventListener('visibilitychange',hide)
  dialog.onclick=dialog.oncancel=null
  dialog.close()
  dialog.replaceChildren()
  finish(first,lang)
 }
 const proceed=phase=>{s.phase=phase;checkpoint();render()}
 const hint=text=>{q('[data-hint]').textContent=text}
 const choose=(options)=>'<div class="row lesson-options">'+options.map(([id,text])=>button(id,text)).join('')+'</div>'
 const moneyChoices=values=>choose(values.map((v,i)=>['answer'+i,number(v)]))
 const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const row=(a,b)=>'<div class="lesson-line"><span>'+escape(a)+'</span><b>'+escape(b)+'</b></div>'
 function comparison(recap){
  const columns=recap?[t('接手时','Start'),t('维持试算','Keep'),t('采纳试算','Apply'),t('实际','Actual'),t('实际变化','Change')]:[t('维持现状','Unchanged'),t('采纳建议','With plan')]
  return '<div class="lesson-table"><table><thead><tr><th>'+t('指标','Measure')+'</th>'+columns.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+
   lessonResults(s).map(r=>'<tr data-result="'+r.key+'"><td>'+label(r.key)+'</td>'+(recap?[number(r.initial),number(r.base),number(r.trial),number(r.actual),signed(r.change)]:[number(r.base),number(r.trial)]).map((value,i)=>'<td data-caption="'+columns[i]+'">'+value+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 }
 function panel(){
  const {w,phase:p}=s,f=w.firms[0],elapsed=w.day-s.day
  const task=(head,body,action)=>'<h2>'+head+'</h2><div class="lesson-copy">'+body+'</div>'+action
  const advice=key=>advise(w,role,lang,0).find(r=>r.key===key)
  const settings=items=>items.map(a=>row(label(a.key),number(a.base)+' → '+number(a.value))).join('')
  const card=r=>'<div class="lesson-rule">'+row(label(r.key),number(r.base)+' → '+number(r.target))+'<p>'+r.why+'</p><p>'+r.effect+'</p><p>'+t('代价 · ','Trade-off · ')+r.risk+'</p><small>'+t('确认后影响下一次日结。','Affects the next daily settlement after confirmation.')+'</small></div>'
  const cancel=button('cancel',t('取消方案','Cancel plan'))
  switch(p){
   case 'inventory':
    return task(t('今天，库存增加了多少？','How much stock did you add today?'),
     t('你接手了一家面包厂。库存是还没卖掉的面包，每天生产的加进来，成交的扣出去。','You run a bakery. Inventory is unsold bread. Add daily output and subtract sales.')+
     row(t('今日生产','Produced today'),number(f.output))+row(t('今日成交','Sold today'),number(f.sold)),
     moneyChoices([f.sold,f.output-f.sold,f.inventory]))
   case 'profit':
    return task(t('哪一个数是今天赚到的净利润？','Which figure is today’s net profit?'),
     t('产量超过销量，所以仓库里的面包变多了。现在看利润。用销售收入加补贴，再减经营成本和税费。','More was produced than sold, so stock grew. For net profit, add subsidies to sales revenue, then subtract operating costs and taxes.')+
     row(t('收入 + 补贴','Revenue + subsidy'),number(f.revenue)+' + '+number(f.subsidy))+row(t('成本 + 税费','Costs + tax'),number(f.cost)+' + '+number(f.tax)),
     moneyChoices([f.revenue,f.cash,f.profit]))
   case 'cash':
    return task(t('比开业时多了还是少了现金？','Has cash risen or fallen since opening?'),
     t('净利润按一天计算。现金是现在能用于发工资、采购和还债的余额。原料采购先付钱，成本随生产计入，现金变化和利润就可能不同。','Profit covers one day. Cash is the balance available for payroll, supplies and debt. Inputs are paid for before they are used, so cash changes can differ from profit.')+
     row(t('开业现金','Opening cash'),number(s.opening.firmCash))+row(t('当前现金','Cash now'),number(f.cash)),
     choose([['up',t('多了','Higher')],['down',t('少了','Lower')]]))
   case 'advisor':
    return task(t('找出积压的原因','Investigate the backlog'),
     row(t('日净利润','Daily net profit'),number(f.profit))+row(t('开业以来现金变化','Cash change since opening'),signed(f.cash-s.opening.firmCash))+
     t('按今天的销量，现有库存可以卖约 ','At today’s sales rate, inventory covers about ')+number(f.inventory/f.sold)+t(' 天。看看企业顾问如何权衡售价和销量。',' days. Ask the enterprise advisor how to balance price and volume.'),
     button('open',t('打开售价建议','Open pricing advice'),true))
   case 'risk':
    return task(t('降价可能有什么代价？','What might a price cut cost?'),card(advice('price')),
     choose([['margin',t('每件利润可能下降','Lower profit per unit')],['guarantee',t('保证卖完库存','Guaranteed sell-out')]]))
   case 'price':
   case 'production':{
    const r=advice(p)
    const half=compose([r],{[p]:50})[0].value
    return task(p==='price'?t('只采纳降价幅度的一半','Try half of the price cut'):t('单独选择生产调整比例','Choose the production adjustment separately'),
     card(r)+(p==='price'?t('50% 指只改变建议幅度的一半，售价会变为 ','50% applies half of the proposed change. Your price would be ')+number(half)+t('，不会把售价减半。',' instead of half the original price.'):
     t('售价已在草案中设为 50%。生产可以选任意一档，0% 保持原样。两项都还没有执行。','The draft uses 50% of the price cut. Choose any production share. 0% keeps output unchanged. Nothing has been applied.')),
     choose(tiers.map(n=>['tier'+n,n+'%'])))
   }
   case 'simulate':{
    const plan=lessonPlan(s)
    return task(t('试算接下来 15 天','Compare the next 15 days'),
     settings(plan)+conflicts(w,role,plan,lang).map(x=>'<p class="bad">'+x+'</p>').join('')+
     t('两份副本分别维持现状和采用草案。它们共享试算种子，保留 AI，不加入新随机事件。教学局仍然暂停。','Two copies will keep current settings or use the draft. They share a test seed and active AI, with no new random shocks. Your lesson stays paused.'),
     '<div class="row">'+button('simulate',t('运行 15 天试算','Run 15-day comparison'),true)+cancel+'</div>')
   }
   case 'compare':
   case 'tradeoff':{
    const k=p==='compare'?'inventory':'profit'
    return task(k==='inventory'?t('哪一组的期末库存更低？','Which path ends with less inventory?'):t('哪一组的期末日净利润更高？','Which path has higher net profit on the final day?'),
     comparison(false)+t('表中是第 15 天的数值。试算帮助比较取舍，不保证实际结果。','These are day 15 figures. The comparison illustrates trade-offs and cannot guarantee results.'),
     choose([['base',t('维持现状','Unchanged')],['trial',t('采纳建议','With plan')]])+cancel)
   }
   case 'decide':
    return task(t('选择教学局的经营方案','Choose your operating plan'),
     settings(s.items)+comparison(false)+t('清库存和提高日利润可能有不同的最优选择。两条路径都能完成教程，确认后才会应用草案。','Stock clearance and profit may favour different choices. Both paths complete the lesson. The draft only takes effect if confirmed.'),
     choose([['accept',t('确认采纳','Confirm plan')],['decline',t('不采纳，维持现状','Decline and keep settings')]])+cancel)
   case 'run':{
    const until=elapsed<5?5:elapsed<10?10:15
    const text=s.adopted?t('已采纳草案。','Plan applied. '):t('保留了原设置。','Original settings retained. ')
    return task(t('观察真实日结','Watch daily settlement')+' · <span data-elapsed>'+elapsed+'</span> / 15',
     text+t('现在推进教学局，政府和家庭由 AI 决策。将在第 ','Advance the lesson with AI government and households. The clock pauses automatically on day ')+until+t(' 天自动暂停。','.')+
     row(t('售价 / 生产倍数','Price / output multiplier'),number(f.price)+' / '+number(f.production))+
     '<div data-turnover>'+row(t('今日生产 / 成交','Production / sales'),number(f.output)+' / '+number(f.sold))+'</div>',
     '<div class="row">'+button('play',clock.paused?t('推进教学时间','Run lesson clock'):t('暂停','Pause'),true)+
     '<select aria-label="'+t('速度','Speed')+'" data-speed>'+[1,2,3,4,5].map(n=>'<option '+(n===clock.rate?'selected':'')+' value="'+n+'">'+t('速度 ','Speed ')+n+'</option>').join('')+'</select></div>')
   }
   case 'checkStock':
    return task(t('五天后，库存往哪个方向变了？','After five days, which way did inventory move?'),
     row(t('接手库存','Initial stock'),number(s.initial.inventory))+row(t('当前库存','Current stock'),number(f.inventory))+
     t('对比两个余额。单日成交量只能解释这段变化的一部分。','Compare the two balances. Today’s sales explain only part of the change.'),
     choose([['up',t('增加','Up')],['down',t('减少','Down')]]))
   case 'checkWages':
    return task(t('十天后，实际日薪变了吗？','After ten days, what happened to the wage paid?'),
     row(t('接手日薪','Starting daily wage'),number(s.initial.dailyWage))+row(t('当前日薪','Current daily wage'),number(f.dailyWage))+
     row(t('生效事件','Active events'),w.active.map(a=>events[a.index][lang]).join(' · ')||'—')+
     t('事件会改变真实成本。试算时没有引入新的随机事件。','Events can change actual costs. The projection introduced no new shocks.'),
     choose([['up',t('上升','Rose')],['same',t('不变','Unchanged')],['down',t('下降','Fell')]]))
   case 'recap':{
    const results=lessonResults(s)
    return task(t('教程完成 · 经营复盘','Lesson complete · Debrief'),
     t('你的选择 · ','Your choice · ')+(s.adopted?t('采纳草案','Applied plan'):t('维持现状','Unchanged'))+
     comparison(true)+t('实际变化为期末减去接手时的数值，按原始精度计算后四舍五入。','Change compares the final day with the starting day, rounded after subtraction.')+
     row(t('实际库存与所选路径试算之差','Stock vs chosen projection'),signed(results[0].error))+
     row(t('实际日利润与所选路径试算之差','Daily profit vs chosen projection'),signed(results[1].error))+
     row(t('实际现金与所选路径试算之差','Cash vs chosen projection'),signed(results[2].error))+
     row(t('期间事件','Events during play'),w.logs.filter(l=>l.role==='event'&&l.day>s.day).map(l=>l[lang]).join(' · ')||'—')+
     row(t('日薪变化','Daily wage change'),signed(f.dailyWage-s.initial.dailyWage))+
     t('试算使用独立随机种子。实际市场、事件和 AI 反应都可能改变结果。请对照自己选择的那一列，另一种做法的实际结果仍然未知。','The projection used a separate seed. Markets, events and AI responses can change outcomes. Compare actual results with the path you chose. The other path remains an estimate.'),
     '<div class="row">'+button('first',t('推荐首局','Recommended first game'),true)+button('exit',t('返回主菜单','Back to menu'))+button('restart',t('重玩教程','Replay'))+'</div>')
   }
  }
 }
 function details(w){
  const f=w.firms[0]
  return row(t('面包市价 / 本厂售价','Market / bakery price'),number(w.market[f.good].price)+' / '+number(f.price))+
    row(t('成交 / 生产','Sales / production'),number(f.sold)+' / '+number(f.output))+
    row(t('每日成本 / 税费','Daily cost / tax'),number(f.cost)+' / '+number(f.tax))+
    row(t('雇员 / 日薪','Staff / wage'),f.employees+' / '+number(f.dailyWage))+
    row(t('政府税收 / 家庭净储蓄','Tax receipts / household saving'),number(w.stats.tax)+' / '+number(w.stats.saving))+
    w.logs.filter(l=>l.role!=='enterprise').slice(0,6).map(l=>row(date(l.day),l[lang])).join('')
 }
 function render(keep=false){
  const scroll=dialog.scrollTop
  const expanded=!!q('details[open]')
  dialog.lang=lang
  const top='<div class="lesson-top"><strong>'+t('新手教程','Tutorial')+'</strong><span class="fill"></span>'+button('language',t('EN','中文'))+button('exit',t('退出','Exit'))+'</div>'
  let html
  if(!s){
   const ongoing=saved&&saved.phase!=='recap'
   html='<div class="lesson-cover"><span class="chip">'+t('约 10 分钟 · 企业','About 10 min · Enterprise')+'</span><h1>'+t('面包厂的库存积压','A bakery with too much stock')+'</h1><p>'+
    t('你负责一家面包厂。先读懂库存、利润和现金，再向顾问请教。试算两种做法，亲自经营 15 天，最后核对结果。','Run a bakery. Read stock, profit and cash, consult your advisor, compare two paths and check the outcome after 15 days.')+'</p><p class="muted">'+
    t('政府与家庭由 AI 管理。教学进度独立保存，不参加排名，退出后可继续。','AI manages government and households. This separate, unranked lesson saves progress for later.')+'</p><div class="row">'+
    (ongoing?button('resume',t('继续教程','Resume'),true):'')+button('restart',saved?t('重玩教程','Replay'):t('开始教程','Start tutorial'),!ongoing)+button('skip',t('跳过教程','Skip tutorial'))+'</div></div>'
  }else{
   const w=s.w,now=readFirm(w),p=s.phase
   const stage=['inventory','profit','cash'].includes(p)?1:['advisor','risk'].includes(p)?2:['price','production'].includes(p)?3:['simulate','compare','tradeoff'].includes(p)?4:p==='decide'?5:p==='recap'?7:6
   const chapter=t(['读懂账目','咨询顾问','练习采纳','比较试算','做出决定','观察日结','复盘'],['Read accounts','Ask for advice','Draft changes','Compare','Decide','Observe','Review'])[stage-1]
   html='<div class="row lesson-caption"><b>'+stage+' / 7 · '+chapter+'</b><span class="fill"></span><span data-date>'+date(w.day)+'</span> · '+(clock.paused?t('暂停','Paused'):t('运行中','Running'))+'</div><progress class="lesson-progress" value="'+stage+'" max="7"></progress>'+
    '<div class="lesson-stats">'+keys.map(k=>'<div class="'+(k===(p==='cash'?'firmCash':p)?'focused':'')+'"><small>'+label(k)+'</small><strong>'+number(now[k])+'</strong></div>').join('')+'</div>'+
    '<section class="card lesson-task" data-phase="'+p+'">'+panel()+'<div role="status" data-hint></div></section>'+
    '<details class="lesson-details" '+(expanded?'open':'')+'><summary>'+t('展开经营、市场和 AI 动态','Operations, market and AI activity')+'</summary>'+
    '<section>'+details(w)+'</section>'+'</details>'
  }
  dialog.innerHTML=top+'<div class="lesson-body">'+html+(storageOK?'':'<p class="bad">'+t('无法读取或保存教学进度，请在本页完成。','Lesson storage unavailable. Finish in this tab.')+'</p>')+'</div>'
  dialog.scrollTop=keep?scroll:0
  if(q('[data-speed]'))q('[data-speed]').onchange=e=>{clock.rate=Number(e.target.value)}
 }
 function tick(time){
  if(closed||clock.paused)return
  const day=s.w.day
  advance(clock,Math.max(0,Math.min(time-last,1000)),()=>{
   lessonDay(s)
   if(s.phase!=='run')pause()
  })
  last=time
  if(day!==s.w.day){
   checkpoint()
   if(clock.paused)render()
   else{
    // Keep touch targets and keyboard focus stable while the ledger updates.
    const now=readFirm(s.w),f=s.w.firms[0]
    q('[data-elapsed]').textContent=s.w.day-s.day
    q('[data-date]').textContent=date(s.w.day)
    q('[data-turnover] b').textContent=number(f.output)+' / '+number(f.sold)
    dialog.querySelectorAll('.lesson-stats strong').forEach((el,i)=>el.textContent=number(now[keys[i]]))
    q('.lesson-details section').innerHTML=details(s.w)
   }
  }
  if(!clock.paused)frame=requestAnimationFrame(tick)
 }
 function check(ok,next,tip){
  if(ok)proceed(next)
  else hint(tip)
 }
 dialog.onclick=e=>{
  const b=e.target.closest('[data-lesson]')
  if(!b||closed)return
  const id=b.dataset.lesson
  if(id==='first'&&s?.phase==='recap')return exit(true)
  if(id==='exit'||id==='skip')return exit()
  if(id==='language'){lang=t('en','zh');render(true);return}
  if(id==='restart'||id==='resume'){
   pause();clock.credit=0;clock.rate=1
   s=id==='resume'?saved:startLesson()
   checkpoint();render();return
  }
  if(!s)return
  const {phase:p,w}=s,f=w.firms[0]
  const direction=(a,b)=>a>b?'up':a<b?'down':'same'
  const again=t('再比较一下上面两个数字。','Compare the two figures above again.')
  if(id==='cancel'&&cancelLessonPlan(s)){checkpoint();render();return}
  if(p==='inventory'||p==='profit'){
   const v=p==='inventory'?[f.sold,f.output-f.sold,f.inventory]:[f.revenue,f.cash,f.profit]
   const expected=p==='inventory'?f.output-f.sold:f.revenue+f.subsidy-f.cost-f.tax
   return check(Math.abs(v[+id.slice(6)]-expected)<.005,p==='inventory'?'profit':'cash',
    p==='inventory'?t('用今日生产减去今日成交。','Subtract units sold from units made.'):t('收入还要扣除成本和税费，并加上补贴。','Subtract costs and taxes, then include the subsidy.'))
  }
  if(p==='cash')return check(id===direction(f.cash,s.opening.firmCash),'advisor',again)
  if(p==='advisor'&&id==='open')return proceed('risk')
  if(p==='risk')return check(id==='margin'&&advise(w,role,lang,0).some(r=>r.key==='price'&&r.delta<0),'price',t('买家也可以选择其他企业。请看建议里的代价。','Buyers can choose other firms. Check the trade-off.'))
  if(p==='price'||p==='production'){
   const level=+id.slice(4)
   if(!tiers.includes(level))return
   if(p==='price'&&level!==50){
    const a=compose(advise(w,role,lang,0),{price:level})[0]
    return hint(t('这个选择对应售价 ','This choice gives a price of ')+number(a?.value??f.price)+t('。请试试 50%。','. Try 50%.'))
   }
   s.levels[p]=level
   if(p==='price'){
    const a=lessonPlan(s).find(item=>item.key==='price')
    const r=advise(w,role,lang,0).find(item=>item.key==='price')
    if(!a||Math.abs(a.value-(r.target+r.base)/2)>1e-8)return
   }
   return proceed(p==='price'?'production':'simulate')
  }
  if(id==='simulate'&&simulateLesson(s)){checkpoint();render();return}
  if(p==='compare'||p==='tradeoff'){
   const {trial,base}=lessonResults(s)[p==='compare'?0:1]
   const choice=(p==='compare'?trial<base:trial>base)?'trial':'base'
   return check(id===choice,p==='compare'?'tradeoff':'decide',again)
  }
  if(p==='decide'&&['accept','decline'].includes(id)&&decideLesson(s,id==='accept')){
   checkpoint();render();return
  }
  if(p==='run'&&id==='play'){
   if(clock.paused){
    clock.paused=false;last=performance.now();frame=requestAnimationFrame(tick)
   }else pause()
   render(true);return
  }
  if(p==='checkStock')return check(id===direction(f.inventory,s.initial.inventory),'run',again)
  if(p==='checkWages')return check(id===direction(f.dailyWage,s.initial.dailyWage),'run',again)
 }
 dialog.oncancel=e=>{e.preventDefault();exit()}
 document.addEventListener('visibilitychange',hide)
 render()
 dialog.showModal()
}

import {renderClassroom} from './classroom.js'
import {openPerspective} from './switchview.js'
import {openTutorial} from './tutorial.js'
import {briefing,renderAdvisor} from './advisor.js'
import {recommendedWorld,validJournal,firstHome,finishMonth,reviewHtml,submitSetting,submitPlan,saveTrial} from './first.js'
import {createWorld,step} from './engine.js'
import {goods,industries,events,scenarios,renderTasks} from './content.js'
import {renderControls,renderEditor} from './controls.js'
import {renderLearning} from './learning.js'
import {renderReports} from './reports.js'
import {renderCoop} from './coop.js'
import {advance,database,readSlot,saveSlot,encode,decode} from './runtime.js'

const $=q=>document.querySelector(q), view=$('#view'),dialog=$('#setup')
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
const roles=['government','enterprise','consumer'],modes=['single','linked','sandbox','scenario'],levels=['easy','normal','hard']
let lang='zh',slot=1,db,local,session,role,tab='overview',metric='gdp',industry=-1,refresh,timer
const clock={paused:true,credit:0,rate:2}
const narrow=()=>innerWidth<=1050
const t=(zh,en)=>lang==='zh'?zh:en
const labels={
 event:['事件','Event'],government:['政府','Government'],enterprise:['企业','Enterprise'],consumer:['家庭','Consumer'],all:['三方','All'],
 single:['单身份','Single role'],linked:['三方联动','Linked'],sandbox:['自由沙盒','Sandbox'],scenario:['情景挑战','Scenario'],coop:['私人房间','Co-op'],
 easy:['简单','Easy'],normal:['普通','Normal'],hard:['困难','Hard'],
 advisor:['经济顾问','Advisor'],unaided:['无辅助','Unaided'],briefed:['自动提示','Tips'],consulted:['查看方案','Consulted'],adopted:['已采纳','Adopted'],legacy:['旧记录','Legacy'],
 overview:['经济总览','Overview'],market:['产业市场','Markets'],controls:['决策中心','Decisions'],tasks:['挑战任务','Challenges'],classroom:['经济图表与课堂讲评','Classroom'],learning:['经济实验室','Learning lab'],reports:['统计报告','Reports'],files:['存档与排名','Saves & ranks'],
 gdp:['模拟 GDP','Simulated GDP'],unemployment:['失业率（含未求职）','Jobless incl. inactive'],inflation:['通胀率','Inflation'],standard:['生活水平','Living standard'],cpi:['消费价格指数','CPI'],debt:['政府债务','Public debt'],
 tax:['税收收入','Tax receipts'],profit:['集团净利润','Group net profit'],saving:['家庭净储蓄','Net savings']
}
const icons={
 overview:'M3 3H10V10H3Z M14 3H21V10H14Z M3 14H10V21H3Z M14 14H21V21H14Z',
 advisor:'M3 4H21V17H11L5 21V17H3ZM7 9H17M7 12H14',
 controls:'M3 6H9M13 6H21M3 18H14M18 18H21M9 3H13V9H9ZM14 15H18V21H14Z',
 market:'M3 21V10L10 6V11L17 6V11H21V21ZM7 15V17M12 15V17M17 15V17',
 reports:'M3 3V21H22M7 16V11M13 16V4M19 16V8',
 tasks:'M5 22V3H20L16 8L20 13H5',
 classroom:'M3 2V21H22M5 5L20 18M6 18L19 4',
 learning:'M2 5Q7 2 12 6Q17 2 22 5V20Q17 17 12 21Q7 17 2 20ZM12 6V21',
 coop:'M8 7a4 4 0 1 0 .01 0M2 22Q2 16 8 16T14 22M17 7a3 3 0 1 0 .01 0M16 16Q22 16 22 22',
 files:'M3 3H17L21 7V21H3ZM7 3V10H16V3M7 21V14H17V21'
}
const title=k=>labels[k]?t(...labels[k]):'—'
const date=day=>new Date(Date.UTC(2026,0,1+day)).toISOString().slice(0,10)
const num=(v,d=1)=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:d}):'—'
const pct=v=>num(v*100)+'%'
const fmt=(k,v)=>['unemployment','inflation'].includes(k)?pct(v):num(v)
const world=()=>session?.world||local.w
const who=()=>session?.role||role
const notify=msg=>{clearTimeout(timer);$('#toast').textContent=msg;$('#toast').hidden=false;timer=setTimeout(()=>$('#toast').hidden=true,3200)}
const warn=msg=>{$('#notice').textContent=msg;$('#notice').hidden=!msg}
const choose=(id,items,val,f=title)=>'<select id="'+id+'">'+items.map(x=>'<option value="'+x+'" '+(x===val?'selected':'')+'>'+f(x)+'</option>').join('')+'</select>'
function switchRoles(){
 if(session||$('#lesson').open||$('#perspective').open)return
 clock.paused=true;header()
 if(narrow())$('nav').hidden=true
 openPerspective($('#perspective'),db,lang,()=>{last=performance.now();header()})
}
function nav(){
 document.documentElement.lang=lang
 $('#language').textContent=t('EN','中文')
 $('nav').innerHTML='<button id="tutorial" '+(session?'disabled':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M10 8L16 12L10 16Z"/></svg>'+t('新手教程','Tutorial')+'</button><button id="recommended" '+(session?'disabled':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 21V3H20L16 8L20 13H5"/></svg>'+t('推荐首局','First game')+'</button><button id="switch-roles" '+(session?'disabled':'')+'><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 7H21L16 2M21 17H3L8 22"/></svg>'+t('换个身份','Switch roles')+'</button>'+Object.entries(icons).map(([k,path])=>'<button data-tab="'+k+'" class="'+(tab===k?'on':'')+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="'+path+'"/></svg>'+title(k)+'</button>').join('')+'<hr style="border:1px solid var(--line)"><button class="primary" id="new" '+(session?'disabled':'')+'>＋ '+t('新建世界','New world')+'</button><small>ATLAS · ATLAS_VERSION<br>'+t('模拟数据，仅供学习','Simulation for study')+'</small>'
 $('#switch-roles').onclick=switchRoles
 $('#recommended').onclick=()=>launchFirst()
 $('#tutorial').onclick=()=>{
 if(session||$('#lesson').open)return
 clock.paused=true;header()
 if(narrow())$('nav').hidden=true
 openTutorial($('#lesson'),lang,(first,language)=>{last=performance.now();header();if(first)launchFirst(language)})
 }
 $('#new').onclick=()=>{if(narrow())$('nav').hidden=true;setup()}
 $('#left').ariaLabel=t('导航菜单','Navigation')
 $('#right').ariaLabel=t('经济动态','Economic wire')
 $('#theme').ariaLabel=t('切换主题','Switch theme')
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{if(narrow())$('nav').hidden=true;go(b.dataset.tab)})
}
function header(){
 const w=world(),c=session||clock
 $('#date').textContent=date(w.day)
 $('#clock').innerHTML='<button id="pause" class="on" '+(w.over?'disabled':'')+'>'+(c.paused?'▶ '+t('运行','Run'):'Ⅱ '+t('暂停','Pause'))+'</button>'+[1,2,3,4,5].map(n=>'<button class="'+(n===c.rate?'on':'')+'" data-rate="'+n+'">'+n+'</button>').join('')
 $('#pause').onclick=()=>{if(session)return session.pause();clock.paused=!clock.paused;last=performance.now();header();if(clock.paused)saveOnPause();else $('#save-state').hidden=true}
 document.querySelectorAll('[data-rate]').forEach(b=>b.onclick=()=>{if(session)return session.speed(+b.dataset.rate);clock.rate=+b.dataset.rate;header()})
 status()
}
function status(){
 const w=world(),c=w.config
 $('#date').textContent=date(w.day)
 $('#status').innerHTML='<span class="chip">'+title(c.mode)+' · '+title(who())+'</span>'+roles.map((r,i)=>'<span>'+title(r)+' <b class="'+(w.ratios[i]>=1?'ok':'bad')+'">'+pct(w.ratios[i])+'</b></span>').join('')+'<span class="fill"></span><b class="bad">'+(w.over?t('生存结束','Game over'):w.crisis?t('危机剩余 ','Crisis · ')+w.crisis+t(' 天',' days'):'')+'</b><small>'+title(c.difficulty)+'</small>'
 document.body.style.setProperty('--bar-height',$('header').offsetHeight+'px')
}
function feed(){
 const w=world()
 $('aside').innerHTML='<h3>'+t('经济动态','Economic wire')+'</h3>'+w.active.map(a=>'<article class="bad">'+events[a.index][lang]+' · '+a.remaining+t(' 天','d')+'</article>').join('')+(w.logs.slice(0,24).map(l=>'<article><small>'+date(l.day)+' · '+title(l.role)+'</small><div></div></article>').join('')||'<p class="muted">'+t('运行后显示决策与事件。','Start the clock to see decisions.')+'</p>')
 const rows=w.logs.slice(0,24)
 document.querySelectorAll('aside article div').forEach((d,i)=>d.textContent=rows[i][lang])
}
function trend(w){
 const rows=w.history.slice(-180),vals=rows.map(r=>r[metric])
 if(vals.length<2)return '<p class="muted">'+t('点击顶部「运行」，两天后显示走势。','Press Run to plot after two days.')+'</p>'
 const lo=Math.min(...vals),hi=Math.max(...vals)
 const path=vals.map((v,i)=>(i?'L':'M')+(i*800/(vals.length-1)).toFixed(1)+' '+(hi===lo?90:175-(v-lo)*165/(hi-lo)).toFixed(1)).join('')
 return '<div class="row"><small>'+date(rows[0].day)+'</small><span class="fill"></span><small>'+fmt(metric,lo)+' – '+fmt(metric,hi)+'</small></div><svg viewBox="0 0 800 185" preserveAspectRatio="none" class="trend"><defs><linearGradient id="area" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".32"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".015"/></linearGradient></defs><path d="M0 10H800M0 65H800M0 120H800M0 175H800" stroke="var(--line)" stroke-dasharray="5 4"/><path fill="url(#area)" d="'+path+'V185H0Z"/><path d="'+path+'" stroke="var(--accent)" stroke-width="3" fill="none"/></svg>'
}
function assist(level){
 if(session)return
 const order=['unaided','briefed','consulted','adopted']
 if(order.indexOf(level)>order.indexOf(local.assist)){
  local.assist=level
  if(level==='consulted')save()
 }
}
function overview(w){
 const c=w.config
 const tip=briefing(w,who(),lang)
 if(tip)assist('briefed')
 const legacy=(w.capitalOnlyFrom??w.day+1)>1
 const method=legacy&&metric==='gdp'?'<p class="muted">'+t('第 '+(w.capitalOnlyFrom??w.day+1)+' 天起，模拟 GDP 不再计入中间营销服务。旧日值已保留。','From day '+(w.capitalOnlyFrom??w.day+1)+' simulated GDP excludes intermediate marketing services. Earlier figures are unchanged.')+'</p>':''
 view.innerHTML=(w.first?firstHome(w,lang):'')+tip+method+'<div class="metrics">'+['gdp','inflation','unemployment','debt','cpi','standard'].map(k=>'<button data-metric="'+k+'" class="card '+(metric===k?'chip':'')+'"><small>'+title(k)+'</small><strong>'+fmt(k,w.stats[k])+'</strong></button>').join('')+'</div><section class="card"><div class="row"><h3>'+title(metric)+'</h3><span class="fill"></span><small>'+t('每日 · 最近 180 天','Daily · Last 180 days')+'</small></div>'+trend(w)+'</section><br><div class="grid">'+['tax','profit','saving'].map((k,i)=>'<section class="card"><small>'+title(roles[i])+' / '+title(k)+'</small><h2>'+num(w.stats[k],2)+'</h2><progress max="1" value="'+Math.max(0,w.ratios[i])+'" style="accent-color:var(--accent);width:100%"></progress><div>'+t('日目标 ','Daily target ')+num(w.targets?.[i])+' · '+pct(w.ratios[i])+'</div></section>').join('')+'</div><br><p class="muted">'+t('上方金额为当日值，达标率按最近 30 日及生存约束计算。','Amounts are daily. Ratios use up to 30 days and survival constraints.')+'</p><p>'+(c.mode==='sandbox'?t('沙盒不强制结束。','No forced end in sandbox.'):t('至少 '+w.failures+' 方未达标并持续 '+w.crisisDays+' 天即结束。',w.failures+' or more below target for '+w.crisisDays+' days ends the game.'))+'</p>'+(c.mode==='scenario'?'<section class="card">'+scenarios[c.scenario][lang]+' · '+scenarios[c.scenario].brief[lang]+'</section>':'')
}
function market(){
 view.innerHTML='<div class="row">'+choose('sector',[-1,...industries.keys()],industry,n=>n<0?t('所有产业','All industries'):industries[n][lang])+'</div><br><section class="card"><table><thead><tr>'+t('商品 价格 供给 需求 成交 进口 出口 库存','Good Price Supply Demand Sales Imports Exports Stock').split(' ').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody></tbody></table></section>'
 refresh=w=>{view.querySelector('tbody').innerHTML=w.market.map((m,i)=>industry!==-1&&goods[i].industry!==industry?'':'<tr><td>'+goods[i][lang]+'</td>'+[m.price,m.supply,m.demand,m.sold,m.imports,m.exports,w.firms.filter(f=>f.good===i).reduce((s,f)=>s+f.inventory,0)].map(x=>'<td>'+num(x,2)+'</td>').join('')+'</tr>').join('')}
 $('#sector').onchange=e=>{industry=+e.target.value;refresh(world())}
 refresh(world())
}
function go(next){
 tab=next
 nav();header();feed()
 refresh=null
 const w=world()
 $('#heading').innerHTML='<h1>'+title(tab)+'</h1><span class="fill"></span>'+(['controls','advisor'].includes(tab)&&!session&&w.config.mode!=='single'?roles.map(r=>'<button class="'+(r===role?'primary':'')+'" data-role="'+r+'">'+title(r)+'</button>').join(''):'')
 if(tab==='overview'&&!session){
 const start=document.createElement('button')
 start.textContent=t('选择身份与模式','Choose role & mode')
 start.onclick=setup
 if(!w.day&&narrow()){
 const lesson=document.createElement('button')
 lesson.textContent=t('新手教程','Tutorial')
 lesson.onclick=()=>$('#tutorial').click()
 const recommended=document.createElement('button')
 recommended.textContent=t('推荐首局','First game')
 recommended.onclick=()=>launchFirst()
 $('#heading').append(lesson)
 if(!w.first)$('#heading').append(recommended)
 }
 $('#heading').append(start)
 }
 document.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;go(tab)})
 view.innerHTML='<div></div>'
 const pane=view.firstChild
 if(tab==='overview'){let displayed=w.day;refresh=state=>{if(state.day!==displayed){overview(state);displayed=state.day}};overview(w)}
 if(tab==='market')market()
 if(tab==='advisor'){
 if(!w.over)assist('consulted')
 refresh=renderAdvisor(pane,lang,w,who(),(plan,forecast)=>{
 const ok=session?session.plan(plan):submitPlan(local.w,role,plan,forecast)
 if(ok&&!session){
 assist('adopted')
 save();status();feed()
 }
 notify(ok?(session?t('已发送，等待服务器验证','Sent for server validation'):t('组合已提交','Plan submitted')):t('未执行，请重新分析','No changes. Reassess first.'))
 return ok
 },(forecast,plan)=>{
 if(session||!saveTrial(local.w,forecast,plan))return false
 save()
 return true
 })
 }
 if(tab==='controls')refresh=renderControls(pane,lang,w,who(),action=>{
 if(session)return session.send(action)
 const ok=submitSetting(local.w,role,action)
 if(ok){save();status();feed()}
 return ok
 })
 if(tab==='classroom')renderClassroom(pane,lang,w)
 if(tab==='learning')renderLearning(pane,lang)
 if(tab==='tasks')refresh=renderTasks(pane,lang,w)
 if(tab==='reports')refresh=renderReports(pane,lang,w)
 if(tab==='files')files(pane)
 if(tab==='coop'){
 if(!session&&!clock.paused)save()
 clock.paused=true;header()
 renderCoop(pane,lang,s=>{
 const change=!!session!==!!s
 session=s
 if(change){nav();if(tab!=='coop'){go('overview');return}}
 header();paint()
 })
 }
}
view.addEventListener('click',e=>{
 if(e.target.closest('[data-guide]')&&world().first){
 world().first.guide=!world().first.guide
 overview(world());save();return
 }
 if(e.target.closest('[data-review]')){showReview();return}
 if(e.target.closest('[data-manage]')){go('controls');return}
 if(e.target.closest('[data-consult]')){go('advisor');return}
 const b=e.target.closest('button[data-metric]')
 if(b){metric=b.dataset.metric;overview(world())}
})
function paint(){
 status()
 if(!$('aside').hidden)feed()
 if(typeof refresh==='function')refresh(world())
}
// Pausing freezes the clock immediately. Persistence completes asynchronously.
async function saveOnPause(){
 const game=local,indicator=$('#save-state')
 indicator.dataset.state='saving'
 indicator.textContent=t('保存中，请稍候…','Saving, please wait…')
 indicator.hidden=false
 const request=save()
 game.pauseWrite=request
 const ok=await request
 if(local!==game||game.pauseWrite!==request)return
 indicator.dataset.state=ok?'saved':'failed'
 indicator.textContent=ok?t('已保存','Saved'):t('未保存，请导出备份','Not saved. Export a backup.')
 setTimeout(()=>{if(local===game&&game.pauseWrite===request)indicator.hidden=true},ok?1600:4000)
}
let writing=Promise.resolve()
function save(){
 const game=local,key=slot
 if(!db||game.conflict||session)return Promise.resolve(false)
 writing=writing.then(async()=>{
 if(game.conflict)return false
 try{
 game.rev=await saveSlot(db,key,game.rev,game.id,game.w,game.assist)
 warn('')
 return true
 }catch(err){
 if(err.message==='CONFLICT'){
 game.conflict=true;clock.paused=true;header()
 warn(t('另一标签页已更改存档。已停止自动保存，请导出备份或重新载入。','Save changed elsewhere. Autosave stopped. Export a copy or reload.'))
 }else warn(t('保存失败，请导出备份。','Save failed. Export a backup.'))
 return false
 }
 })
 return writing
}
function load(data,key){
 $('#save-state').hidden=true
 slot=key
 local={w:data.w,rev:data.rev,id:data.id||uid(),assist:data.assist||'unaided'}
 role=local.w.config.role
 clock.paused=true;clock.credit=0
 try{localStorage.setItem('atlas.slot',slot)}catch{}
 go('overview')
 if(db)warn('')
 if(data.recovered)notify(t('已恢复上一份快照','Recovered previous snapshot'))
}
let launching=false
async function launchFirst(language=lang){
 if(session||launching||dialog.open)return
 launching=true
 clock.paused=true
 header()
 if(narrow())$('nav').hidden=true
 const start=async(key,rev)=>{
  const game=recommendedWorld(),id=uid()
  // Commit the new slot before switching away from the current world.
  const next=db?await saveSlot(db,key,rev,id,game,'briefed'):0
  lang=language
  clock.rate=1
  load({w:game,id,rev:next,assist:'briefed'},key)
  notify(t('首局已暂停 · 存档 ','Paused · save slot ')+key)
 }
 try{
  if(!db){
   if(confirm(t('本浏览器无法存档，离开当前世界会丢失未保存进度。继续？','Storage unavailable. Leave this world and lose unsaved progress?')))await start(slot,0)
   return
  }
  await writing
  if(local.conflict){warn(t('当前存档有冲突，请先导出备份或重新载入。','Conflicting save. Export a backup or reload first.'));return}
  const current=await readSlot(db,slot)
  if(current.rev!==local.rev)throw Error('conflict')
  if((local.w.day||local.rev)&&current.raw!==encode(local.w)&&!await save())return
  const choices=[]
  for(let i=1;i<=4;i++){
   const candidate=(slot+i-1)%4+1
   const data=await readSlot(db,candidate)
   if(!data.rev){await start(candidate,0);return}
   choices.push({key:candidate,...data})
  }
  dialog.innerHTML='<h2>'+t('选择要替换的存档','Choose a save to replace')+'</h2><p>'+t('四个槽位均已使用。请选择一个槽位，或取消返回。','All four slots are occupied. Choose a slot or cancel.')+'</p><div class="row">'+
    choices.map(d=>'<button data-replace="'+d.key+'">'+d.key+' · '+date(d.w.day)+' · '+title(d.w.config.mode)+'</button>').join('')+'</div><button id="cancel-slot">'+t('取消','Cancel')+'</button>'
  dialog.querySelectorAll('[data-replace]').forEach((b,i)=>b.onclick=async()=>{
   const {key,rev}=choices[i]
   if(!confirm(t('确定覆盖存档 ','Replace save ')+key+'?'))return
   dialog.close()
   try{await start(key,rev)}catch{warn(t('存档已变更或无法写入。','Slot changed or write failed.'))}
  })
  $('#cancel-slot').onclick=()=>dialog.close()
  dialog.showModal()
 }catch{warn(t('无法安全创建存档，请检查空间或重新载入。','Could not create a save safely. Check storage or reload.'))}
 finally{launching=false}
}
function showReview(){
 const w=world()
 if(!w.first?.review||dialog.open)return
 clock.paused=true
 header()
 dialog.innerHTML=reviewHtml(w,lang)+'<div class="row"><button class="primary" data-continue>'+t('继续经营','Continue running')+'</button><button data-switch-roles>'+t('换个身份','Switch roles')+'</button><button data-dismiss>'+t('关闭并保持暂停','Stay paused')+'</button></div>'
 dialog.querySelector('[data-continue]').onclick=()=>{
  dialog.close()
  if(!w.over){clock.paused=false;last=performance.now();header()}
 }
 dialog.querySelector('[data-switch-roles]').onclick=()=>{dialog.close();switchRoles()}
 dialog.querySelector('[data-dismiss]').onclick=()=>dialog.close()
 dialog.showModal()
 dialog.scrollTop=0
}
async function setup(){
 if(session)return
 clock.paused=true;header()
 if(db&&local.w.day>0&&!local.conflict&&!await save())return
 const custom={}
 dialog.innerHTML='<div class="row"><h2>'+t('创建经济世界','Create economy')+'</h2><span class="fill"></span><button id="close">✕</button></div><div class="grid">'+
 [[t('模式','Mode'),choose('mode',modes,'single')],[t('身份','Role'),choose('role',roles,'government')],[t('难度','Difficulty'),choose('difficulty',levels,'normal')],[t('随机种子','Seed'),'<input type="number" id="seed" value="123">'],[t('独立存档','Save slot'),choose('slot',[1,2,3,4],slot%4+1,String)],[title('scenario'),choose('scenario',[...scenarios.keys()],0,i=>scenarios[i][lang])]].map(([k,v])=>'<label>'+k+v+'</label>').join('')+'</div><p id="brief"></p><p class="muted">'+t('简单、普通、困难分别在 3、2、1 方未达标时触发 30 天危机。恢复达标可解除。','Easy, normal and hard trigger a 30-day crisis at 3, 2 or 1 failing roles. Recover to cancel.')+'</p><div id="custom"></div><button class="primary" id="start">'+t('开始模拟','Start simulation')+'</button>'
 function show(){
 const m=$('#mode').value
 $('#role').parentNode.hidden=m!=='single'
 $('#scenario').parentNode.hidden=m!=='scenario'
 $('#brief').textContent=m==='scenario'?scenarios[+$('#scenario').value].brief[lang]:t('单身份锁定角色，其余由 AI 管理。其他模式可切换三方。沙盒不强制失败。','Single role is locked with AI partners. Other modes let you switch. Sandbox has no forced ending.')
 $('#custom').hidden=m!=='sandbox'
 if(m==='sandbox'&&!$('#custom').childElementCount)renderEditor($('#custom'),lang,custom)
 }
 $('#mode').onchange=$('#scenario').onchange=show;show()
 $('#close').onclick=()=>dialog.close()
 $('#start').onclick=async()=>{
 const key=+$('#slot').value,mode=$('#mode').value
 const data=db?await readSlot(db,key):{rev:0}
 if(data.rev&&!confirm(t('覆盖已有存档 '+key+'？','Replace save '+key+'?')))return
 const w=createWorld({...(mode==='sandbox'?JSON.parse(JSON.stringify(custom)):{}),mode,role:mode==='single'?$('#role').value:'government',difficulty:$('#difficulty').value,seed:+$('#seed').value>>>0,scenario:+$('#scenario').value})
 dialog.close()
 load({w,rev:data.rev},key)
 await save()
 }
 dialog.showModal()
}
function validateBackup(w){
 const invalid=()=>{throw Error('Invalid save')}
 const walk=(v,depth=0)=>{
 if(depth>12)invalid()
 if(v&&typeof v==='object'){
 for(const [key,x] of Object.entries(v)){
 if(!/^[a-zA-Z0-9_-]+$/.test(key)||['__proto__','constructor','prototype'].includes(key))invalid()
 walk(x,depth+1)
 }
 }else if(typeof v==='string'&&/[<>&"']/.test(v)||typeof v==='number'&&!Number.isFinite(v))invalid()
 }
 walk(w)
 if(!modes.includes(w.config.mode)||!roles.includes(w.config.role)||!levels.includes(w.config.difficulty)||!scenarios[w.config.scenario]||w.market.length!==goods.length||w.firms.length>goods.length+20||w.firms.some((f,i)=>!goods[f.good]||f.id!==i)||w.active.some(a=>!events[a.index])||w.day>90000000)invalid()
 if(w.capitalOnlyFrom!=null&&(!Number.isSafeInteger(w.capitalOnlyFrom)||w.capitalOnlyFrom<1||w.capitalOnlyFrom>w.day+1))invalid()
 if(!validJournal(w))invalid()
 const trial=JSON.parse(JSON.stringify(w))
 trial.over=false;step(trial)
 if(!Object.values(trial.stats).every(Number.isFinite))invalid()
}
async function files(pane){
 if(session){pane.textContent=t('联机世界由服务器管理。','Co-op world is server-managed.');return}
 clock.paused=true;header()
 if(local.w.day>0&&!local.conflict)await save()
 await writing
 pane.innerHTML='<section class="card"><h3>'+t('当前存档 ','Active slot ')+slot+'</h3><div class="row"><button id="save" class="primary">'+t('立即保存','Save now')+'</button><button id="download">'+t('导出备份','Export backup')+'</button></div><p class="muted">'+t('每 15 个游戏日及暂停时自动保存。浏览器清理数据前请导出。','Autosaves every 15 days and on pause. Export before clearing browser data.')+'</p><div class="row" id="slots"></div></section><br><section class="card"><h3>'+t('本地竞技','Local competition')+'</h3><p class="muted">'+t('仅计标准本地局。按存活天数、三方达标率及最低达标率评分。','Standard local runs only. Score uses days, mean attainment and lowest attainment.')+'</p><div id="ranks"></div></section>'
 pane.querySelector('#save').onclick=async()=>{if(await save())notify(t('已保存','Saved'))}
 pane.querySelector('#download').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([encode(local.w)],{type:'application/json'}))
 a.download='Atlas-'+date(local.w.day)+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const restore=document.createElement('input')
 restore.type='file';restore.accept='.json,application/json'
 const label=document.createElement('label')
 label.textContent=t('从备份恢复至当前槽（不参与排名）','Restore backup into current slot (unranked)')
 label.append(restore)
 pane.querySelector('.card').append(label)
 restore.onchange=async()=>{
 try{
 const f=restore.files[0]
 if(!f||f.size>16000000)throw Error()
 const w=decode(await f.text())
 validateBackup(w)
 if(session||!pane.isConnected||!confirm(t('用备份替换当前存档？','Replace this save with backup?')))return
 w.imported=true
 const rev=db?(await readSlot(db,slot)).rev:0
 if(db&&rev!==local.rev)throw Error()
 const id=uid(),next=db?await saveSlot(db,slot,rev,id,w):0
 load({w,rev:next,id},slot)
 }catch{notify(t('恢复失败，请检查备份或存档版本。','Restore failed. Check backup or slot revision.'))}
 }
 if(!db)return
 for(const key of [1,2,3,4]){
 const b=document.createElement('button');pane.querySelector('#slots').append(b)
 try{
 const data=await readSlot(db,key)
 b.textContent=key+' · '+(data.w?date(data.w.day)+' '+title(data.w.config.mode):t('空','Empty'))
 b.disabled=!data.w
 b.onclick=async()=>{if(!session)load(await readSlot(db,key),key)}
 }catch{b.textContent=key+' · '+t('损坏','Damaged');b.disabled=true}
 }
 const board=await readSlot(db,'board')
 const ranks=pane.querySelector('#ranks')
 const filters=[['mode',['single','linked','scenario']],['role',[...roles,'all']],['difficulty',levels],['assist',['unaided','briefed','consulted','adopted','legacy']]]
 ranks.innerHTML='<div class="row">'+filters.map(([key,values])=>choose('filter-'+key,['',...values],key==='assist'?(local.assist||'unaided'):'',x=>x?title(x):key==='assist'?t('全部辅助类别','All assistance'):t('全部','Any'))).join('')+choose('sort',['score','day','balance'],'score',x=>({score:t('得分','Score'),day:t('存活','Survival'),balance:t('平衡','Balance')})[x])+'</div><div></div>'
 function drawRanks(){
 const sort=ranks.querySelector('#sort').value
 const rows=(Array.isArray(board)?board:[]).filter(x=>filters.every(([k])=>{
 const selected=ranks.querySelector('#filter-'+k).value
 return !selected||(x[k]??'legacy')===selected
 })).sort((a,b)=>b[sort]-a[sort])
 ranks.lastElementChild.innerHTML='<table><thead><tr>'+t('模式 身份 难度 顾问 存活年 得分 平衡','Mode Role Level Advisor Years Score Balance').split(' ').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>' +rows.map(x=>'<tr>'+[title(x.mode)+(x.scenario==null?'':' · '+scenarios[x.scenario][lang]),title(x.role),title(x.difficulty),title(x.assist??'legacy'),num(x.day/365.2425,3),x.score,x.balance+'%'].map(y=>'<td>'+y+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 ranks.onchange=drawRanks
 drawRanks()
}
let last=performance.now(),drawn=0
function tick(now){
 if(!clock.paused&&!session){
 try{
 advance(clock,Math.max(0,Math.min(now-last,1000)),()=>{
 step(local.w)
 if(finishMonth(local.w)){clock.credit=0;clock.paused=true;showReview()}
 if(local.w.over){clock.paused=true;header()}
 if(local.w.day%15===0||local.w.over)save()
 })
 if(now-drawn>220||clock.paused){paint();drawn=now}
 }catch(e){clock.paused=true;header();warn(String(e));console.error(e)}
 }
 last=now
 requestAnimationFrame(tick)
}
async function init(){
 $('nav').hidden=$('aside').hidden=narrow()
 $('#left').onclick=()=>{$('nav').hidden=!$('nav').hidden;if(narrow())$('aside').hidden=true}
 $('#right').onclick=()=>{$('aside').hidden=!$('aside').hidden;if(narrow())$('nav').hidden=true;feed()}
 $('#language').onclick=()=>{lang=t('en','zh');go(tab);try{localStorage.setItem('atlas.lang',lang)}catch{}}
 $('#theme').onclick=()=>{const dark=document.documentElement.classList.toggle('dark');try{localStorage.setItem('atlas.dark',String(dark))}catch{}}
 try{
 if(localStorage.getItem('atlas.lang')==='en')lang='en'
 document.documentElement.classList.toggle('dark',localStorage.getItem('atlas.dark')==='true')
 slot=+localStorage.getItem('atlas.slot')||1
 db=await database()
 }catch{warn(t('存储不可用，请导出备份','Storage unavailable. Export backups.'))}
 let data={rev:0}
 if(db)try{data=await readSlot(db,slot)}catch{data.damaged=true}
 load(data.w?data:{w:createWorld(),rev:0},slot)
 if(data.damaged){local.conflict=true;warn(t('存档读取失败，请切换存档。','Cannot load save. Switch slots.'))}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!session&&!$('#lesson').open&&!$('#perspective').open){clock.paused=true;header();save()}})
 addEventListener('pagehide',()=>{if(!session&&!$('#lesson').open&&!$('#perspective').open)save()})
 requestAnimationFrame(tick)
}
init()
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').catch(()=>notify(t('离线缓存不可用，请下载单文件包。','Offline cache unavailable. Use the single-file package.')))
}

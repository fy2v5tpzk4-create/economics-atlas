import {initialDiagram,solve,diagramSVG} from './diagram.js'
import {handover,compare,options,outcomes} from './perspective.js'
import {sheets} from './worksheets.js'

export function marketMeasures(w){
 const bread=w.trades.filter(t=>t.good===0&&t.to==='home')
 const units=bread.reduce((v,t)=>v+t.units,0)
 return {price:w.market[0].price,quantity:w.market[0].sold,
  paid:units?bread.reduce((v,t)=>v+t.amount,0)*(1+w.gov.salesTax)/units:null,
  units,...outcomes(w)}
}
export function comparePolicies(w){
 return compare(w,marketMeasures)
}
const number=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}):'—'
const keys=['hold','salesTax','incomeTax']
const notes={}
let section='graph',diagram=initialDiagram(),results=null,scenario=null
const download=(file,body,type)=>{
 const a=document.createElement('a')
 a.download=file
 a.href=URL.createObjectURL(new Blob([body],{type}))
 document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function csvCell(value){
 if(typeof value==='number')return String(value)
 const s=String(value??'')
 return '"'+(/^[\s]*[=+@-]|^[\t\r\n]/.test(s)?"'":'')+s.replaceAll('"','""')+'"'
}
export function renderClassroom(root,lang,world){
 const t=(zh,en)=>lang==='zh'?zh:en
 const base=scenario??=handover()
 const live=world?.market?.[0]
 const useLive=live?.sold>0&&world.day>0
 const ref=useLive?world:base
 const market=ref.market[0]
 const source=t(useLive?'本局面包':'政府情景面包',useLive?'Current bread':'Scenario bread')+t(' · 第 ',' · Day ')+ref.day+t(' 天','')+' · P '+number(market.price,3)+' · Q '+number(market.sold)
 const evidence=t('模拟数据仅供课堂推演。现实判断还需要观察到的价格、销量、收入和其他影响因素。','Simulation for study. Real-world claims require observed prices, sales, incomes and evidence on other factors.')
 const btn=(key,label,primary=false)=>'<button data-class="'+key+'"'+(primary?' class="primary"':'')+'>'+label+'</button>'
 const q=k=>root.querySelector(k)
 root.className='ea-class'
 function render(){
  const tabs=[['graph',t('供需图','Diagram')],['policy',t('政策对照','Policy comparison')],['sheet',t('课堂题单','Worksheet')]]
  root.innerHTML='<div class="ea-tabs">'+tabs.map(([id,label])=>'<button data-class="'+id+'" aria-pressed="'+(section===id)+'">'+label+'</button>').join('')+'</div><div class="ea-panel"></div>'
  const panel=q('.ea-panel')
  if(section==='graph')graph(panel)
  if(section==='policy')policy(panel)
  if(section==='sheet'){
   panel.innerHTML='<div class="ea-actions"><small>'+t('原创练习 · A4 · 共三页','Original practice · A4 · Three pages')+'</small>'+btn('print',t('打印空白题单 / PDF','Print worksheet / PDF'),true)+'</div><div class="ea-pages"><style>@page{size:A4;margin:14mm}</style>'+sheets(lang)+'</div>'
  }
  root.querySelectorAll('[data-class]').forEach(b=>b.onclick=()=>{
   const key=b.dataset.class
   if(tabs.some(([id])=>id===key)){section=key;render()}
   if(key==='print')window.print()
  })
 }
 function graph(panel){
  const s=diagram
  const radio=(name,items)=>'<div class="ea-options">'+items.map(([k,label])=>'<button data-'+name+'="'+k+'">'+label+'</button>').join('')+'</div>'
  panel.innerHTML='<div class="ea-graph"><section class="card ea-plot"><div class="ea-actions"><b>'+t('面包市场','Bread market')+'</b><button data-svg>'+t('导出图表 SVG','Export SVG')+'</button></div>'+
   '<div class="ea-canvas" data-graph></div>'+
   '<div class="ea-key"><span>D　'+t('需求','Demand')+'</span><span>S　'+t('供给','Supply')+'</span><small>'+t('虚线为原曲线或辅助线','Dashes mark guides or the original curve')+'</small></div>'+
   '<p class="muted">'+t('打开时的模拟成交价和成交量各记为 100。直线斜率为教学假设，成交点未必是现实均衡。','Opening simulated price and volume each index to 100. Slopes are illustrative. A trade need not be an equilibrium.')+'</p></section>'+
   '<section class="card ea-tools"><b>'+t('选择练习','Choose an exercise')+'</b>'+radio('mode',[['shift',t('曲线移动','Shift a curve')],['along',t('沿曲线移动','Move along')]])+
   radio('curve',[['D',t('需求 D','Demand D')],['S',t('供给 S','Supply S')]])+
   '<p data-goal></p><label><span data-slider-name></span><output data-value></output><input data-slider type="range" step="1"></label>'+
   '<p class="ea-result" data-readout aria-live="polite"></p><div data-limits><b>'+t('价格管制','Price controls')+'</b>'+
   radio('rule',[['none',t('无','None')],['ceiling',t('上限','Ceiling')],['floor',t('下限','Floor')]])+
   '<label data-limitbox>'+t('法定价格指数','Legal price index')+'<output data-limitval></output><input data-limit type="range" min="60" max="140" step="1"></label>'+
   '<p data-gap aria-live="polite"></p></div><button data-reset-graph>'+t('重置图表','Reset graph')+'</button></section></div>'
  const canvas=q('[data-graph]'),slider=q('[data-slider]'),limit=q('[data-limit]')
  function draw(){
   const r=solve(s),along=s.mode==='along',D=s.curve==='D'
   for(const k of ['mode','rule','curve'])root.querySelectorAll('[data-'+k+']').forEach(b=>b.setAttribute('aria-pressed',b.dataset[k]===s[k]))
   canvas.innerHTML=diagramSVG(s,lang,source+' · '+t('模拟参照','Simulated reference'))
   slider.min=along?40:-60;slider.max=along?160:60
   slider.value=along?s.point:s.shift
   q('[data-value]').textContent=slider.value
   q('[data-slider-name]').textContent=along?t('价格指数','Price index'):t('水平平移量','Horizontal shift')
   q('[data-goal]').textContent=along?t('两条曲线固定。沿 '+s.curve+' 拖动点 B，把价格从 100 提高到 120。','Both curves stay fixed. Drag B along '+s.curve+' to raise price from 100 to 120.'):
    t('固定 '+(D?'供给 S':'需求 D')+'，向右拖动 '+s.curve+'，使均衡数量达到 120。','Lock '+(D?'S':'D')+'. Drag '+s.curve+' right until equilibrium quantity reaches 120.')
   const done=along?s.point===120:r.q===120
   q('[data-readout]').textContent=(done?t('✓ 达成。','✓ Reached. '):'')+
    (along?t('数量从 100 变到 '+r.pointQ+'，曲线位置不变。','Quantity moves from 100 to '+r.pointQ+'. No curve shifts.'):
     t('均衡价格 ','Equilibrium price ')+r.p+t('，均衡数量 ',' · quantity ')+r.q+
     (s.shift?t('。沿固定曲线移动到 E₁。',' · Movement along the fixed curve to E₁.'):''))
   q('[data-limits]').hidden=along
   q('[data-limitbox]').hidden=s.rule==='none'
   limit.value=s.limit;q('[data-limitval]').textContent=s.limit
   q('[data-gap]').textContent=s.rule==='none'?t('选择上限或下限，可拖动紫色价格线。','Choose a control, then drag the purple price line.'):
    (r.shortage?t('短缺 ','Shortage ')+r.shortage:r.surplus?t('过剩 ','Surplus ')+r.surplus:t('无约束力，按均衡价成交','Non-binding. Trades at equilibrium'))+
    ' · P '+r.price+' · Qd '+r.demand+' · Qs '+r.supply+t(' · 成交量 ',' · Traded ')+r.traded
  }
  for(const k of ['mode','curve','rule'])root.querySelectorAll('[data-'+k+']').forEach(b=>b.onclick=()=>{
   const value=b.dataset[k]
   if(s[k]===value)return
   if(k==='rule')s.limit=value==='ceiling'?80:120
   else Object.assign(s,initialDiagram(),{mode:s.mode,curve:s.curve})
   s[k]=value;draw()
  })
  slider.oninput=()=>{s[s.mode==='along'?'point':'shift']=+slider.value;draw()}
  limit.oninput=()=>{s.limit=+limit.value;draw()}
  q('[data-reset-graph]').onclick=()=>{Object.assign(s,initialDiagram(),{mode:s.mode,curve:s.curve});draw()}
  q('[data-svg]').onclick=()=>download('Atlas-'+s.mode+'.svg',canvas.innerHTML,'image/svg+xml;charset=utf-8')
  let drag=null
  function coords(e){
   const box=canvas.querySelector('svg').getBoundingClientRect()
   return {q:((e.clientX-box.left)*600/box.width-60)/2.4,p:(368-(e.clientY-box.top)*482/box.height)/1.6}
  }
  canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   const {p,q}=coords(e)
   if(p<0||p>200||q<0||q>200)return
   const key=s.mode==='along'?'point':s.rule!=='none'&&Math.abs(p-s.limit)<11?'limit':'shift'
   if(key==='shift'&&Math.abs(q-(s.curve==='D'?200-p:p)-s.shift)>15)return
   drag={key,q,p,start:s[key]}
   canvas.setPointerCapture(e.pointerId);e.preventDefault()
  }
  canvas.onpointermove=e=>{
   if(!drag||!canvas.hasPointerCapture(e.pointerId))return
   const {q,p}=coords(e)
   const {key,start}=drag
   const horizontal=key==='shift'
   const v=horizontal?start+q-drag.q:key==='limit'?p:start+((p-drag.p)+(q-drag.q)*(s.curve==='D'?-1:1))/2
   s[key]=Math.round(Math.max(horizontal?-60:key==='limit'?60:40,Math.min(horizontal?60:key==='limit'?140:160,v)))
   draw()
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null}
  draw()
 }
 function policy(panel){
  if(!results)results=comparePolicies(base)
  const tax=options(base,lang)
  const change=a=>a.name+' '+Math.round(100*a.base)+'% → '+Math.round(100*a.target)+'%'
  const headers=[t('第 45 天日值','Day 45'),t('维持现状','Hold steady'),...tax.map(change)]
  const rows=[
   ['price',t('面包市场均价','Bread market price'),4],
   ['quantity',t('全市场面包成交量','Bread volume'),2],
   ['paid',t('样本家庭含税单价','Household price incl. tax'),4],
   ['units',t('样本家庭购买量','Household bread units'),4],
   ['expenses',t('家庭全部消费支出','Total household spending'),2],
   ['profit',t('面包厂净利润','Bakery profit'),2],
   ['balance',t('政府税收减支出','Fiscal balance'),2]
  ]
  const fields=[t('价格与数量','Price and quantity'),t('企业得失','Producers'),t('居民得失','Households'),t('政府得失','Government'),t('还需要哪些现实证据？','Real evidence needed')]
  const source=t('固定种子 123 · 政府接手第 30 天 · 第 31–45 天试算 · 第 44 天政策生效','Seed 123 · Government snapshot on day 30 · Project days 31–45 · Taxes take effect on day 44')
  const cell=(k,id,d)=>{
   const v=results[k][id],ref=results.hold[id]
   const diff=v-ref
   return '<td>'+number(v,d)+(k==='hold'||v==null||ref==null?'':'<small>'+(diff>0&&Math.abs(diff)>=.5*10**-d?'+':'')+number(Math.abs(diff)<.5*10**-d?0:diff,d)+'</small>')+'</td>'
  }
  panel.innerHTML='<section class="card ea-policy"><div class="ea-actions"><h2>'+t('两种税收方案','Compare tax policies')+'</h2><button data-csv>'+t('导出记录 CSV','Export CSV')+'</button></div>'+
   '<p>'+source+'</p><p class="ea-result">'+t('模拟预测 · 三组共享起点和试算种子 2026，保留 AI，无新增随机冲击。小字为相对维持现状的变化。家庭支出减少本身不能说明福利提高。','Simulated forecasts · Same starting snapshot and test seed 2026, with AI and no new random shocks. Small figures are changes from the hold case. Spending alone cannot establish welfare.')+'</p>'+
   '<table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(([id,label,d])=>'<tr data-measure="'+id+'"><td>'+label+'</td>'+keys.map(k=>cell(k,id,d)).join('')+'</tr>').join('')+
   '</tbody></table><p class="muted">'+t('市场均价按全部成交量加权，未加消费税。样本家庭含税单价按该户实际购买计算。财政负数表示赤字。','Market price is volume-weighted before sales tax. The household price uses its own purchases. A negative balance indicates a deficit.')+'</p>'+
   '<h3>'+t('分别记录你的判断','Record your assessment')+'</h3><p>'+evidence+'</p><div class="ea-notes">'+
   tax.map((a,i)=>'<section><b>'+change(a)+'</b>'+fields.map((label,k)=>'<label>'+label+'<textarea maxlength="550" rows="2" data-note="'+i+'-'+k+'"></textarea></label>').join('')+'</section>').join('')+
   '</div><small>'+t('记录仅在本页保留，刷新前请导出。','Notes stay in this page. Export before reloading.')+'</small></section>'
  root.querySelectorAll('textarea').forEach(input=>{
   input.value=notes[input.dataset.note]||''
   input.oninput=()=>{notes[input.dataset.note]=input.value}
  })
  q('[data-csv]').onclick=()=>{
   const lines=[[source],[evidence],headers,...rows.map(([id,label])=>[label,...keys.map(k=>results[k][id])]),
    [t('与维持现状相比','Compared with hold'),...headers.slice(2)],
    ...rows.map(([id,label])=>[label,...keys.slice(1).map(k=>results[k][id]-results.hold[id])]),
    ...fields.map((label,i)=>[label,notes['0-'+i],notes['1-'+i]])]
   download('Atlas-policy.csv','\ufeff'+lines.map(row=>row.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8')
  }
 }
 render()
}

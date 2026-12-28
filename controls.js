import { policies, firmActions, householdActions } from './bounds.js'
import { goods, industries, events } from './content.js'

const css = `
.ec-area{display:grid;gap:12px;min-width:0;font-variant-numeric:tabular-nums}
.ec-area .ec-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:12px;align-items:start}
.ec-area .ec-field{display:grid;grid-template-columns:minmax(0,1fr) minmax(75px,32%) auto;align-items:center;gap:6px;margin:7px 0}
.ec-area .ec-field [type=number],.ec-area select{width:100%;min-width:0;max-width:100%;font-size:16px;min-height:42px}
.ec-area .ec-field button{min-height:42px}
.ec-area .ec-wide{grid-template-columns:1fr minmax(80px,46%)}
.ec-area small{display:block;color:var(--muted);font-size:.8rem;overflow-wrap:anywhere}
.ec-area .ec-metrics{display:flex;flex-wrap:wrap;gap:10px 20px}
.ec-area .ec-metrics b{font-size:1.08rem}
.ec-area .ec-label{overflow-wrap:anywhere}
.ec-area summary{padding:10px 0;cursor:pointer;font-weight:bold}
.ec-area h3{font-size:1rem;margin:0 0 8px}
.ec-area details[open]>summary{margin-bottom:10px}
.ec-area .ec-msg{color:var(--accent);font-size:.87rem}
.ec-area .ec-msg[data-error=true]{color:var(--danger)}
.ec-area .ec-event{display:flex;align-items:center;min-height:40px;gap:10px}
.ec-area .ec-event input{width:19px;height:19px}
`

function add(parent,tag,cls='',text=''){
  const el=document.createElement(tag)
  if(cls) el.className=cls
  el.textContent=text
  parent.append(el)
  return el
}
function button(parent,label,click){
  const el=add(parent,'button','',label)
  el.type='button'
  el.onclick=click
  return el
}
function area(root) {
  root.replaceChildren()
  const box=add(root,'div','ec-area')
  add(box,'style','',css)
  return box
}
function message(parent){
  const el=add(parent,'div','ec-msg')
  el.setAttribute('role','status')
  return (text,err=false)=>{el.textContent=text; el.dataset.error=String(err)}
}
function card(parent,title,note=''){
  const box=add(parent,'section','card')
  add(box,'h3','',title)
  if(note) add(box,'small','',note)
  return box
}
function select(parent,name,choices,value){
  const el=add(parent,'select')
  el.setAttribute('aria-label',name)
  choices.forEach((choice,i)=>{add(el,'option','',choice).value=i})
  el.value=String(value)
  return el
}
const scale=spec=>spec[5].endsWith('%')?100:1
const display=(spec,x)=>+((x??spec[2])*scale(spec)).toFixed(7)
function field(parent,lang,spec,x,choices,action){
  const row=add(parent,'div','ec-field'+(action?'':' ec-wide'))
  const name=spec[lang==='zh'?4:5]
  const label=add(row,'span','ec-label',name)
  let input
  if(choices) input=select(row,name,choices,x)
  else {
    input=add(row,'input')
    input.type='number'
    input.min=display(spec,spec[0])
    input.max=display(spec,spec[1])
    input.step=spec[3]===1&&(!action||spec===firmActions.hiring)?'1':'any'
    input.inputMode=spec[0]<0?'text':input.step==='1'?'numeric':'decimal'
    input.value=display(spec,x)
    input.title=input.min+' – '+input.max
    input.setAttribute('aria-label',name)
  }
  return {row,input,label,read:()=>Number(input.value)/scale(spec)}
}
const chosenFirm=new WeakMap()
export function renderControls(root,lang,w,role,dispatch){
  const t=(zh,en)=>lang==='zh'?zh:en
  const box=area(root)
  let selected=chosenFirm.get(root)
  const company=role==='enterprise'
  const government=role==='government'
  const owned=()=>w.firms.filter(f=>f.player)
  const data=()=>company?owned().find(f=>f.id===selected):government?w.gov:w.home
  const fmt=n=>typeof n==='number'?n.toLocaleString(lang,{maximumFractionDigits:2}):n??'—'
  const watchers=[]
  function observe(el,fn){
    watchers.push(()=>{const str=String(fn()); if(el.textContent!==str) el.textContent=str})
  }
  const summary=add(box,'section','card')
  if(company){
    if(!data()) selected=owned()[0]?.id
    if(!data()){add(summary,'h3','',t('暂无企业','No companies'));return}
    const menu=add(summary,'select')
    menu.setAttribute('aria-label',t('集团企业','Group companies'))
    watchers.push(()=>{
      const list=owned()
      if(menu.options.length!==list.length){
        menu.replaceChildren()
        for(const f of list) add(menu,'option','','#'+f.id+' · '+goods[f.good][lang]).value=f.id
        menu.value=selected
      }
    })
    menu.onchange=()=>{selected=Number(menu.value);chosenFirm.set(root,selected);refresh(w,true)}
  }
  const strip=add(summary,'div','ec-metrics')
  function metric(name,fn){
    const block=add(strip,'div')
    add(block,'small','',name)
    observe(add(block,'b'),()=>fmt(fn()))
  }
  metric(t('现金','Cash'),()=>data().cash)
  metric(t('债务','Debt'),()=>data().debt)
  if(government){
    metric(t('税收','Tax'),()=>w.stats.tax)
    metric(t('支出','Outlays'),()=>w.stats.spending)
    metric(t('财政余额','Balance'),()=>w.stats.tax-w.stats.spending)
  } else if(company){
    for(const [key,zh,en] of [['employees','雇员','Staff'],['capacity','产能','Capacity'],['inputs','原料','Inputs'],['inventory','库存','Stock'],['output','生产','Made'],['sold','销量','Sold'],['revenue','收入','Revenue'],['cost','成本','Costs'],['profit','利润','Profit']])
      metric(t(zh,en),()=>data()[key])
    metric(t('市场价','Market price'),()=>w.market[data().good].price)
    metric(t('经营','Status'),()=>data().bankrupt?t('破产','Bankrupt'):t('营业','Active'))
  } else {
    metric(t('就业','Work'),()=>w.home.employed?t('在职','Employed'):t('无工作','No job'))
    metric(t('技能','Skill'),()=>w.home.skill)
    metric(t('收入','Income'),()=>w.home.income)
    metric(t('预算','Budget'),()=>Object.keys(householdActions).slice(4).reduce((n,k)=>n+w.home[k],0))
    metric(t('支出','Expenses'),()=>w.home.expenses)
    metric(t('净储蓄','Net saving'),()=>w.stats.saving)
    metric(t('需求满足','Needs met'),()=>fmt(100*w.home.needs)+'%')
  }
  const grid=add(box,'div','ec-grid')
  const choices={
    career:t(['普通','技术','专业'],['General','Technical','Professional']),
    seek:t(['退出劳动力市场','参与求职'],['Inactive','Active']),
    create:goods.map(g=>g[lang])
  }
  function decision(panel,key,spec){
    const transient=key==='loan'||key==='create'
    const {input,label,row,read}=field(panel,lang,spec,data()[key]??spec[2],choices[key],true)
    const current=add(label,'small')
    const report=message(panel)
    const apply=button(row,t('执行','Set'),()=>{
      if(!input.value||!input.reportValidity()){
        report(input.title||t('请选择','Select an option'),true)
        return
      }
      const value=read()
      const action={key,value}
      if(company) action.firm=selected
      const ok=dispatch(action)
      report(ok?t('已提交','Submitted'):t('未执行，请检查资金、信贷和权限','Rejected. Check funds, credit and control.'),!ok)
      if(ok) {
        input.removeAttribute('data-draft')
        if(key==='loan') input.value=0
      }
      refresh(w)
    })
    input.oninput=()=>{input.dataset.draft='1';report('')}
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();apply.click()}}
    watchers.push(force=>{
      apply.disabled=w.over||w.ai.includes(role)
      const queued=government&&w.pending.find(p=>p.key===key)
      const x=data()[key]??spec[2]
      if(!transient){
        current.textContent=(choices[key]?.[x]??display(spec,x))+(queued?' → '+display(spec,queued.value)+' · '+(queued.day-w.day)+t('天','d'):'')
      }
      if(force){report('');input.removeAttribute('data-draft')}
      if(force||(!transient&&!input.dataset.draft&&document.activeElement!==input)){
        const next=String(display(spec,queued?queued.value:x))
        if(input.value!==next) input.value=next
      }
    })
  }
  function group(name,defs,start,end,hint){
    const panel=card(grid,name,hint)
    for(const [key,spec] of Object.entries(defs).slice(start,end)) decision(panel,key,spec)
  }
  if(government){
    add(summary,'small','',t('标签下方为现值 → 待生效值及剩余天数。','Each label shows the current setting → pending value and delay.'))
    group(t('税制','Taxes'),policies,0,5)
    group(t('财政预算','Fiscal budget'),policies,5,13,t('每日人均金额，失业补助按失业人数支付。','Daily per person. Jobless benefits apply per unemployed worker.'))
    group(t('市场干预','Market intervention'),policies,13,17)
    group(t('中央银行','Central bank'),policies,17,20)
  } else {
    if(company){
      group(t('生产与用工','Operations'),firmActions,0,5)
      group(t('每日人均投入','Daily spend per worker'),firmActions,5,9)
      decision(card(grid,t('创建子公司','New subsidiary'),t('从所选企业转入 50,000。','Fund with 50,000 from the selected firm.')),'create',[0,goods.length-1,0,1,'商品','Product'])
    } else {
      group(t('工作与储蓄','Work & saving'),householdActions,0,4)
      group(t('每日预算','Daily budget'),householdActions,4,10,t('提高一项预算会挤占其他支出或储蓄。','Higher allocations leave less for other purchases or saving.'))
    }
    decision(card(grid,t('银行','Bank'),t('正数借入，负数偿还。','Positive to borrow, negative to repay.')),'loan',[-1e12,1e12,0,.01,'金额','Amount'])
  }
  function refresh(next,force=false){
    w=next
    if(data()) watchers.forEach(fn=>fn(force))
  }
  refresh(w)
  return refresh
}

const basics={
 population:[500,1e6,10000,1,'人口','Population'],
 wealth:[0,1e6,2000,.1,'人均财富','Wealth per person'],
 debt:[0,1e12,1e6,.1,'国债','Public debt'],
 trade:[0,5,1,.1,'贸易 ×','Trade ×'],
 eventRate:[0,1,.02,.001,'每日事件概率 %','Daily event probability %'],
 crisisDays:[1,365,30,1,'危机天数','Crisis days'],
 failures:[1,3,2,1,'失败所需未达标人数','Failures to trigger crisis']
}
const sources={
 good:[0,goods.length-1,0,1,'商品','Product'],
 cash:[0,1e10,180000,.1,'启动资金','Starting cash'],...firmActions
}
const targetSpecs=[[.01,1e12,150000,.01,'税收','Tax'],[.01,1e12,150,.01,'利润','Profit'],[.01,1e12,8,.01,'储蓄','Saving']]
const catalog={
 prices:i=>[.1,1000,goods[i].price,.1,'价格','Price'],
 resources:()=>[0,5,1,.1,'资源 ×','Resources ×'],
 capacity:()=>[0,5,1,.1,'竞争企业初始产能 ×','Initial rival capacity ×']
}
function check(v,spec){
  if(v===undefined) return spec[2]
  if(!Number.isFinite(v)||v<spec[0]||v>spec[1]||(spec[3]===1&&!Number.isInteger(v))) throw Error(spec[5])
  return v
}
function checkedObject(input,schema){
  if(!input||typeof input!=='object'||Array.isArray(input)) throw Error('object')
  return Object.fromEntries(Object.entries(schema).map(([k,spec])=>[k,check(input[k],spec)]))
}
export function editorValues(input){
  const result=checkedObject(input,basics)
  result.policies=checkedObject(input.policies??{},policies)
  result.events=input.events??true
  if(typeof result.events!=='boolean') throw Error('events')
  const initial=input.initialEvents??[]
  if(!Array.isArray(initial)||initial.some(n=>!Number.isInteger(n)||!events[n])) throw Error('initialEvents')
  result.initialEvents=[...new Set(initial)]
  const firms=input.firms??[{}]
  if(!Array.isArray(firms)||!firms.length||firms.length>20) throw Error('firms')
  result.firms=firms.map(f=>{
    const v=checkedObject(f,sources)
    if(f.price===undefined) v.price=goods[v.good].price
    return v
  })
  for(const [key,get] of Object.entries({...catalog,targets:i=>targetSpecs[i]})){
    const count=key==='targets'?3:goods.length
    const values=input[key]
    if(values!==undefined&&(!Array.isArray(values)||values.length!==count)) throw Error(key)
    result[key]=Array.from({length:count},(_,i)=>check(values?.[i],get(i)))
  }
  return result
}

export function renderEditor(root,lang,config){
  const t=(zh,en)=>lang==='zh'?zh:en
  const box=area(root)
  const values=editorValues(config)
  const toolbar=add(box,'div','row')
  const status=message(box)
  const file=add(toolbar,'input')
  file.type='file';file.accept='.json,application/json';file.hidden=true
  button(toolbar,t('导入 JSON','Import JSON'),()=>file.click())
  file.onchange=async()=>{
    try {
      const f=file.files[0]
      if(!f||f.size>200000) throw Error()
      const data=JSON.parse(await f.text())
      if(data.format!=='atlas-config-1') throw Error()
      const parsed=editorValues(data.settings)
      Object.assign(config,parsed)
      renderEditor(root,lang,config)
    } catch {
      status(t('文件格式或数值错误，已保留当前设置。','Invalid file or values. Current settings preserved.'),true)
      file.value=''
    }
  }
  button(toolbar,t('导出 JSON','Export JSON'),()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'atlas-config-1',settings:values},null,2)],{type:'application/json'}))
    a.download='Atlas-config.json'
    box.append(a); a.click(); a.remove()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  })
  add(box,'small','',t('仅用于沙盒，目标与危机规则用于模拟预警，不强制结束。','Sandbox only. Targets and crisis rules simulate warnings without ending play.'))
  function edit(parent,obj,key,spec,choices){
    const {input,read}=field(parent,lang,spec,obj[key],choices,false)
    input.oninput=()=>{
      if(input.value&&input.validity.valid){
        obj[key]=read()
        Object.assign(config,values)
      }
    }
    input.onchange=()=>{
      if(!input.value||!input.validity.valid){
        input.value=display(spec,obj[key])
        status(t('超出范围，保留上一个有效值。','Out of range. Last valid value retained.')+' '+input.title,true)
      } else {input.oninput();status('')}
    }
    return input
  }
  function section(title){
    const el=add(box,'details','card')
    add(el,'summary','',title)
    return add(el,'div','ec-grid')
  }
  const start=add(box,'div','ec-grid')
  const world=card(start,t('经济环境','Economy'))
  const rules=card(start,t('每日目标与危机','Daily targets & crisis'))
  for(const [k,s] of Object.entries(basics)) edit(['failures','crisisDays'].includes(k)?rules:world,values,k,s)
  targetSpecs.forEach((s,i)=>edit(rules,values.targets,i,s))
  const policy=section(t('政府与央行','Government & central bank'))
  for(const [k,s] of Object.entries(policies)) edit(policy,values.policies,k,s)
  const markets=section(t('产业与商品','Industries & products'))
  goods.forEach((g,i)=>{
    const panel=card(markets,g[lang],industries[g.industry][lang])
    for(const [key,get] of Object.entries(catalog)) edit(panel,values[key],i,get(i))
  })
  const companies=section(t('企业集团','Company group'))
  function drawFirms(){
    companies.replaceChildren()
    values.firms.forEach((f,i)=>{
      const panel=card(companies,'#'+(i+1))
      const fields={}
      for(const [k,s] of Object.entries(sources)) fields[k]=edit(panel,f,k,s,k==='good'?goods.map(g=>g[lang]):null)
      fields.good.addEventListener('change',()=>{
        f.price=values.prices[f.good]
        fields.price.value=f.price
      })
      if(values.firms.length>1) button(panel,t('移除','Remove'),()=>{
        values.firms.splice(i,1)
        Object.assign(config,values)
        drawFirms()
      })
    })
    if(values.firms.length<20) button(companies,t('添加企业','Add firm'),()=>{
      values.firms.push({...checkedObject({},sources),price:values.prices[0]})
      Object.assign(config,values)
      drawFirms()
    })
  }
  drawFirms()
  const shocks=section(t('事件','Events'))
  function toggle(label,checked,handler){
    const row=add(shocks,'label','ec-event')
    const checkBox=add(row,'input')
    checkBox.type='checkbox'
    checkBox.checked=checked
    add(row,'span','',label)
    checkBox.onchange=()=>{
      handler(checkBox.checked)
      Object.assign(config,values)
    }
  }
  toggle(t('允许随机事件','Enable random events'),values.events,v=>values.events=v)
  events.forEach((e,i)=>toggle(t('开局 · ','At start · ')+e[lang],values.initialEvents.includes(i),v=>{
    values.initialEvents=v?[...values.initialEvents,i]:values.initialEvents.filter(index=>index!==i)
  }))
}

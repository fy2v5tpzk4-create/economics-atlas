import {goods} from './content.js'
// Each export uses the same immutable, localised point-in-time tables.
// A numeric cell is unrounded in CSV/JSON. Dates use the UTC game clock.
const esc = v => String(v ?? '').replace(/[&<>"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[ch])
const date = d => new Date(Date.UTC(2026,0,1+d)).toISOString().split('T')[0]
const show = value => typeof value === 'number' ? value.toLocaleString('en-US',{maximumFractionDigits:4}) : value ?? '—'
const encode = s => new TextEncoder().encode(s)

// ZIP stored entries, ECMA-376 minimal word processing package. No external links.
function pack(files) {
  const data=[], directory=[]
  let offset=0, size=0
  function fields(...ns) {
    const b=[]
    for(const n of ns) b.push(n&255,n>>>8&255)
    return new Uint8Array(b)
  }
  for(const [path,xml] of Object.entries(files)) {
    const name=encode(path), bytes=encode(xml), n=bytes.length
    let crc=-1
    for(const byte of bytes) {
      crc ^= byte
      for(let i=0;i<8;i++) crc=(crc>>>1)^((crc&1)?0xedb88320:0)
    }
    crc=~crc
    const common=[20,0,0,0,33,crc,crc>>>16,n,n>>>16,n,n>>>16,name.length,0]
    const local=fields(0x4b50,0x0403,...common)
    const central=fields(0x4b50,0x0201,20,...common,0,0,0,0,0,offset,offset>>>16)
    data.push(local,name,bytes)
    directory.push(central,name)
    offset+=local.length+name.length+n
    size+=central.length+name.length
  }
  const count=directory.length/2
  return new Blob([...data,...directory,fields(0x4b50,0x0605,0,0,count,count,size,size>>>16,offset,offset>>>16,0)],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})
}

function word(report) {
  const p=(s,b=false)=>'<w:p><w:r><w:rPr>'+(b?'<w:b/>':'')+'<w:sz w:val="18"/></w:rPr><w:t>'+esc(show(s))+'</w:t></w:r></w:p>'
  const body=report.tables.map(t=>p(t.title,true)+'<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/></w:tblPr><w:tblGrid>'+t.columns.map(()=>'<w:gridCol w:w="'+Math.floor(14400/t.columns.length)+'"/>').join('')+'</w:tblGrid>'+[t.columns,...t.rows].map((r,i)=>'<w:tr>'+(i?'':'<w:trPr><w:tblHeader/></w:trPr>')+r.map(v=>'<w:tc>'+p(v,!i)+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>').join('')
  return pack({
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    '_rels/.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    'word/document.xml':'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+p(report.title,true)+body+'<w:sectPr><w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/><w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720" w:header="360" w:footer="360" w:gutter="0"/></w:sectPr></w:body></w:document>'
  })
}

function table(t) {
  return '<section class="card"><h3>'+esc(t.title)+'</h3><div style="overflow:auto"><table><thead><tr>'+t.columns.map(v=>'<th scope="col">'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(r=>'<tr>'+r.map(v=>'<td>'+esc(show(v))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>'
}
export function exportReport(report, format) {
  if(format==='docx') return word(report)
  if(format==='json') return new Blob([JSON.stringify(report,null,2)],{type:'application/json'})
  if(format==='csv'){
    const cell=v=>typeof v==='number'?v:'"'+String(v??'').replace(/^([\s]*[=+@-])|^([\t\r\n])/,"'$&").replace(/"/g,'""')+'"'
    const rows=[[report.title],...report.tables.flatMap(t=>[[],[t.title],t.columns,...t.rows])]
    return new Blob(['\uFEFF',rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
  }
  return new Blob(['<!doctype html><html lang="'+esc(report.lang)+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(report.title)+'</title><style>body{font:14px system-ui;max-width:1000px;margin:auto;padding:1em}table{width:100%;border-collapse:collapse;text-align:right}td,th{padding:5px;border-bottom:1px solid #ccd}td:first-child,th:first-child{text-align:left}h3{color:#156054}tr{break-inside:avoid}@media print{@page{size:landscape}div{overflow:visible!important}table{font-size:9pt}}</style><h1>'+esc(report.title)+'</h1>'+report.tables.map(table).join('')+'</html>'],{type:'text/html;charset=utf-8'})
}

const labels={
  gdp:['国内生产总值','GDP'],cpi:['消费价格指数','CPI'],inflation:['通胀 %','Inflation %'],unemployment:['失业率 %','Unemployment %'],
  debt:['政府债务','Public debt'],standard:['生活水平','Living standards'],tax:['税收','Tax revenue'],spending:['政府支出','Public spending'],
  profit:['集团净利润','Group profit'],saving:['家庭净储蓄','Household saving'],investment:['投资','Investment'],exports:['出口','Exports'],imports:['进口','Imports'],exchange:['汇率（本币/外币）','FX (local/foreign)']
}
const periods={history:['日','Day'],months:['月均','Monthly mean'],quarters:['季均','Quarterly mean'],years:['年均','Annual mean']}
const flowKeys={
  gov:['政府','Government'],home:['家庭','Household'],public:['居民','Population'],bank:['银行','Bank'],foreign:['国外','Abroad'],mint:['货币发行与回笼','Money creation / retirement'],
  wage:['工资','Wages'],benefit:['福利','Benefits'],subsidy:['补贴','Subsidy'],tax:['税收','Tax'],interest:['利息','Interest'],loan:['放款','Loan'],
  repay:['还本','Repayment'],dividend:['股息','Dividend'],investment:['投资','Investment'],marketing:['营销服务','Marketing services'],equity:['子公司注资','Equity funding'],purchase:['购买','Purchase'],import:['进口','Import'],export:['出口','Export'],input:['中间投入','Inputs'],service:['服务','Services']
}
const metrics=Object.keys(labels)
const tr=lang=>(zh,en)=>lang==='zh'?zh:en
function value(data,k) {
  if(!Number.isFinite(data?.[k])) return null
  return data[k]*(k==='unemployment'||k==='inflation'?100:1)
}

export function makeReport(w,lang,period='history',baseDay) {
  const t=tr(lang), tables=[], series=w[period]??[], last=series.at(-1)
  const baseline=series.find(r=>r.day===baseDay)??series[0]
  const title='Economics Atlas · '+date(w.day)
  function add(name,columns,rows) { tables.push({title:name,columns,rows}) }
  const metric=t('指标','Metric'), day=t('今日','Today'), avg=t(...periods[period])
  add(t('历史对比','Historical comparison')+' · '+avg,[metric,baseline?date(baseline.day):'—',last?date(last.day):'—',t('变动','Change')],metrics.map(k=>{
    const a=value(baseline,k), b=value(last,k)
    return [t(...labels[k]),a,b,a===null||b===null?null:b-a]
  }))
  const s=w.stats, h=w.home, fiscal=[metric,day]
  add(t('财政报表','Fiscal statement'),fiscal,[
    [t(...labels.tax),s.tax],[t(...labels.spending),s.spending],[t('财政余额','Budget balance'),s.tax-s.spending],
    [t('国库现金','Treasury cash'),w.gov.cash],[t(...labels.debt),w.gov.debt]
  ])
  add(t('家庭收支','Household budget'),fiscal,[
    [t('收入','Income'),h.income],[t('开支','Expenses'),h.expenses],[t(...labels.saving),s.saving],
    [t('现金','Cash'),h.cash],[t('贷款余额','Debt'),h.debt],[t('基本需求满足率 %','Needs met %'),100*h.needs]
  ])
  const entity=k=>flowKeys[k]?t(...flowKeys[k]):String(k).replace(/^firm(\d+)$/,t('企业 #','Firm #')+'$1')
  add(t('企业利润表','Income statement'),[t('企业','Firm'),t('收入','Revenue'),t('成本','Cost'),t('净利润','Profit'),t('现金','Cash'),t('负债','Debt')],w.firms.filter(f=>f.player).map(f=>[entity('firm'+f.id),f.revenue,f.cost,f.profit,f.cash,f.debt]))
  add(t('资金流向','Money flows'),[t('来源','From'),t('去向','To'),t('用途','Purpose'),t('金额','Amount')],w.flows.map(f=>[entity(f.from),entity(f.to),entity(f.key),f.amount]))
  for(let i=0;i<metrics.length;i+=5){
    const keys=metrics.slice(i,i+5)
    add(avg+' · '+t('历史数据','Time series')+' '+(1+i/5),[t('期末','Period end'),...keys.map(k=>t(...labels[k]))],series.map(s=>[date(s.day),...keys.map(k=>value(s,k))]))
  }
  add(t('商品流向（含关税，不含消费税）','Goods flows incl. tariffs, excl. sales tax'),[t('商品','Product'),t('卖方','Seller'),t('买方','Buyer'),t('数量','Units'),t('金额','Value')],(w.trades||[]).map(x=>[goods[x.good][lang],entity(x.from),entity(x.to),x.units,x.amount]))
  add(t('企业税费与补贴','Company taxes and subsidies'),[t('企业','Firm'),t('税费','Taxes'),t('补贴','Subsidy')],w.firms.filter(f=>f.player).map(f=>[entity('firm'+f.id),f.tax||0,f.subsidy||0]))
  const start=w.capitalOnlyFrom??w.day+1
  const note=t('教学模拟，不能据此预测现实经济。GDP 为生产侧估值，失业率含未求职者，前 365 天通胀以首日为基期。','Teaching simulation. No real-world forecast. GDP is a production estimate. Joblessness includes inactive people. Inflation uses day one as its base for the first 365 days.')
  const method=start>1?t('自第 '+start+' 天起 GDP 剔除中间营销服务。此前历史值沿用旧口径，跨期比较须留意。','From day '+start+' GDP excludes intermediate marketing services. Earlier records retain the previous method.'):t('营销服务属中间投入，子公司注资属融资。','Marketing is intermediate use. Equity funding is financing.')
  add(t('核算说明','Accounting notes'),[t('口径','Scope')],[[note],[method]])
  return {lang,title,tables}
}

function chart(rows,column,t) {
  const points=rows.map((r,i)=>[i,r[column]]).filter(p=>Number.isFinite(p[1]))
  if(!points.length) return '<p>'+t('尚无已完成的统计期。','No completed period yet.')+'</p>'
  let low=Infinity,high=-Infinity
  for(const [,n] of points){ low=Math.min(low,n);high=Math.max(high,n) }
  const xy=points.map(([i,y])=>[(4+592*i/Math.max(1,rows.length-1)).toFixed(2),(high===low?80:154-148*(y-low)/(high-low)).toFixed(2)])
  const [x,y]=xy.at(-1)
  return '<div class="row" style="justify-content:space-between"><span>'+t('最低','Low')+' '+show(low)+'</span><span>'+t('最高','High')+' '+show(high)+'</span><strong>'+t('最新','Latest')+' '+show(points.at(-1)[1])+'</strong></div>'+
    '<svg style="width:100%;max-height:250px;color:var(--accent)" viewBox="0 0 600 160" aria-hidden="true"><path d="M4 6H596M4 80H596M4 154H596" stroke="currentColor" opacity=".22" stroke-dasharray="4 3"/>'+
    '<polyline fill="none" stroke="currentColor" stroke-width="2.5" points="'+xy.join(' ')+'"/><circle cx="'+x+'" cy="'+y+'" r="4" fill="currentColor"/></svg>'+
    '<div class="row muted" style="justify-content:space-between"><span>'+rows[0][0]+'</span><span>'+rows.at(-1)[0]+'</span></div>'
}

function printReport(report){
  document.getElementById("atlas-report-print")?.remove()
  const page=document.createElement('article')
  page.id='atlas-report-print'
  page.innerHTML='<style>@media screen{#atlas-report-print{display:none}}@media print{@page{size:landscape}body>*:not(#atlas-report-print){display:none!important}html,body,#atlas-report-print,.card,#atlas-report-print div{display:block!important;height:auto!important;overflow:visible!important;background:white!important;color:black!important}#atlas-report-print :is(td,th){font:9pt sans-serif;color:black;padding:3pt;white-space:normal}tr{break-inside:avoid}}</style><h1>'+esc(report.title)+'</h1>'+report.tables.map(table).join('')
  document.body.append(page)
  window.addEventListener('afterprint',()=>page.remove(),{once:true})
  window.print()
}

export function renderReports(el,lang,w) {
  const t=tr(lang)
  let current=w, snapshot,period='history',metric=0,baseDay,report
  function options(map,active){
    return Object.entries(map).map(([key,label])=>'<option value="'+key+'" '+(key===active?'selected':'')+'>'+esc(t(...label))+'</option>').join('')
  }
  function capture(){
    snapshot={trades:current.trades||[],day:current.day,gov:{...current.gov},home:{...current.home},stats:{...current.stats},firms:current.firms.filter(f=>f.player).map(f=>({...f})),flows:current.flows.map(f=>({...f}))}
    for(const p in periods) snapshot[p]=(current[p]??[]).map(s=>({...s}))
    redraw()
  }
  function redraw(){
    report=makeReport(snapshot,lang,period,baseDay)
    const series=snapshot[period]
    el.innerHTML='<section class="card"><div class="row"><strong>'+t('快照','Snapshot')+' · '+date(snapshot.day)+'</strong><button type="button" data-capture>'+t('更新快照','Refresh snapshot')+'</button></div>'+
      '<p class="muted">'+t('报表为快照当日数据。趋势与导出包含所选频率下的全部留存记录。百分比变动用百分点表示。','Statements show the snapshot day. Charts and downloads use retained records at the chosen frequency. Rate changes are in percentage points.')+'</p>'+
      '<div class="row"><select aria-label="'+t('频率','Frequency')+'" data-period>'+options(periods,period)+'</select><select data-metric aria-label="'+t('指标','Metric')+'">'+options(labels,metrics[metric])+'</select><label>'+t('比较基期','Compare from')+' <select data-base>'+series.map(s=>'<option value="'+s.day+'" '+(s.day===baseDay?'selected':'')+'>'+date(s.day)+'</option>').join('')+'</select></label></div><div data-chart></div></section>'+
      '<div class="row" style="margin:1rem 0">'+['CSV','JSON','HTML','Word','PDF'].map((f,i)=>'<button type="button" data-format="'+['csv','json','html','docx','pdf'][i]+'">'+(i===4?t('打印 / PDF','Print / PDF'):f)+'</button>').join('')+'</div>'+
      '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,335px),1fr))">'+report.tables.slice(0,4).map(table).join('')+'</div>'+
      report.tables.slice(4).map((tab,i)=>'<details class="card"><summary>'+esc(tab.title)+' ('+tab.rows.length+')</summary><div data-table="'+(4+i)+'"></div></details>').join('')
    const find=q=>el.querySelector(q)
    function plot(){
      find('[data-chart]').innerHTML=chart(report.tables[5+Math.floor(metric/5)].rows,metric%5+1,t)
    }
    plot()
    find('[data-capture]').onclick=capture
    find('[data-period]').onchange=e=>{period=e.target.value;baseDay=undefined;redraw()}
    find('[data-metric]').onchange=e=>{metric=metrics.indexOf(e.target.value);plot()}
    find('[data-base]').onchange=e=>{baseDay=Number(e.target.value);redraw()}
    el.querySelectorAll('[data-table]').forEach(d=>d.parentElement.ontoggle=()=>{
      if(d.parentElement.open&&!d.childElementCount)d.innerHTML=table(report.tables[d.dataset.table])
    })
    el.querySelectorAll('[data-format]').forEach(b=>b.onclick=()=>{
      const f=b.dataset.format
      if(f==='pdf') return printReport(report)
      const a=document.createElement('a')
      a.href=URL.createObjectURL(exportReport(report,f))
      a.download='Economics-Atlas-'+date(snapshot.day)+'-'+period+'.'+f
      document.body.append(a);a.click();a.remove()
      setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    })
  }
  capture()
  return world=>{current=world}
}

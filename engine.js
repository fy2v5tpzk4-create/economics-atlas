import { policies, firmActions, householdActions } from './bounds.js'
import { goods, events, scenarios, advanceTasks } from './content.js'

const roles = ['government','enterprise','consumer']
const categories = ['food','housing','transport','health','leisure','education']
const counts = categories.map((_,i)=>goods.filter(g=>g.category===i).length)
const clip = (x,a,b)=>Math.min(b,Math.max(a,x))
const range = (x,a,b,d)=>Number.isFinite(x)?clip(x,a,b):d
const sum = (a,f)=>a.reduce((s,x)=>s+f(x),0)
const last = a=>a[a.length-1]
const defaults = (schema,obj)=>Object.fromEntries(Object.entries(schema).map(([k,[a,b,d]])=>[k,range(obj?.[k],a,b,d)]))
const validGood = i=>Number.isInteger(i)&&i>=0&&i<goods.length
function random(w){
  w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0
  return w.seed/4294967296
}
function log(w,role,zh,en){
  w.logs.unshift({day:w.day,role,zh,en})
  w.logs.length=Math.min(80,w.logs.length)
}
function activate(w,index){
  if(!Number.isInteger(index)||!events[index]||w.active.some(a=>a.index===index)) return
  const e=events[index]
  w.active.push({index,remaining:e.duration})
  log(w,'event',e.zh,e.en)
}
function newFirm(w,obj,player,initial=false){
  const good=validGood(obj.good)?obj.good:0
  const g=goods[good], m=w.market[good]
  const jobs = player?60:Math.min(firmActions.hiring[1],Math.round(.95*w.population/goods.length*m.capacity))
  const opts=defaults(firmActions,{price:m.price,hiring:jobs,...obj})
  opts.hiring=Math.round(opts.hiring)
  const capacity=Math.max(jobs,opts.hiring)
  const units=initial?opts.hiring*131/g.price:0
  w.firms.push({...opts,good,player,id:w.firms.length,cash:range(obj.cash,0,1e10,player?180000:jobs*3000),debt:0,
    capacity,inventory:units,inputs:units*.24*g.price/goods[g.input].price,inputCost:units*.24*g.price,
    employees:0,output:0,revenue:0,cost:0,profit:0,sold:0,bankrupt:false,tech:1,forecast:units,arrears:false})
}
export function createWorld(config={}){
  const mode=['single','linked','sandbox','coop','scenario'].includes(config.mode)?config.mode:'single'
  const role=roles.includes(config.role)?config.role:'government'
  const difficulty=['easy','normal','hard'].includes(config.difficulty)?config.difficulty:'normal'
  const scenario=Number.isInteger(config.scenario)&&scenarios[config.scenario]?config.scenario:0
  const s=mode==='scenario'?scenarios[scenario]:null
  const c={...config,...s?.config,mode,role,difficulty,scenario}
  const n=Math.round(range(c.population,500,1e6,10000))
  const wealth=range(c.wealth,0,1e6,2000)
  const debt=range(c.debt,0,1e12,1e6)
  const w={config:c,population:n,day:0,over:false,crisis:0,ratios:[1,1,1],seed:(c.seed??123)>>>0,capitalOnlyFrom:1,
    ai:mode==='single'?roles.filter(r=>r!==role):[],logs:[],pending:[],active:[],flows:[],trades:[],achievements:{},
    targets:[150000,150,8].map((v,i)=>range(c.targets?.[i],.01,1e12,v)),
    crisisDays:Math.round(range(c.crisisDays,1,365,30)),failures:Math.round(range(c.failures,1,3,{easy:3,normal:2,hard:1}[difficulty])),
    trade:range(c.trade,0,5,1),eventRate:c.events===false?0:range(c.eventRate,0,1,.02),
    gov:{...defaults(policies,c.policies),cash:n*2500,debt,arrears:false},
    home:{...defaults(householdActions),cash:wealth,debt:0,skill:1,employed:false,income:0,expenses:0,needs:1,arrears:false},
    public:{cash:(n-1)*wealth,debt:0,income:100*(n-1),saving:.06},bank:{cash:100*n,debt:0},foreign:{cash:2000*n,debt:0},
    firms:[],market:goods.map((g,i)=>({price:range(c.prices?.[i],.1,1000,g.price),resources:range(c.resources?.[i],0,5,1),
      capacity:range(c.capacity?.[i],0,5,1),supply:0,demand:0,sold:0,imports:0,exports:0})),
    stats:{gdp:0,cpi:100,inflation:0,unemployment:.05,debt,standard:100,tax:0,profit:0,saving:0,spending:0,exports:0,imports:0,investment:0,exchange:1},
    history:[],months:[],quarters:[],years:[],periods:[[],[],[]],cycle:1,created:0,destroyed:0}
  for(const f of Array.isArray(c.firms)&&c.firms.length?c.firms.slice(0,20):[{}])newFirm(w,f||{},true,true)
  goods.forEach((g,good)=>newFirm(w,{good},false,true))
  if(s)activate(w,s.event)
  if(Array.isArray(c.initialEvents))c.initialEvents.forEach(i=>activate(w,i))
  return w
}

const label = x=>x.id==null?x.name:'firm'+x.id
function transfer(w,a,b,value,key){
  const amount=Math.max(0,Math.min(value,a?a.cash:Infinity))
  if(!amount||a===b)return 0
  if(a)a.cash-=amount
  if(b)b.cash+=amount
  const name=x=>!x?'mint':x===w.gov?'gov':x===w.home?'home':x===w.foreign?'foreign':x===w.bank?'bank':x===w.public?'public':label(x)
  w.flows.push({from:name(a),to:name(b),key,amount})
  return amount
}
function lend(w,x,delta){
  const g=w.gov
  let limit=(x===g?20000*w.population:x===w.home?3000:5000*x.capacity)*g.money*g.credit
  for(const a of w.active)if(events[a.index].shock==='credit')limit*=events[a.index].multiplier
  if(delta>0){
    const issued=transfer(w,null,x,Math.min(limit-x.debt,delta),'loan')
    x.debt+=issued
    w.created+=issued
    return issued
  }
  const paid=transfer(w,x,null,Math.min(-delta,x.debt),'repay')
  x.debt-=paid
  w.destroyed+=paid
  return paid
}
export function act(w,role,a){
  if(w.over||!roles.includes(role)||w.ai.includes(role)||!a||typeof a.key!=='string'||!Number.isFinite(a.value))return false
  const {key,value,firm}=a
  const x=role==='enterprise'?(Number.isInteger(firm)?w.firms[firm]:null):role==='consumer'?w.home:w.gov
  if(!x||role==='enterprise'&&(!x.player||x.bankrupt))return false
  if(key==='loan'&&x!==w.gov)return lend(w,x,value)>0
  if(key==='create'&&x.player&&validGood(value)&&x.cash>=50000&&w.firms.length<goods.length+20){
    newFirm(w,{good:value,cash:0},true)
    transfer(w,x,last(w.firms),50000,'equity')
    return true
  }
  const schema=role==='government'?policies:role==='enterprise'?firmActions:householdActions
  if(!Object.hasOwn(schema,key))return false
  const [lo,hi]=schema[key]
  if(value<lo||value>hi||(['career','seek','hiring'].includes(key)&&!Number.isInteger(value)))return false
  if(x===w.gov){
    w.pending=w.pending.filter(p=>p.key!==key)
    if(x[key]!==value)w.pending.push({key,value,day:w.day+delayFor(role,key)})
  }else x[key]=value
  return true
}

function govern(w){
  const {gov:g,stats:s,population:n,home:h}=w
  if(w.ai.includes('government')&&w.day%30===1){
    const deficit=(s.spending-s.tax)/n
    const slack=s.unemployment-.05
    const tight=s.inflation-.02-slack
    const plan={incomeTax:clip(g.incomeTax+deficit*.001,.08,.24),
      spending:clip(g.spending+slack*6-deficit*.04,2,12),
      rate:clip(g.rate+tight*.04,.005,.15),credit:clip(1-tight,.7,1.5),
      bonds:g.cash>500*n&&g.debt>0?-2:g.cash<200*n?clip(deficit+2,0,20):0}
    for(const [key,value] of Object.entries(plan))if(!w.pending.some(p=>p.key===key))
      w.pending.push({key,value,day:w.day+delayFor('government',key)})
    log(w,'government', '人均缺口 '+deficit.toFixed(2)+'，拟定利率 '+plan.rate.toFixed(3),'Gap/person '+deficit.toFixed(2)+', proposed rate '+plan.rate.toFixed(3))
  }
  if(w.ai.includes('consumer')&&w.day%7===1){
    // A returning AI must be able to undo a previous player's zero food budget.
    for(const k of categories.slice(0,4)){
      const normal=householdActions[k][2]
      if(h[k]<normal||h.needs<.8&&h[k]>normal)h[k]=normal
    }
    h.seek=1
    h.career=h.skill>=1.5?2:h.skill>=1.15?1:0
    h.hours=h.cash<800||s.saving<0?10:h.cash>5000?7:8
    h.saving=clip(.08+g.rate+h.debt/20000+s.unemployment*.2,.05,.35)
    h.leisure=clip((h.income||90)*.1-h.debt*.005,1,16)
    h.education=h.cash<500?2:h.skill<1.5?6:3
    if(h.cash<150)lend(w,h,300)
    if(h.cash>600&&h.debt>0)lend(w,h,-(h.cash-600))
    log(w,'consumer','现金 '+Math.round(h.cash)+'，工时 '+h.hours,'Cash '+Math.round(h.cash)+', hours '+h.hours)
  }
}
function manage(w,f,m){
  const g=goods[f.good]
  if(!f.capacity){f.hiring=0;return}
  const stock=f.inventory/Math.max(f.forecast,1)
  const base=131/g.price*f.tech
  const jobs=clip(f.forecast/base,.1,f.capacity*1.3)
  const scarce=m.demand>m.supply||stock<.5
  const wage=clip(101-35*w.stats.unemployment+(scarce?6:0)+(f.profit<0?-3:0),w.gov.minimumWage,250)
  f.wage=.8*f.wage+.2*wage
  const unit=(f.wage+3)/base+.12*g.price
  const target=clip((scarce?1.1:1)*(.6*m.price+.4*unit*1.18)*(stock>2?.94:1),unit,unit*1.6)
  f.price=clip(.8*f.price+.2*target,.1,1000)
  f.production=clip(1+.12*(1-stock),.5,1.25)
  // Below two vacancies the default fill factor rounds staffing down to zero.
  const restart=f.forecast>0&&m.demand>0&&f.capacity>=2?2:0
  f.hiring=clip(Math.ceil(.6*f.hiring+.4*jobs),restart,firmActions.hiring[1])
  if(f.procurement===0&&m.demand>0&&m.resources>0)f.procurement=1
  f.expansion=jobs>f.capacity*.95&&f.cash>f.wage*f.hiring*15?2:0
  if(f.cash<4*f.hiring*f.wage)lend(w,f,8*f.hiring*f.wage)
  if(f.cash>12*f.hiring*f.wage&&f.debt>0)lend(w,f,-f.cash*.2)
  if(f.player||f.good===Math.floor(w.day/3)%goods.length)log(w,'enterprise',
    (f.player?'集团 AI ':'同行 ')+g.zh+' 库存 '+stock.toFixed(1)+' 天，定价 '+f.price.toFixed(2),(f.player?'Group AI ':'Rival ')+g.en+' stock '+stock.toFixed(1)+'d, price '+f.price.toFixed(2))
}

function service(w,x){
  const due=x.debt*(w.gov.rate+(x===w.gov?0:.025))/365
  const interest=transfer(w,x,w.bank,due,'interest')
  const principal=x===w.gov?0:x.debt/730
  x.arrears=interest+1e-7<due||x.cash<principal
  if(principal)lend(w,x,-principal)
  return interest
}

function processDay(w){
  const {gov:g,home:h,public:p,foreign:z,population:n,bank,market,stats:s}=w
  const shocks=Array.from({length:goods.length},()=>({}))
  for(const a of w.active){
    const {target,shock,multiplier}=events[a.index]
    for(let i=0;i<goods.length;i++)if(target===-1||target===i)shocks[i][shock]=(shocks[i][shock]??1)*multiplier
  }
  const shock=(key,i=0)=>clip(shocks[i][key]??1,.1,5)
  let procurement=0
  const fx=s.exchange
  lend(w,g,n*g.bonds)
  let spending=service(w,g), investment=0,imports=0,exports=0,gdp=0
  const start=h.cash-h.debt
  h.income=0
  h.expenses=service(w,h)
  const oldIncome=p.income
  p.income=0
  const account=(x,v)=>{x.income+=v}
  const pay=(from,to,amount,key)=>account(to,transfer(w,from,to,amount,key))
  for(const a of [p,h])pay(bank,a,a.cash*g.rate*.5/365,'interest')
  for(const f of w.firms)if(f.bankrupt)f.revenue=f.cost=f.profit=f.output=f.sold=f.employees=f.tax=f.subsidy=0
  const firms=w.firms.filter(f=>!f.bankrupt)
  let requests=0
  for(const f of firms){
    if((!f.player||w.ai.includes('enterprise'))&&w.day>1&&w.day%3===2)manage(w,f,market[f.good])
    f.cost=service(w,f)
    f.revenue=f.output=f.sold=0
    const wage=Math.max(g.minimumWage,f.wage*shock('wage'))
    f.dailyWage=wage
    const fill=clip(.97*shock('labor')*Math.min(1,wage/85),0,1)
    f.jobs=Math.floor(Math.min(f.hiring,f.capacity,f.cash/wage)*fill)
    requests+=f.jobs
  }
  let positions=n
  const qualification=h.skill>=[1,1.15,1.5][h.career]
  let employer=null
  for(const f of firms){
    const jobs=Math.min(positions,Math.round(f.jobs*Math.min(1,n/Math.max(1,requests))))
    f.employees=jobs
    positions-=jobs
    if(jobs&&(!employer||employer.dailyWage<f.dailyWage))employer=f
  }
  h.employed=!!(h.seek&&qualification&&employer&&random(w)>=positions/n)
  if(!h.employed&&positions===0){employer.employees--;positions++}
  const unemployment=positions/n
  const benefits=(x,v)=>{
    const paid=transfer(w,g,x,v,'benefit')
    account(x,paid)
    spending+=paid
  }
  benefits(h,g.welfare+(!h.employed?g.unemploymentBenefit:0))
  benefits(p,g.welfare*(n-1)+(positions-Number(!h.employed))*g.unemploymentBenefit)
  const payroll=(f,x,value)=>{
    const gross=Math.min(f.cash,value)
    f.cost+=gross
    transfer(w,f,g,gross*g.incomeTax,'tax')
    pay(f,x,gross*(1-g.incomeTax),'wage')
  }
  const offers=goods.map(()=>[]), orders=goods.map(()=>[])
  for(const f of firms){
    const i=f.good,good=goods[i],m=market[i],workers=f.employees
    const own=h.employed&&employer===f
    const hours=own?h.hours/8*(1+h.career*.15):0
    payroll(f,p,(workers-Number(own))*f.dailyWage)
    if(own)payroll(f,h,hours*f.dailyWage)
    const budget=f.research+f.expansion+f.automation+f.marketing
    // Ration both purchases proportionally. Marketing and operating services
    // are intermediate uses. Only capital formation adds to final output.
    const funds=Math.min(f.cash,workers*budget)
    const funded=budget&&workers?funds/(workers*budget):0
    const capital=transfer(w,f,p,budget?funds*(budget-f.marketing)/budget:0,'investment')
    const marketing=transfer(w,f,p,funds-capital,'marketing')
    account(p,capital+marketing)
    f.cost+=capital+marketing
    investment+=capital
    gdp+=capital
    f.tech=clip(f.tech+.00015*funded*(f.research+f.automation)-.001*(f.tech-1),1,2)
    f.capacity=Math.min(n,f.capacity+workers*funded*f.expansion/3000)
    const productivity=131*f.tech*shock('productivity',i)*(1+((g.trainingDelivered??1)-1)*.004+((g.infrastructureDelivered??4)-4)*.005)
    const possible=productivity*(workers-Number(own)+hours)*f.production/good.price
    const input=.12*good.price/goods[good.input].price
    const overhead=good.price*(.02*g.environment+.015*g.regulation+.02)*shock('cost',i)
    f.output=Math.max(0,Math.min(possible,f.inputs/input,f.cash/overhead,m.resources*shock('resource',i)*f.capacity*160/good.price))
    const consumed=f.output*input
    const cost=f.inputs?Math.min(1,consumed/f.inputs)*f.inputCost:0
    f.inputs=Math.max(0,f.inputs-consumed)
    f.inputCost-=cost
    f.cost+=cost
    const fee=transfer(w,f,p,f.output*overhead,'service')
    account(p,fee)
    f.cost+=fee
    f.inventory+=f.output
    gdp+=f.output*Math.min(f.price,2*good.price)-cost
    const needed=Math.max(0,2*f.procurement*possible*input-f.inputs)
    orders[good.input].push({buyer:f,budget:Math.min(f.cash,needed*market[good.input].price)})
    offers[i].push({f,price:f.price,qty:f.inventory,quality:1+funded*f.marketing*.025})
  }
  // Nominal bids respond to yesterday's quote. Individual budget limits bind before clearing.
  p.saving=clip(.04+g.rate*.5+unemployment*.1+(oldIncome>p.income?.02:0),.02,.25)
  const available=Math.min(p.cash,Math.max(0,(p.income*(1-p.saving)+.02*(p.cash-2000*n))*w.cycle*shock('confidence')))
  const homeLimit=Math.min(h.cash,Math.max(20,h.income||80)*(1-h.saving))
  const basket=categories.map(k=>householdActions[k][2])
  const total=sum(basket,x=>x)
  const actualBasket=categories.map(()=>0)
  let quantity=0,cpi=0
  const budgets=goods.map((good,i)=>{
    const c=good.category
    const factor=shock('demand',i)*Math.pow(clip(market[i].price/good.price,.25,4),1-good.elasticity)/counts[c]
    return [h[categories[c]]*factor,basket[c]*factor]
  })
  const sumH=sum(budgets,x=>x[0]),sumP=sum(budgets,x=>x[1])
  for(const [i,good] of goods.entries()){
    const c=good.category,m=market[i]
    const publicDemand=n*((g.spending+g.infrastructure)/goods.length+((c===5?g.education+g.training:c===3?g.health:0)/counts[c]))
    const items=offers[i]
    items.push({f:z,price:good.price*fx*(1+g.tariff),qty:n*6*w.trade*shock('import',i)/goods.length/good.price,quality:1})
    m.supply=sum(items,x=>x.qty)
    m.imports=m.exports=m.sold=m.demand=0
    const vat=1+g.salesTax
    orders[i].push({buyer:h,budget:budgets[i][0]*Math.min(1,homeLimit/Math.max(.001,sumH))/vat},
      {buyer:p,budget:budgets[i][1]*available/Math.max(total,sumP)/vat},
      {buyer:g,budget:publicDemand},{buyer:z,budget:n*6*w.trade*fx*shock('export',i)/goods.length})
    let value=0
    for(const {buyer:b,budget} of orders[i]){
      const household=b===p||b===h
      const bid=Math.min(budget,b.cash/(household?vat:1))
      if(!bid)continue
      let weight=0
      for(const a of items){
        a.weight=a.f===b?0:a.qty*a.quality*(good.price/a.price)**(good.elasticity+1)
        weight+=a.weight
      }
      m.demand+=bid/m.price
      if(!weight)continue
      for(const a of items){
        if(!a.weight)continue
        const seller=a.f
        const units=Math.min(a.qty,bid*a.weight/weight/a.price)
        const amount=units*a.price
        if(!amount)continue
        const accountId=x=>x===p?'public':x===h?'home':x===z?'foreign':x===g?'gov':'firm'+x.id
        w.trades.push({good:i,from:accountId(seller),to:accountId(b),units,amount})
        if(seller===z){
          const paid=transfer(w,b,z,amount/(1+g.tariff),'import')
          imports+=paid
          m.imports+=units
          gdp+=transfer(w,b,g,amount-paid,'tax')
        }else{
          seller.revenue+=transfer(w,b,seller,amount,b===z?'export':b.id!=null?'input':'purchase')
          seller.sold+=units
          seller.inventory=Math.max(0,seller.inventory-units)
        }
        if(household){
          gdp+=transfer(w,b,g,amount*g.salesTax,'tax')
          if(b===h){actualBasket[c]+=units*good.price;h.expenses+=amount*vat}
          else quantity+=units*good.price
        }else if(b===z){exports+=amount;m.exports+=units}
        else if(b===g){
          const paid=seller===z?amount/(1+g.tariff):amount
          spending+=paid
          procurement+=paid
        }
        else{b.inputCost+=amount;b.inputs+=units}
        value+=amount
        a.qty=Math.max(0,a.qty-units)
        m.sold+=units
      }
    }
    if(m.sold)m.price=value/m.sold
    cpi+=100*vat*m.price/good.price*basket[c]/counts[c]/total
    for(const a of items)if(a.f!==z){
      const f=a.f
      const excess=Math.max(0,m.demand-m.sold)
      f.forecast=.85*f.forecast+.15*(f.sold+excess/(items.length-1))
    }
  }
  let profit=0
  for(const f of firms){
    const subsidy=transfer(w,g,f,f.revenue*g.subsidy,'subsidy')
    spending+=subsidy
    const carbon=transfer(w,f,g,f.revenue*g.carbonTax,'tax')
    const taxable=f.revenue+subsidy-f.cost-carbon
    const corp=transfer(w,f,g,taxable*g.corporateTax,'tax')
    f.subsidy=subsidy
    f.tax=corp+carbon
    f.profit=taxable-corp
    if(f.player)profit+=f.profit
    pay(f,p,Math.min(f.profit*.95,Math.max(0,f.cash-f.hiring*f.wage*20)),'dividend')
    if(f.capacity>0&&(f.arrears||f.cash<g.minimumWage&&f.inventory<.01)){
      f.insolventDays=(f.insolventDays||0)+1
      if(f.insolventDays>=30){
        f.bankrupt=true
        log(w,'enterprise','#'+f.id+' 破产','#'+f.id+' bankrupt')
      }
    }else f.insolventDays=0
  }
  h.needs=Math.min(1,...[10,13,5,3].map((v,i)=>actualBasket[i]/v))
  h.skill=clip(h.skill+actualBasket[5]*.0004-.0002,1,2)
  const plan=n*(g.spending+g.infrastructure+g.health+g.education+g.training)
  const delivered=plan?clip(procurement/plan,0,1):0
  g.trainingDelivered=delivered*g.training
  g.infrastructureDelivered=delivered*g.infrastructure
  const standard=clip(quantity*100/(n-1)/total+g.health*delivered+g.environment*5,0,100)
  const inflation=cpi/(w.history[w.history.length-365]?.cpi||w.history[0]?.cpi||cpi)-1
  const exchange=clip(fx*Math.exp(clip((imports-exports)/(n*1000),-.03,.03)),.25,4)
  w.cycle=clip(.97*w.cycle+.03*(1+.04*Math.sin(w.day/160)+.1*(.05-unemployment)-.3*(g.rate-.03)),.8,1.2)
  // Count receipts directly, independently of treasury financing and rounding.
  const tax=sum(w.flows,x=>x.to==='gov'&&x.key==='tax'?x.amount:0)
  w.stats={gdp,cpi,inflation,unemployment,debt:g.debt,standard,tax,profit,
    saving:h.cash-h.debt-start,spending,exports,imports,investment,exchange}
}
function record(w){
  const row={day:w.day,...w.stats,needs:w.home.needs,hours:w.home.hours}
  w.history.push(row)
  if(w.history.length>730)w.history.shift()
  const date=new Date(Date.UTC(2026,0,1)+w.day*86400000)
  ;[w.months,w.quarters,w.years].forEach((list,i)=>{
    const rows=w.periods[i]
    rows.push(row)
    if(date.getUTCDate()===1&&date.getUTCMonth()%[1,3,12][i]===0){
      const item={day:w.day}
      for(const k of Object.keys(w.stats))item[k]=sum(rows,r=>r[k])/rows.length
      list.push(item)
      if(list.length>120)list.shift()
      rows.length=0
    }
  })
  const month=w.history.slice(-30)
  w.ratios=['tax','profit','saving'].map((k,i)=>sum(month,r=>r[k])/month.length/w.targets[i])
  if(w.gov.arrears||w.gov.incomeTax+w.gov.salesTax>.65||w.gov.corporateTax>.7||w.stats.standard<35||Math.abs(w.stats.inflation)>.6||w.stats.unemployment>.5)w.ratios[0]=Math.min(0,w.ratios[0])
  if(w.firms.some(f=>f.player&&(f.arrears||f.bankrupt||f.employees>0&&f.dailyWage<65)))w.ratios[1]=Math.min(0,w.ratios[1])
  if(w.home.arrears||sum(month,r=>r.needs)/month.length<.8||sum(month,r=>r.hours)/month.length>12)w.ratios[2]=Math.min(0,w.ratios[2])
  if(w.ratios.filter(r=>r<1).length<w.failures)w.crisis=0
  else if(!w.crisis)w.crisis=w.crisisDays
  else if(--w.crisis===0){
    if(w.config.mode==='sandbox')log(w,'event','模拟危机到期，沙盒继续运行','Crisis expired. Sandbox continues.')
    else w.over=true
  }
}
export function step(w){
  if(w.over)return
  // Never rewrite historical GDP or previously earned achievements on upgrade.
  w.capitalOnlyFrom??=w.day+1
  w.day++
  w.trades=[]
  w.flows=w.flows.slice(w.settled??0)
  w.active=w.active.filter(a=>a.remaining>0)
  if(random(w)<w.eventRate)activate(w,Math.floor(random(w)*events.length))
  for(const p of w.pending)if(p.day<=w.day)w.gov[p.key]=p.value
  w.pending=w.pending.filter(p=>p.day>w.day)
  govern(w)
  processDay(w)
  for(const a of w.active)a.remaining--
  w.settled=w.flows.length
  record(w)
  if(w.day%30===0)advanceTasks(w)
}

// The advisor and manual controls share the same settlement schedule.
export function delayFor(role,key){
  return role==='government'?(['money','rate','credit'].includes(key)?7:14):1
}

// Plans are limited to settings. Cash transfers and firm creation use act directly.
export function applyPlan(w,role,items){
  const schema=role==='government'?policies:role==='enterprise'?firmActions:householdActions
  if(!Array.isArray(items)||!items.length||items.length>10)return false
  const trial={...w,home:{...w.home},firms:w.firms.map(f=>({...f})),pending:w.pending.slice()}
  const seen=new Set()
  for(const item of items){
    if(!item||typeof item.key!=='string'||!Object.hasOwn(schema,item.key)||seen.has(item.key))return false
    const {key,base,value,firm}=item
    seen.add(key)
    if(role==='enterprise'?(!Number.isInteger(firm)||firm!==items[0].firm):firm!==undefined)return false
    const obj=role==='government'?w.gov:role==='enterprise'?w.firms[firm]:w.home
    if(!obj||obj[key]!==base||value===base||role==='government'&&w.pending.some(p=>p.key===key))return false
    if(!act(trial,role,{key,value,firm}))return false
  }
  if(role==='government')w.pending=trial.pending
  else if(role==='enterprise')Object.assign(w.firms[items[0].firm],trial.firms[items[0].firm])
  else Object.assign(w.home,trial.home)
  return true
}

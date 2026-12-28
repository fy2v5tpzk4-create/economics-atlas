// Independent stock/flow audit. Take the opening before manual actions.
// No calls to engine accounting routines. The audit never writes to a world.
import {goods} from '../content.js'
const names=['gov','home','public','foreign','bank']
export function opening(w){
 const accounts={}
 for(const k of names)accounts[k]={cash:w[k].cash,debt:w[k].debt}
 for(const f of w.firms)accounts['firm'+f.id]={cash:f.cash,debt:f.debt,stock:f.inventory,inputs:f.inputs,book:f.inputCost}
 return {accounts,created:w.created,destroyed:w.destroyed,day:w.day}
}
export function reconcile(start,w){
 const {gov,stats:s}=w
 let maxError=0
 function check(tag,a,b){
  const err=Math.abs(a-b)
  if(!Number.isFinite(err)||err>0.00001+Math.max(Math.abs(a),Math.abs(b))*1e-11)
   throw Error('Day '+w.day+' '+tag+' '+a+' vs '+b)
  maxError=Math.max(maxError,err)
 }
 const fail=msg=>{throw Error('Day '+w.day+' '+msg)}
 check('elapsed',w.day,start.day+1)
 if(w.settled!==w.flows.length)fail('unsettled manual flows')
 const entries={},before=start.accounts
 for(const k of names)entries[k]={x:w[k]}
 for(const x of w.firms)entries['firm'+x.id]={x}
 for(const [id,a] of Object.entries(entries)){
  const b=before[id]||{cash:0,debt:0,stock:0,inputs:0,book:0}
  Object.assign(a,{b,cash:b.cash,debt:b.debt,orders:0,units:0,sold:0,revenue:0,dividend:0,equity:0,cost:0,tax:0,subsidy:0})
 }
 let issued=0,retired=0,outlays=0,taxes=0,capital=0,house=0,payrollTax=0,otherIncome=0
 for(const {from,to,key,amount:v} of w.flows){
  const a=entries[from],b=entries[to]
  if(!(v>0&&Number.isFinite(v))||from===to)fail('invalid transfer')
  if((from==='mint')!==(key==='loan')||(to==='mint')!==(key==='repay'))fail('unbacked issuance')
  if(from==='mint'){b.debt+=v;issued+=v}else a.cash-=v
  if(to==='mint'){a.debt-=v;retired+=v}else b.cash+=v
  if(to==='gov'&&key!=='loan'){
   if(key!=='tax')fail('unknown receipt')
   taxes+=v
  }
  if(from==='gov'&&key!=='repay')outlays+=v
  if(to==='home'&&key!=='loan')house+=v
  if(from==='home'&&key!=='repay')house-=v
  if(to==='public')otherIncome+=v
  if(key==='wage')payrollTax+=v*gov.incomeTax/(1-gov.incomeTax)
  if(key==='investment'){if(to!=='public')fail('non-capital investment');capital+=v}
  if(key==='equity'){a.equity-=v;b.equity+=v}
  if(key==='dividend')a.dividend+=v
  if(key==='subsidy')b.subsidy+=v
  if(from.startsWith('firm')&&['investment','service','marketing','interest','wage'].includes(key))
   a.cost+=key==='wage'?v/(1-gov.incomeTax):v
 }
 for(const [id,a] of Object.entries(entries)){
  if(a.x.cash<0||a.x.debt<0)fail('negative balance '+id)
  check(id+' cash',a.x.cash,a.cash)
  check(id+' debt',a.x.debt,a.debt)
 }
 check('issuance',w.created,start.created+issued)
 check('retirement',w.destroyed,start.destroyed+retired)
 check('debt',s.debt,gov.debt)
 check('tax',s.tax,taxes)
 check('outlays',s.spending,outlays)
 check('fiscal',s.tax-s.spending,gov.cash-before.gov.cash-(gov.debt-before.gov.debt))
 check('home saving',s.saving,house)
 check('home budget',s.saving,w.home.income-w.home.expenses)
 check('other income',w.public.income,otherIncome)
 check('capital',s.investment,capital)
 const markets=goods.map(()=>({qty:0,value:0,inbound:0,outbound:0}))
 let consumption=0,purchases=0,imports=0,exports=0,indirect=0
 for(const {from,to,units,amount,good} of w.trades){
  const a=entries[from],b=entries[to],m=markets[good]
  if(from===to||!(amount>0&&units>0))fail('bad trade')
  m.qty+=units;m.value+=amount
  const foreign=from==='foreign'
  const net=foreign?amount/(1+gov.tariff):amount
  if(foreign){
   m.inbound+=units;imports+=net
   if(to!=='gov')indirect+=amount-net
  }else{
   if(a.x.good!==good)fail('wrong product')
   check('sale',units*a.x.price,amount)
   a.revenue+=amount;a.sold+=units
  }
  if(to==='foreign'){exports+=amount;m.outbound+=units}
  else if(to==='home'||to==='public'){
   consumption+=amount*(1+gov.salesTax)
   indirect+=amount*gov.salesTax
  }else if(to==='gov')purchases+=net
  else {
   if(goods[b.x.good].input!==good)fail('wrong input')
   b.orders+=amount;b.units+=units
  }
 }
 check('exports',s.exports,exports)
 check('imports',s.imports,imports)
 let cpi=0
 const basket=[18,24,10,8,10,4]
 for(const [i,m] of markets.entries()){
  const field=w.market[i],g=goods[i]
  check('quantity',m.qty,field.sold)
  check('inbound',m.inbound,field.imports)
  check('outbound',m.outbound,field.exports)
  if(m.qty>field.supply+1e-6)fail('stock exceeded')
  if(m.qty)check('price',m.value/m.qty,field.price)
  cpi+=field.price/g.price*basket[g.category]/goods.filter(x=>x.category===g.category).length
 }
 check('CPI',s.cpi,cpi*(1+gov.salesTax)*100/74)
 check('inflation',s.inflation,s.cpi/(w.history.at(-366)??w.history[0]).cpi-1)
 let profit=0,employees=0,inventory=0,capAdjustment=0,output=0,companyTax=0
 for(const f of w.firms){
  const a=entries['firm'+f.id],b=a.b
  const g=goods[f.good],consumed=f.output*.12*g.price/goods[g.input].price
  const used=b.inputs?b.book*(consumed/b.inputs):0
  if(Math.min(f.inventory,f.inputs,f.inputCost,f.output)<-1e-7)fail('negative stock')
  check('finished stock',f.inventory,b.stock+f.output-a.sold)
  check('raw units',f.inputs,b.inputs+a.units-consumed)
  check('raw cost',f.inputCost,b.book+a.orders-used)
  check('revenue',f.revenue,a.revenue)
  check('cost',f.cost,a.cost+used)
  check('subsidy',f.subsidy,a.subsidy)
  // Net cash, undo principal, dividends and equity, capitalize unconsumed inputs.
  const net=f.cash-b.cash-(f.debt-b.debt)+a.dividend-a.equity+f.inputCost-b.book
  check('cash to profit',f.profit,net)
  check('income to profit',f.profit,a.revenue+a.subsidy-a.cost-used-f.tax)
  if(f.player)profit+=net
  companyTax+=f.tax
  employees+=f.employees
  output+=f.output*Math.min(f.price,2*g.price)-used
  inventory+=(f.inventory-b.stock)*f.price+f.inputCost-b.book
  capAdjustment+=f.output*Math.max(0,f.price-2*g.price)
 }
 check('tax bases',taxes,payrollTax+companyTax+indirect)
 check('group profit',s.profit,profit)
 check('labour',s.unemployment,1-employees/w.population)
 const production=output+indirect+capital
 const expenditure=consumption+capital+inventory+purchases+exports-imports-capAdjustment
 check('GDP production',s.gdp,production)
 check('GDP expenditure',s.gdp,expenditure)
 return {production,expenditure,consumption,capital,inventory,purchases,exports,imports,capAdjustment,maxError}
}

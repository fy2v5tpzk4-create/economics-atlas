// Stable row order is part of the saved-game format.
const sectorRows = [
 ['农业','Agriculture'],['建造','Construction'],['运输','Transport'],
 ['医疗','Healthcare'],['文娱','Entertainment'],['教育','Education'],
 ['食品加工','Food processing'],['能源','Energy'],['公用事业','Utilities'],
 ['金属与设备','Metals & machinery'],['轻工','Light industry'],
 ['信息通信','ICT'],['化工','Chemicals'],['金融','Finance'],['林业','Forestry']
]
// zh, en, sector, basket category, base price, absolute PED, input
const goodRows = [
 ['面包','Bread',6,0,8,.4,6],
 ['租赁住房','Rental housing',1,1,12,.3,7],
 ['公交','Transit',2,2,9,.65,8],
 ['门诊','Outpatient care',3,3,11,.25,9],
 ['电影','Cinema',4,4,10,1.7,10],
 ['学费','Tuition',5,5,12,.8,11],
 ['谷物','Grain',0,0,8,.45,19],
 ['房屋修缮','Home repairs',1,1,11,.7,14],
 ['燃油','Fuel',7,2,9,.5,29],
 ['药品','Medicines',3,3,10,.35,19],
 ['宽带','Broadband',11,4,10,.9,18],
 ['教材','Textbooks',5,5,8,.65,28],
 ['电力','Electricity',8,1,10,.4,29],
 ['供水','Water',8,1,8,.25,12],
 ['钢材','Steel',9,1,11,1.1,12],
 ['农机','Farm machinery',9,0,12,1.25,14],
 ['服装','Clothing',10,4,9,1.3,19],
 ['家具','Furniture',10,1,11,1.6,28],
 ['电脑','Computers',11,5,12,1.5,14],
 ['化工原料','Chemicals',12,3,9,.85,8],
 ['水果','Fruit',0,0,9,1.2,13],
 ['乳制品','Dairy',6,0,10,.75,6],
 ['货运','Freight',2,2,11,.85,8],
 ['旅游','Tourism',4,4,12,2,2],
 ['支付服务','Payment services',13,2,8,.95,10],
 ['移动通信','Mobile service',11,5,9,.8,18],
 ['清洁剂','Detergent',12,3,8,.55,19],
 ['医疗保险','Health insurance',13,3,11,.7,24],
 ['木材','Timber',14,1,10,1.1,22],
 ['煤炭','Coal',7,1,9,.6,15]
]
export const industries = sectorRows.map(([zh,en])=>({zh,en}))
export const goods = goodRows.map(([zh,en,industry,category,price,elasticity,input])=>
 ({zh,en,industry,category,price,elasticity,input}))

export const events = [
 // Initial shocks for the twenty scenarios
 ['消费信贷热潮','Credit-fuelled shopping spree','confidence',-1,90,1.28],
 ['招聘冻结','Hiring freeze','labor',-1,90,.7],
 ['家庭预期转弱','Household pessimism','confidence',-1,120,.72],
 ['出口退单潮','Export cancellations','export',-1,120,.55],
 ['企业再融资受阻','Refinancing squeeze','credit',-1,90,.55],
 ['港口停摆','Port shutdown','import',-1,100,.5],
 ['电站检修','Power station outage','resource',12,95,.52],
 ['小麦锈病','Wheat rust','productivity',6,85,.55],
 ['沿海迁居潮','Coastal relocation','demand',1,150,1.55],
 ['燃油禁运','Fuel embargo','import',8,90,.5],
 ['医院急诊激增','Emergency admissions surge','demand',3,75,1.7],
 ['集体加薪协议','Collective pay settlement','wage',-1,120,1.18],
 ['通用工艺突破','Manufacturing breakthrough','productivity',-1,135,1.22],
 ['建设项目延期','Construction delays','productivity',7,100,.6],
 ['海外游客回流','Foreign visitors return','export',23,150,1.85],
 ['工伤保险费上调','Workplace insurance hike','cost',-1,90,1.18],
 ['钢厂设备故障','Steel mill breakdown','productivity',14,105,.6],
 ['远程学习普及','Remote learning boom','demand',18,105,1.65],
 ['国际运输费上涨','Shipping surcharge','cost',22,110,1.5],
 ['地下水位下降','Falling water table','resource',13,120,.58],
 // Additional endogenous-market disturbances
 ['面包店节能改造','Efficient bakery ovens','cost',0,60,.82],
 ['夜间公交扩线','New night bus routes','demand',2,42,1.38],
 ['体育赛事转播分流','Live sport draws cinema audiences','demand',4,25,.65],
 ['奖学金扩招','More scholarship places','demand',5,90,1.35],
 ['仿制药专利到期','Drug patents expire','cost',9,120,.72],
 ['海缆受损','Submarine cable damage','productivity',10,35,.55],
 ['新版课标启用','New textbook requirements','demand',11,50,1.52],
 ['精准耕作试点','Precision farming trial','productivity',6,100,1.28],
 ['农机订单外流','Machinery buyers switch suppliers','export',15,70,.58],
 ['时装周订单','Fashion week contracts','export',16,45,1.6],
 ['木工技能认证','Carpenter certification','productivity',17,110,1.35],
 ['进口零件短缺','Component shortage','resource',18,45,.62],
 ['化工废料处理收费','Chemical waste fees','cost',19,80,1.32],
 ['果园晚霜','Orchard frost','resource',20,50,.52],
 ['冷链扩容','Cold chain expansion','productivity',21,100,1.25],
 ['铁路货运自动调度','Automated rail dispatch','productivity',22,90,1.24],
 ['景区洪灾','Resort flooding','demand',23,35,.5],
 ['商户采用扫码支付','QR payment adoption','demand',24,80,1.42],
 ['通信设备关税减免','Telecom import relief','import',25,75,1.55],
 ['公共卫生宣传周','Hygiene campaign','demand',26,14,1.55],
 ['保险比价平台上线','New insurance comparison site','cost',27,60,.75],
 ['采伐季缩短','Short logging season','resource',28,85,.65],
 ['煤矿出口配额','Coal export quota','export',29,110,.5],
 ['信用担保扩围','Wider loan guarantees','credit',-1,60,1.35],
 ['零售商提前备货','Retailers stock up abroad','import',-1,50,1.3],
 ['区域贸易协定','Regional trade agreement','export',-1,130,1.27],
 ['全国节能红利','Energy savings dividend','cost',-1,95,.92],
 ['季节性工人返乡','Seasonal worker departures','labor',-1,40,.82],
 ['岗位匹配服务改善','Better vacancy matching','labor',-1,95,1.15],
 ['取消临时工资津贴','Temporary pay supplements end','wage',-1,60,.92]
].map(([zh,en,shock,target,duration,multiplier])=>({zh,en,shock,target,duration,multiplier}))

const focus = (good,cash=180000)=>({firms:[{good,cash}]})
const supply = (idx,value)=>goods.map((_,i)=>i===idx?value:1)
export const scenarios = [
 ['抑制通胀','Cooling prices',{policies:{money:1.6,rate:.01}}],
 ['就业缺口','Jobs gap',{policies:{minimumWage:125}}],
 ['衰退中的家庭','Recession budgets',{wealth:900}],
 ['财政赤字','Deficit repair',{debt:6000000,policies:{spending:15,welfare:9}}],
 ['破产边缘','Near bankruptcy',{...focus(4,22000),policies:{rate:.11}}],
 ['贸易封锁','Blockade',{trade:.6}],
 ['能源危机','Energy crisis',{...focus(12),resources:supply(12,.7)}],
 ['粮食安全','Food security',{capacity:supply(6,.75)}],
 ['住房短缺','Housing shortage',{...focus(1),population:12000}],
 ['石油依赖','Oil dependence',{...focus(2),resources:supply(8,.65)}],
 ['医疗挤兑','Hospital queues',{...focus(3),policies:{health:6}}],
 ['工资压力','Wage pressure',{policies:{minimumWage:112}}],
 ['技术替代','Technological displacement',{policies:{training:0}}],
 ['震后重建','Reconstruction',{...focus(7),policies:{infrastructure:9}}],
 ['旅游旺季','Tourist season',{...focus(23),trade:1.5}],
 ['滞胀风险','Stagflation risk',{policies:{rate:.09,incomeTax:.18}}],
 ['重工瓶颈','Heavy industry bottleneck',{...focus(14),capacity:supply(14,.7)}],
 ['教育数字化','Digital classrooms',{...focus(18),policies:{education:7}}],
 ['物流改道','Rerouting cargo',{...focus(22),trade:1.35}],
 ['城市抗旱','Urban drought',{...focus(13),population:11000}]
].map(([zh,en,config],event)=>{
 const e=events[event]
 return {zh,en,event,config,brief:{zh:e.zh+' · '+e.duration+' 天',en:e.en+' · '+e.duration+' days'}}
})

// A common predicate vocabulary drives both evaluation and the live checklist.
// Monetary thresholds for the public sector use per capita amounts.
const metricNames={
 day:'天数|Day',gdp:'人均产出|Output/person',tax:'人均税收|Tax/person',
 net:'人均财政余额|Budget/person',debt:'人均公债|Debt/person',jobs:'就业率%|Employment %',
 pi:'通胀%|Inflation %',cpi:'物价指数|CPI',life:'生活水平|Living standard',
 x:'人均出口|Exports/person',m:'人均进口|Imports/person',trade:'人均净出口|Net exports/person',
 inv:'人均投资|Investment/person',fx:'汇率|Exchange rate',
 G:'税收达标%|Tax target %',E:'利润达标%|Profit target %',C:'储蓄达标%|Saving target %',
 safe:'无危机|No crisis',cash:'家庭现金|Home cash',loan:'家庭贷款|Home debt',
 save:'净储蓄|Net savings',pay:'家庭收入|Income',needs:'需求满足%|Needs %',
 skills:'技能|Skill',cost:'家庭开支|Expenses',job:'有工作|Employed',
 assets:'家庭净资产|Net worth',free:'可支配时间|Hours off work',
 n:'营业企业数|Active firms',types:'经营品类数|Product lines',profit:'集团净利|Group profit',
 revenue:'集团销售额|Group sales',head:'集团员工|Group staff',fund:'集团现金|Group cash',
 loans:'集团贷款|Group debt',green:'碳税减补贴百分点|Carbon tax less subsidy (pp)',
 qty:'销量|Units sold',stock:'库存|Inventory',made:'产量|Output',staff:'员工|Staff',
 price:'售价|Price',margin:'净利率%|Margin %',p:'利润|Profit',share:'销量占比%|Unit share %',
 reserve:'现金|Cash',liab:'贷款|Debt',below:'低于市价|Below market',
 cover:'存货天数|Days of stock',fill:'市场需求满足%|Market demand met %'
}
import { policies, firmActions, householdActions } from './bounds.js'

for(const [prefix,defs] of Object.entries({g:policies,h:householdActions,f:firmActions})){
 for(const [key,[,,,,zh,en]] of Object.entries(defs))metricNames[prefix+key]=zh+'|'+en
}

const chapters=[
 ['情景复苏','Scenario recoveries',[
 ['稳价软着陆','Soft landing','pi<=6 pi>=-5 jobs>=75'],
 ['复工潮','Back to work','jobs>=82 gtraining>=2'],
 ['衰退缓冲','Buffer the downturn','cash>=1050 needs>=75 save>0'],
 ['恢复盈余','Into surplus','net>0 ghealth>=3'],
 ['免于清算','Avoid liquidation','n>=1 fund>=30000 profit>0'],
 ['扩大内需','Domestic demand','gspending>=5 E>=80'],
 ['电力保供','Keep the lights on','fproduction>=1.2 made>0 p>0'],
 ['平价主食','Affordable staples','price<=9 qty>0 p>0'],
 ['租房扩容','Add rental units','fexpansion>=1 staff>=50 qty>0'],
 ['公共出行','Public mobility','price<=10 staff>=40 p>0'],
 ['基层医疗','Primary care','ghealth>=5 made>0 p>0'],
 ['劳动分成','Labour share','fwage>=112 p>0 save>0'],
 ['转岗培训','Reskilling','gtraining>=4 jobs>=78'],
 ['修缮加速','Repair backlog','ginfrastructure>=6 fproduction>=1.1 qty>0'],
 ['旺季收益','Peak receipts','p>=200 qty>0 x>0'],
 ['适度紧缩','Measured restraint','pi<=10 jobs>=75 grate<=7'],
 ['新增钢产能','New steel capacity','fexpansion>=2 made>0 p>0'],
 ['数字普惠','Digital access','geducation>=5 price<=12 qty>0'],
 ['物流替代','Alternative routes','fautomation>=2 p>0'],
 ['节水投资','Water conservation','genvironment>=50 fresearch>=1 made>0']
 ]],
 ['产业专精','Industry specialisation',[
 ['薄利面包房','Value bakery','price<=8 p>0 made>0'],
 ['稳定租约','Stable leases','price<=12 liab=0 p>=100'],
 ['公交增班','More bus services','fproduction>=1.2 staff>=55 p>0'],
 ['门诊扩招','Clinic recruitment','staff>=70 fwage>=100 qty>0'],
 ['影院拉新','Cinema promotion','fmarketing>=2 share>=10 p>0'],
 ['师资优先','Teacher retention','fwage>=115 qty>0 reserve>=50000'],
 ['粮仓储备','Grain buffer','cover>=1 cover<=20 p>0'],
 ['修缮自动化','Automated repairs','fautomation>=2 margin>=2'],
 ['燃料周转','Fuel turnover','qty>0 stock<=500 p>0'],
 ['新药研发','Drug research','fresearch>=3 price<=11 qty>0'],
 ['网络覆盖','Broadband rollout','fexpansion>=2 share>=8'],
 ['低价教材','Budget textbooks','price<=8.5 staff>=40 p>0'],
 ['电网升级','Grid upgrade','fresearch>=1 fexpansion>=1 made>0'],
 ['供水保障','Water access','price<=8.5 fill>=60 qty>0'],
 ['钢材替代进口','Steel self-sufficiency','share>=15 fproduction>=1.1'],
 ['农机换代','Machinery renewal','fresearch>=2 margin>=3'],
 ['服装清仓','Fashion clearance','below=1 qty>0 stock<=300'],
 ['木工学徒','Carpentry apprentices','staff>=65 p>0'],
 ['电脑品牌','Computer brand','fmarketing>=1.5 fresearch>=1.5 p>0'],
 ['化工采购','Chemical sourcing','fprocurement>=1.2 made>0 liab=0'],
 ['果农直销','Orchard outlet','below=1 margin>=2'],
 ['乳品规模','Dairy scale','made>=500 p>0'],
 ['运力融资','Freight finance','liab>0 fexpansion>=1 qty>0'],
 ['高端度假','Premium resort','price>=13 margin>=4'],
 ['普惠支付','Low-fee payments','price<=8 share>=10'],
 ['移动升级','Mobile upgrade','fautomation>=1 fresearch>=1 p>0'],
 ['清洁剂产线','Detergent line','fproduction>=1.3 fprocurement>=1.1 qty>0'],
 ['稳健承保','Prudent underwriting','reserve>=150000 liab=0 margin>=1'],
 ['林场再投资','Forestry reinvestment','fexpansion>=1.5 fwage>=105 made>0'],
 ['煤矿转型','Mine transition','fautomation>=1.5 staff>=45 p>0']
 ]],
 ['公共政策','Public policy',[
 ['累积偿债','Debt retirement','debt<90 net>0'],
 ['减征个税','Income tax relief','gincomeTax<=10 tax>=12'],
 ['消费税替代','Switch to sales tax','gsalesTax>=9 gincomeTax<=9 net>=0'],
 ['绿色转移','Green transfers','green>=2 gwelfare>=3 net>=-3'],
 ['宽松银根','Cheaper credit','grate<=2 gcredit>=1.2 profit>0'],
 ['货币降温','Cool money growth','gmoney<=0.85 pi<5'],
 ['零关税','Duty-free imports','gtariff=0 m>0 G>=80'],
 ['保护幼稚产业','Infant industry','gtariff>=12 gsubsidy>=3 E>=75'],
 ['开放竞争','Open competition','gregulation>=45 gsubsidy=0 profit>0'],
 ['受教育权','School access','geducation>=6 gincomeTax<=15 net>=-5'],
 ['公共卫生网','Health network','ghealth>=5 gwelfare>=3 G>=85'],
 ['就业保险','Job insurance','gunemploymentBenefit>=30 net>=-5'],
 ['扩大公建','Public works','ginfrastructure>=7 jobs>=75'],
 ['预算中性采购','Funded procurement','gspending>=7 net>=0'],
 ['技术再就业','New skills for jobs','gtraining>=4 gunemploymentBenefit>=20 jobs>=75'],
 ['工资底线','Wage floor','gminimumWage>=100 profit>0'],
 ['企业减负','Business relief','gcorporateTax<=12 tax>=14'],
 ['税基多元','Diversify revenue','gsalesTax>=6 gcorporateTax>=22 gincomeTax<=12 G>=100'],
 ['禁用补贴','Unsubsidised growth','gsubsidy=0 inv>0 E>=100'],
 ['债券建设','Bond-funded works','gbonds>0 ginfrastructure>=8 debt<=500'],
 ['减少排放','Emissions control','genvironment>=65 gcarbonTax>=2 profit>0'],
 ['温和监管','Moderate oversight','gregulation>=30 gregulation<=50 gcredit<=0.95 jobs>=75'],
 ['降息稳汇','Rate cut with FX stability','grate<=2 fx>=0.8 fx<=1.25'],
 ['公共服务优先','Services first','geducation>=5 ghealth>=5 gspending<=2 net>=-3'],
 ['增加转移','Redistribution','gwelfare>=5 gcorporateTax>=25 save>0']
 ]],
 ['企业战略','Business strategy',[
 ['控股集团','Holding company','n>=3 profit>0'],
 ['分散风险','Diversified portfolio','types>=2 loans=0 profit>=200'],
 ['大雇主','Major employer','head>=160 revenue>=10000'],
 ['集团储备','Group reserve','fund>=300000 loans=0'],
 ['现金并购','Self-funded growth','n>=2 fund>=130000 loans=0'],
 ['杠杆收益','Leveraged gains','loans>=5000 profit>0 fund>=100000'],
 ['营业额突破','Sales milestone','revenue>=15000 profit>=500'],
 ['公平工资','Fair pay','fwage>=108 margin>=3'],
 ['高效小厂','Lean workshop','staff<=45 p>=150 made>0'],
 ['薄库存','Just in time','cover<=1 made>0 p>0'],
 ['品牌溢价','Brand premium','fmarketing>=3 below=0 p>=200'],
 ['高周转低价','Discount volume','below=1 qty>=500 p>0'],
 ['科研与产能','Research and scale','fresearch>=2 fexpansion>=2 p>=100'],
 ['采购节约','Input economy','fprocurement<=0.9 made>=300 p>0'],
 ['技术密集','Technology intensive','fautomation>=3 fresearch>=2 made>0'],
 ['扩招不举债','Debt-free hiring','staff>=90 liab=0 p>0'],
 ['高端小众','Niche supplier','share<=20 margin>=8'],
 ['争取市场','Compete for share','share>=25 below=1 qty>0'],
 ['满负荷生产','Full throttle','fproduction>=1.5 made>=500 qty>0'],
 ['暂停广告','Organic sales','fmarketing=0 share>=12 margin>=2'],
 ['积累设备资金','Equipment fund','reserve>=210000 liab=0 made>0'],
 ['定向贷款','Borrow to innovate','liab>=1000 fresearch>=4 p>0'],
 ['保守备货','Build safety stock','cover>=2 cover<=8 made>0'],
 ['增产不裁员','Output without layoffs','fautomation>=2 staff>=60 made>=500'],
 ['跨业盈利','Multi-sector earnings','types>=3 profit>=500 head>=120']
 ]],
 ['家庭选择','Household choices',[
 ['周转金','Liquidity cushion','assets>=2200 needs>=75'],
 ['专业转型','Professional path','hcareer=2 job=1 save>0'],
 ['技工岗位','Technical career','hcareer=1 job=1 pay>=90'],
 ['普通岗位结余','General job surplus','hcareer=0 save>=10 job=1'],
 ['缩短工时','Shorter hours','free>=17 save>=0 needs>=70'],
 ['半日进修','Part-time study','hhours<=6 heducation>=7 job=1'],
 ['稳健还贷','Manage a loan','loan>0 save>=5 cash>=500'],
 ['免债安居','Debt-free housing','loan=0 hhousing>=28 needs>=80'],
 ['应急储蓄','Emergency savings','hsaving>=20 save>=15 needs>=70'],
 ['休闲自由','Time for leisure','hleisure>=14 free>=16 save>=0'],
 ['健康优先','Prioritise health','hhealth>=12 hfood>=18 save>0'],
 ['改善出行','Better commute','htransport>=14 job=1 needs>=85'],
 ['课程投资','Further education','heducation>=12 save>=0'],
 ['节俭娱乐','Frugal recreation','hleisure<=5 needs>=80 save>=12'],
 ['无薪期缓冲','Between jobs','job=0 hseek=1 cash>=1000 needs>=60'],
 ['短期加班','Overtime fund','hhours>=10 save>=20 job=1'],
 ['控制支出','Expense ceiling','cost<=75 needs>=80 job=1'],
 ['工资跃升','Income ladder','pay>=115 hhours<=9'],
 ['高标准生活','Comfortable living','needs>=95 save>=5 hleisure>=10'],
 ['财务独立','Financial independence','assets>=4000 loan=0'],
 ['职业再培训','Vocational retraining','hcareer=1 heducation>=8 hhours<=8 needs>=75'],
 ['专业人士休假','Professional downtime','hcareer=2 free>=17 job=1 needs>=75'],
 ['贷款读书','Study on credit','loan>=100 heducation>=15 needs>=75'],
 ['饮食改善','Better diet','hfood>=22 hhealth>=9 save>0'],
 ['收支兼顾','Balanced household','hsaving>=10 heducation>=6 hleisure>=11 save>=8']
 ]],
 ['宏观协调','Coordination',[
 ['三方共赢','Triple success','G>=100 E>=100 C>=100'],
 ['全年稳定','Stable year-end','day>=365 safe=1 pi>=-5 pi<=5'],
 ['外贸顺差','Trade surplus','trade>0 jobs>=75'],
 ['双向开放','Open economy','x>0 m>0 gtariff<=3 profit>0'],
 ['增长与民生','Inclusive growth','gdp>=60 needs>=85 save>=10'],
 ['逆风盈利','Profit under pressure','pi>=4 E>=100 C>=80'],
 ['紧缩中就业','Jobs during disinflation','pi<0 jobs>=80 job=1'],
 ['稳就业保税源','Secure the tax base','jobs>=85 G>=100'],
 ['公共与私人投资','Joint investment','inv>0 ginfrastructure>=5 fexpansion>=2'],
 ['低债高储蓄','Low debt, high savings','debt<=100 loans=0 loan=0 C>=120'],
 ['再分配不伤企业','Welfare with profits','gwelfare>=4 E>=110 C>=100'],
 ['最低工资共识','Wage pact','gminimumWage>=95 fwage>=105 save>=8 p>0'],
 ['双轨教育','Shared education effort','geducation>=5 heducation>=8 save>0'],
 ['开放下的国产品牌','Local brand in open trade','gtariff=0 share>=15 fmarketing>=1'],
 ['收紧货币不破产','Survive tight money','grate>=6 loans>0 E>=100'],
 ['技术与职业','Technology and careers','fautomation>=2 hcareer=1 job=1'],
 ['低税消费','Low-tax consumption','gsalesTax<=3 cost>=75 G>=85'],
 ['高薪高税','Tax high earnings','gincomeTax>=18 pay>=110 C>=100'],
 ['效率与休闲','Productivity and leisure','made>=450 free>=17 save>=0'],
 ['政府带头减债','Fiscal leadership','gbonds<0 net>0 C>=100'],
 ['家庭企业双储备','Twin buffers','assets>=2500 fund>=200000 profit>0'],
 ['绿色生产','Cleaner production','gcarbonTax>=3 fresearch>=2 p>0'],
 ['服务与劳动','Services and work','ghealth>=5 hhours<=8 job=1 G>=90'],
 ['多元化经济','Diversified economy','types>=2 jobs>=80 x>0 save>0'],
 ['五年繁荣','Five-year prosperity','day>=1826 G>=100 E>=100 C>=100 safe=1']
 ]]
]
export const tasks=chapters.flatMap(([, ,rows],chapter)=>rows.map(([zh,en,recipe],index)=>({
 zh,en,chapter,index,id:chapter+'-'+index,
 rules:recipe.split(' ').map(token=>token.match(/^([A-Za-z]+)(<=|>=|=|>|<)([.0-9-]+)$/).slice(1))
})))
function snapshot(w){
 const s=w.stats,h=w.home,u=w.population,b=w.firms.filter(f=>f.player&&!f.bankrupt)
 const sum=k=>b.reduce((n,f)=>n+f[k],0)
 const data={day:w.day,gdp:s.gdp/u,tax:s.tax/u,net:(s.tax-s.spending)/u,debt:s.debt/u,jobs:(1-s.unemployment)*100,
 pi:s.inflation*100,cpi:s.cpi,life:s.standard,x:s.exports/u,m:s.imports/u,trade:(s.exports-s.imports)/u,
 inv:s.investment/u,fx:s.exchange,G:w.ratios[0]*100,E:w.ratios[1]*100,C:w.ratios[2]*100,
 safe:+!w.crisis,cash:h.cash,loan:h.debt,save:s.saving,pay:h.income,needs:h.needs*100,skills:h.skill,
 cost:h.expenses,job:+h.employed,assets:h.cash-h.debt,free:24-h.hours,n:b.length,types:new Set(b.map(f=>f.good)).size,
 profit:s.profit,revenue:sum('revenue'),head:sum('employees'),fund:sum('cash'),loans:sum('debt'),
 green:100*(w.gov.carbonTax-w.gov.subsidy)}
 for(const [pre,d,obj] of [['g',policies,w.gov],['h',householdActions,h]]){
  for(const k in d)data[pre+k]=obj[k]*(d[k][5].includes('%')?100:1)
 }
 const companies=b.map(f=>{
  const m=w.market[f.good]
  const out={good:f.good,qty:f.sold,stock:f.inventory,made:f.output,staff:f.employees,price:f.price,
   margin:f.revenue>0?100*f.profit/f.revenue:NaN,p:f.profit,share:m.sold>0?100*f.sold/m.sold:NaN,
   reserve:f.cash,liab:f.debt,below:+(f.price<m.price),cover:f.sold>0?f.inventory/f.sold:NaN,
   fill:m.demand>0?100*m.sold/m.demand:NaN}
  for(const k in firmActions)out['f'+k]=f[k]
  return out
 })
 return {data,companies}
}
function check(t,{data,companies}){
 let best={score:-1}
 for(const f of [null,...companies]){
  if(t.chapter===1&&f&&f.good!==t.index)continue
  const lines=t.rules.map(([k,op,v])=>{
   const num=data[k]??f?.[k],x=Math.round(num*1e7)/1e7,y=Number(v)
   return {k,op,v,x,ok:Number.isFinite(x)&&({'<':x<y,'>':x>y,'=':x===y,'<=':x<=y,'>=':x>=y})[op]}
  })
  const score=lines.filter(r=>r.ok).length
  if(score>best.score||(score===best.score&&!best.f))best={score,f,lines,done:score===lines.length}
 }
 return best
}
function eligible(t,w){
 return t.chapter!==0||(w.config.mode==='scenario'&&w.config.scenario===t.index&&w.day>=90)
}
export function advanceTasks(w){
 if(w.over||w.day<30||w.day%30!==0)return
 const snap=snapshot(w)
 w.achievements??={}
 for(const t of tasks)if(!w.achievements[t.id]&&eligible(t,w)&&check(t,snap).done)w.achievements[t.id]=w.day
}
export function renderTasks(element,lang,w){
 const zh=lang==='zh',pick=(a,b)=>zh?a:b
 element.innerHTML='<div class="row"><select aria-label="'+pick('任务组','Task group')+'">'+chapters.map(([a,b],i)=>'<option value="'+i+'">'+pick(a,b)+'</option>').join('')+'</select><strong></strong></div><p class="muted">'+
 pick('每 30 天同时检查所有条件。企业条件须由同一家在营企业满足。情景任务限对应情景第 90 天起。是 = 1，否 = 0。','All criteria checked together every 30 days. Firm conditions must hold at one active firm. Scenario goals require the matching scenario from day 90. Yes = 1, no = 0.')+'</p><div class="grid"></div>'
 const select=element.querySelector('select'),grid=element.querySelector('.grid')
 select.value=w.config.mode==='scenario'?'0':'5'
 function refresh(world){
  w=world
  const snap=snapshot(w)
  element.querySelector('strong').textContent=Object.keys(w.achievements||{}).length+' / '+tasks.length
  grid.innerHTML=tasks.filter(t=>t.chapter===+select.value).map(t=>{
   const {lines}=check(t,snap),day=w.achievements?.[t.id]
   const scope=t.chapter===0?scenarios[t.index]:t.chapter===1?goods[t.index]:null
   return '<section class="card"><small>'+(scope?scope[lang]+' · ':'')+
   (day?'✓ '+pick('第 '+day+' 天','Day '+day):eligible(t,w)?pick('进行中','Open'):pick('待解锁','Locked'))+
   '</small><h3>'+t[lang]+'</h3>'+lines.map(({k,op,v,x,ok})=>
    '<div style="color:var(--'+(ok?'accent':'text')+')">'+(ok?'✓ ':'○ ')+metricNames[k].split('|')[zh?0:1]+' '+op+' '+v+' · '+(Number.isFinite(x)?x.toLocaleString(lang,{maximumFractionDigits:3}):'—')+'</div>').join('')+'</section>'
  }).join('')
 }
 select.onchange=()=>refresh(w)
 refresh(w)
 return refresh
}

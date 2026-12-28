// Curves use x as horizontal input and a as the shift parameter.
export const labs=[]
function L(title,x,a,y,rule,fn,q,n,h){
 labs.push({title,x,a,y,rule,fn,q,n,h})
}
const Q=['数量|Quantity',0,100],P=['价格|Price',1,20],I=['收入|Income',0,100],R=['利率 %|Interest %',0,15],Y=['年|Years',0,25],C=['单位成本|Unit cost',1,10],O=['产量|Output',1,50],M='金额|Amount',U='数量|Quantity',B='百分比|Percent'
L('生产可能性曲线|PPC',['食品|Food',0,100],['技术|Technology',1,3],'机器|Machines','a√(10000−x²)',(x,a)=>a*Math.sqrt(10000-x*x),'a=1，食品从60到80，放弃几台机器？|At a=1, machines forgone for food rising from 60 to 80?',20,'机器从80到60，机会成本递增。|Machines fall from 80 to 60 as opportunity cost rises.')
L('预算线|Budget line',['书本|Books',0,10],['预算|Budget',50,150],'餐数|Meals','(a−5x)/10',(x,a)=>(a-5*x)/10,'80元买4本书后可吃几餐？|With 80 and four books bought, meals left?',6,'剩60，每餐10。|60 left at 10 per meal.')
L('边际效用|Marginal utility',['杯数|Cups',1,10],['偏好|Taste',1,5],'效用|Utility','a ln((x+1)/x)',(x,a)=>a*Math.log((x+1)/x),'a=2，第1杯新增效用？|At a=2, utility added by cup one?',1.39,'总效用 a ln(x+1) 作差，增量递减。|Difference successive totals a ln(x+1). Gains diminish.')
L('无差异曲线|Indifference curve',['苹果|Apples',1,20],['效用|Utility',10,50],'梨|Pears','a/x',(x,a)=>a/x,'效用30，苹果从3到5，可放弃几个梨？|At utility 30, apples rise from 3 to 5. Pears released?',4,'乘积不变，梨从10到6。|Fixed product, pears drop from 10 to 6.')
L('供需均衡|Market equilibrium',Q,['需求截距|Demand intercept',60,110],'需求价 / 供给价|Demand / supply price','max(0,a−x) ; 10+x',(x,a)=>[Math.max(0,a-x),10+x],'a=90 时均衡数量？|Clearing quantity for a=90?',40,'令两价相等，2x=80。|Equate prices, 2x=80.')
L('需求价格弹性|Price elasticity of demand',P,['弹性绝对值|Absolute PED',1,3],U,'100/xᵃ',(x,a)=>100/x**a,'a=2，价格翻倍，需求量下降百分之几？|At a=2, percentage fall in quantity demanded if price doubles?',75,'数量变为四分之一。|One quarter remains.')
L('供给价格弹性|Price elasticity of supply',P,['起价|Threshold',1,8],U,'5 max(0,x−a)',(x,a)=>5*Math.max(0,x-a),'a=4，价格10时点弹性？|Point PES at a=4, price 10?',1.67,'斜率乘价格除数量 5×10/30。|Slope times price over quantity, 5×10/30.')
L('需求收入弹性|Income elasticity of demand',I,['收入效应|Income effect',-3,5],U,'40+ax/10',(x,a)=>40+a*x/10,'a=−2，收入50时点弹性？|Point YED for a=−2, income 50?',-.33,'−0.2×50/30 为负，是低档品。|Negative −0.2×50/30 implies an inferior good.')
L('需求交叉价格弹性|Cross-price elasticity of demand',['相关品价格|Related price',1,20],['关联|Link',-2,4],U,'50+ax',(x,a)=>50+a*x,'a=2，价格10时点弹性？|Point XED at a=2, price 10?',.29,'2×10/70 为正，是替代品。|Positive 2×10/70 indicates substitutes.')
L('消费者剩余|Consumer surplus',P,['最高支付意愿|Choke price',20,40],M,'(a−x)²/2',(x,a)=>(a-x)**2/2,'需求 Q=30−P，价格10，剩余？|Q=30−P at price 10. Surplus?',200,'需求线下、价格线上面积 20×20/2。|Area below demand and above price, 20×20/2.')
L('生产者剩余|Producer surplus',P,['供给斜率 dQ/dP|Supply slope dQ/dP',1,6],M,'ax²/2',(x,a)=>a*x*x/2,'供给 Q=3P，售价10，剩余？|Q=3P at price 10. Surplus?',150,'价格线下、供给线上面积 30×10/2。|Area below price and above supply, 30×10/2.')
L('最高限价|Price ceiling',P,['需求截距|Demand intercept',20,40],'短缺|Shortage','max(0,a−2x)',(x,a)=>Math.max(0,a-2*x),'需求30−P，供给P，限价8，短缺量？|Demand 30−P, supply P. Shortage at cap 8?',14,'需求22，供给8。|22 demanded against 8 supplied.')
L('最低工资|Minimum wage',['工资下限|Floor',1,30],['生产率指数|Productivity',20,50],'超额供给|Excess supply','max(0,x−max(0,a−x))',(x,a)=>Math.max(0,x-Math.max(0,a-x)),'供给w，需求40−w，工资下限25，超额劳动供给？|Supply w, demand 40−w. Excess labour at floor 25?',10,'25人求职，15人受雇。|25 seek jobs, 15 hired.')
L('税收归宿|Tax incidence',['单位税|Unit tax',0,20],['供给斜率 dQ/dP|Supply slope dQ/dP',1,8],'买方 / 卖方负担|Buyer / seller burden','ax/(a+2) ; 2x/(a+2)',(x,a)=>[a*x/(a+2),2*x/(a+2)],'需求斜率−2，供给斜率6，单位税8，买方多付多少？|Demand slope −2, supply slope 6. Buyer price rise for tax 8?',6,'供给响应越大越能转嫁，买方承担6/8。|Responsive supply shifts 6/8 to buyers.')
L('污染外部性|Pollution',Q,['单位损害|Unit damage',0,40],'边际社会成本 / 收益|Social marginal cost / benefit','x+a ; 100−x',(x,a)=>[x+a,100-x],'损害20时有效产量？|Efficient output with damage 20?',40,'计入损害，令边际社会成本等于边际收益。|Include damage and equate marginal social cost and benefit.')
L('教育补贴|Education grant',['人均补贴|Grant',0,30],['基础人数|Base enrolment',10,50],'财政成本|Fiscal cost','x(a+2x)',(x,a)=>x*(a+2*x),'基础20人，补贴10，每单位补贴新增2人，支出？|Base 20, grant 10 adds two students per currency unit. Outlay?',400,'新老学生共40人。|40 students including existing ones.')
L('边际产量|Marginal product',['工人|Workers',1,20],['资本系数|Capital factor',10,50],'新增产量|Added output','a(√x−√(x−1))',(x,a)=>a*(Math.sqrt(x)-Math.sqrt(x-1)),'产出30√L，第4人贡献？|Output 30√L. Contribution of worker four?',8.04,'60减30√3，边际报酬递减。|60 less 30√3, illustrating diminishing returns.')
L('成本与收益|Cost and revenue',O,P,'总成本 / 总收益|Total cost / revenue','100+5x+0.1x² ; ax',(x,a)=>[100+5*x+.1*x*x,a*x],'售价15，产量20，利润？|Profit on 20 sold at 15?',60,'收入300减成本240。|Revenue 300 less costs 240.')
L('平均成本|Average costs',O,['固定成本|Fixed cost',20,200],'平均总成本 / 平均可变成本|ATC / AVC','a/x+2+x/4 ; 2+x/4',(x,a)=>[a/x+2+x/4,2+x/4],'固定成本100，产量25，两线差距？|Fixed cost 100, output 25. Gap?',4,'差为平均固定成本。|The gap is average fixed cost.')
L('垄断定价|Monopoly',O,C,'边际收益 / 边际成本|MR / MC','50−2x ; a',(x,a)=>[50-2*x,a],'需求价50−Q，边际成本6，最优售价？|P=50−Q, MC 6. Optimal price?',28,'MR=MC 得 Q=22，沿需求线读价。|MR=MC gives Q=22. Read price from demand.')
L('竞争企业供给|Competitive supply',P,C,U,'max(0,(x−a)/2)',(x,a)=>Math.max(0,(x-a)/2),'边际成本4+2Q，市价16，最优产量？|MC=4+2Q, market price 16. Optimal output?',6,'价格等于边际成本。|Equate price and marginal cost.')
L('集中度|Concentration',['龙头份额 %|Leader %',25,100],['其余企业数|Other firms',3,10],'HHI|HHI','x²+(100−x)²/a',(x,a)=>x*x+(100-x)**2/a,'龙头40%，其余三家平分，HHI？|Leader 40%, remainder split among three equally. HHI?',2800,'份额平方和1600+3×400。|Sum squared shares, 1600+3×400.')
L('规模报酬|Returns to scale',['投入倍数|Input multiple',1,10],['指数 ×10|Exponent ×10',5,15],'产量倍数|Output multiple','x^(a/10)',(x,a)=>x**(a/10),'a=15，投入变4倍，产量变几倍？|At a=15, quadruple inputs. Output multiple?',8,'指数超过1，规模报酬递增。|Exponent above one gives increasing returns.')
L('劳动需求|Labour demand',['员工|Staff',1,20],P,'边际收益产品|MRP','a(21−x)',(x,a)=>a*(21-x),'售价5，工资30，平手也雇用，最多雇几人？|Price 5, wage 30. Last hire including ties?',15,'第15人增加6单位，价值等于工资。|Worker 15 adds six units worth the wage.')
L('复利|Compound savings',Y,R,M,'100(1+a/100)ˣ',(x,a)=>100*(1+a/100)**x,'存入100，年息5%，两年后余额？|Deposit 100 at 5% annually. Balance after two years?',110.25,'第二年对利息也计息。|Year two earns interest on interest.')
L('实际利率|Real interest',R,['通胀 %|Inflation %',-5,20],B,'100(x−a)/(100+a)',(x,a)=>100*(x-a)/(100+a),'名义8%，通胀5%，实际利率百分之几？|Nominal 8%, inflation 5%. Exact real rate %?',2.86,'用1.08除以1.05，再减1。|Divide 1.08 by 1.05 and subtract one.')
L('存款扩张上限|Deposit expansion limit',['初始准备金|Reserves',0,100],['准备率 %|Reserve %',5,50],'总存款|Deposits','100x/a',(x,a)=>100*x/a,'准备金60，准备率20%，最大存款？|Reserves 60 at 20%. Maximum deposits?',300,'假设无现金漏损、无超额准备，存款是准备金的五倍。|No cash drain or excess reserves gives fivefold deposits.')
L('货币数量论|Quantity theory',['货币|Money',1,100],['流通速度|Velocity',1,10],'物价|Price level','ax/50',(x,a)=>a*x/50,'实际产出50，速度4，货币75，物价水平？|Output 50, velocity 4, money 75. Price level?',6,'MV=PY，固定产出和流通速度。|MV=PY with output and velocity fixed.')
L('投资需求|Investment demand',R,['预期回报 %|Expected return %',5,20],'投资|Investment','4 max(0,a−x)',(x,a)=>4*Math.max(0,a-x),'回报12%，利率由5%升至8%，投资减少多少？|Return 12%, rate rises from 5 to 8%. Investment lost?',12,'融资成本提高使部分项目失去吸引力。|Higher borrowing costs discourage projects.')
L('消费函数|Consumption',I,['边际消费倾向 %|MPC %',10,90],'消费 / 收入|Consumption / income','10+ax/100 ; x',(x,a)=>[10+a*x/100,x],'边际消费倾向80%，收支平衡收入？|MPC 80%. Break-even income?',50,'自主消费10等于收入的20%时储蓄为零。|Saving vanishes when autonomous consumption 10 equals 20% of income.')
L('乘数|Multiplier',['新增投资|Investment shock',-10,30],['边际漏出率 %|Leakage %',10,80],'收入变化|Income change','100x/a',(x,a)=>100*x/a,'每轮漏出25%，新增投资20，总收入增量？|25% leaks each round. Total income gain from 20?',80,'闲置资源下各轮支出相加，乘数为4。|With spare capacity, spending rounds sum to four times the shock.')
L('国民收入循环|Circular flow',I,['注入|Injections',5,40],'漏出 / 注入|Leakages / injections','0.4x ; a',(x,a)=>[.4*x,a],'漏出率40%，注入32，均衡收入？|Leakage 40%, injections 32. Equilibrium income?',80,'漏出与注入相等时收入稳定。|Income stabilises when flows balance.')
L('支出法 GDP|Expenditure GDP',['消费|Consumption',0,100],['进口|Imports',0,40],'GDP|GDP','x+20+30+10−a',(x,a)=>x+60-a,'消费80，投资20，政府购买30，出口10，进口25，GDP？|C80 I20 G30 X10 M25. GDP?',115,'减去进口以剔除国外生产。|Subtract imports to exclude foreign production.')
L('实际 GDP|Real GDP',['名义 GDP|Nominal GDP',50,200],['平减指数|Deflator',50,200],'实际 GDP|Real GDP','100x/a',(x,a)=>100*x/a,'名义180，平减指数120，实际产出？|Nominal 180, deflator 120. Real output?',150,'按基年价格计，除以1.2。|Divide by 1.2 for base prices.')
L('总需求与总供给|AD / AS',['实际产出|Real output',0,100],['需求截距|AD intercept',80,150],'需求物价 / 供给物价|AD / SRAS price','a−0.5x ; 20+0.5x',(x,a)=>[a-.5*x,20+.5*x],'a=100 时均衡物价？|At a=100, equilibrium price level?',60,'交点产出80，沿任一曲线读价。|At output 80 read either curve.')
L('产出缺口|Output gap',['实际产出|Actual output',50,150],['潜在产出|Potential',80,120],B,'100(x/a−1)',(x,a)=>100*(x/a-1),'实际90，潜在120，缺口百分比（带符号）？|Actual 90, potential 120. Signed gap %?',-25,'以潜在产出为分母，负值表示闲置。|Divide by potential. Negative indicates slack.')
L('经济增长|Growth',Y,['年增长 %|Growth %',-3,8],'实际产出|Real output','200(1+a/100)ˣ',(x,a)=>200*(1+a/100)**x,'初始200，每年衰退2%，三年后产出？|Starting 200, annual contraction 2%. Output after three years?',188.24,'逐年乘0.98，降幅按当年规模计算。|Multiply by 0.98 each year on a shrinking base.')
L('人均发展|Per capita growth',['GDP增长 %|GDP growth %',-5,15],['人口增长 %|Population growth %',-2,6],B,'100((100+x)/(100+a)−1)',(x,a)=>100*((100+x)/(100+a)-1),'GDP增长6%，人口增长4%，人均增速百分比？|GDP grows 6%, population 4%. Per capita growth %?',1.92,'人均增长低于总量增长，且忽略分配。|Growth per person lags total growth and ignores distribution.')
L('消费价格指数|CPI',['食品价格指数|Food index',50,200],['食品权重 %|Food weight %',0,100],'CPI|CPI','110+(x−110)a/100',(x,a)=>110+(x-110)*a/100,'食品140占30%，其余110，CPI？|Food 140 with weight 30%, rest 110. CPI?',119,'固定篮子按支出权重求平均。|Average the fixed basket using expenditure weights.')
L('失业率|Unemployment',['失业人数|Unemployed',0,50],['就业人数|Employed',50,150],B,'100x/(a+x)',(x,a)=>100*x/(a+x),'就业90，失业10，非劳动力20，失业率百分比？|90 employed, 10 jobless seeking work, 20 inactive. Unemployment %?',10,'分母只含劳动力100人。|Only the labour force of 100 enters the denominator.')
L('短期菲利普斯曲线|Short-run Phillips curve',['失业 %|Unemployment %',0,15],['预期通胀 %|Expected inflation %',0,10],'通胀 %|Inflation %','a−0.5(x−5)',(x,a)=>a-.5*(x-5),'预期3%，失业7%，模型通胀百分比？|Expectations 3%, unemployment 7%. Model inflation %?',2,'失业高于自然率2个百分点，通胀低于预期1个百分点。|Two points above natural unemployment cuts inflation one point below expectations.')
L('累进税|Progressive tax',I,['高档税率 %|Top rate %',20,60],'税额|Tax','0.1 min(x,50)+a max(0,x−50)/100',(x,a)=>.1*Math.min(x,50)+a*Math.max(0,x-50)/100,'收入80，高档40%，平均税率百分比？|Income 80, top rate 40%. Average rate %?',21.25,'税额5+12，除以全部收入。|Tax of 5+12 divided by total income.')
L('预算余额|Budget balance',['GDP|GDP',0,200],['政府支出|Spending',10,60],'盈余|Surplus','0.25x−a',(x,a)=>.25*x-a,'GDP120，支出40，税率25%，赤字多少？|GDP 120, spending 40, tax rate 25%. Deficit?',10,'税收30，负盈余表示赤字。|Receipts 30. Negative surplus denotes deficit.')
L('债务率|Debt ratio',R,['名义增长 %|Nominal growth %',-4,12],'次年债务率 %|Next debt/GDP %','60(100+x)/(100+a)',(x,a)=>60*(100+x)/(100+a),'初始60%，基本收支平衡，利息5%，增长2%，新债务率百分比？|Start 60%, primary balance zero, interest 5%, growth 2%. New debt ratio %?',61.76,'利率超过增长率，债务率上升。|Interest exceeds growth, so the ratio rises.')
L('洛伦兹曲线|Lorenz curve',['累计人口 %|Population %',0,100],['集中指数|Exponent',1,5],'累计收入 / 平等线 %|Income / equality %','100(x/100)ᵃ ; x',(x,a)=>[100*(x/100)**a,x],'a=2，最富20%收入份额百分比？|At a=2, income share % of richest fifth?',36,'底部80%占64%，其余归顶部。|Bottom 80% earn 64%, leaving the rest.')
L('比较优势|Comparative advantage',['布匹|Cloth',0,20],['甲国单位成本（粮）|A cost in grain',1,5],'甲 / 乙粮食|Grain A / B','100−ax ; 60−3x',(x,a)=>[100-a*x,60-3*x],'a=2，甲代替乙生产10匹布，世界多产多少粮？|At a=2 shift ten cloth from B to A. World grain gain?',10,'每匹节约1单位粮，假设两国沿边界调整。|Each cloth saves one grain along the frontiers.')
L('关税|Tariff',['单位关税|Duty',0,20],['世界价格|World price',5,20],'关税收入|Duty revenue','x max(0,60−2(a+x))',(x,a)=>x*Math.max(0,60-2*(a+x)),'世界价10，税5，进口60−2P，关税收入？|World price 10, duty 5, imports 60−2P. Revenue?',150,'国内价15，进口30，税基缩小。|Domestic price 15 cuts imports to 30.')
L('汇率传导|Exchange pass-through',['本币/外币|Local per foreign',1,10],['外币价格|Foreign price',5,30],'本币成本|Local cost','ax',(x,a)=>a*x,'外价12，汇率从4升到5，本币成本增加多少？|Foreign price 12, rate rises from 4 to 5. Local cost increase?',12,'本币贬值，成本从48到60。|Depreciation raises cost from 48 to 60.')
L('贸易条件|Terms of trade',['出口价格指数|Export index',50,200],['进口价格指数|Import index',50,200],'贸易条件|Terms of trade','100x/a',(x,a)=>100*x/a,'出口120，进口150，贸易条件指数？|Exports index 120, imports 150. Terms index?',80,'低于100，每单位出口换得进口减少。|Below 100 means fewer imports per export unit than at base.')
L('经常账户|Current account',['出口|Exports',0,100],['进口|Imports',20,80],'余额|Balance','x−a+8−3',(x,a)=>x-a+5,'出口50，进口60，净初次收入8，净转移−3，余额？|Exports 50, imports 60, net primary income 8, transfers −3. Balance?',-5,'贸易逆差10由其他净流入抵消一半。|Other net receipts offset half the trade deficit.')
export const activities=labs.map(({q,n,h},i)=>({i,q,n,h}))
function extra(i,q,n,h){activities.push({i:i-1,q,n,h})}
extra(1,'a=2，食品60，机器150，距前沿还差几台机器？|a=2, food 60, machines 150. Spare machine capacity?',10,'前沿160，内部点表示闲置。|Frontier 160. Interior points show slack.')
extra(5,'a从70升至90，均衡价格涨多少？|Raise a from 70 to 90. Equilibrium price rise?',10,'供给向上倾斜，价格从40到50。|Upward supply moves price from 40 to 50.')
extra(6,'a=1，价格从2到4，总收入增量？|a=1, price doubles from 2. Revenue change?',0,'单位弹性下收入恒为100。|Unit elasticity keeps revenue at 100.')
extra(15,'单位损害20，无税私人均衡下总外部成本？|Damage 20 per unit. Total external cost at untaxed private equilibrium?',1000,'私人均衡忽略损害，产量50。|Private decisions ignore damage, yielding 50 units.')
extra(18,'售价15，产量30到31，利润变化？|Price 15, output from 30 to 31. Profit change?',3.9,'新增成本11.1，低于售价。|Extra cost 11.1 is below price.')
extra(20,'边际成本10，垄断相比价格等于成本时少生产多少？|MC 10. Output lost to monopoly relative to pricing at cost?',20,'竞争产量40，垄断产量20。|Competitive output 40 versus monopoly 20.')
extra(31,'漏出率20%，填补30的产出缺口需投入多少？|Leakage 20%. Injection to close a gap of 30?',6,'用缺口除以乘数5。|Divide the gap by multiplier five.')
extra(35,'a从80升至100，实际产出增加多少？|Raise a from 80 to 100. Real output gain?',20,'产出从60到80，物价也上升。|Output rises from 60 to 80 alongside prices.')
extra(39,'食品权重50%，食品指数从90到110，通胀百分比？|Food weight 50%, food index 90 to 110. Inflation %?',10,'CPI从100升到110。|CPI moves from 100 to 110.')
extra(47,'世界价格10，完全阻断进口的最低单位关税？|World price 10. Lowest prohibitive duty?',20,'国内价30时进口降至零。|Imports vanish at domestic price 30.')
export function gradeActivity(index,value){
 return /^[-+]?([0-9]+\.?[0-9]*|\.[0-9]+)$/.test(String(value).trim()) && Math.abs(Number(value)-activities[index].n)<=.005001
}
export function renderLearning(el,lang){
 const t=s=>s.split('|')[lang==='zh'?0:1]
 el.innerHTML='<section class="card"><small>'+t('独立教学模型 · 实线和虚线依次对应公式中的各项。参数不改变游戏，图中数据不代表现实观测。|Illustrative model. Solid and dashed curves follow formula order. These inputs do not affect gameplay or represent observations.')+'</small><br><label>'+t('实验与练习|Lab and exercise')+' <select style="max-width:100%">'+activities.map(({i},j)=>'<option value="'+j+'">'+(j+1)+' · '+(j>=50?t('进阶 · |Extension · '):'')+t(labs[i].title)+'</option>').join('')+'</select></label><div></div></section>'
 const select=el.querySelector('select'),body=el.querySelector('div')
 function openLab(){
  const j=+select.value,{i,q,n,h}=activities[j],m=labs[i]
  body.innerHTML='<p>y = '+m.rule+'</p><div class="grid">'+[m.x,m.a].map(([name,min,max],k)=>'<label>'+(k?'a':'x')+' · '+t(name)+' = <output></output><input style="display:block;width:100%" type="range" min="'+min+'" max="'+max+'"></label>').join('')+'</div><p></p><svg style="display:block;width:100%;max-height:310px" viewBox="0 0 400 196" role="img" aria-label="'+t(m.title)+'"></svg><form><label>'+t(q)+' <input inputmode="text" placeholder="'+t('保留两位小数|Round to 2 decimals')+'" required></label> <button class="primary">'+t('检查|Check')+'</button> <button type="button">'+t('解析|Explain')+'</button><p role="status"></p></form>'
  const sliders=body.querySelectorAll('input[type=range]'),form=body.querySelector('form'),feedback=form.querySelector('p')
  function plot(){
   const [x,a]=Array.from(sliders,(s,k)=>{body.querySelectorAll('output')[k].textContent=s.value;return +s.value})
   const [,min,max]=m.x,values=v=>[m.fn(v,a)].flat(),points=Array.from({length:max-min+1},(_,k)=>values(min+k))
   const low=Math.min(0,...points.flat()),high=Math.max(low+1,...points.flat()),X=k=>52+334*k/(max-min),H=v=>166-150*(v-low)/(high-low)
   const f=v=>Number(v.toFixed(2))
   body.querySelectorAll('p')[1].textContent='y · '+t(m.y)+' = '+values(x).map(f).join(' / ')
   body.querySelector('svg').innerHTML='<path d="M52 16V166M52 '+H(0)+'H386M'+X(x-min)+' 16v150" fill="none" stroke="currentColor" opacity=".45"/><g fill="currentColor" font-size="12"><text x="1" y="18">'+f(high)+'</text><text x="1" y="166">'+f(low)+'</text><text x="52" y="188">'+min+'</text><text x="361" y="188">'+max+'</text></g>'+values(x).map((v,k)=>'<g stroke="'+(k?'#ec8944':'var(--accent)')+'" stroke-width="2"><polyline stroke-dasharray="'+(k?'5 3':'none')+'" fill="none" points="'+points.map((p,r)=>X(r)+','+H(p[k])).join(' ')+'"/><circle cx="'+X(x-min)+'" cy="'+H(v)+'" r="4" fill="var(--panel)"/></g>').join('')
  }
  sliders.forEach(s=>s.oninput=plot)
  form.onsubmit=e=>{e.preventDefault();feedback.textContent=gradeActivity(j,form.querySelector('input').value)?t('正确！|Correct! ')+t(h):t('再试试，检查单位和参数。|Try again. Check units and parameters.')}
  form.querySelector('[type=button]').onclick=()=>feedback.textContent=n+' · '+t(h)
  plot()
 }
 select.onchange=openLab
 openLab()
}

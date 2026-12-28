// All quantitative entries below read the simulation output, including the interpretation.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const {long,scenarios}=JSON.parse(readFileSync(process.argv[2],'utf8'))
const all=[...long,...scenarios],shocks=scenarios.filter(s=>s.kind==='shock'),policies=scenarios.filter(s=>s.kind==='policy')
assert.deepEqual([long.length,shocks.length,policies.length],[4,6,5])
const sum=k=>all.reduce((n,r)=>n+r[k],0).toLocaleString('en-US')
const max=k=>Math.max(...all.map(r=>r[k]))
const n=(x,d=0)=>x.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const range=(x,d)=>x.map(v=>n(v,d)).join('–')
const diff=(a,b,d)=>n(a-b,d)
const pct=(a,b)=>n(100*(a/b-1),2)+'%'
const row=(...values)=>console.log('| '+values.join(' | ')+' |')
function table(labels){
 row(...labels)
 row(...labels.map((_,k)=>k?'---:':'---'))
}
const worst=long.reduce((a,b)=>a.worst.rate>b.worst.rate?a:b)
console.log('# Economics Atlas · 长期模拟与政策对照\n')
console.log('**教学模拟**　固定种子的条件比较。参数未经现实样本校准，不能用作现实预测或政策效果估计。金额为本币，区间均值是每日平均，百分数之差用百分点。\n')
console.log('共检查 '+sum('days')+' 次日结、'+sum('trades')+' 笔商品交易和 '+sum('flows')+' 条现金流水。每天从期初资产、成交和现金账独立对账。最大现金守恒偏差 '+max('maxDrift').toExponential(4)+'，支出法桥接值与引擎 GDP 估值的最大差额 '+max('maxGDPGap').toExponential(4)+' 本币。政策分支共用的准备期不计入次数。\n')
console.log('## 一、50 年压力测试\n\n三方由原 AI 管理，沙盒启用默认随机冲击，每组 18,262 天。沙盒危机到期后继续运行，因此本测试不代表普通局存活率。首末窗口各取 365 天。\n')
table(['种子','首段 GDP','末段 GDP','单日 GDP 范围','CPI 范围','末段日均国债','国库不足人均 1 的天数','期末破产家数'])
for(const s of long)row(s.seed,n(s.means[0].gdp),n(s.means[1].gdp),range(s.ranges.gdp),range(s.ranges.cpi,1),n(s.means[1].debt),s.noBuffer,s.closed)
console.log('\n初始国债 1,000,000。发债融资会增加现金和负债，利息转至银行。比较国债与国库低余额天数可见资金压力，现金守恒不能证明长期偿债能力。\n')
table(['种子','未就业峰值','峰值日','同期事件','从峰值回到 ≤50% 所需日数','连续 >50% 最长天数'])
for(const s of long)row(s.seed,n(100*s.worst.rate,2)+'%',s.worst.day,s.worst.events.join('、')||'无',s.worst.belowHalfAfter??'窗口内未恢复',s.longest)
console.log('\n最高值出现在种子 '+worst.seed+' 的第 '+worst.worst.day+' 天。指标分母含全部潜在劳动人口。岗位填补率直接受冲击影响，销量也会反馈给企业的下轮招聘。事件同时出现无法识别各自的独立贡献。回到阈值以下不等于回到冲击前水平。\n')
console.log('## 二、增长、衰退、通胀、就业与产业\n\n种子 123，三方 AI，关闭新增冲击。除标出的一个开局事件外，配置完全一致。第 1–30、61–90、336–365、701–730 天分别比较。基价产量为各商品产量乘各自基价之和，含中间品，只用于观察物量，不能称为实际 GDP。钢材以单位计。前 365 天物价变化基期为首日，此后比较 365 天前。\n')
table(['场景（持续天数）','观察日','模拟 GDP','基价产量','相对对照的物量差','CPI','物价变化 %','未就业 %','钢材产量'])
for(const s of shocks)for(const [i,m] of s.means.entries())
 row(s.name+(s.duration?'（'+s.duration+'）':''),m.from+'–'+m.to,n(m.gdp),n(m.gross),pct(m.gross,shocks[0].means[i].gross),n(m.cpi,2),n(m.pi,2),n(m.u,2),n(m.steel,2))
const [control,tech,slump,wage,hiring,mill]=shocks.map(s=>s.means[1])
console.log('\n第 61–90 天相对对照，工艺突破下基价产量变化 '+pct(tech.gross,control.gross)+'，家庭预期转弱下变化 '+pct(slump.gross,control.gross)+'。加薪路径 CPI 相差 '+diff(wage.cpi,control.cpi,2)+' 点，招聘冻结路径未就业占比相差 '+diff(hiring.u,control.u,2)+' 个百分点，钢厂故障路径钢材产量变化 '+pct(mill.steel,control.steel)+'。冲击到期后，库存、技术、债务与 AI 决策仍可能使路径分化。\n')
console.log('## 三、同一存档的财政与货币政策\n\n单独建立种子 123 的无随机事件沙盒，企业和家庭由 AI 管理。第 30 天序列化一次，每条政策独立读取，保持其余政府设置不变。每条路径再跑 730 天。逐日断言生效前统计与对照相同，生效当天出现差异。利息为政府、家庭及企业付给银行的合计。\n')
table(['方案（生效日）','观察日','模拟 GDP','相对维持 ΔGDP','CPI','未就业 %','财政余额','付息'])
for(const s of policies)for(const [i,m] of s.means.entries()){
 const label=s.key==='hold'?'维持现状':(s.key==='spending'?'采购 4→'+s.target:(s.key==='rate'?'利率 3%':'消费税 5%')+'→'+n(s.target*100)+'%')+'（'+s.due+'）'
 row(label,m.from+'–'+m.to,n(m.gdp),diff(m.gdp,policies[0].means[i].gdp,0),n(m.cpi,2),n(m.u,2),n(m.balance),n(m.interest,2))
}
const [hold,buy,cut,high,low]=policies.map(s=>s.means[2])
console.log('\n第 44–60 天，增加采购与维持方案相比，日均财政余额相差 '+diff(buy.balance,hold.balance,0)+'，基价产量变化 '+pct(buy.gross,hold.gross)+'。降低消费税路径的 CPI 相差 '+diff(cut.cpi,hold.cpi,2)+' 点。提高与降低利率路径的日均付息分别为 '+n(high.interest,2)+' 和 '+n(low.interest,2)+'。偿债、储蓄和订单共同作用，长期方向不必与短期一致。不能将名义 GDP 差异全部解读为实物产量变化。\n')
console.log('## 复现\n\n在源码根目录运行以下命令。原始 JSON 包含统计窗口、范围、期末值和校验误差。\n\n~~~sh\nnode test/long-run.js > long.json\nnode scripts/simulation-report.js long.json > long.md\n~~~')

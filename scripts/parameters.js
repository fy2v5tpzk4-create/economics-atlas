// Produce the bilingual policy dictionary from the same metadata as the editor.
import {policies} from '../bounds.js'
import {delayFor} from '../engine.js'
const descriptions={
 incomeTax:'从毛工资代扣，减少到手工资 / Withheld from gross pay',
 corporateTax:'对正的税前盈余计征 / Positive surplus after the carbon levy',
 salesTax:'家庭购买额加税，进入 CPI / Household purchases and CPI',
 tariff:'加到进口报价，国外账户收净价 / Import offer markup, foreign seller receives net value',
 carbonTax:'企业销售额比例，非实际排放量 / Revenue proxy for carbon, no emissions data',
 spending:'各商品均分的基础订单 / Equal base orders per good',
 welfare:'每人转移支付 / Transfer to each person',
 education:'教育类订单 / Education orders',
 health:'医疗类订单，实际交付影响生活水平 / Health orders and living standards',
 infrastructure:'各商品均分，实际交付影响次日生产率 / All goods, next-day productivity',
 training:'教育类订单，实际交付影响次日生产率 / Education orders, next-day productivity',
 unemploymentBenefit:'每名未就业者补助，含未求职者 / Benefit per non-employed person including inactive people',
 bonds:'正值逐日发行，负值逐日还本 / Daily issue or negative principal repayment',
 subsidy:'按营业额支付，受国库限制 / Revenue share subject to available treasury cash',
 minimumWage:'每名工人的日薪下限 / Daily wage floor before hours and career adjustments',
 environment:'提高单位经营服务费，也进入生活水平指数 / Service costs and living standards',
 regulation:'提高单位经营服务费 / Raises operating service cost',
 rate:'公债年息，私人贷款另加 2.5 个百分点，存息取一半 / Annual rate, private loans add 2.5 points, deposits earn half',
 money:'只缩放借款与公债上限 / Scales borrowing ceilings only',
 credit:'与货币乘数相乘，另受信贷冲击 / Multiplies the money factor, subject to credit shocks'
}
console.log('# 政策参数 / Policy parameters\n')
console.log('来源为 bounds.js 和 engine.js。百分数按界面显示，内部除以 100。预算及净发债按每人每日本币计，最低日薪和失业补助另见说明。第 d 日提交，第 d + 时滞日的日结开始生效。同一字段的新决定替换旧队列，手动提交现值可撤销。步长供编辑器使用，顾问按比例插值可能更细。\n')
console.log('These are fictional starting settings. The editor shows percentages. Budgets and net bond issues use currency per capita per day. The delay counts settlements after submission. Actual orders depend on funds and supply. Government AI may change settings only while managing that seat.\n')
console.log('| 字段 | 政策 / Policy | 范围 | 默认 | 步长 | 延迟天数 | 传导 / Channel |\n|---|---|---:|---:|---:|---:|---|')
for(const [key,[lo,hi,def,step,zh,en]] of Object.entries(policies)){
 const show=v=>Number((v*(en.includes('%')?100:1)).toFixed(6))
 if(!descriptions[key])throw Error(key)
 console.log('| '+[key,zh+' / '+en,show(lo)+' … '+show(hi),show(def),show(step),delayFor('government',key),descriptions[key]].join(' | ')+' |')
}
console.log('\n培训、基建和医疗按实际公共采购额与计划总额的比率统一折算，最高 100%。预算不保证成交。债券、贷款本金、转移支付不算最终产出。消费税是家庭从价税，和题单中的从量税不同。\n')
console.log('Public training, infrastructure and health share a delivery ratio capped at one. Benefits and financing are excluded from output. The market sales tax is ad valorem, unlike the separate worksheet on a specific tax.')

# 教学公式表 / Lab formulas

本表从 [learning.js](../learning.js) 的课程定义生成。x 为横轴，a 是参数。括号内为可选整数范围。两条曲线依次对应实线和虚线。每个模型只解释指定关系，滑块不改变主世界。

Each row defines an independent classroom example. Brackets give the permitted slider range. The first curve is solid and the second dashed. The last ten exercises revisit earlier graphs. Textbook relationships and simplified gameplay accounting can differ. See [assumptions](model.md).

| # | Lab | x | a | y | Formula |
|---|---|---|---|---|---|
| 1 | 生产可能性曲线 / PPC | 食品 / Food [0, 100] | 技术 / Technology [1, 3] | 机器 / Machines | `a√(10000−x²)` |
| 2 | 预算线 / Budget line | 书本 / Books [0, 10] | 预算 / Budget [50, 150] | 餐数 / Meals | `(a−5x)/10` |
| 3 | 边际效用 / Marginal utility | 杯数 / Cups [1, 10] | 偏好 / Taste [1, 5] | 效用 / Utility | `a ln((x+1)/x)` |
| 4 | 无差异曲线 / Indifference curve | 苹果 / Apples [1, 20] | 效用 / Utility [10, 50] | 梨 / Pears | `a/x` |
| 5 | 供需均衡 / Market equilibrium | 数量 / Quantity [0, 100] | 需求截距 / Demand intercept [60, 110] | 需求价 / 供给价 / Demand / supply price | `max(0,a−x) ; 10+x` |
| 6 | 需求价格弹性 / Price elasticity of demand | 价格 / Price [1, 20] | 弹性绝对值 / Absolute PED [1, 3] | 数量 / Quantity | `100/xᵃ` |
| 7 | 供给价格弹性 / Price elasticity of supply | 价格 / Price [1, 20] | 起价 / Threshold [1, 8] | 数量 / Quantity | `5 max(0,x−a)` |
| 8 | 需求收入弹性 / Income elasticity of demand | 收入 / Income [0, 100] | 收入效应 / Income effect [-3, 5] | 数量 / Quantity | `40+ax/10` |
| 9 | 需求交叉价格弹性 / Cross-price elasticity of demand | 相关品价格 / Related price [1, 20] | 关联 / Link [-2, 4] | 数量 / Quantity | `50+ax` |
| 10 | 消费者剩余 / Consumer surplus | 价格 / Price [1, 20] | 最高支付意愿 / Choke price [20, 40] | 金额 / Amount | `(a−x)²/2` |
| 11 | 生产者剩余 / Producer surplus | 价格 / Price [1, 20] | 供给斜率 dQ/dP / Supply slope dQ/dP [1, 6] | 金额 / Amount | `ax²/2` |
| 12 | 最高限价 / Price ceiling | 价格 / Price [1, 20] | 需求截距 / Demand intercept [20, 40] | 短缺 / Shortage | `max(0,a−2x)` |
| 13 | 最低工资 / Minimum wage | 工资下限 / Floor [1, 30] | 生产率指数 / Productivity [20, 50] | 超额供给 / Excess supply | `max(0,x−max(0,a−x))` |
| 14 | 税收归宿 / Tax incidence | 单位税 / Unit tax [0, 20] | 供给斜率 dQ/dP / Supply slope dQ/dP [1, 8] | 买方 / 卖方负担 / Buyer / seller burden | `ax/(a+2) ; 2x/(a+2)` |
| 15 | 污染外部性 / Pollution | 数量 / Quantity [0, 100] | 单位损害 / Unit damage [0, 40] | 边际社会成本 / 收益 / Social marginal cost / benefit | `x+a ; 100−x` |
| 16 | 教育补贴 / Education grant | 人均补贴 / Grant [0, 30] | 基础人数 / Base enrolment [10, 50] | 财政成本 / Fiscal cost | `x(a+2x)` |
| 17 | 边际产量 / Marginal product | 工人 / Workers [1, 20] | 资本系数 / Capital factor [10, 50] | 新增产量 / Added output | `a(√x−√(x−1))` |
| 18 | 成本与收益 / Cost and revenue | 产量 / Output [1, 50] | 价格 / Price [1, 20] | 总成本 / 总收益 / Total cost / revenue | `100+5x+0.1x² ; ax` |
| 19 | 平均成本 / Average costs | 产量 / Output [1, 50] | 固定成本 / Fixed cost [20, 200] | 平均总成本 / 平均可变成本 / ATC / AVC | `a/x+2+x/4 ; 2+x/4` |
| 20 | 垄断定价 / Monopoly | 产量 / Output [1, 50] | 单位成本 / Unit cost [1, 10] | 边际收益 / 边际成本 / MR / MC | `50−2x ; a` |
| 21 | 竞争企业供给 / Competitive supply | 价格 / Price [1, 20] | 单位成本 / Unit cost [1, 10] | 数量 / Quantity | `max(0,(x−a)/2)` |
| 22 | 集中度 / Concentration | 龙头份额 % / Leader % [25, 100] | 其余企业数 / Other firms [3, 10] | HHI / HHI | `x²+(100−x)²/a` |
| 23 | 规模报酬 / Returns to scale | 投入倍数 / Input multiple [1, 10] | 指数 ×10 / Exponent ×10 [5, 15] | 产量倍数 / Output multiple | `x^(a/10)` |
| 24 | 劳动需求 / Labour demand | 员工 / Staff [1, 20] | 价格 / Price [1, 20] | 边际收益产品 / MRP | `a(21−x)` |
| 25 | 复利 / Compound savings | 年 / Years [0, 25] | 利率 % / Interest % [0, 15] | 金额 / Amount | `100(1+a/100)ˣ` |
| 26 | 实际利率 / Real interest | 利率 % / Interest % [0, 15] | 通胀 % / Inflation % [-5, 20] | 百分比 / Percent | `100(x−a)/(100+a)` |
| 27 | 存款扩张上限 / Deposit expansion limit | 初始准备金 / Reserves [0, 100] | 准备率 % / Reserve % [5, 50] | 总存款 / Deposits | `100x/a` |
| 28 | 货币数量论 / Quantity theory | 货币 / Money [1, 100] | 流通速度 / Velocity [1, 10] | 物价 / Price level | `ax/50` |
| 29 | 投资需求 / Investment demand | 利率 % / Interest % [0, 15] | 预期回报 % / Expected return % [5, 20] | 投资 / Investment | `4 max(0,a−x)` |
| 30 | 消费函数 / Consumption | 收入 / Income [0, 100] | 边际消费倾向 % / MPC % [10, 90] | 消费 / 收入 / Consumption / income | `10+ax/100 ; x` |
| 31 | 乘数 / Multiplier | 新增投资 / Investment shock [-10, 30] | 边际漏出率 % / Leakage % [10, 80] | 收入变化 / Income change | `100x/a` |
| 32 | 国民收入循环 / Circular flow | 收入 / Income [0, 100] | 注入 / Injections [5, 40] | 漏出 / 注入 / Leakages / injections | `0.4x ; a` |
| 33 | 支出法 GDP / Expenditure GDP | 消费 / Consumption [0, 100] | 进口 / Imports [0, 40] | GDP / GDP | `x+20+30+10−a` |
| 34 | 实际 GDP / Real GDP | 名义 GDP / Nominal GDP [50, 200] | 平减指数 / Deflator [50, 200] | 实际 GDP / Real GDP | `100x/a` |
| 35 | 总需求与总供给 / AD / AS | 实际产出 / Real output [0, 100] | 需求截距 / AD intercept [80, 150] | 需求物价 / 供给物价 / AD / SRAS price | `a−0.5x ; 20+0.5x` |
| 36 | 产出缺口 / Output gap | 实际产出 / Actual output [50, 150] | 潜在产出 / Potential [80, 120] | 百分比 / Percent | `100(x/a−1)` |
| 37 | 经济增长 / Growth | 年 / Years [0, 25] | 年增长 % / Growth % [-3, 8] | 实际产出 / Real output | `200(1+a/100)ˣ` |
| 38 | 人均发展 / Per capita growth | GDP增长 % / GDP growth % [-5, 15] | 人口增长 % / Population growth % [-2, 6] | 百分比 / Percent | `100((100+x)/(100+a)−1)` |
| 39 | 消费价格指数 / CPI | 食品价格指数 / Food index [50, 200] | 食品权重 % / Food weight % [0, 100] | CPI / CPI | `110+(x−110)a/100` |
| 40 | 失业率 / Unemployment | 失业人数 / Unemployed [0, 50] | 就业人数 / Employed [50, 150] | 百分比 / Percent | `100x/(a+x)` |
| 41 | 短期菲利普斯曲线 / Short-run Phillips curve | 失业 % / Unemployment % [0, 15] | 预期通胀 % / Expected inflation % [0, 10] | 通胀 % / Inflation % | `a−0.5(x−5)` |
| 42 | 累进税 / Progressive tax | 收入 / Income [0, 100] | 高档税率 % / Top rate % [20, 60] | 税额 / Tax | `0.1 min(x,50)+a max(0,x−50)/100` |
| 43 | 预算余额 / Budget balance | GDP / GDP [0, 200] | 政府支出 / Spending [10, 60] | 盈余 / Surplus | `0.25x−a` |
| 44 | 债务率 / Debt ratio | 利率 % / Interest % [0, 15] | 名义增长 % / Nominal growth % [-4, 12] | 次年债务率 % / Next debt/GDP % | `60(100+x)/(100+a)` |
| 45 | 洛伦兹曲线 / Lorenz curve | 累计人口 % / Population % [0, 100] | 集中指数 / Exponent [1, 5] | 累计收入 / 平等线 % / Income / equality % | `100(x/100)ᵃ ; x` |
| 46 | 比较优势 / Comparative advantage | 布匹 / Cloth [0, 20] | 甲国单位成本（粮） / A cost in grain [1, 5] | 甲 / 乙粮食 / Grain A / B | `100−ax ; 60−3x` |
| 47 | 关税 / Tariff | 单位关税 / Duty [0, 20] | 世界价格 / World price [5, 20] | 关税收入 / Duty revenue | `x max(0,60−2(a+x))` |
| 48 | 汇率传导 / Exchange pass-through | 本币/外币 / Local per foreign [1, 10] | 外币价格 / Foreign price [5, 30] | 本币成本 / Local cost | `ax` |
| 49 | 贸易条件 / Terms of trade | 出口价格指数 / Export index [50, 200] | 进口价格指数 / Import index [50, 200] | 贸易条件 / Terms of trade | `100x/a` |
| 50 | 经常账户 / Current account | 出口 / Exports [0, 100] | 进口 / Imports [20, 80] | 余额 / Balance | `x−a+8−3` |
